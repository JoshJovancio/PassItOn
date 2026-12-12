// W12: segmented-thumb-hero — Adapted directly from
// demos/interaction/segmented-thumb-hero/SegmentedThumbHero.tsx
// Tactile PassItOn 4-mode segmented control (Sale -> Rent -> Exchange -> Free) with strict 8f
// elastic lead/trail thumb stretch + SpeedBlur + click ripples + icon spring pop, paired live
// with the real captured /post listing cards morphing conditional fields, then scrolling smoothly
// down to Photos dropzone, Pickup neighbourhood ("Sariharjo, Sleman Regency"), and Publish listing.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop, EASE, SpeedBlur, mix, ramp, velocity } from '../../lib/Polish';
import { alpha, springAt } from '../../lib/Look';
import { FONT_SANS, PASSITON } from '../../brand';
import { WalkthroughCaption } from '../WalkthroughCaption';

export const W12_POST_DURATION = 255; // 8.5s @30fps

type ModeIdx = 0 | 1 | 2 | 3;

const MODES: {
  id: string;
  label: string;
  file: string;
  cardH: number;
  accent: string;
  fieldHint: string;
}[] = [
  { id: 'sale', label: 'Sale', file: 'post-sale-card.png', cardH: 949, accent: PASSITON.primary, fieldHint: 'Price (IDR)' },
  { id: 'rent', label: 'Rent', file: 'post-rent-card.png', cardH: 1031, accent: '#c27006', fieldHint: 'Price/day & Max days' },
  { id: 'exchange', label: 'Exchange', file: 'post-exchange-card.png', cardH: 1031, accent: '#1565c0', fieldHint: 'Desired swap item' },
  { id: 'free', label: 'Free', file: 'post-free-card.png', cardH: 949, accent: '#0f766e', fieldHint: 'Free giveaway' },
];

// Segmented control geometry (large hero pill positioned cleanly above the live /post card)
const CW = 1120;
const CH = 116;
const PAD = 10;
const SEGW = (CW - PAD * 2) / 4; // 275px per segment
const TH = CH - PAD * 2; // 96px thumb height
const CTRL_LEFT = (1920 - CW) / 2; // 400
const CTRL_TOP = 54;

// Mode switch click & strict 8f thumb-slide beats
const CLICKS = [42, 88, 134]; // click Rent @42, Exchange @88, Free @134
const SLIDE_DELAY = 3; // thumb starts 3f after click press
const SLIDE_DUR = 8; // strict 8f ease-out thumb glide per segmented-thumb-hero.md!
const SCROLL_START = 166;
const SCROLL_END = 198;
const PUBLISH_CLICK = 216;

const clampOpt = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const lerpHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

// Crisp icon per mode (springs in when segment activates)
const ModeGlyph: React.FC<{ idx: number; color: string }> = ({ idx, color }) => {
  const p = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg width={32} height={32} viewBox="0 0 24 24" style={{ display: 'block' }}>
      {idx === 0 && (
        <>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" {...p} />
          <circle cx="7" cy="7" r="1.4" fill={color} stroke="none" />
        </>
      )}
      {idx === 1 && (
        <>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" {...p} />
          <path d="M8 3v4M16 3v4M3.5 10.5h17" {...p} />
        </>
      )}
      {idx === 2 && (
        <>
          <path d="M7 16l-4-4 4-4M3 12h15M17 8l4 4-4 4M21 12H6" {...p} />
        </>
      )}
      {idx === 3 && (
        <>
          <rect x="3.5" y="8.5" width="17" height="4" rx="1" {...p} />
          <path d="M12 8.5v12M5 12.5v6.5a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" {...p} />
          <path d="M12 8.5H8.5a2.2 2.2 0 1 1 0-4.4C11 4.1 12 8.5 12 8.5zM12 8.5h3.5a2.2 2.2 0 1 0 0-4.4C13 4.1 12 8.5 12 8.5z" {...p} />
        </>
      )}
    </svg>
  );
};

// Large outlined arrow cursor matching SegmentedThumbHero.tsx
const HeroCursor: React.FC<{ x: number; y: number; press: number; opacity: number }> = ({ x, y, press, opacity }) => (
  <svg
    width={68}
    height={78}
    viewBox="0 0 26 30"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      opacity,
      transform: `scale(${(1 - press * 0.14).toFixed(3)})`,
      transformOrigin: '15% 10%',
      filter: `drop-shadow(0 ${2 - press}px ${3 - press}px rgba(25,36,78,0.26)) drop-shadow(0 ${10 - press * 5}px ${16 - press * 5}px rgba(25,36,78,0.22))`,
      pointerEvents: 'none',
      zIndex: 45,
    }}
  >
    <path
      d="M4 2 L4 24 L9.5 18.5 L13 27 L16.8 25.4 L13.3 17 L21 17 Z"
      fill="#ffffff"
      stroke={PASSITON.ink}
      strokeWidth={1.7}
      strokeLinejoin="round"
    />
  </svg>
);

