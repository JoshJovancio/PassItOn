// S6: product-card-progressive-assemble — Adapted directly from
// demos/ui-entrance/product-card-progressive-assemble/ProductCardProgressiveAssemble.tsx
// Uses PassItOn's real captured listing photo (listing-photo.png) and exact cobalt/mint/marigold
// tokens to showcase cash-free Bartering / Exchange: photo -> title -> pills -> price strikes into
// "Open to swap" -> desired trade note with marker highlight -> your offered item -> Send Request fill.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from '../lib/Polish';
import { Stage, alpha, springAt } from '../lib/Look';
import { FONT_MONO, FONT_SANS, FONT_SERIF, PASSITON, PASSITON_LIGHT_LOOK } from '../brand';

export const S6_SWAP_DEFAULTS = {
  eyebrow: 'KITCHEN & APPLIANCES · LIKE NEW · 3.7 KM AWAY',
  title: 'Burr coffee grinder',
  oldPrice: 'Rp 180.000',
  swapLabel: 'Open to swap',
  swapPill: 'NO CASH NEEDED',
  desiredLine1: 'Looking to swap for a ',
  desiredHighlight1: 'V60 ceramic dripper',
  desiredLine2: 'kettle, or ',
  desiredHighlight2: 'specialty coffee beans',
  offeredItem: 'Catan strategy board game (complete)',
  ctaText: 'Send exchange request',
  duration: 160,
};

export type S6SwapProps = Partial<typeof S6_SWAP_DEFAULTS>;

const L = PASSITON_LIGHT_LOOK;
const BLUE = PASSITON.primary;
const GOLD = PASSITON.accentYellow;

// Native 1920x1080 card geometry (matches ProductCardProgressiveAssemble.tsx)
const CW = 1520;
const CH = 840;
const CL = (1920 - CW) / 2;
const CT = (1080 - CH) / 2 + 4;
const PAD = 56;
const IMG = { x: PAD, y: PAD, w: 620, h: CH - PAD * 2 };
const COL = PAD + 620 + 60;
const COLW = CW - COL - PAD;

type Box = { x: number; y: number; w: number; h: number };
const F = {
  img: { box: { ...IMG }, at: 8 },
  title: { box: { x: COL, y: 58, w: COLW, h: 136 }, at: 20 },
  pills: { box: { x: COL, y: 214, w: 580, h: 52 }, at: 30 },
  price: { box: { x: COL, y: 290, w: COLW, h: 110 }, at: 42 },
  body: { box: { x: COL, y: 426, w: COLW, h: 130 }, at: 74 },
  offer: { box: { x: COL, y: 584, w: COLW, h: 92 }, at: 92 },
  cta: { box: { x: COL, y: 706, w: COLW, h: 68 }, at: 110 },
};
const ORDER: (keyof typeof F)[] = ['img', 'title', 'pills', 'price', 'body', 'offer', 'cta'];
const HOP = 6;
const LAND = 2;
const PRICE_DROP = 60;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

const cursorBox = (f: number): Box => {
  let prev = F[ORDER[0]].box as Box;
  for (let i = 0; i < ORDER.length; i++) {
    const cur = F[ORDER[i]];
    const t0 = cur.at - HOP;
    if (f < cur.at) {
      const k = i === 0 ? 1 : ramp(f, t0, HOP, EASE.swift);
      const b = cur.box as Box;
      return { x: mix(prev.x, b.x, k), y: mix(prev.y, b.y, k), w: mix(prev.w, b.w, k), h: mix(prev.h, b.h, k) };
    }
    prev = cur.box as Box;
  }
  return { ...prev };
};

const landP = (f: number, key: keyof typeof F, extra = 0) => ramp(f, F[key].at + LAND + extra, 14, EASE.snappy);
const rise = (p: number, dist = 18): React.CSSProperties => ({
  opacity: clamp01(p * 1.8),
  transform: `translateY(${((1 - p) * dist).toFixed(2)}px)`,
  filter: p < 0.98 ? `blur(${((1 - p) * 6).toFixed(2)}px)` : undefined,
});
const pop = (f: number, start: number): React.CSSProperties => {
  const s = springAt(f, start, { damping: 13, stiffness: 260 });
  return { opacity: clamp01((f - start) / 4), transform: `scale(${mix(0.4, 1, s).toFixed(4)})` };
};

