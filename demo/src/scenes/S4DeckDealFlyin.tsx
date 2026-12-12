// S4: deck-deal-flyin — Adapted directly from demos/ui-entrance/deck-deal-flyin/DeckDealFlyin.tsx
// Preserves dark brushed slate tabletop -> 3D physical deck orbit close-up -> 48px/30px anticipation ->
// hard-accelerating card deal into real /browse 4-column grid slots (Q9) -> Hermite spline chase camera
// rising to diagonal runway overview -> >0.5s full-board hold (R2) -> whip-pan exit transition.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE, SpeedBlur, ramp, velocity } from '../lib/Polish';
import { Stage, TextReveal, alpha, type } from '../lib/Look';
import { FONT_MONO, FONT_SANS, FONT_SERIF, PASSITON, PASSITON_DARK_LOOK, PassItOnMark } from '../brand';
import layout from '../live-layout.json';

export const S4_BROWSE_DEFAULTS = {
  headline1: 'Sorted by proximity,',
  headline2: '1 to 25 km.',
  counterLabel: 'NEARBY LISTINGS WITHIN 5 KM',
  duration: 150,
};

export type S4BrowseProps = Partial<typeof S4_BROWSE_DEFAULTS>;

const PAGE_H = layout.browse.pageH; // 1321
// Use only the 7 clean valid-image browse cutouts (skip index 0 broken image)
const CLEAN_FILES = layout.browse.cards.filter((c) => c.imgOk).map((c) => c.file);

// Real 4-column /browse grid coordinates measured from live-layout.json
const COLS = [660, 883, 1105, 1328];
const CARD_W = 201;
const CARD_H = 290;
const CARD_PAD = 7; // crisp white card border around every 3D stacked & flying card
const BOARD = { x: 356, w: 1208 }; // frames FilterPanel + 4-col ProductGrid cleanly
const BOARD_H = PAGE_H + 1320; // paper extension below real browse-empty.png for extra rows

// 24 cards: first 8 fill the exact real /browse slots (row 0 @ y=479, row 1 @ y=778),
// next 16 extend naturally down the scroll flow (rows 2..5, never floating - Q9)
const ROW_YS = [479, 778, 1098, 1418, 1738, 2058];
const N_CARDS = 24;
const DEAL_START = 36;
const STACK_STEP = 3.2;
const PILE = { x: 1620, y: 310 };
const PILE_CX = PILE.x + CARD_W / 2;
const PILE_CY = PILE.y + CARD_H / 2;

const grid = Array.from({ length: N_CARDS }, (_, k) => {
  const row = Math.floor(k / 4);
  const col = k % 4;
  // Deterministic non-repeating clean photo assignment
  const file = CLEAN_FILES[(k + row * 2) % CLEAN_FILES.length];
  return {
    file,
    x: COLS[col],
    y: ROW_YS[row],
    w: CARD_W,
    h: row === 0 ? 277 : CARD_H,
    cue: DEAL_START + 3.9 * k - 0.082 * k * (k - 1), // hard-accelerating interval: 3.9f -> ~0.2f
    px: PILE.x + (((k * 7) % 9) - 4) * 2,
    py: PILE.y + (((k * 5) % 7) - 3) * 2,
    protZ: ((k * 11) % 7) - 3,
    pz: (N_CARDS - k) * STACK_STEP,
  };
});

const HOVER_H = 42;
const SETTLE_EASE = Easing.bezier(0.3, 0, 0.25, 1.15);
const DIVE_EASE = Easing.bezier(0.3, 0, 0.2, 1);
const ANTICIPATE = { from: 26, to: 36, pileDown: 48, topPull: 30 };