// Elastic thumb position helper across 3 sequential 8f hops (0 -> 1 -> 2 -> 3)
const segPosAt = (f: number, ease: (x: number) => number) => {
  let pos = 0;
  for (let i = 0; i < CLICKS.length; i++) {
    const s0 = CLICKS[i] + SLIDE_DELAY;
    const s1 = s0 + SLIDE_DUR;
    const u = interpolate(f, [s0, s1], [0, 1], { ...clampOpt, easing: ease });
    const settle =
      f < s1 ? 0 : 0.025 * Math.sin(Math.min(1, (f - s1) / 6) * Math.PI) * (1 - Math.min(1, (f - s1) / 6));
    pos += u + settle;
  }
  return pos;
};

export const W12PostListingModes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Float-in spring for segmented control + form card
  const floatT = spring({ frame, fps, config: { damping: 14, stiffness: 130, mass: 0.9 } });
  const ctrlY = interpolate(floatT, [0, 1], [110, 0]);

  // Elastic thumb lead (poly 4) & trail (quad) for tactile stretch during each 8f hop!
  const leadPos = segPosAt(frame, Easing.out(Easing.poly(4)));
  const trailPos = segPosAt(frame, Easing.out(Easing.quad));
  const thumbL = PAD + Math.min(leadPos, trailPos) * SEGW;
  const thumbR = PAD + SEGW + Math.max(leadPos, trailPos) * SEGW;
  const thumbV = velocity((f) => PAD + segPosAt(f, Easing.out(Easing.cubic)) * SEGW, frame);
  const smoothPos = segPosAt(frame, Easing.out(Easing.cubic));

  // Active mode index (switches cleanly at midpoint of each 8f slide)
  const activeIdx: ModeIdx =
    frame < CLICKS[0] + SLIDE_DELAY + 4
      ? 0
      : frame < CLICKS[1] + SLIDE_DELAY + 4
        ? 1
        : frame < CLICKS[2] + SLIDE_DELAY + 4
          ? 2
          : 3;

  // Real /post card viewport geometry (centered cleanly below hero segmented control)
  const CARD_VIEW_W = 860;
  const CARD_VIEW_H = 716;
  const CARD_LEFT = (1920 - CARD_VIEW_W) / 2; // 530
  const CARD_TOP = 198;
  const CARD_SCALE = CARD_VIEW_W / 720; // 1.1944x

  // Scroll inside the real /post card: top shows Title + Mode + Conditional Fields;
  // at f166..f198 scrolls smoothly down to Photos dropzone + Pickup neighbourhood + Publish listing!
  const scrollT = ramp(frame, SCROLL_START, SCROLL_END - SCROLL_START, EASE.smooth);
  const currentCard = MODES[activeIdx];
  const maxScroll = currentCard.cardH * CARD_SCALE - CARD_VIEW_H;
  // Keep top area framed at y = -185 (so "Item name", "How do you want to pass it on?", and conditional fields are front & center)
  const scrollY = mix(178, maxScroll, scrollT);

  // Publish button screen coordinates inside the scrolled Free card (card bottom-right)
  const pubScrX = CARD_LEFT + (1155 - 600 + 64) * CARD_SCALE;
  const pubScrY = CARD_TOP + (1065 - 196 + 22) * CARD_SCALE - scrollY;

  // Segment click center targets (screen coords)
  const segCenter = (i: number) => ({
    x: CTRL_LEFT + PAD + i * SEGW + SEGW * 0.52,
    y: CTRL_TOP + CH * 0.56,
  });

  // Cursor path: enters from bottom-right -> Rent (42) -> Exchange (88) -> Free (134) -> Publish listing (216)
  const curPt = (() => {
    const pOff = { x: 1860, y: 880 };
    const p1 = segCenter(1);
    const p2 = segCenter(2);
    const p3 = segCenter(3);
    const pPub = { x: pubScrX, y: pubScrY };

    if (frame < 58) {
      const u = ramp(frame, 14, 24, EASE.out);
      return { x: mix(pOff.x, p1.x, u), y: mix(pOff.y, p1.y, u) };
    }
    if (frame < 104) {
      const u = ramp(frame, 64, 20, EASE.swift);
      return { x: mix(p1.x, p2.x, u), y: mix(p1.y, p2.y, u) - Math.sin(Math.PI * u) * 26 };
    }
    if (frame < 178) {
      const u = ramp(frame, 110, 20, EASE.swift);
      return { x: mix(p2.x, p3.x, u), y: mix(p2.y, p3.y, u) - Math.sin(Math.PI * u) * 26 };
    }
    const u = ramp(frame, 184, 26, EASE.swift);
    return { x: mix(p3.x, pPub.x, u), y: mix(p3.y, pPub.y, u) + Math.sin(Math.PI * u) * 40 };
  })();

  const allClicks = [...CLICKS, PUBLISH_CLICK];
  let press = 0;
  let rippleT = -1;
  let ripplePt = curPt;
  for (let i = 0; i < allClicks.length; i++) {
    const cf = allClicks[i];
    const pf = frame - cf;
    if (pf >= 0 && pf <= 7) {
      press = Math.max(press, interpolate(pf, [0, 3, 7], [0, 1, 0], clampOpt));
    }
    if (pf >= 0 && pf < 13) {
      rippleT = pf / 13;
      ripplePt = i < 3 ? segCenter(i + 1) : { x: pubScrX, y: pubScrY };
    }
  }

  // Highlight pulse on the conditional field zone right after each mode switch
  const modePulse = CLICKS.reduce((acc, cf) => {
    const p = interpolate(frame, [cf + 8, cf + 16, cf + 34], [0, 1, 0], clampOpt);
    return Math.max(acc, p);
  }, 0);

  // Highlight photos dropzone + pickup neighbourhood after scrolling down
  const lowerGlow = interpolate(frame, [SCROLL_END - 4, SCROLL_END + 8, PUBLISH_CLICK - 4], [0, 1, 0.5], clampOpt);
  const pubToast = frame < PUBLISH_CLICK + 2 ? 0 : springAt(frame, PUBLISH_CLICK + 2, { damping: 14, stiffness: 210 });

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON.paper, overflow: 'hidden' }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.25 }} accent={PASSITON.surface} grain={0.035} vignette={0.1} />

      {/* HERO SEGMENTED CONTROL (Recessed track + Elastic convex white thumb) */}
      <div
        style={{
          position: 'absolute',
          left: CTRL_LEFT,
          top: CTRL_TOP,
          width: CW,
          height: CH,
          borderRadius: CH / 2,
          background: 'linear-gradient(180deg, #dcece9 0%, #e8f4f3 100%)',
          border: '1.5px solid rgba(25, 36, 78, 0.10)',
          boxShadow: [
            'inset 0 2px 6px rgba(25, 36, 78, 0.08)',
            'inset 0 -1px 0 rgba(255, 255, 255, 0.85)',
            `0 ${mix(24, 12, floatT).toFixed(1)}px ${mix(60, 32, floatT).toFixed(1)}px -14px rgba(25, 36, 78, ${mix(0.24, 0.14, floatT).toFixed(3)})`,
          ].join(', '),
          transform: `translateY(${ctrlY.toFixed(1)}px)`,
          opacity: Math.min(1, floatT * 1.6),
          display: 'flex',
          alignItems: 'center',
          padding: PAD,
          boxSizing: 'border-box',
          zIndex: 10,
        }}
      >
        {/* Elastic convex white thumb with directional SpeedBlur */}
        <SpeedBlur vx={thumbV} amount={0.07} max={8} style={{ zIndex: 1 }}>
          <div
            style={{
              position: 'absolute',
              left: thumbL,
              top: PAD,
              width: thumbR - thumbL,
              height: TH,
              borderRadius: TH / 2,
              background: 'linear-gradient(180deg, #ffffff 0%, #fafcfd 100%)',
              boxShadow:
                'inset 0 1.5px 0 rgba(255,255,255,1), 0 0 0 1.5px rgba(37,60,150,0.10), 0 2px 6px rgba(25,36,78,0.08), 0 10px 24px -6px rgba(25,36,78,0.22)',
            }}
          />
        </SpeedBlur>

        {/* 4 Mode Segment Labels with continuous color transition & icon pop */}
        {MODES.map((m, i) => {
          const dist = Math.abs(smoothPos - i);
          const activeAmt = Math.max(0, 1 - dist * 1.35);
          const popStart = i === 0 ? 4 : CLICKS[i - 1] + SLIDE_DELAY + SLIDE_DUR;
          const iconPop =
            activeIdx === i
              ? spring({ frame: Math.max(0, frame - popStart), fps, config: { damping: 11, stiffness: 230, mass: 0.65 } })
              : 0;
          return (
            <div
              key={m.id}
              style={{
                width: SEGW,
                height: TH,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                position: 'relative',
                zIndex: 2,
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 38,
                letterSpacing: '-0.02em',
                color: lerpHex('#66748e', m.accent, activeAmt),
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  transform: `scale(${iconPop.toFixed(3)})`,
                  width: iconPop < 0.05 ? 0 : 34,
                  overflow: 'visible',
                }}
              >
                <ModeGlyph idx={i} color={m.accent} />
              </span>
              <span>{m.label}</span>
            </div>
          );
        })}
      </div>

      {/* REAL /post FORM CARD VIEWPORT (morphs live across all 4 captured mode cards) */}
      <div
        style={{
          position: 'absolute',
          left: CARD_LEFT,
          top: CARD_TOP,
          width: CARD_VIEW_W,
          height: CARD_VIEW_H,
          borderRadius: 28,
          overflow: 'hidden',
          background: PASSITON.paper,
          border: `2px solid ${PASSITON.line}`,
          boxShadow: `0 28px 80px -16px rgba(25, 36, 78, 0.22), 0 6px 18px rgba(25, 36, 78, 0.08)`,
          transform: `translateY(${(ctrlY * 0.6).toFixed(1)}px)`,
          opacity: Math.min(1, floatT * 1.5),
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: CARD_VIEW_W,
            height: currentCard.cardH * CARD_SCALE,
            transform: `translateY(${(-scrollY).toFixed(2)}px)`,
          }}
        >
          <Img
            src={staticFile(`textures/walkthrough/${currentCard.file}`)}
            style={{ width: CARD_VIEW_W, height: currentCard.cardH * CARD_SCALE, display: 'block' }}
          />

          {/* Conditional field glow pulse when switching Sale -> Rent -> Exchange -> Free */}
          {modePulse > 0.02 ? (
            <div
              style={{
                position: 'absolute',
                left: 30 * CARD_SCALE,
                top: 306 * CARD_SCALE,
                width: 660 * CARD_SCALE,
                height: (activeIdx === 1 || activeIdx === 2 ? 174 : 98) * CARD_SCALE,
                borderRadius: 18,
                border: `3px solid ${currentCard.accent}`,
                boxShadow: `0 0 24px ${alpha(currentCard.accent, 0.34 * modePulse)}`,
                background: alpha(currentCard.accent, 0.04 * modePulse),
                opacity: modePulse,
                pointerEvents: 'none',
              }}
            />
          ) : null}

          {/* Photos + Pickup neighbourhood highlight after smooth scroll-down */}
          {lowerGlow > 0.02 ? (
            <div
              style={{
                position: 'absolute',
                left: 34 * CARD_SCALE,
                top: 554 * CARD_SCALE,
                width: 652 * CARD_SCALE,
                height: 274 * CARD_SCALE,
                borderRadius: 20,
                border: `3px solid ${PASSITON.primary}`,
                boxShadow: `0 0 24px ${alpha(PASSITON.primary, 0.24 * lowerGlow)}`,
                opacity: lowerGlow,
                pointerEvents: 'none',
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Published confirmation toast anchored cleanly in right margin (zero overlap with form copy) */}
      {pubToast > 0.02 ? (
        <div
          style={{
            position: 'absolute',
            right: 44,
            top: 214,
            width: 446,
            transform: `translateY(${((1 - pubToast) * -22).toFixed(1)}px) scale(${(0.94 + 0.06 * pubToast).toFixed(3)})`,
            padding: '18px 26px',
            borderRadius: 22,
            background: '#0f766e',
            color: '#ffffff',
            border: '2px solid #99e2d8',
            boxShadow: '0 22px 54px rgba(10, 42, 38, 0.34)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONT_SANS,
            fontSize: 28,
            fontWeight: 700,
            lineHeight: 1.25,
            opacity: Math.min(1, pubToast * 1.5),
            zIndex: 35,
          }}
        >
          <span style={{ fontSize: 32, flexShrink: 0 }}>✓</span>
          <span>Published to Sariharjo, Sleman Regency!</span>
        </div>
      ) : null}

      {/* Screen-space click ripple locked to tip */}
      {rippleT >= 0 && rippleT < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: ripplePt.x - 95 * rippleT,
            top: ripplePt.y - 95 * rippleT,
            width: 190 * rippleT,
            height: 190 * rippleT,
            borderRadius: '50%',
            border: `3.5px solid ${PASSITON.primary}`,
            background: 'radial-gradient(circle, rgba(37,60,150,0) 50%, rgba(37,60,150,0.14) 100%)',
            opacity: (1 - rippleT) * 0.92,
            pointerEvents: 'none',
            zIndex: 42,
          }}
        />
      ) : null}

      <HeroCursor x={curPt.x - 10} y={curPt.y - 5} press={press} opacity={ramp(frame, 12, 8, EASE.out)} />

      <WalkthroughCaption
        frame={frame}
        segments={[
          { step: 'STEP 3', text: 'Choose Sale, Rent, Swap, or Free', from: 8, to: 164 },
          { step: 'STEP 3', text: 'Add photos & auto-tag your area', from: 170, to: 248 },
        ]}
      />
    </AbsoluteFill>
  );
};
