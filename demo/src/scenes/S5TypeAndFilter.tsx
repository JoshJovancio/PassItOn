// S5: type-and-filter — Adapted directly from demos/interaction/type-and-filter/TypeAndFilter.tsx
// Preserves zoomed-in unhurried human typing (3f/char, R3) + Exchange pill toggle -> pull-out to full
// /browse panorama -> staggered non-target card departure -> target listing (Manual stainless burr coffee grinder)
// smoothly sliding into real row-1 slot #1 (Q9) with SpeedBlur -> cursor glide + double marigold ripple -> push-in handoff.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { PageCam2D, type CamKey2D } from '../lib/PageCam2D';
import { EASE, SpeedBlur, ramp, velocity } from '../lib/Polish';
import { FONT_SANS, PASSITON } from '../brand';
import layout from '../live-layout.json';

export const S5_FILTER_DEFAULTS = {
  query: 'coffee',
  caption: 'Filter by radius. Swap without cash.',
  duration: 135,
};

export type S5FilterProps = Partial<typeof S5_FILTER_DEFAULTS>;

const PAGE_H = layout.browse.pageH;
const SEARCH = layout.browse.searchBox; // { x: 392, y: 291, w: 1136, h: 54 }
const INPUT = layout.browse.searchInput; // { x: 433, y: 302, w: 1015, h: 32 }
const EXCHANGE_BTN = layout.browse.exchangeBtn; // { x: 413, y: 596, w: 77, h: 31 }

// All 8 real /browse slots; replace slot 0 broken image cleanly with browse-card8
const CLEAN_FALLBACK = 'browse-card8.png';
const CARDS = layout.browse.cards.map((c) => ({
  ...c,
  file: c.imgOk ? c.file : CLEAN_FALLBACK,
}));

// Target Exchange card: Manual stainless burr coffee grinder (index 4 -> x=660, y=778)
const TARGET_IDX = CARDS.findIndex((c) => /coffee/i.test(c.title));
const TARGET = CARDS[TARGET_IDX >= 0 ? TARGET_IDX : 4];
const SLOT_ONE = { x: CARDS[0].x, y: CARDS[0].y }; // exact row-1 col-1 real layout slot (660, 479)
const CLICK_C = { x: SLOT_ONE.x + TARGET.w / 2, y: SLOT_ONE.y + TARGET.h * 0.45 };

const LEAVE_RANK = new Map<number, number>();
CARDS.forEach((_, i) => {
  if (i !== TARGET_IDX) LEAVE_RANK.set(i, LEAVE_RANK.size);
});

// Timing (135f = 4.5s — generous human pace per R3)
const TYPE_START = 14; // "coffee" (6 chars @ 3f/char = 18f -> finishes at f32)
const EXCH_CLICK = 48; // Exchange filter pill clicked
const FILTER_START = 60; // 12f breath after click -> non-target cards fade & target glides to slot 1
const CARD_CLICK = 104; // cursor clicks settled target card -> double ripple -> push-in 104..135f

const CAM_KEYS: CamKey2D[] = [
  { frame: 0, cx: 700, cy: 380, zoom: 1.85 },
  { frame: 44, cx: 660, cy: 430, zoom: 1.75 },
  { frame: 62, cx: 960, cy: 560, zoom: 1.04 },
  { frame: 102, cx: 960, cy: 560, zoom: 1.04 },
  { frame: 135, cx: CLICK_C.x, cy: CLICK_C.y, zoom: 2.35 },
];

const CAM_EASE = Easing.bezier(0.33, 0, 0.15, 1);
const camZoom = (f: number) => {
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i];
    const b = CAM_KEYS[i + 1];
    if (f >= a.frame && f <= b.frame) {
      const t = interpolate(f, [a.frame, b.frame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: CAM_EASE });
      return a.zoom + (b.zoom - a.zoom) * t;
    }
  }
  return f < CAM_KEYS[0].frame ? CAM_KEYS[0].zoom : CAM_KEYS[CAM_KEYS.length - 1].zoom;
};