// Monotone cubic Hermite camera spline (exact continuous-velocity architecture from DeckDealFlyin.tsx)
type Cam = { cx: number; cy: number; zoom: number; rotX: number; rotY: number; rotZ: number; persp: number; sx: number };
type Key = Cam & { frame: number };
const ANCHORS: Key[] = [
  { frame: 0, cx: PILE_CX - 28, cy: PILE_CY + 45, zoom: 2.1, rotX: 46, rotY: -28, rotZ: 8, persp: 1100, sx: 0 },
  { frame: 30, cx: PILE_CX + 18, cy: PILE_CY + 30, zoom: 1.95, rotX: 40, rotY: 22, rotZ: -5, persp: 1100, sx: 0 },
  { frame: 62, cx: 1020, cy: 760, zoom: 0.85, rotX: 20, rotY: 0, rotZ: 1.5, persp: 1750, sx: 0 },
  { frame: 86, cx: 960, cy: 1320, zoom: 0.64, rotX: 36, rotY: -4, rotZ: -9, persp: 2500, sx: 140 },
  { frame: 108, cx: 960, cy: 1580, zoom: 0.56, rotX: 48, rotY: -6, rotZ: -22, persp: 3200, sx: 290 },
  { frame: 142, cx: 960, cy: 1590, zoom: 0.57, rotX: 48, rotY: -6, rotZ: -22, persp: 3200, sx: 290 },
  { frame: 150, cx: 960, cy: 1590, zoom: 0.57, rotX: 48, rotY: -6, rotZ: -22, persp: 3200, sx: 290 },
];
const PARAMS: (keyof Cam)[] = ['cx', 'cy', 'zoom', 'rotX', 'rotY', 'rotZ', 'persp', 'sx'];

const hermite = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const h = a * a + b * b;
    if (h > 9) {
      const k = 3 / Math.sqrt(h);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
};

const CURVES = Object.fromEntries(PARAMS.map((p) => [p, hermite(ANCHORS.map((k) => k.frame), ANCHORS.map((k) => k[p]))])) as Record<keyof Cam, (x: number) => number>;
const camAt = (f: number): Cam => Object.fromEntries(PARAMS.map((p) => [p, CURVES[p](f)])) as Cam;

