// S8: document-typewriter-reveal — Adapted directly from
// demos/ui-entrance/document-typewriter-reveal/DocumentTypewriterReveal.tsx
// Floating real PassItOn Transaction Room window (room-full.png) over PassItOn's deep indigo stage
// with mint/cobalt backlight: pulls back via monotone Hermite spline from live chat close-up to full
// two-column room -> reveals real chat messages -> wipes open right handoff plan & 4-stage stepper
// -> bottom editorial headline rises + 1.0s clean hold.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../lib/Polish';
import { Dust, Stage, TextReveal, alpha } from '../lib/Look';
import { FONT_SANS, FONT_SERIF, PASSITON, PASSITON_DARK_LOOK } from '../brand';
import layout from '../live-layout.json';

export const S8_ROOM_DEFAULTS = {
  headline1: 'Lock a public spot.',
  headline2: 'Confirm the handoff.',
  duration: 160,
};

export type S8RoomProps = Partial<typeof S8_ROOM_DEFAULTS>;

const L = PASSITON_DARK_LOOK;
const PAGE_W = 1920;
const PAGE_H = layout.room.pageH; // 1345
const CHAT_BG = PASSITON.surface; // #c4e7e5 — exact PassItOn chat container surface!
const PAPER = PASSITON.paper;
const CARET = PASSITON.primary;
const GOLD = PASSITON.accentYellow;

const MSG_BLOCKS = layout.room.msgBlocks;
const ASIDE = layout.room.aside; // { x: 1208, y: 324, w: 320, h: 814 }
const HANDOFF = layout.room.handoffPlan; // { x: 1229, y: 648, w: 278, h: 79 }
const STEPPER = layout.room.stepper; // { x: 1229, y: 743, w: 278, h: 180 }

// Crop frame neatly around the real two-column Transaction Room content area (x: 340..1580, y: 150..1185)
const WIN_X = 336;
const WIN_Y = 148;
const WIN_W = 1248;
const WIN_H = 1044;

// Monotone cubic Hermite camera spline (in window-local coordinates, continuous velocity)
type Cam = { cx: number; cy: number; zoom: number; rotX: number; rotY: number; sx: number; sy: number };
type Key = Cam & { frame: number };
const ANCHORS: Key[] = [
  { frame: 0, cx: 420, cy: 360, zoom: 1.56, rotX: 7, rotY: -16, sx: 0, sy: 0 },
  { frame: 30, cx: 470, cy: 420, zoom: 1.32, rotX: 5, rotY: -11, sx: 0, sy: 0 },
  { frame: 68, cx: WIN_W / 2, cy: WIN_H / 2 - 20, zoom: 0.90, rotX: 4, rotY: -5, sx: 0, sy: -14 },
  { frame: 112, cx: WIN_W / 2, cy: WIN_H / 2 - 20, zoom: 0.78, rotX: 7, rotY: -2, sx: 0, sy: -72 },
  { frame: 160, cx: WIN_W / 2, cy: WIN_H / 2 - 20, zoom: 0.79, rotX: 7, rotY: -2, sx: 0, sy: -74 },
];
const PARAMS: (keyof Cam)[] = ['cx', 'cy', 'zoom', 'rotX', 'rotY', 'sx', 'sy'];

const hermite = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = xs.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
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

const REVEAL_EASE = Easing.bezier(0.4, 0, 0.6, 1);
const PERSP = 2200;

