// capture-walkthrough.mjs — Headless Chrome CDP capture pipeline for PassItOnWalkthrough (80s demo)
// Reuses the proven client-side Next.js Link navigation pattern so in-memory Bearer auth persists.
// Strictly READ-ONLY: never clicks Submit/Accept/Publish/Save on live PassItOn backend.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(here, '../public/textures/walkthrough');
const LAYOUT_JSON = path.resolve(here, '../src/walkthrough-layout.json');
const BASE = 'http://localhost:3000';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

const CHROME_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME_PATH) throw new Error('Could not find Chrome or Edge binary');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(LAYOUT_JSON), { recursive: true });

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passiton-walkthrough-cdp-'));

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
  if (!pageTarget?.webSocketDebuggerUrl) throw new Error('No page target found');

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

async function clickNav(cdp, selector, expectedPathSubstring, waitMs = 1600) {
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
  // 0. Sign in at /login -> lands on /dashboard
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
  for (let i = 0; i < 40; i++) {
    const loc = await cdp.eval('window.location.pathname');
    if (loc.includes('/dashboard')) break;
    await sleep(250);
  }
  await waitPageReady(cdp, 1000);
  console.log('Authenticated at:', await cdp.eval('window.location.href'));

  const layout = { pageW: 1920 };

  // ------------------------------------------------------------------
  // 1. PROFILE & LOCATION (/dashboard/profile)
  // ------------------------------------------------------------------
  await clickNav(cdp, 'a[href="/dashboard/profile"]', '/dashboard/profile', 1200);
  // Set radius slider locally to 5 km (UI preview only, never submit!)
  await cdp.eval(`
    (() => {
      const slider = document.querySelector('main input[type="range"]');
      if (slider) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(slider, '5');
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    })()
  `);
  await sleep(300);
  const profileH = await captureFull(cdp, 'profile-full.png');
  const profileMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const forms = Array.from(document.querySelectorAll('main form'));
      const accountCard = forms[0] ?? null;
      const locationCard = forms[1] ?? null;
      const gpsBtn = Array.from(locationCard?.querySelectorAll('button') ?? []).find((b) => /Calibrate/i.test(b.textContent ?? ''));
      const areaInput = locationCard?.querySelector('input[type="text"], input:not([type])');
      const slider = locationCard?.querySelector('input[type="range"]');
      const sliderWrap = slider?.closest('div.my-5') ?? slider?.parentElement;
      const saveLocBtn = locationCard?.querySelector('button[type="submit"]');
      return {
        accountCard: box(accountCard),
        locationCard: box(locationCard),
        gpsBtn: box(gpsBtn),
        areaInput: box(areaInput),
        areaValue: areaInput?.value ?? '',
        slider: box(slider),
        sliderWrap: box(sliderWrap),
        saveLocBtn: box(saveLocBtn),
      };
    })()
  `);
  if (profileMeta.locationCard) {
    await captureClip(cdp, 'profile-location-card.png', profileMeta.locationCard, true);
  }
  layout.profile = { pageH: profileH, ...profileMeta };
  console.log('Captured profile-full.png', profileH, 'area:', profileMeta.areaValue);

  // ------------------------------------------------------------------
  // 2. TRANSACTIONS DASHBOARD (/dashboard/transactions) — Incoming & Outgoing
  // ------------------------------------------------------------------
  await clickNav(cdp, 'a[href="/dashboard/transactions"]', '/dashboard/transactions', 1500);
  const txIncomingH = await captureFull(cdp, 'tx-incoming.png');
  const txIncomingMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const tablist = document.querySelector('[role="tablist"]');
      const panel = document.querySelector('main section, main [class*="rounded-"][class*="border-line"]');
      const acceptBtns = Array.from(document.querySelectorAll('main button')).filter((b) => /^Accept$/i.test(b.textContent?.trim() ?? ''));
      // Find request row wrappers (direct children of the flex-col container inside panel)
      const listContainer = document.querySelector('main .flex.flex-col');
      const rows = listContainer ? Array.from(listContainer.children).map((el, idx) => ({
        index: idx,
        text: el.textContent?.trim().slice(0, 120) ?? '',
        hasAccept: Boolean(Array.from(el.querySelectorAll('button')).find((b) => /^Accept$/i.test(b.textContent?.trim() ?? ''))),
        acceptBtn: box(Array.from(el.querySelectorAll('button')).find((b) => /^Accept$/i.test(b.textContent?.trim() ?? ''))),
        ...box(el),
      })) : [];
      return {
        tablist: box(tablist),
        panel: box(panel),
        acceptBtn: box(acceptBtns[0] ?? null),
        rowCount: rows.length,
        rows,
      };
    })()
  `);
  console.log('Incoming tx rows:', txIncomingMeta.rowCount, txIncomingMeta.rows.map((r) => r.text.slice(0, 60)));

  // Switch to Outgoing tab
  await cdp.eval(`
    (() => {
      const tab = Array.from(document.querySelectorAll('[role="tab"]')).find((t) => /Outgoing/i.test(t.textContent ?? ''));
      if (tab) tab.click();
      return true;
    })()
  `);
  await sleep(1200);
  await waitPageReady(cdp, 600);
  const txOutgoingH = await captureFull(cdp, 'tx-outgoing.png');
  const txOutgoingMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const listContainer = document.querySelector('main .flex.flex-col');
      const rows = listContainer ? Array.from(listContainer.children).map((el, idx) => ({
        index: idx,
        text: el.textContent?.trim().slice(0, 120) ?? '',
        ...box(el),
      })) : [];
      return { rowCount: rows.length, rows };
    })()
  `);
  console.log('Outgoing tx rows:', txOutgoingMeta.rowCount, txOutgoingMeta.rows.map((r) => r.text.slice(0, 60)));
  layout.transactions = {
    incoming: { pageH: txIncomingH, ...txIncomingMeta },
    outgoing: { pageH: txOutgoingH, ...txOutgoingMeta },
  };

  // ------------------------------------------------------------------
  // 3. POST A LISTING (/post) — All 4 Modes (Sale / Rent / Exchange / Free)
  //    Never submitted! Pre-filled with realistic local sample text.
  // ------------------------------------------------------------------
  await clickNav(cdp, 'header a[href="/post"]', '/post', 1400);

  // Fill realistic common fields (title + description)
  await cdp.eval(`
    (() => {
      const setInput = (el, val) => {
        if (!el) return;
        const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const titleInput = document.querySelector('main input[maxlength="80"]');
      const descArea = document.querySelector('main textarea');
      setInput(titleInput, 'Handcrafted ceramic pour-over dripper');
      setInput(descArea, 'Lightly used V60 ceramic coffee dripper with wooden stand. Clean, no chips — great for morning filter brews.');
      return true;
    })()
  `);
  await sleep(300);

  const capturePostMode = async (modeValue, fileName, extraFillJs) => {
    await cdp.eval(`
      (() => {
        const selects = Array.from(document.querySelectorAll('main select'));
        const modeSelect = selects.find((s) => Array.from(s.options).some((o) => o.value === 'EXCHANGE'));
        if (modeSelect) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          setter.call(modeSelect, ${JSON.stringify(modeValue)});
          modeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return Boolean(modeSelect);
      })()
    `);
    await sleep(250);
    if (extraFillJs) {
      await cdp.eval(extraFillJs);
      await sleep(200);
    }
    const pageH = await captureFull(cdp, fileName);
    const meta = await cdp.eval(`
      (() => {
        const box = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
        };
        const card = document.querySelector('main .max-w-\\\\[720px\\\\]');
        const selects = Array.from(document.querySelectorAll('main select'));
        const modeSelect = selects.find((s) => Array.from(s.options).some((o) => o.value === 'EXCHANGE'));
        const dropzone = document.querySelector('main label input[type="file"]')?.closest('label');
        const gpsBox = Array.from(document.querySelectorAll('main div')).find((d) => d.textContent?.includes('Pickup neighbourhood') && d.className.includes('rounded-2xl'));
        const publishBtn = document.querySelector('main button[type="submit"]');
        return {
          card: box(card),
          modeSelect: box(modeSelect),
          dropzone: box(dropzone),
          gpsBox: box(gpsBox),
          publishBtn: box(publishBtn),
        };
      })()
    `);
    if (meta.card) {
      await captureClip(cdp, fileName.replace('.png', '-card.png'), meta.card, true);
    }
    console.log('Captured', fileName, pageH);
    return { pageH, ...meta };
  };

  const setNumInputJs = (selector, val) => `
    (() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (el) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(el, ${JSON.stringify(val)});
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return Boolean(el);
    })()
  `;

  const postSale = await capturePostMode('SALE', 'post-sale.png', setNumInputJs('main input[type="number"]', '145000'));
  const postRent = await capturePostMode(
    'RENT',
    'post-rent.png',
    `(() => {
      const nums = Array.from(document.querySelectorAll('main input[type="number"]'));
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      if (nums[0]) { setter.call(nums[0], '25000'); nums[0].dispatchEvent(new Event('input', { bubbles: true })); }
      if (nums[1]) { setter.call(nums[1], '7'); nums[1].dispatchEvent(new Event('input', { bubbles: true })); }
      return nums.length;
    })()`,
  );
  const postExchange = await capturePostMode(
    'EXCHANGE',
    'post-exchange.png',
    setNumInputJs('main input[placeholder*="plant" i]', 'Hardcover design book or indoor pothos plant'),
  );
  const postFree = await capturePostMode('FREE', 'post-free.png', null);

  layout.post = {
    sale: postSale,
    rent: postRent,
    exchange: postExchange,
    free: postFree,
  };

  // ------------------------------------------------------------------
  // 4. BROWSE (/browse) — Closest to me sort + 5 km radius
  // ------------------------------------------------------------------
  await clickNav(cdp, 'header a[href="/browse"]', '/browse', 1600);
  await cdp.eval(`
    (() => {
      const slider = document.querySelector('aside input[type="range"]');
      if (slider) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(slider, '5');
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const sortSel = document.querySelector('select[aria-label*="Sort" i], section select');
      if (sortSel) {
        const closestOpt = Array.from(sortSel.options).find((o) => /closest|distance|nearest/i.test(o.textContent ?? '') || /distance/i.test(o.value));
        if (closestOpt) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          setter.call(sortSel, closestOpt.value);
          sortSel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      return true;
    })()
  `);
  await sleep(1200);
  await waitPageReady(cdp, 700);
  const browseClosestH = await captureFull(cdp, 'browse-closest.png');
  const browseClosestMeta = await cdp.eval(`
    (() => {
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const banner = Array.from(document.querySelectorAll('section > div')).find((d) => d.textContent?.includes('Showing approximate distances'));
      const sortSel = document.querySelector('select[aria-label*="Sort" i], section select');
      const articles = Array.from(document.querySelectorAll('article')).filter((a) => a.querySelector('a[href^="/listings/"]'));
      return {
        banner: box(banner),
        bannerText: banner?.textContent?.trim() ?? '',
        sortSelect: box(sortSel),
        sortValue: sortSel?.options?.[sortSel.selectedIndex]?.textContent?.trim() ?? '',
        firstCard: box(articles[0] ?? null),
      };
    })()
  `);
  layout.browseClosest = { pageH: browseClosestH, ...browseClosestMeta };
  console.log('Captured browse-closest.png', browseClosestH, 'sort:', browseClosestMeta.sortValue);

  // ------------------------------------------------------------------
  // 5. CLEAN EXCHANGE MODAL on Burr Coffee Grinder (/listings/11111111-1111-4111-8111-111111111107)
  //    Pick a clean non-laptop item from the active items dropdown (never submit!)
  // ------------------------------------------------------------------
  await clickNav(cdp, 'a[href="/listings/11111111-1111-4111-8111-111111111107"]', '/listings/11111111', 1500);
  const openedModal = await cdp.eval(`
    (() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) => /Send a request/i.test(b.textContent ?? ''));
      if (!btn || btn.disabled) return false;
      btn.click();
      return true;
    })()
  `);
  if (openedModal) {
    await sleep(1100);
    const modalSelectInfo = await cdp.eval(`
      (() => {
        const sel = document.querySelector('[role="dialog"] select');
        const options = sel ? Array.from(sel.options).map((o) => ({ value: o.value, text: o.textContent?.trim() ?? '' })) : [];
        // Prefer a clean non-laptop item (desk lamp, bedside table, tote, catan, blanket, books)
        const clean =
          options.find((o) => o.value && !/laptop|asus|rog/i.test(o.text) && /lamp|table|catan|tote|blanket|book|plant/i.test(o.text)) ||
          options.find((o) => o.value && !/laptop|asus|rog/i.test(o.text)) ||
          options[1];
        if (sel && clean) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          setter.call(sel, clean.value);
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const ta = document.querySelector('[role="dialog"] textarea');
        if (ta) {
          const itemLabel = clean ? clean.text.replace(/\\s*\\([^)]*\\)\\s*$/, '') : 'my item';
          const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          setter.call(ta, 'Hi Raka! Would you like to swap for my ' + itemLabel + '? Happy to meet near Baciro this weekend.');
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
        return { options, chosen: clean };
      })()
    `);
    console.log('Exchange modal options:', JSON.stringify(modalSelectInfo));
    await sleep(350);
    await hideDevOverlays(cdp);
    await captureClip(cdp, 'listing-modal-clean.png', { x: 0, y: 0, w: 1920, h: 1080 });
    const modalBox = await cdp.eval(`
      (() => {
        const d = document.querySelector('[role="dialog"]');
        if (!d) return null;
        const r = d.getBoundingClientRect();
        const sendBtn = Array.from(d.querySelectorAll('button')).find((b) => /Send|Submit|Confirm/i.test(b.textContent ?? ''));
        const sr = sendBtn?.getBoundingClientRect();
        return {
          x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
          sendBtn: sr ? { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) } : null,
        };
      })()
    `);
    if (modalBox) {
      await captureClip(cdp, 'listing-modal-card-clean.png', modalBox, true);
    }
    layout.exchangeModal = { ...modalBox, chosenItem: modalSelectInfo.chosen?.text ?? '' };
  }

  fs.writeFileSync(LAYOUT_JSON, JSON.stringify(layout, null, 2));
  console.log('SUCCESS: Wrote walkthrough layout JSON:', LAYOUT_JSON);
} finally {
  try { cdp.close(); } catch {}
  try { proc.kill(); } catch {}
  await sleep(400);
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
