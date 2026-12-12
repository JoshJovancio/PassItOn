// capture-passiton.mjs — Headless Chrome CDP capture pipeline for PassItOn promo assets
// Uses client-side Next.js Link navigation after login so in-memory Bearer auth persists across routes.
// Read-only against PassItOn data (logs into seeded demo account member@gmail.com; never submits mutations).

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(here, '../public/textures/live');
const LAYOUT_JSON = path.resolve(here, '../src/live-layout.json');
const BASE = 'http://localhost:3000';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const CHROME_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME_PATH) throw new Error('Could not find Chrome or Edge binary');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(LAYOUT_JSON), { recursive: true });

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passiton-cdp-'));

class CdpClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else if (msg.method) {
        const set = this.listeners.get(msg.method);
        if (set) for (const fn of set) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(fn);
    return () => this.listeners.get(method)?.delete(fn);
  }
  waitFor(method, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        off();
        reject(new Error(`Timeout waiting for ${method}`));
      }, timeoutMs);
      const off = this.on(method, (params) => {
        clearTimeout(timer);
        off();
        resolve(params);
      });
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression: `(async () => { return (${expression}); })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${res.exceptionDetails.text} ${JSON.stringify(res.exceptionDetails.exception)}`);
    }
    return res.result?.value;
  }
  close() {
    this.ws.close();
  }
}