export const S8TransactionRoom: React.FC<S8RoomProps> = (rawProps) => {
  const { headline1, headline2 } = { ...S8_ROOM_DEFAULTS, ...rawProps };
  const frame = useCurrentFrame();
  const cam = camAt(frame);

  // Right aside panel wipes open top->bottom (f52..f66)
  const asideT = interpolate(frame, [52, 66], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.2, 1),
  });
  const asideLineFade = interpolate(frame, [66, 82], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Handoff plan highlight pulse once aside is revealed
  const handoffPulse = interpolate(frame, [72, 82, 98], [0, 1, 0.45], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Stepper 4-stage sequential reveal glow (matches 4 SFX step clicks at f68, f76, f84, f92)
  const stepCues = [68, 76, 84, 92];
  const stepH = STEPPER.h / 4;

  const tagIn = ramp(frame, 102, 20, EASE.out);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.04 }} fill={{ x: 0.85, y: 0.92 }} horizon={0.88} breathe={0.7} intensity={0.95}>
        <Dust look={L} count={24} seed={9} drift={0.16} opacity={0.42} color={PASSITON.surface} />
      </Stage>

      {/* 3D Floating Window Camera (layout-level CSS zoom per Q2) */}
      <AbsoluteFill style={{ transform: `translate(${cam.sx.toFixed(2)}px, ${cam.sy.toFixed(2)}px)` }}>
        <div style={{ position: 'absolute', inset: 0, perspective: `${(PERSP * cam.zoom).toFixed(2)}px`, perspectiveOrigin: '960px 540px' }}>
          <div
            style={{
              position: 'absolute',
              width: WIN_W,
              height: WIN_H,
              zoom: cam.zoom,
              transform: `translate(${(960 / cam.zoom - cam.cx).toFixed(3)}px, ${(540 / cam.zoom - cam.cy).toFixed(3)}px) rotateY(${cam.rotY.toFixed(3)}deg) rotateX(${cam.rotX.toFixed(3)}deg)`,
              transformOrigin: `${cam.cx.toFixed(2)}px ${cam.cy.toFixed(2)}px`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Mint + cobalt backlight behind floating PassItOn window */}
            <div
              style={{
                position: 'absolute',
                left: -200,
                top: -160,
                width: WIN_W + 400,
                height: WIN_H + 340,
                pointerEvents: 'none',
                background: `radial-gradient(ellipse 52% 52% at 50% 50%, ${alpha(PASSITON.surface, 0.34)} 0%, ${alpha(PASSITON.primary, 0.18)} 52%, transparent 72%)`,
                transform: 'translateZ(-40px)',
              }}
            />

            {/* Floating Application Window */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: WIN_W,
                height: WIN_H,
                borderRadius: 28,
                overflow: 'hidden',
                background: PAPER,
                boxShadow: `0 0 0 1.5px ${alpha(PASSITON.surface, 0.45)}, 0 70px 160px -20px rgba(4,8,24,0.92), 0 20px 60px rgba(0,0,0,0.52)`,
              }}
            >
              {/* Real captured Transaction Room texture offset cleanly to WIN_X, WIN_Y */}
              <Img
                src={staticFile('textures/live/room-full.png')}
                style={{ position: 'absolute', left: -WIN_X, top: -WIN_Y, width: PAGE_W, height: PAGE_H, display: 'block' }}
              />

              {/* Real chat message blocks revealed smoothly left -> right with cobalt caret */}
              {MSG_BLOCKS.slice(1).map((mb, idx) => {
                const cue = idx === 0 ? 12 : 38;
                const dur = idx === 0 ? 22 : 12;
                const coverT = interpolate(frame, [cue, cue + dur], [1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: REVEAL_EASE,
                });
                const lx = mb.x - WIN_X - 4;
                const ly = mb.y - WIN_Y - 4;
                const lw = mb.w + 8;
                const lh = mb.h + 8;
                const caretX = lx + lw * (1 - coverT);
                const caretOn = frame >= cue && frame <= cue + dur + 3;
                return (
                  <React.Fragment key={idx}>
                    {coverT > 0 ? (
                      <div style={{ position: 'absolute', left: lx, top: ly, width: lw, height: lh, overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${coverT * 100}%`, background: CHAT_BG }} />
                      </div>
                    ) : null}
                    {caretOn ? (
                      <div
                        style={{
                          position: 'absolute',
                          left: caretX,
                          top: ly + 12,
                          width: 3.5,
                          height: lh - 24,
                          background: CARET,
                          borderRadius: 2,
                          boxShadow: `0 0 10px ${alpha(CARET, 0.65)}`,
                          opacity: coverT > 0 ? 1 : interpolate(frame, [cue + dur, cue + dur + 3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                        }}
                      />
                    ) : null}
                  </React.Fragment>
                );
              })}

              {/* Right Aside (Item details + Handoff plan + Stepper) top -> bottom wipe with cobalt inner edge */}
              {asideT < 1 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: ASIDE.x - WIN_X,
                    top: ASIDE.y - WIN_Y + ASIDE.h * asideT,
                    width: ASIDE.w + 4,
                    height: ASIDE.h * (1 - asideT) + 4,
                    background: PAPER,
                  }}
                />
              ) : null}
              {frame >= 52 && asideLineFade > 0 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: ASIDE.x - WIN_X,
                    top: ASIDE.y - WIN_Y,
                    width: 2.5,
                    height: ASIDE.h * asideT,
                    background: CARET,
                    opacity: asideLineFade,
                    boxShadow: `0 0 12px ${alpha(CARET, 0.65)}`,
                  }}
                />
              ) : null}

              {/* Handoff Plan box highlight (UGM Central Library Main Lobby) */}
              {handoffPulse > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: HANDOFF.x - WIN_X - 3,
                    top: HANDOFF.y - WIN_Y - 3,
                    width: HANDOFF.w + 6,
                    height: HANDOFF.h + 6,
                    borderRadius: 14,
                    border: `2px solid ${GOLD}`,
                    boxShadow: `0 0 18px ${alpha(GOLD, 0.45 * handoffPulse)}`,
                    opacity: handoffPulse,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              {/* Sequential 4-stage stepper veil lifting step by step */}
              {stepCues.map((cue, idx) => {
                const t = interpolate(frame, [cue, cue + 7], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: EASE.out,
                });
                if (t >= 1) return null;
                return (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: STEPPER.x - WIN_X - 2,
                      top: STEPPER.y - WIN_Y + idx * stepH,
                      width: STEPPER.w + 4,
                      height: stepH + 2,
                      background: PAPER,
                      opacity: 1 - t,
                      pointerEvents: 'none',
                    }}
                  />
                );
              })}

              {/* Top glass rim highlight */}
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 3, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)' }} />
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Bottom editorial headline (Q11: 80px DM Serif Display, high contrast on indigo stage) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 46,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'baseline',
          fontFamily: FONT_SERIF,
          fontSize: 78,
          fontWeight: 400,
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
          color: '#ffffff',
          opacity: tagIn > 0 ? 1 : 0,
        }}
      >
        <TextReveal text={headline1} by="word" variant="rise" start={102} each={15} gap={3} />
        <TextReveal text={headline2} by="word" variant="rise" start={110} each={15} gap={3} style={{ color: PASSITON.surface, marginLeft: '0.26em' }} />
      </div>
    </AbsoluteFill>
  );
};