// Deterministic brushed indigo-slate tabletop texture
const BRUSH_TILE = (() => {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='640'>` +
    `<filter id='b' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='0.0018 0.62' numOctaves='3' seed='11' stitchTiles='stitch'/>` +
    `<feColorMatrix type='matrix' values='0 0 0 0 0.85  0 0 0 0 0.92  0 0 0 0 1  0.32 0.32 0.32 0 -0.45'/>` +
    `</filter><rect width='100%' height='100%' filter='url(#b)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

const T = 3600;

export const S4DeckDealFlyin: React.FC<S4BrowseProps> = (rawProps) => {
  const { headline1, headline2, counterLabel, duration } = { ...S4_BROWSE_DEFAULTS, ...rawProps };
  const frame = useCurrentFrame();
  const cam = camAt(frame);

  // Whip-pan exit in final 8 frames into S5 (/browse filter view)
  const whipStart = duration - 8;
  const whipXAt = (f: number) => -2100 * ramp(f, whipStart, 8, EASE.exit);
  const whipX = whipXAt(frame);
  const whipVx = velocity(whipXAt, frame);

  // Board illumination iris expanding from the pile
  const lightUp = interpolate(frame, [34, 64], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.5, 0, 0.6, 1),
  });
  const holeR = 4000 * lightUp;
  const feather = 600 + 900 * lightUp;
  const fog = ramp(frame, 80, 32, EASE.smooth);
  const antT = interpolate(frame, [ANTICIPATE.from, ANTICIPATE.to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  const landed = grid.filter((c) => frame >= c.cue + 8).length;
  const statIn = ramp(frame, 88, 12, EASE.out);

  const tableBg = [
    `radial-gradient(${1100 + 1400 * lightUp}px ${800 + 1600 * lightUp}px at ${T + PILE_CX - 600 * lightUp}px ${T + PILE_CY + 700 * lightUp}px, rgba(196,231,229,${0.22 - 0.08 * lightUp}), rgba(37,60,150,0.08) 48%, transparent 72%)`,
    `linear-gradient(104deg, transparent ${T + PILE_CX - 1500}px, rgba(196,231,229,0.06) ${T + PILE_CX - 450}px, rgba(255,255,255,0.09) ${T + PILE_CX}px, rgba(196,231,229,0.05) ${T + PILE_CX + 550}px, transparent ${T + PILE_CX + 1600}px)`,
    `${BRUSH_TILE} 0 0 / 640px 640px repeat`,
    'linear-gradient(115deg, #101734 0%, #17224a 32%, #0e142d 58%, #152044 82%, #0a0f24 100%)',
  ].join(', ');

  const persp = cam.persp * cam.zoom;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, overflow: 'hidden', background: '#0c1229' }}>
      <SpeedBlur vx={whipVx} vy={0} amount={0.07} max={44}>
        <AbsoluteFill style={{ transform: `translateX(${whipX.toFixed(1)}px)` }}>
          <Stage look={PASSITON_DARK_LOOK} keyLight={{ x: 0.62, y: 0.18 }} fill={null} intensity={0.48} grain={0} vignette={0} />

          {/* 3D Camera (layout-level CSS zoom per Q2) */}
          <AbsoluteFill style={{ transform: `translateX(${cam.sx.toFixed(2)}px)` }}>
            <div style={{ position: 'absolute', inset: 0, perspective: `${persp.toFixed(2)}px`, perspectiveOrigin: '960px 540px' }}>
              <div
                style={{
                  position: 'absolute',
                  width: 1920,
                  height: BOARD_H,
                  zoom: cam.zoom,
                  transform: `translate(${(960 / cam.zoom - cam.cx).toFixed(3)}px, ${(540 / cam.zoom - cam.cy).toFixed(3)}px) rotateY(${cam.rotY.toFixed(3)}deg) rotateX(${cam.rotX.toFixed(3)}deg) rotateZ(${cam.rotZ.toFixed(3)}deg)`,
                  transformOrigin: `${cam.cx.toFixed(2)}px ${cam.cy.toFixed(2)}px`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Brushed indigo-slate tabletop */}
                <div
                  style={{
                    position: 'absolute',
                    left: -T,
                    top: -T,
                    width: 1920 + 2 * T,
                    height: BOARD_H + 2 * T,
                    background: tableBg,
                    WebkitMaskImage: `radial-gradient(ellipse 2600px 3400px at ${T + 960}px ${T + BOARD_H / 2}px, #000 42%, transparent 100%)`,
                    maskImage: `radial-gradient(ellipse 2600px 3400px at ${T + 960}px ${T + BOARD_H / 2}px, #000 42%, transparent 100%)`,
                  }}
                />

                {/* Real /browse board (browse-empty.png + clean white extension) */}
                <div
                  style={{
                    position: 'absolute',
                    left: BOARD.x,
                    top: 0,
                    width: BOARD.w,
                    height: BOARD_H,
                    overflow: 'hidden',
                    borderRadius: 20,
                    background: PASSITON.paper,
                    boxShadow: '0 0 0 1px rgba(196,231,229,0.22), 0 60px 160px rgba(0,0,0,0.72), 0 12px 40px rgba(0,0,0,0.48)',
                  }}
                >
                  <Img src={staticFile('textures/live/browse-empty.png')} style={{ position: 'absolute', left: -BOARD.x, top: 0, width: 1920, height: PAGE_H }} />
                  {/* Cover footer inside extension so extra rows flow continuously */}
                  <div style={{ position: 'absolute', left: 0, top: 1120, width: BOARD.w, height: BOARD_H - 1120, background: PASSITON.paper }} />
                  {lightUp < 1 ? (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(10,15,36,0.88)',
                        WebkitMaskImage: lightUp > 0 ? `radial-gradient(circle at ${PILE_CX - BOARD.x}px ${PILE_CY}px, transparent ${holeR.toFixed(0)}px, #000 ${(holeR + feather).toFixed(0)}px)` : undefined,
                        maskImage: lightUp > 0 ? `radial-gradient(circle at ${PILE_CX - BOARD.x}px ${PILE_CY}px, transparent ${holeR.toFixed(0)}px, #000 ${(holeR + feather).toFixed(0)}px)` : undefined,
                      }}
                    />
                  ) : null}
                </div>

                {/* 24 Listing cards dealing from physical pile into real /browse grid */}
                {grid.map((c, i) => {
                  const { cue } = c;
                  const diveT = interpolate(frame, [cue, cue + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: DIVE_EASE });
                  const settleT = interpolate(frame, [cue + 8, cue + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SETTLE_EASE });
                  const dx = (c.px - c.x) * (1 - diveT);
                  const dy = (c.py - c.y) * (1 - diveT);
                  const rotFlight = c.protZ * (1 - diveT);
                  const arc = Math.sin(diveT * Math.PI) * 110;
                  const zDive = interpolate(diveT, [0, 1], [c.pz, HOVER_H]) + arc;
                  const z = frame < cue ? c.pz : zDive * (1 - settleT);
                  const dealScale = 1 + Math.sin(diveT * Math.PI) * 0.06;
                  const press = interpolate(frame, [cue + 10, cue + 11, cue + 12], [1, 0.996, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                  const scale = dealScale * press;
                  const isLanded = frame >= cue + 12;
                  const inPile = frame < cue;
                  const antDy = inPile ? ANTICIPATE.pileDown * antT * (frame < ANTICIPATE.to + 2 ? 1 : 0) : 0;
                  const antPull = i === 0 && inPile ? ANTICIPATE.topPull * antT : 0;
                  const transform = isLanded
                    ? 'translate3d(0px, 0px, 0px)'
                    : inPile
                      ? `translate3d(${c.px - c.x - antPull}px, ${c.py - c.y + antDy}px, ${c.pz}px) rotateZ(${c.protZ}deg)`
                      : `translate3d(${dx}px, ${dy}px, ${z}px) rotateZ(${rotFlight}deg) scale(${scale})`;

                  const shadowLag = interpolate(frame, [cue + 8, cue + 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
                  const shadow = isLanded
                    ? `0 ${(2 + 14 * (1 - shadowLag)).toFixed(1)}px ${(6 + 30 * (1 - shadowLag)).toFixed(1)}px rgba(25,36,78,${(0.09 + 0.12 * (1 - shadowLag)).toFixed(3)})`
                    : inPile
                      ? i === N_CARDS - 1
                        ? '0 1px 3px rgba(0,0,0,.45), 0 26px 60px rgba(0,0,0,0.75)'
                        : '0 1px 2px rgba(0,0,0,.35)'
                      : `0 ${36 - 24 * settleT}px ${70 - 50 * settleT}px rgba(0,0,0,${(0.45 - 0.25 * settleT).toFixed(3)})`;

                  const showGhost = diveT > 0.02 && diveT < 0.98;
                  const gx = (c.px - c.x) * 0.06;
                  const gy = (c.py - c.y) * 0.06;

                  const dist = Math.hypot(c.x + c.w / 2 - PILE_CX, c.y + c.h / 2 - PILE_CY);
                  const darkAmt = Math.min(1, Math.max(0, (dist - holeR) / feather)) * 0.88 * (lightUp < 1 ? 1 : 0);
                  const pileShade = inPile ? 0.08 * (1 - lightUp) : diveT > 0.6 ? darkAmt * Math.min(1, (diveT - 0.6) / 0.4) : 0;

                  return (
                    <div key={`${c.file}-${i}`} style={{ transformStyle: 'preserve-3d' }}>
                      {showGhost ? (
                        <div
                          style={{
                            position: 'absolute',
                            left: c.x - CARD_PAD,
                            top: c.y - CARD_PAD,
                            width: c.w + CARD_PAD * 2,
                            height: c.h + CARD_PAD * 2,
                            transform: `translate3d(${dx + gx}px, ${dy + gy}px, ${z}px) rotateZ(${rotFlight}deg) scale(${scale})`,
                            opacity: 0.26 * (1 - diveT),
                            filter: 'blur(7px)',
                            borderRadius: 18,
                            overflow: 'hidden',
                            background: PASSITON.paper,
                          }}
                        >
                          <Img
                            src={staticFile(`textures/live/${c.file}`)}
                            style={{ position: 'absolute', left: CARD_PAD, top: CARD_PAD, width: c.w, height: c.h, objectFit: 'cover' }}
                          />
                        </div>
                      ) : null}
                      <div
                        style={{
                          position: 'absolute',
                          left: c.x - CARD_PAD,
                          top: c.y - CARD_PAD,
                          width: c.w + CARD_PAD * 2,
                          height: c.h + CARD_PAD * 2,
                          transform,
                          boxShadow: shadow,
                          borderRadius: 18,
                          border: `1px solid ${PASSITON.line}`,
                          boxSizing: 'border-box',
                          overflow: 'hidden',
                          background: PASSITON.paper,
                        }}
                      >
                        <Img
                          src={staticFile(`textures/live/${c.file}`)}
                          style={{ position: 'absolute', left: CARD_PAD, top: CARD_PAD, width: c.w, height: c.h, objectFit: 'cover' }}
                        />
                        {pileShade > 0.005 ? <div style={{ position: 'absolute', inset: 0, background: `rgba(10,15,36,${pileShade.toFixed(3)})` }} /> : null}
                      </div>
                    </div>
                  );
                })}

                {fog > 0 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: BOARD.x - 2,
                      top: -2,
                      width: BOARD.w + 4,
                      height: BOARD_H + 4,
                      pointerEvents: 'none',
                      borderRadius: 20,
                      transform: 'translateZ(1px)',
                      background: `linear-gradient(180deg, rgba(10,15,36,${(0.58 * fog).toFixed(3)}) 0%, rgba(10,15,36,${(0.24 * fog).toFixed(3)}) 34%, rgba(10,15,36,0) 68%)`,
                    }}
                  />
                ) : null}
              </div>
            </div>
          </AbsoluteFill>

          {/* Screen-space vignette */}
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: `radial-gradient(ellipse 75% 75% at 58% 46%, transparent 45%, ${alpha('#070b1d', 0.62)} 100%)`,
            }}
          />

          {/* Lower-left editorial headline + live counter (Q11: ≥60px headline, ≥32px counter) */}
          <div style={{ position: 'absolute', left: 108, top: 690, color: '#ffffff' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 92, fontWeight: 400, lineHeight: 1.04, letterSpacing: '-0.02em' }}>
              <TextReveal text={headline1} by="word" variant="rise" start={96} each={15} gap={4} />
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 92, fontWeight: 400, lineHeight: 1.04, color: PASSITON.surface, marginTop: 4 }}>
              <TextReveal text={headline2} by="word" variant="rise" start={102} each={15} gap={4} />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 110,
              top: 632,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity: statIn,
              ...type(32, 600, { mono: true }),
              fontFamily: FONT_MONO,
              letterSpacing: '0.1em',
              color: PASSITON.surface,
            }}
          >
            <PassItOnMark size={34} tone="dark" />
            <span style={{ color: PASSITON.accentYellow, fontVariantNumeric: 'tabular-nums', minWidth: '2.1ch' }}>
              {String(landed).padStart(2, '0')}
            </span>
            <span>{counterLabel}</span>
          </div>
        </AbsoluteFill>
      </SpeedBlur>
    </AbsoluteFill>
  );
};