const Skeleton: React.FC<{ box: Box; fade: number; rows?: number[]; radius?: number }> = ({ box, fade, rows = [1], radius = 12 }) =>
  fade >= 1 ? null : (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: 1 - fade, display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
      {rows.map((w, i) => (
        <div key={i} style={{ height: Math.min(28, (box.h - 12 * (rows.length - 1)) / rows.length), width: `${w * 100}%`, borderRadius: radius, background: PASSITON.surfaceSoft }} />
      ))}
    </div>
  );

export const S6BarterSwap: React.FC<S6SwapProps> = (rawProps) => {
  const {
    eyebrow,
    title,
    oldPrice,
    swapLabel,
    swapPill,
    desiredLine1,
    desiredHighlight1,
    desiredLine2,
    desiredHighlight2,
    offeredItem,
    ctaText,
  } = { ...S6_SWAP_DEFAULTS, ...rawProps };
  const frame = useCurrentFrame();

  const enter = ramp(frame, 0, 14, EASE.snappy);
  const push = 1 + 0.032 * ramp(frame, 0, 126, EASE.swift);

  const img = landP(frame, 'img');
  const titleP = landP(frame, 'title');
  const price = landP(frame, 'price');
  const offerP = landP(frame, 'offer');
  const cta = ramp(frame, F.cta.at + LAND, 12, EASE.out);

  // Price -> Open to swap semantic flip (6f window)
  const cut = ramp(frame, PRICE_DROP, 6, EASE.snappy);
  const strike = ramp(frame, PRICE_DROP, 5, EASE.out);
  const swapSpring = springAt(frame, PRICE_DROP + 1, { damping: 14, stiffness: 240 });
  const chip = ramp(frame, PRICE_DROP + 7, 10, EASE.snappy);

  // Focus reticle cursor
  const cb = cursorBox(frame);
  const cursorIn = ramp(frame, 2, 6, EASE.out);
  const cursorOut = ramp(frame, F.cta.at + 8, 8, EASE.exit);
  const cursorOp = cursorIn * (1 - cursorOut);
  const pad = 12 * (1 - cursorOut);

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden', fontFamily: FONT_SANS }}>
      <Stage look={L} keyLight={{ x: 0.28, y: 0.06 }} fill={{ x: 0.85, y: 0.92 }} vignette={0.18} />
      <div
        style={{
          position: 'absolute',
          left: 1080,
          top: 480,
          width: 920,
          height: 700,
          background: `radial-gradient(closest-side, ${alpha(PASSITON.surface, 0.45)}, ${alpha(PASSITON.surface, 0)})`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: CL,
          top: CT,
          width: CW,
          height: CH,
          transform: `translateY(${((1 - enter) * 28).toFixed(2)}px) scale(${(mix(0.96, 1, enter) * push).toFixed(5)})`,
          transformOrigin: '50% 54%',
          opacity: clamp01(enter * 1.6),
        }}
      >
        {/* Main PassItOn Card Surface */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 34,
            background: PASSITON.paper,
            boxShadow: `inset 0 1px 0 #ffffff, 0 0 0 1.5px ${PASSITON.line}, 0 4px 10px ${alpha(PASSITON.ink, 0.06)}, 0 40px 90px -20px ${alpha(PASSITON.ink, 0.22)}`,
          }}
        />

        {/* Skeleton placeholders fade out as each field lands */}
        <Skeleton box={{ x: COL, y: 58, w: 320, h: 24 }} fade={titleP} />
        <Skeleton box={{ x: COL, y: 98, w: 560, h: 86 }} fade={titleP} rows={[0.9]} radius={16} />
        <Skeleton box={F.pills.box} fade={landP(frame, 'pills')} rows={[0.68]} radius={26} />
        <Skeleton box={F.price.box} fade={price} rows={[0.5]} radius={16} />
        <Skeleton box={F.body.box} fade={landP(frame, 'body')} rows={[0.92, 0.78]} />
        <Skeleton box={F.offer.box} fade={offerP} rows={[0.96]} radius={18} />
        <Skeleton box={F.cta.box} fade={cta} rows={[1]} radius={34} />

        {/* Real captured PassItOn photo (listing-photo.png) */}
        <div
          style={{
            position: 'absolute',
            left: IMG.x,
            top: IMG.y,
            width: IMG.w,
            height: IMG.h,
            borderRadius: 24,
            overflow: 'hidden',
            background: PASSITON.surface,
            border: `1.5px solid ${PASSITON.line}`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: clamp01(img * 1.5),
              transform: `scale(${mix(1.08, 1, ramp(frame, 10, 42, EASE.out)).toFixed(4)})`,
              filter: img < 0.98 ? `blur(${((1 - img) * 10).toFixed(2)}px)` : undefined,
            }}
          >
            <Img src={staticFile('textures/live/listing-photo.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          {/* Live neighbourhood chip on photo */}
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: 24,
              padding: '10px 20px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.94)',
              border: `1px solid ${PASSITON.line}`,
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 700,
              color: PASSITON.ink,
              opacity: img,
              boxShadow: '0 6px 18px rgba(25,36,78,0.12)',
            }}
          >
            Raka Wijaya · Baciro area
          </div>
        </div>

        {/* Eyebrow + DM Serif Display Title */}
        <div style={{ position: 'absolute', left: COL, top: 58, fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: PASSITON.ink2, ...rise(titleP, 10) }}>
          {eyebrow}
        </div>
        <div
          style={{
            position: 'absolute',
            left: COL,
            top: 94,
            fontFamily: FONT_SERIF,
            fontSize: 82,
            fontWeight: 400,
            lineHeight: 1.05,
            color: PASSITON.ink,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
            ...rise(landP(frame, 'title', 2), 22),
          }}
        >
          {title}
        </div>

        {/* Status pills: Exchange, Like new, Local handoff */}
        <div style={{ position: 'absolute', left: COL, top: F.pills.box.y, display: 'flex', gap: 12 }}>
          {[
            { label: 'Exchange', bg: PASSITON.tagExchangeBg, color: BLUE, border: alpha(BLUE, 0.25) },
            { label: 'Like new', bg: PASSITON.surfaceSoft, color: PASSITON.ink, border: PASSITON.line },
            { label: 'Local handoff', bg: PASSITON.paper, color: PASSITON.ink2, border: PASSITON.line },
          ].map((p, i) => (
            <div
              key={p.label}
              style={{
                fontFamily: FONT_SANS,
                fontSize: 26,
                fontWeight: 700,
                color: p.color,
                padding: '10px 22px',
                borderRadius: 999,
                background: p.bg,
                boxShadow: `inset 0 0 0 1.5px ${p.border}`,
                transformOrigin: 'left center',
                ...pop(frame, F.pills.at + LAND + i * 3),
              }}
            >
              {p.label}
            </div>
          ))}
        </div>

        {/* Price -> Open to swap flip */}
        <div style={{ position: 'absolute', left: COL, top: F.price.box.y, height: 110, width: COLW, ...rise(price, 16) }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              bottom: 10,
              fontFamily: FONT_SANS,
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: cut > 0.5 ? PASSITON.ink3 : PASSITON.ink,
              transform: `scale(${mix(1, 0.44, cut).toFixed(4)})`,
              transformOrigin: '0% 88%',
              whiteSpace: 'nowrap',
            }}
          >
            {oldPrice}
            <span
              style={{
                position: 'absolute',
                left: -6,
                right: -6,
                top: '50%',
                height: 7,
                borderRadius: 4,
                background: PASSITON.ink3,
                transform: `scaleX(${strike.toFixed(4)})`,
                transformOrigin: 'left center',
              }}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 162,
              bottom: 12,
              fontFamily: FONT_SERIF,
              fontSize: 62,
              fontWeight: 400,
              letterSpacing: '-0.02em',
              color: BLUE,
              whiteSpace: 'nowrap',
              opacity: clamp01((frame - PRICE_DROP - 1) / 3),
              transform: `scale(${mix(1.18, 1, swapSpring).toFixed(4)})`,
              transformOrigin: '0% 80%',
            }}
          >
            {swapLabel}
          </div>

          <div
            style={{
              position: 'absolute',
              left: 520,
              top: 30,
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 800,
              color: PASSITON.ink,
              background: PASSITON.accentYellowSoft,
              boxShadow: `inset 0 0 0 1.5px ${GOLD}`,
              padding: '8px 16px',
              borderRadius: 999,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
              opacity: chip,
              transform: `translateX(${((1 - chip) * -14).toFixed(2)}px)`,
            }}
          >
            {swapPill}
          </div>
        </div>

        {/* Desired swap terms with marigold marker highlight sweep */}
        <div
          style={{
            position: 'absolute',
            left: COL,
            top: F.body.box.y,
            width: COLW,
            fontFamily: FONT_SANS,
            fontSize: 32,
            fontWeight: 500,
            lineHeight: '50px',
            color: PASSITON.ink2,
          }}
        >
          <div style={{ whiteSpace: 'nowrap', ...rise(landP(frame, 'body', 0), 14) }}>
            <span>{desiredLine1}</span>
            <span style={{ position: 'relative', display: 'inline-block' }}>
              <span
                style={{
                  position: 'absolute',
                  left: -4,
                  right: -4,
                  top: 6,
                  bottom: 4,
                  borderRadius: '6px 8px 6px 4px',
                  background: alpha(GOLD, 0.28),
                  transform: `scaleX(${ramp(frame, 84, 6, EASE.out).toFixed(4)})`,
                  transformOrigin: 'left center',
                }}
              />
              <span style={{ position: 'relative', color: PASSITON.ink, fontWeight: 700 }}>{desiredHighlight1}</span>
            </span>
            <span>,</span>
          </div>
          <div style={{ whiteSpace: 'nowrap', ...rise(landP(frame, 'body', 4), 14) }}>
            <span>{desiredLine2}</span>
            <span style={{ position: 'relative', display: 'inline-block' }}>
              <span
                style={{
                  position: 'absolute',
                  left: -4,
                  right: -4,
                  top: 6,
                  bottom: 4,
                  borderRadius: '6px 8px 6px 4px',
                  background: alpha(PASSITON.surface, 0.78),
                  transform: `scaleX(${ramp(frame, 88, 6, EASE.out).toFixed(4)})`,
                  transformOrigin: 'left center',
                }}
              />
              <span style={{ position: 'relative', color: PASSITON.ink, fontWeight: 700 }}>{desiredHighlight2}</span>
            </span>
            <span>.</span>
          </div>
        </div>

        {/* Your offered item row (from PassItOn Exchange Request Modal) */}
        <div
          style={{
            position: 'absolute',
            left: COL,
            top: F.offer.box.y,
            width: COLW,
            height: F.offer.box.h,
            borderRadius: 20,
            background: PASSITON.surfaceSoft,
            border: `1.5px solid ${PASSITON.line}`,
            padding: '14px 24px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            ...rise(offerP, 14),
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: '0.1em', color: BLUE, textTransform: 'uppercase' }}>
            YOUR OFFERED LISTING
          </span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PASSITON.ink, marginTop: 2 }}>
            {offeredItem}
          </span>
        </div>

        {/* CTA Button: cobalt fill left -> right */}
        <div
          style={{
            position: 'absolute',
            left: F.cta.box.x,
            top: F.cta.box.y,
            width: F.cta.box.w,
            height: F.cta.box.h,
            borderRadius: 999,
            overflow: 'hidden',
            opacity: clamp01(cta * 4),
          }}
        >
          <div style={{ position: 'absolute', inset: 0, background: BLUE, transform: `scaleX(${cta.toFixed(4)})`, transformOrigin: 'left center' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              fontFamily: FONT_SANS,
              fontSize: 30,
              fontWeight: 700,
              color: '#ffffff',
              opacity: ramp(frame, F.cta.at + 8, 8, EASE.out),
            }}
          >
            <span>{ctaText}</span>
            <span style={{ color: PASSITON.surface }}>↗</span>
          </div>
        </div>

        {/* Leading Cobalt Focus Reticle (single hero light accent per Q4) */}
        {cursorOp > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              left: cb.x - pad,
              top: cb.y - pad,
              width: cb.w + pad * 2,
              height: cb.h + pad * 2,
              borderRadius: 24,
              border: `2.5px solid ${BLUE}`,
              background: alpha(BLUE, 0.04),
              opacity: cursorOp,
              boxShadow: `0 0 0 6px ${alpha(BLUE, 0.09)}, 0 10px 28px ${alpha(BLUE, 0.16)}`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 18,
                top: -17,
                height: 32,
                padding: '0 14px',
                borderRadius: 999,
                background: BLUE,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: '0.14em',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 4, background: GOLD, opacity: 0.65 + 0.35 * Math.sin(frame / 3) }} />
              EXCHANGE
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