// Pointer glides first to Exchange pill (34..47f), then arcs to settled coffee grinder card (74..102f)
const EXCH_C = { x: EXCHANGE_BTN.x + EXCHANGE_BTN.w / 2, y: EXCHANGE_BTN.y + EXCHANGE_BTN.h / 2 };
const ptrAt = (f: number) => {
  if (f < 72) {
    const t = interpolate(f, [34, 47], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.2, 1) });
    return {
      x: interpolate(t, [0, 1], [620, EXCH_C.x]),
      y: interpolate(t, [0, 1], [340, EXCH_C.y]) + Math.sin(t * Math.PI) * 32,
    };
  }
  const t = interpolate(f, [74, 101], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.2, 1) });
  return {
    x: EXCH_C.x + (CLICK_C.x - EXCH_C.x) * t,
    y: EXCH_C.y + (CLICK_C.y - EXCH_C.y) * t - Math.sin(t * Math.PI) * 52,
  };
};

export const S5TypeAndFilter: React.FC<S5FilterProps> = (rawProps) => {
  const { query, caption } = { ...S5_FILTER_DEFAULTS, ...rawProps };
  const frame = useCurrentFrame();

  const typedCount = frame < TYPE_START ? 0 : Math.min(query.length, Math.floor((frame - TYPE_START) / 3) + 1);
  const typeEnd = TYPE_START + query.length * 3;
  const caretOn =
    frame >= TYPE_START - 2 &&
    frame <= CARD_CLICK + 4 &&
    (frame <= typeEnd + 4 || Math.floor((frame - typeEnd) / 8) % 2 === 0);

  const focus = interpolate(frame, [TYPE_START - 6, TYPE_START - 2, EXCH_CLICK, EXCH_CLICK + 8], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exchangeActive = frame >= EXCH_CLICK;

  const ptr = ptrAt(frame);
  const ptrO = interpolate(frame, [30, 35, 110, 118], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const press1 = interpolate(frame, [EXCH_CLICK - 1, EXCH_CLICK + 1, EXCH_CLICK + 5], [1, 0.85, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const press2 = interpolate(frame, [CARD_CLICK - 1, CARD_CLICK + 1, CARD_CLICK + 5], [1, 0.85, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ptrScale = (1 / camZoom(frame)) * press1 * press2;

  const slideAt = (f: number) =>
    interpolate(f, [FILTER_START + 2, FILTER_START + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.35, 0, 0.2, 1),
    });
  const slideT = slideAt(frame);
  const slideVy = velocity((f) => (SLOT_ONE.y - TARGET.y) * slideAt(f), frame);

  const capIn = ramp(frame, 58, 12, EASE.out) * (1 - ramp(frame, 118, 10, EASE.exit));

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON.paper }}>
      <PageCam2D src="textures/live/browse-empty.png" pageH={PAGE_H} keys={CAM_KEYS} bg={PASSITON.paper}>
        {/* Non-target cards: staggered fade+sink on filter */}
        {CARDS.map((c, i) => {
          if (i === TARGET_IDX) return null;
          const outCue = FILTER_START + (LEAVE_RANK.get(i) ?? 0) * 1.1;
          if (frame >= outCue + 8) return null;
          const outT = interpolate(frame, [outCue, outCue + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.quad),
          });
          return (
            <div
              key={`${c.file}-${i}`}
              style={{
                position: 'absolute',
                left: c.x,
                top: c.y,
                width: c.w,
                height: c.h,
                transform: `translate3d(0px, ${10 * outT}px, 0px) scale(${1 - 0.02 * outT})`,
                opacity: 1 - outT,
                borderRadius: 16,
                overflow: 'hidden',
                background: PASSITON.paper,
                filter: outT > 0.02 ? `blur(${(1.8 * outT).toFixed(2)}px)` : undefined,
              }}
            >
              <Img src={staticFile(`textures/live/${c.file}`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
            </div>
          );
        })}

        {/* Target listing card (Manual stainless burr coffee grinder): crisp white card frame + slides smoothly to slot #1 */}
        {(() => {
          const cardPad = 7;
          const slideDx = (SLOT_ONE.x - TARGET.x) * slideT;
          const slideDy = (SLOT_ONE.y - TARGET.y) * slideT;
          const float = Math.sin(slideT * Math.PI);
          const slideScale = 1 + 0.025 * float;
          return (
            <SpeedBlur vx={0} vy={slideVy} amount={0.04} max={7} style={{ zIndex: 2 }}>
              <div
                style={{
                  position: 'absolute',
                  left: TARGET.x - cardPad,
                  top: TARGET.y - cardPad,
                  width: TARGET.w + cardPad * 2,
                  height: TARGET.h + cardPad * 2,
                  transform: `translate3d(${slideDx}px, ${slideDy}px, 0px) scale(${slideScale})`,
                  transformOrigin: 'center center',
                  boxShadow:
                    float > 0.01
                      ? `0 ${2 + 18 * float}px ${10 + 32 * float}px rgba(25,36,78,${(0.1 + 0.16 * float).toFixed(3)})`
                      : '0 2px 10px rgba(25,36,78,0.06)',
                  borderRadius: 18,
                  border: `1px solid ${PASSITON.line}`,
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  background: PASSITON.paper,
                }}
              >
                <Img
                  src={staticFile(`textures/live/${TARGET.file}`)}
                  style={{ position: 'absolute', left: cardPad, top: cardPad, width: TARGET.w, height: TARGET.h, display: 'block' }}
                />
              </div>
            </SpeedBlur>
          );
        })()}

        {/* Update baked "8 little treasures to explore" counter to "1 little treasure to explore" once filtered */}
        {frame >= FILTER_START + 8 ? (
          <div
            style={{
              position: 'absolute',
              left: 656,
              top: 426,
              width: 240,
              height: 28,
              background: PASSITON.paper,
              display: 'flex',
              alignItems: 'center',
              fontFamily: FONT_SANS,
              fontSize: 12,
              color: PASSITON.ink2,
              zIndex: 3,
            }}
          >
            <strong style={{ color: PASSITON.ink, marginRight: 4 }}>1</strong>
            <span>little treasure to explore</span>
          </div>
        ) : null}

        {/* Active Exchange pill highlight + deselect baked "All" pill cleanly */}
        {exchangeActive ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: EXCHANGE_BTN.x,
                top: EXCHANGE_BTN.y - 37,
                width: 40,
                height: 31,
                borderRadius: 999,
                background: PASSITON.paper,
                border: `1px solid ${PASSITON.line}`,
                color: PASSITON.ink,
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONT_SANS,
                fontSize: 11,
                fontWeight: 600,
                zIndex: 3,
              }}
            >
              All
            </div>
            <div
              style={{
                position: 'absolute',
                left: EXCHANGE_BTN.x,
                top: EXCHANGE_BTN.y,
                width: EXCHANGE_BTN.w,
                height: EXCHANGE_BTN.h,
                borderRadius: 999,
                background: PASSITON.primary,
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONT_SANS,
                fontSize: 11,
                fontWeight: 600,
                boxShadow: '0 0 0 3px rgba(37,60,150,0.22)',
                zIndex: 3,
              }}
            >
              Exchange
            </div>
          </>
        ) : null}

        {/* Search input patch covering baked placeholder (keeps magnifier icon) + typed query */}
        <div
          style={{
            position: 'absolute',
            left: INPUT.x + 2,
            top: INPUT.y + 1,
            width: INPUT.w - 6,
            height: INPUT.h - 2,
            background: PASSITON.paper,
            pointerEvents: 'none',
          }}
        />
        {/* Cobalt focus ring on search box */}
        <div
          style={{
            position: 'absolute',
            left: SEARCH.x - 1,
            top: SEARCH.y - 1,
            width: SEARCH.w + 2,
            height: SEARCH.h + 2,
            borderRadius: 16,
            boxSizing: 'border-box',
            pointerEvents: 'none',
            opacity: focus,
            border: `2px solid ${PASSITON.primary}`,
            boxShadow: '0 0 0 4px rgba(37,60,150,0.16)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: INPUT.x + 8,
            top: INPUT.y,
            height: INPUT.h,
            display: 'flex',
            alignItems: 'center',
            fontFamily: FONT_SANS,
            fontSize: 15,
            fontWeight: 500,
            color: PASSITON.ink,
            pointerEvents: 'none',
          }}
        >
          <span>{query.slice(0, typedCount)}</span>
          {caretOn ? (
            <span style={{ display: 'inline-block', width: 2, height: 18, marginLeft: 2, borderRadius: 1, background: PASSITON.primary }} />
          ) : null}
        </div>

        {/* Click ripple on Exchange filter pill */}
        {frame >= EXCH_CLICK && frame <= EXCH_CLICK + 12 ? (
          (() => {
            const t = interpolate(frame, [EXCH_CLICK, EXCH_CLICK + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
            const rad = interpolate(t, [0, 1], [10, 44]);
            return (
              <div
                style={{
                  position: 'absolute',
                  left: EXCH_C.x - rad,
                  top: EXCH_C.y - rad,
                  width: rad * 2,
                  height: rad * 2,
                  borderRadius: '50%',
                  border: `2px solid ${PASSITON.accentYellow}`,
                  opacity: 1 - t,
                  pointerEvents: 'none',
                  zIndex: 5,
                }}
              />
            );
          })()
        ) : null}

        {/* Double marigold click ripple on settled target card */}
        {[0, 1].map((r) => {
          const start = CARD_CLICK + r * 3;
          if (frame < start || frame > start + 12) return null;
          const t = interpolate(frame, [start, start + 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          });
          const rad = interpolate(t, [0, 1], [14, r === 0 ? 54 : 80]);
          return (
            <div
              key={`ripple-${r}`}
              style={{
                position: 'absolute',
                left: CLICK_C.x - rad,
                top: CLICK_C.y - rad,
                width: rad * 2,
                height: rad * 2,
                borderRadius: '50%',
                boxSizing: 'border-box',
                border: `${r === 0 ? 2.5 : 1.5}px solid ${PASSITON.accentYellow}`,
                background: r === 0 ? 'radial-gradient(circle, rgba(245,154,30,0) 55%, rgba(245,154,30,0.14) 100%)' : undefined,
                opacity: 1 - t,
                pointerEvents: 'none',
                zIndex: 5,
              }}
            />
          );
        })}

        {/* Selected-card cobalt confirmation outline */}
        {frame >= CARD_CLICK + 2 ? (
          <div
            style={{
              position: 'absolute',
              left: SLOT_ONE.x - 11,
              top: SLOT_ONE.y - 11,
              width: TARGET.w + 22,
              height: TARGET.h + 22,
              borderRadius: 22,
              boxSizing: 'border-box',
              border: `3px solid ${PASSITON.primary}`,
              boxShadow: '0 0 0 4px rgba(37,60,150,0.14), 0 10px 34px -6px rgba(37,60,150,0.42)',
              opacity: interpolate(frame, [CARD_CLICK + 2, CARD_CLICK + 5], [0.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              pointerEvents: 'none',
              zIndex: 4,
            }}
          />
        ) : null}

        {/* Screen-constant pointer */}
        {ptrO > 0.001 ? (
          <svg
            width={28}
            height={28}
            viewBox="0 0 28 28"
            style={{
              position: 'absolute',
              left: ptr.x - 2,
              top: ptr.y - 1,
              zIndex: 6,
              opacity: ptrO,
              overflow: 'visible',
              transformOrigin: '2px 1px',
              transform: `scale(${(ptrScale * 1.55).toFixed(4)})`,
              filter: 'drop-shadow(0 1px 1px rgba(25,36,78,0.35)) drop-shadow(0 3px 6px rgba(25,36,78,0.25))',
            }}
          >
            <path d="M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z" fill={PASSITON.ink} stroke="#ffffff" strokeWidth={1.6} strokeLinejoin="round" />
          </svg>
        ) : null}
      </PageCam2D>

      {/* Bottom readable caption pill (Q11: ≥56px narrative caption, clears left FilterPanel) */}
      {capIn > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            left: '64%',
            bottom: 54,
            transform: `translate(-50%, ${((1 - capIn) * 18).toFixed(1)}px)`,
            opacity: capIn,
            background: 'rgba(25, 36, 78, 0.94)',
            color: '#ffffff',
            padding: '18px 40px',
            borderRadius: 999,
            fontFamily: FONT_SANS,
            fontSize: 56,
            fontWeight: 600,
            letterSpacing: '-0.02em',
            lineHeight: 1.05,
            boxShadow: '0 14px 36px rgba(25, 36, 78, 0.28)',
            border: '1px solid rgba(196, 231, 229, 0.25)',
            whiteSpace: 'nowrap',
          }}
        >
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
