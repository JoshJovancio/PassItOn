// W14: document-typewriter-reveal — Extended 10.0s (300f) walkthrough of the real PassItOn
// Private Transaction Room (room-full.png) over PassItOn's deep indigo stage + mint backlight:
//   f0..f92:   Close-up on Live WebSocket chat pane -> • Live badge pulse + messages reveal
//   f92..f172: Pull across to right aside -> wipe open -> highlight locked meetup spot
//              ("UGM Central Library Main Lobby")
//   f172..f240: Sequential 4-stage lifecycle stepper (Requested -> Accepted -> In meeting -> Completed)
//              + highlight "Confirm handoff complete" dual confirmation button
//   f240..f300: Full two-column room settle + clean hold into W15 Outro FlashCut.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE } from '../../lib/Polish';
import { Dust, Stage, alpha } from '../../lib/Look';
import { FONT_SANS, PASSITON, PASSITON_DARK_LOOK } from '../../brand';
import layout from '../../live-layout.json';
import { WalkthroughCaption } from '../WalkthroughCaption';

export const W14_ROOM_DURATION = 300; // 10.0s @30fps

const L = PASSITON_DARK_LOOK;
const PAGE_W = 1920;
const PAGE_H = layout.room.pageH; // 1345
const CHAT_BG = PASSITON.surface;
const PAPER = PASSITON.paper;
const CARET = PASSITON.primary;
const GOLD = PASSITON.accentYellow;

const MSG_BLOCKS = layout.room.msgBlocks;
const ASIDE = layout.room.aside; // { x: 1208, y: 324, w: 320, h: 814 }
const HANDOFF = layout.room.handoffPlan; // { x: 1229, y: 648, w: 278, h: 79 }
const STEPPER = layout.room.stepper; // { x: 1229, y: 743, w: 278, h: 180 }

// Crop frame neatly around the real two-column Transaction Room content area
const WIN_X = 336;
const WIN_Y = 148;
const WIN_W = 1248;
const WIN_H = 1044;

type Cam = { cx: number; cy: number; zoom: number; rotX: number; rotY: number; sx: number; sy: number };
type Key = Cam & { frame: number };

// Unhurried monotone Hermite camera choreography across all 300 frames
const ANCHORS: Key[] = [
  { frame: 0, cx: 420, cy: 360, zoom: 1.54, rotX: 7, rotY: -15, sx: 0, sy: 0 },
  { frame: 48, cx: 450, cy: 400, zoom: 1.44, rotX: 6, rotY: -12, sx: 0, sy: 0 },
  { frame: 96, cx: 880, cy: 520, zoom: 1.22, rotX: 4, rotY: 5, sx: 0, sy: -10 },
  { frame: 158, cx: 990, cy: 640, zoom: 1.38, rotX: 4, rotY: 8, sx: 0, sy: -18 },
  { frame: 230, cx: WIN_W / 2, cy: WIN_H / 2 - 22, zoom: 0.78, rotX: 6, rotY: -2, sx: 0, sy: -54 },
  { frame: 300, cx: WIN_W / 2, cy: WIN_H / 2 - 22, zoom: 0.79, rotX: 6, rotY: -2, sx: 0, sy: -56 },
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
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
};

const CURVES = Object.fromEntries(
  PARAMS.map((p) => [p, hermite(ANCHORS.map((k) => k.frame), ANCHORS.map((k) => k[p]))]),
) as Record<keyof Cam, (x: number) => number>;
const camAt = (f: number): Cam => Object.fromEntries(PARAMS.map((p) => [p, CURVES[p](f)])) as Cam;