async function launchChrome() {
  const proc = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-extensions',
      '--hide-scrollbars',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chrome startup timeout. stderr: ${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}). stderr: ${stderr}`));
    });
  });

  const port = new URL(wsUrl).port;
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget?.webSocketDebuggerUrl) throw new Error(`No page target found`);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  return { proc, cdp: new CdpClient(ws) };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function setViewport(cdp, width, height, deviceScaleFactor = 2) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor,
    mobile: false,
  });
}

async function hideDevOverlays(cdp) {
  await cdp.eval(`
    (() => {
      document.querySelectorAll('nextjs-portal, [data-nextjs-toast], #__next-build-indicator').forEach((el) => {
        el.style.display = 'none';
      });
      return true;
    })()
  `);
}

async function waitPageReady(cdp, extraMs = 700) {
  await cdp.eval(`
    (async () => {
      await document.fonts.ready;
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((res) => {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
          setTimeout(res, 5000);
        });
      }));
      return true;
    })()
  `);
  await hideDevOverlays(cdp);
  await sleep(extraMs);
}

async function gotoInitial(cdp, urlPath, extraMs = 1000) {
  const loaded = cdp.waitFor('Page.loadEventFired', 20000);
  await cdp.send('Page.navigate', { url: `${BASE}${urlPath}` });
  await loaded;
  await waitPageReady(cdp, extraMs);
}

// Client-side Next.js App Router navigation via clicking a real link (preserves in-memory Bearer token!)
async function clickNav(cdp, selector, expectedPathSubstring, waitMs = 1800) {
  const clicked = await cdp.eval(`
    (() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.click();
      return true;
    })()
  `);
  if (!clicked) throw new Error(`Could not find link to click: ${selector}`);
  for (let i = 0; i < 30; i++) {
    const loc = await cdp.eval('window.location.pathname');
    if (loc.includes(expectedPathSubstring)) break;
    await sleep(150);
  }
  await cdp.eval('window.scrollTo(0, 0)');
  await sleep(waitMs);
  await waitPageReady(cdp, 600);
}

async function captureClip(cdp, outFile, clip, omitBackground = false) {
  if (omitBackground) {
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  }
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: {
      x: Math.max(0, clip.x),
      y: Math.max(0, clip.y),
      width: Math.max(1, clip.w),
      height: Math.max(1, clip.h),
      scale: clip.scale ?? 1,
    },
  });
  if (omitBackground) {
    await cdp.send('Emulation.setDefaultBackgroundColorOverride');
  }
  fs.writeFileSync(path.join(OUT_DIR, outFile), Buffer.from(data, 'base64'));
}

async function captureFull(cdp, outFile) {
  await hideDevOverlays(cdp);
  const dims = await cdp.eval(`({ w: 1920, h: document.documentElement.scrollHeight })`);
  await captureClip(cdp, outFile, { x: 0, y: 0, w: 1920, h: dims.h });
  return dims.h;
}

const { proc, cdp } = await launchChrome();

try {
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');
  await setViewport(cdp, 1920, 1080, 2);

  // ------------------------------------------------------------------
  // 0. Sign in at /login -> lands on /dashboard, then click Explore -> /browse!
  // ------------------------------------------------------------------
  console.log('Signing in as demo member@gmail.com...');
  await gotoInitial(cdp, '/login', 800);
  await cdp.eval(`
    (() => {
      const setNativeValue = (el, val) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const email = document.querySelector('main input[type="email"]');
      const pass = document.querySelector('main input[type="password"]');
      if (email) setNativeValue(email, 'member@gmail.com');
      if (pass) setNativeValue(pass, 'Password123');
      const btn = document.querySelector('main button[type="submit"]');
      if (btn) btn.click();
      return true;
    })()
  `);
  // Wait for login redirect to /dashboard
  for (let i = 0; i < 40; i++) {
    const loc = await cdp.eval('window.location.pathname');
    if (loc.includes('/dashboard')) break;
    await sleep(250);
  }
  await waitPageReady(cdp, 1000);
  console.log('Authenticated at:', await cdp.eval('window.location.href'));

  // Navigate client-side to /browse so Bearer auth stays intact!
  await clickNav(cdp, 'header a[href="/browse"]', '/browse', 1600);
  for (let i = 0; i < 20; i++) {
    const ok = await cdp.eval(`document.querySelectorAll('article a[href^="/listings/"]').length > 0`);
    if (ok) break;
    await sleep(250);
  }
  await waitPageReady(cdp, 900);

  const layout = { pageW: 1920 };

  // ------------------------------------------------------------------
  // 1. BROWSE PAGE (/browse) — Authenticated with real Haversine distances!
  //    Wait: also check radius slider (default 10km -> let's keep 5km so Sariharjo broken-img laptop is outside or clean!)
  // ------------------------------------------------------------------
  const browseDebug = await cdp.eval(`
    (() => {
      const banner = Array.from(document.querySelectorAll('section > div')).find((d) => d.textContent?.includes('Showing approximate distances'));
      const articles = Array.from(document.querySelectorAll('article')).filter((a) => a.querySelector('a[href^="/listings/"]'));
      return {
        bannerText: banner?.textContent?.trim() ?? null,
        count: articles.length,
        cards: articles.map((a) => ({
          title: a.querySelector('h3')?.textContent?.trim(),
          imgOk: (a.querySelector('img')?.naturalWidth ?? 0) > 0,
        })),
      };
    })()
  `);
  console.log('Browse debug:', JSON.stringify(browseDebug));

  // If 10km shows the broken-image Sariharjo laptop, set radius slider to 5 km (matches storyboard "within 5 km"!)
  await cdp.eval(`
    (() => {
      const slider = document.querySelector('aside input[type="range"]');
      if (slider) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(slider, '5');
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    })()
  `);
  await sleep(1200);
  await waitPageReady(cdp, 700);

  const browseH = await captureFull(cdp, 'browse-full.png');
  console.log('Captured authenticated browse-full.png', browseH);

  const browseMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const nav = box(document.querySelector('header'));
      const searchForm = document.querySelector('input[aria-label="Filter by keywords"]')?.closest('form');
      const searchInput = document.querySelector('input[aria-label="Filter by keywords"]');
      const filterAside = document.querySelector('aside[aria-label="Search filters"]');
      const radiusBlock = Array.from(filterAside?.querySelectorAll('div') ?? []).find((d) => d.textContent?.includes('Search radius') && d.querySelector('input[type="range"]'));
      const exchangeBtn = Array.from(filterAside?.querySelectorAll('button') ?? []).find((b) => b.textContent?.trim() === 'Exchange');
      const banner = Array.from(document.querySelectorAll('section > div')).find((d) => d.textContent?.includes('Showing approximate distances'));
      const articles = Array.from(document.querySelectorAll('article')).filter((a) => a.querySelector('a[href^="/listings/"]'));
      const cards = articles.map((a, idx) => ({
        index: idx,
        file: 'browse-card' + (idx + 1) + '.png',
        title: a.querySelector('h3')?.textContent?.trim() ?? '',
        href: a.querySelector('a')?.getAttribute('href') ?? '',
        imgOk: (a.querySelector('img')?.naturalWidth ?? 0) > 0,
        ...box(a),
      }));
      return {
        nav,
        searchBox: box(searchForm),
        searchInput: box(searchInput),
        filterPanel: box(filterAside),
        radiusBlock: box(radiusBlock),
        exchangeBtn: box(exchangeBtn),
        banner: box(banner),
        bannerText: banner?.textContent?.trim() ?? '',
        cards,
      };
    })()
  `);

  console.log('Browse 5km cards:', browseMeta.cards.map((c) => `${c.file}: ${c.title} (imgOk=${c.imgOk})`));
  if (browseMeta.nav) await captureClip(cdp, 'nav.png', browseMeta.nav);
  for (const c of browseMeta.cards) await captureClip(cdp, c.file, c);
  if (browseMeta.searchBox) await captureClip(cdp, 'float-search.png', browseMeta.searchBox, true);
  if (browseMeta.filterPanel) await captureClip(cdp, 'float-filters.png', browseMeta.filterPanel, true);
  if (browseMeta.radiusBlock) await captureClip(cdp, 'float-radius.png', browseMeta.radiusBlock, true);
  if (browseMeta.banner) await captureClip(cdp, 'float-banner.png', browseMeta.banner, true);

  // Empty backplate for deck-deal-flyin & type-and-filter
  await cdp.eval(`(() => { document.querySelectorAll('article').forEach((a) => { a.style.visibility = 'hidden'; }); return true; })()`);
  await sleep(150);
  await captureFull(cdp, 'browse-empty.png');
  await cdp.eval(`(() => { document.querySelectorAll('article').forEach((a) => { a.style.visibility = ''; }); return true; })()`);
  console.log('Captured browse-empty.png');

  layout.browse = {
    pageH: browseH,
    ...browseMeta,
  };

  // ------------------------------------------------------------------
  // 2. EXCHANGE LISTING DETAIL (/listings/11111111-1111-4111-8111-111111111107)
  //    Click directly from /browse to keep auth!
  // ------------------------------------------------------------------
  await clickNav(cdp, 'a[href="/listings/11111111-1111-4111-8111-111111111107"]', '/listings/11111111', 1500);
  const listingH = await captureFull(cdp, 'listing-full.png');
  console.log('Captured authenticated listing-full.png', listingH);

  const listingMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const photoEl = document.querySelector('img[alt*="coffee" i]')?.parentElement;
      const h1 = document.querySelector('h1');
      const swapBox = Array.from(document.querySelectorAll('div')).find((d) => d.textContent?.startsWith('Looking to swap for:'));
      const sendBtn = Array.from(document.querySelectorAll('button')).find((b) => /Send a request/i.test(b.textContent ?? ''));
      return { photo: box(photoEl), title: box(h1), swapBox: box(swapBox), sendBtn: box(sendBtn) };
    })()
  `);
  if (listingMeta.photo) await captureClip(cdp, 'listing-photo.png', listingMeta.photo);

  // Open Exchange Request modal (read-only: select Catan, do NOT submit!)
  const openedModal = await cdp.eval(`
    (() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) => /Send a request/i.test(b.textContent ?? ''));
      if (!btn || btn.disabled) return false;
      btn.click();
      return true;
    })()
  `);
  let modalBox = null;
  if (openedModal) {
    await sleep(1200);
    await cdp.eval(`
      (() => {
        const sel = document.querySelector('[role="dialog"] select');
        if (sel && sel.options.length > 1) {
          const catan = Array.from(sel.options).find((o) => /catan/i.test(o.textContent ?? '')) || sel.options[1];
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          setter.call(sel, catan.value);
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const ta = document.querySelector('[role="dialog"] textarea');
        if (ta) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          setter.call(ta, 'Hi Raka! Happy to swap my complete Catan board game — can meet near Baciro this weekend.');
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
        return true;
      })()
    `);
    await sleep(400);
    await hideDevOverlays(cdp);
    await captureClip(cdp, 'listing-modal-full.png', { x: 0, y: 0, w: 1920, h: 1080 });
    modalBox = await cdp.eval(`
      (() => {
        const d = document.querySelector('[role="dialog"]');
        if (!d) return null;
        const r = d.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      })()
    `);
    if (modalBox) {
      await captureClip(cdp, 'listing-modal-card.png', modalBox, true);
      console.log('Captured listing-modal-card.png', modalBox);
    }
    // Close modal cleanly via Cancel button
    await cdp.eval(`
      (() => {
        const cancel = Array.from(document.querySelectorAll('[role="dialog"] button')).find((b) => /Cancel/i.test(b.textContent ?? ''));
        if (cancel) cancel.click();
        return true;
      })()
    `);
    await sleep(300);
  }

  layout.listing = { pageH: listingH, ...listingMeta, modalBox };

  // ------------------------------------------------------------------
  // 3. HOME PAGE (/) — Click header logo (keeps auth!)
  // ------------------------------------------------------------------
  await clickNav(cdp, 'header a[href="/"]', '/', 1500);
  await cdp.eval(`
    (async () => {
      for (let i = 0; i < 20; i++) {
        if (document.querySelectorAll('article a[href^="/listings/"]').length > 0) return true;
        await new Promise((r) => setTimeout(r, 250));
      }
      return false;
    })()
  `);
  await waitPageReady(cdp, 800);

  const homeH = await captureFull(cdp, 'home-full.png');
  console.log('Captured authenticated home-full.png', homeH);

  const homeMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const articles = Array.from(document.querySelectorAll('article')).filter((a) => a.querySelector('a[href^="/listings/"]'));
      const cards = articles.slice(0, 8).map((a, idx) => ({
        index: idx,
        file: 'home-card' + (idx + 1) + '.png',
        title: a.querySelector('h3')?.textContent?.trim() ?? '',
        href: a.querySelector('a')?.getAttribute('href') ?? '',
        imgOk: (a.querySelector('img')?.naturalWidth ?? 0) > 0,
        ...box(a),
      }));
      return { cards };
    })()
  `);
  for (const c of homeMeta.cards) await captureClip(cdp, c.file, c);

  // Pick a great hero spotlight card near horizontal center (prefer Bundle of 3 UI & typography books or Sunny yellow armchair or Coffee grinder)
  const heroCard =
    homeMeta.cards.find((c) => /armchair/i.test(c.title) && c.imgOk) ||
    homeMeta.cards.find((c) => /coffee/i.test(c.title) && c.imgOk) ||
    homeMeta.cards.find((c) => c.imgOk) ||
    homeMeta.cards[0];

  if (heroCard) {
    await setViewport(cdp, 1920, 1080, 4);
    await sleep(300);
    await captureClip(cdp, 'hero-card-hires.png', heroCard);
    await setViewport(cdp, 1920, 1080, 2);
    await sleep(200);
    console.log('Captured 4x hero-card-hires.png:', heroCard.title);
  }
  layout.home = { pageH: homeH, heroCardIndex: heroCard ? heroCard.index : 0, cards: homeMeta.cards };

  // ------------------------------------------------------------------
  // 4. TRANSACTION ROOM — Navigate via Dashboard -> Transactions -> Room link!
  // ------------------------------------------------------------------
  await clickNav(cdp, 'header a[href="/dashboard"]', '/dashboard', 1200);
  await clickNav(cdp, 'a[href="/dashboard/transactions"]', '/dashboard/transactions', 1500);

  // Inspect available transaction room links on /dashboard/transactions
  const txLinks = await cdp.eval(`
    (() => {
      // Switch to Outgoing tab if present so we see IN_MEETING swap & ACCEPTED rental rooms!
      const outTab = Array.from(document.querySelectorAll('button, [role="tab"]')).find((b) => /Outgoing/i.test(b.textContent ?? ''));
      if (outTab) outTab.click();
      return true;
    })()
  `);
  await sleep(1000);
  const availRooms = await cdp.eval(`
    Array.from(document.querySelectorAll('a[href^="/transactions/"]')).map((a) => ({
      href: a.getAttribute('href'),
      text: a.textContent?.trim() ?? '',
    }))
  `);
  console.log('Available transaction rooms:', JSON.stringify(availRooms));

  const targetSwapHref =
    availRooms.find((r) => r.href?.includes('22222222-2222-4222-8222-222222222203'))?.href ||
    availRooms[0]?.href;

  if (targetSwapHref) {
    await clickNav(cdp, `a[href="${targetSwapHref}"]`, '/transactions/', 2500);
    const roomH = await captureFull(cdp, 'room-full.png');
    console.log('Captured authenticated room-full.png', roomH);

    const roomMeta = await cdp.eval(`
      (() => {
        const box = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
        };
        const chatSection = document.querySelector('main section');
        const aside = document.querySelector('main aside');
        const handoffPlan = Array.from(aside?.querySelectorAll('div') ?? []).find((d) => d.textContent?.includes('Handoff plan'));
        const stepper = aside?.querySelector('ol, ul');
        const chatHeader = chatSection?.firstElementChild;
        const msgArea = chatSection?.children?.[1];
        const msgBlocks = msgArea ? Array.from(msgArea.children).map((el) => ({
          tag: el.tagName.toLowerCase(),
          text: el.textContent?.trim().slice(0, 100) ?? '',
          ...box(el),
        })) : [];
        const h1 = document.querySelector('h1');
        return {
          url: window.location.pathname,
          title: box(h1),
          chatSection: box(chatSection),
          chatHeader: box(chatHeader),
          aside: box(aside),
          handoffPlan: box(handoffPlan),
          stepper: box(stepper),
          msgBlocks,
        };
      })()
    `);
    if (roomMeta.handoffPlan) await captureClip(cdp, 'room-handoff.png', roomMeta.handoffPlan, true);
    if (roomMeta.aside) await captureClip(cdp, 'room-aside.png', roomMeta.aside, true);
    layout.room = { pageH: roomH, ...roomMeta };
  }

  // Also capture the 3-message ACCEPTED room (22222222-2222-4222-8222-222222222202)
  const targetChatHref = availRooms.find((r) => r.href?.includes('22222222-2222-4222-8222-222222222202'))?.href;
  if (targetChatHref && targetChatHref !== targetSwapHref) {
    await clickNav(cdp, 'a[href="/dashboard/transactions"]', '/dashboard/transactions', 1200);
    await cdp.eval(`(() => { const t = Array.from(document.querySelectorAll('button, [role="tab"]')).find((b) => /Outgoing/i.test(b.textContent ?? '')); if (t) t.click(); return true; })()`);
    await sleep(900);
    await clickNav(cdp, `a[href="${targetChatHref}"]`, '/transactions/', 2500);
    const roomChatH = await captureFull(cdp, 'room-chat-full.png');
    console.log('Captured authenticated room-chat-full.png', roomChatH);
    const roomChatMeta = await cdp.eval(`
      (() => {
        const box = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
        };
        const chatSection = document.querySelector('main section');
        const aside = document.querySelector('main aside');
        const msgArea = chatSection?.children?.[1];
        const msgBlocks = msgArea ? Array.from(msgArea.children).map((el) => ({
          tag: el.tagName.toLowerCase(),
          text: el.textContent?.trim().slice(0, 100) ?? '',
          ...box(el),
        })) : [];
        return { url: window.location.pathname, chatSection: box(chatSection), aside: box(aside), msgBlocks };
      })()
    `);
    layout.roomChat = { pageH: roomChatH, ...roomChatMeta };
  }

  fs.writeFileSync(LAYOUT_JSON, JSON.stringify(layout, null, 2));
  console.log('SUCCESS: Wrote layout JSON:', LAYOUT_JSON);
} finally {
  try { cdp.close(); } catch {}
  try { proc.kill(); } catch {}
  await sleep(400);
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