const REVEAL_EASE = Easing.bezier(0.4, 0, 0.6, 1);
const PERSP = 2200;
const clampOpt = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const W14RoomWalkthrough: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camAt(frame);

  // Right aside panel wipes open cleanly top -> bottom (f92..f114)
  const asideT = interpolate(frame, [92, 114], [0, 1], { ...clampOpt, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const asideLineFade = interpolate(frame, [114, 134], [1, 0], clampOpt);

  // Handoff plan marigold highlight ("UGM Central Library Main Lobby", f120..f176)
  const handoffPulse = interpolate(frame, [118, 132, 174, 210], [0, 1, 1, 0.45], clampOpt);

  // 4-stage sequential stepper reveal (matches 4 SFX clicks at f156, f170, f184, f198)
  const stepCues = [156, 170, 184, 198];
  const stepH = STEPPER.h / 4;

  // Dual handoff confirmation button highlight (below stepper in aside panel, f212..f300)
  const confirmGlow = interpolate(frame, [212, 224, 290], [0, 1, 0.8], clampOpt);

  // Live WebSocket dot pulse in chat header
  const livePulse = 0.6 + 0.4 * Math.sin(frame * 0.25);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_SANS, overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.04 }} fill={{ x: 0.85, y: 0.92 }} horizon={0.88} breathe={0.7} intensity={0.95}>
        <Dust look={L} count={24} seed={14} drift={0.14} opacity={0.42} color={PASSITON.surface} />
      </Stage>

      {/* 3D Floating Transaction Room Window */}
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
            {/* Mint + cobalt backlight */}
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
                boxShadow: `0 0 0 1.5px ${alpha(PASSITON.surface, 0.48)}, 0 70px 160px -20px rgba(4,8,24,0.92), 0 20px 60px rgba(0,0,0,0.52)`,
              }}
            >
              <Img
                src={staticFile('textures/live/room-full.png')}
                style={{ position: 'absolute', left: -WIN_X, top: -WIN_Y, width: PAGE_W, height: PAGE_H, display: 'block' }}
              />

              {/* Subtle Live WebSocket status pill pulse cleanly inside top-right of chat header */}
              <div
                style={{
                  position: 'absolute',
                  left: 696,
                  top: 198,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: '#dff5f1',
                  border: '1px solid #82d4c8',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#0f766e',
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#10b981',
                    opacity: livePulse,
                    boxShadow: '0 0 8px rgba(16,185,129,0.8)',
                  }}
                />
                <span>Live WebSocket</span>
              </div>

              {/* Chat messages revealed smoothly left -> right with cobalt caret */}
              {MSG_BLOCKS.slice(1).map((mb, idx) => {
                const cue = idx === 0 ? 16 : 56;
                const dur = idx === 0 ? 30 : 18;
                const coverT = interpolate(frame, [cue, cue + dur], [1, 0], { ...clampOpt, easing: REVEAL_EASE });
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
                          opacity: coverT > 0 ? 1 : interpolate(frame, [cue + dur, cue + dur + 3], [1, 0], clampOpt),
                        }}
                      />
                    ) : null}
                  </React.Fragment>
                );
              })}

              {/* Right Aside top -> bottom wipe */}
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
              {frame >= 92 && asideLineFade > 0 ? (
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
                    left: HANDOFF.x - WIN_X - 4,
                    top: HANDOFF.y - WIN_Y - 4,
                    width: HANDOFF.w + 8,
                    height: HANDOFF.h + 8,
                    borderRadius: 16,
                    border: `2.5px solid ${GOLD}`,
                    boxShadow: `0 0 22px ${alpha(GOLD, 0.55 * handoffPulse)}`,
                    opacity: handoffPulse,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              {/* 4-stage stepper sequential veil lifting step by step */}
              {stepCues.map((cue, idx) => {
                const t = interpolate(frame, [cue, cue + 8], [0, 1], { ...clampOpt, easing: EASE.out });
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

              {/* Highlight ring on dual handoff confirmation button ("Confirm handoff complete") */}
              {confirmGlow > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: STEPPER.x - WIN_X - 4,
                    top: STEPPER.y - WIN_Y + STEPPER.h + 62,
                    width: STEPPER.w + 8,
                    height: 46,
                    borderRadius: 999,
                    border: '2.5px solid #10b981',
                    boxShadow: `0 0 24px rgba(16, 185, 129, ${(0.58 * confirmGlow).toFixed(3)})`,
                    opacity: confirmGlow,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              {/* Top glass rim highlight */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  height: 3,
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)',
                }}
              />
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Concise 3-beat step captions (>=56px per Q11) */}
      <WalkthroughCaption
        frame={frame}
        bottom={36}
        segments={[
          { step: 'STEP 4', text: 'Chat live inside your private room', from: 10, to: 92 },
          { step: 'STEP 4', text: 'Lock a safe public meetup spot', from: 98, to: 168 },
          { step: 'STEP 4', text: 'Both confirm to finish the handoff', from: 174, to: 294 },
        ]}
      />
    </AbsoluteFill>
  );
};
