// W5: cursor-flyover — Adapted directly from demos/camera/cursor-flyover/CursorFlyover.tsx
// 4-stop guided cursor tour across live PassItOn UI:
//   Part A (f0..f168): /dashboard/profile — Stop 1: click "Calibrate with browser GPS" -> green
//     calibration badge resolves approximate area ("Sariharjo, Sleman Regency"); Stop 2: drag
//     "Default search radius" slider to 5 km & click "Save location" -> confirmation toast.
//   Part B (f168..f280): /browse — Stop 3: highlight mint proximity banner ("within 5 km");
//     Stop 4: click "Closest to me" sort -> pull back over clean Haversine-sorted listings.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE, SpeedBlur, bezier, mix, ramp, softShadow } from '../../lib/Polish';
import { Stage, alpha, springAt } from '../../lib/Look';
import { FONT_SANS, PASSITON, PASSITON_LIGHT_LOOK } from '../../brand';
import wLayout from '../../walkthrough-layout.json';
import liveLayout from '../../live-layout.json';
import { WalkthroughCaption } from '../WalkthroughCaption';

export const W5_FLYOVER_DURATION = 280; // 9.33s @30fps

const L = PASSITON_LIGHT_LOOK;
const ACC = PASSITON.primary;
const GOLD = PASSITON.accentYellow;
const CAM_EASE = bezier(0.55, 0, 0.18, 1);

const PROFILE_W = 1920;
const PROFILE_H = wLayout.profile.pageH; // 1080
const BROWSE_H = wLayout.browseClosest.pageH; // 1321

// Exact real UI targets measured by capture-walkthrough.mjs
const P_LOC = wLayout.profile.locationCard; // { x: 1102, y: 287, w: 427, h: 513 }
const P_GPS = wLayout.profile.gpsBtn; // { x: 1127, y: 470, w: 211, h: 36 }
const P_AREA = wLayout.profile.areaInput; // { x: 1127, y: 544, w: 377, h: 46 }
const P_SLIDER = wLayout.profile.slider; // { x: 1127, y: 672, w: 377, h: 16 }
const P_SAVE = wLayout.profile.saveLocBtn; // { x: 1127, y: 731, w: 125, h: 44 }

const B_BANNER = wLayout.browseClosest.banner; // { x: 660, y: 369, w: 868, h: 38 }
const B_SORT = wLayout.browseClosest.sortSelect; // { x: 1386, y: 423, w: 142, h: 36 }
const B_SLOT0 = liveLayout.browse.cards[0]; // broken laptop slot to patch cleanly with armchair

// Part A timing (Profile & Location: f0..f168)
const CUT_B = 166; // Smooth slide/dissolve from /dashboard/profile -> /browse
const CLICK_GPS = 36;
const DRAG_START = 84;
const DRAG_END = 110;
const CLICK_SAVE = 132;

// Part B timing (Browse nearby: f166..f280)
const CLICK_BANNER = 198;
const CLICK_SORT = 236;

// Part A camera path (profile coordinates)
const camA = (f: number) => {
  const c0 = { x: 1080, y: 520, s: 1.06 };
  const c1 = { x: P_LOC.x + P_LOC.w / 2, y: P_LOC.y + 215, s: 1.72 }; // GPS + Area close-up
  const c2 = { x: P_LOC.x + P_LOC.w / 2, y: P_LOC.y + 370, s: 1.78 }; // Slider + Save close-up

  let { x, y, s } = c0;
  s *= mix(0.95, 1, ramp(f, 0, 16, EASE.snappy));

  const u1 = ramp(f, 16, 20, CAM_EASE);
  x = mix(x, c1.x, u1);
  y = mix(y, c1.y, u1);
  s = mix(s, c1.s, u1);

  const u2 = ramp(f, 70, 20, CAM_EASE);
  x = mix(x, c2.x, u2);
  y = mix(y, c2.y, u2);
  s = mix(s, c2.s, u2);
  const hop = u2 > 0 && u2 < 1 ? 0.06 * Math.sin(Math.PI * u2) : 0;
  s *= 1 - hop;

  return { x, y, s };
};

// Part A cursor (leads camera with light curved arc)
const cursorA = (f: number) => {
  const start = { x: 960, y: 580 };
  const gpsPt = { x: P_GPS.x + P_GPS.w * 0.55, y: P_GPS.y + P_GPS.h * 0.52 };
  // Slider: drag from 12 km (~46% along track) -> 5 km (~17% along track)
  const sliderFrom = { x: P_SLIDER.x + P_SLIDER.w * 0.46, y: P_SLIDER.y + P_SLIDER.h * 0.5 };
  const sliderTo = { x: P_SLIDER.x + P_SLIDER.w * 0.17, y: P_SLIDER.y + P_SLIDER.h * 0.5 };
  const savePt = { x: P_SAVE.x + P_SAVE.w * 0.52, y: P_SAVE.y + P_SAVE.h * 0.52 };

  const arcTo = (from: { x: number; y: number }, to: { x: number; y: number }, u: number) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const bow = Math.sin(Math.PI * u) * Math.min(70, len * 0.14);
    return {
      x: mix(from.x, to.x, u) + (-dy / len) * bow,
      y: mix(from.y, to.y, u) + (dx / len) * bow,
    };
  };

  if (f < 66) {
    return arcTo(start, gpsPt, ramp(f, 14, 18, EASE.swift));
  }
  if (f < DRAG_START) {
    return arcTo(gpsPt, sliderFrom, ramp(f, 66, 16, EASE.swift));
  }
  if (f < DRAG_END + 6) {
    const d = ramp(f, DRAG_START, DRAG_END - DRAG_START, EASE.smooth);
    return { x: mix(sliderFrom.x, sliderTo.x, d), y: sliderFrom.y };
  }
  return arcTo(sliderTo, savePt, ramp(f, DRAG_END + 6, 14, EASE.swift));
};

// Part B camera path (/browse coordinates)
const camB = (f: number) => {
  const b0 = { x: 1020, y: 490, s: 1.24 };
  const b1 = { x: B_BANNER.x + B_BANNER.w * 0.48, y: B_BANNER.y + 90, s: 1.62 }; // Banner focus
  const b2 = { x: B_SORT.x - 160, y: B_SORT.y + 135, s: 1.56 }; // Closest-to-me sort focus
  const b3 = { x: 1050, y: 635, s: 1.18 }; // Overview of clean sorted listings

  let { x, y, s } = b0;
  const u1 = ramp(f, CUT_B + 4, 22, CAM_EASE);
  x = mix(x, b1.x, u1);
  y = mix(y, b1.y, u1);
  s = mix(s, b1.s, u1);

  const u2 = ramp(f, 214, 18, CAM_EASE);
  x = mix(x, b2.x, u2);
  y = mix(y, b2.y, u2);
  s = mix(s, b2.s, u2);

  const u3 = ramp(f, 246, 22, EASE.smooth);
  x = mix(x, b3.x, u3);
  y = mix(y, b3.y, u3);
  s = mix(s, b3.s, u3);

  return { x, y, s };
};

const cursorB = (f: number) => {
  const start = { x: 820, y: 540 };
  const bannerPt = { x: B_BANNER.x + 390, y: B_BANNER.y + B_BANNER.h / 2 };
  const sortPt = { x: B_SORT.x + B_SORT.w * 0.55, y: B_SORT.y + B_SORT.h * 0.52 };

  if (f < 212) {
    const u = ramp(f, CUT_B + 8, 18, EASE.swift);
    return { x: mix(start.x, bannerPt.x, u), y: mix(start.y, bannerPt.y, u) - Math.sin(Math.PI * u) * 32 };
  }
  const u = ramp(f, 212, 18, EASE.swift);
  return { x: mix(bannerPt.x, sortPt.x, u), y: mix(bannerPt.y, sortPt.y, u) - Math.sin(Math.PI * u) * 44 };
};

// macOS-style sharp pointer cursor (screen-constant 42px)
const PointerCursor: React.FC<{ press: number }> = ({ press }) => (
  <svg
    viewBox="0 0 24 24"
    width={42}
    height={42}
    style={{
      position: 'absolute',
      left: -3,
      top: -2,
      overflow: 'visible',
      filter: 'drop-shadow(0 2px 2px rgba(25,36,78,0.38)) drop-shadow(0 8px 14px rgba(25,36,78,0.26))',
      transform: `scale(${(1 - 0.16 * press).toFixed(3)})`,
      transformOrigin: '3px 2px',
    }}
  >
    <path
      d="M4.5 2.5 L4.5 19.2 L8.9 15 L11.9 21.6 L14.9 20.3 L11.9 13.8 L18.2 13.4 Z"
      fill="#19244e"
      stroke="#ffffff"
      strokeWidth={1.7}
      strokeLinejoin="round"
    />
  </svg>
);

export const W5CursorFlyover: React.FC = () => {
  const frame = useCurrentFrame();
  const intro = ramp(frame, 0, 12, EASE.out);

  // Part A -> Part B crossfade + subtle horizontal handoff (10f)
  const swapT = ramp(frame, CUT_B, 10, EASE.snappy);
  const inPartB = frame >= CUT_B + 5;

  // Camera + SpeedBlur velocities
  const cA = camA(frame);
  const cB = camB(frame);
  const scrA = (f: number) => {
    const c = camA(f);
    return { x: 960 - c.x * c.s, y: 540 - c.y * c.s };
  };
  const scrB = (f: number) => {
    const c = camB(f);
    return { x: 960 - c.x * c.s, y: 540 - c.y * c.s };
  };
  const vA1 = scrA(frame + 0.5);
  const vA0 = scrA(frame - 0.5);
  const vB1 = scrB(frame + 0.5);
  const vB0 = scrB(frame - 0.5);

  // Active cursor screen coordinates
  const curWorld = inPartB ? cursorB(frame) : cursorA(frame);
  const curCam = inPartB ? cB : cA;
  const cx = 960 + (curWorld.x - curCam.x) * curCam.s;
  const cy = 540 + (curWorld.y - curCam.y) * curCam.s;

  // Press & ripple across all 4 clicks + slider drag hold
  const clickFrames = [CLICK_GPS, CLICK_SAVE, CLICK_BANNER, CLICK_SORT];
  let press = frame >= DRAG_START && frame <= DRAG_END ? 0.85 : 0;
  let ripple = -1;
  for (const cf of clickFrames) {
    const pf = frame - cf;
    if (pf > -2 && pf < 8) {
      press = Math.max(press, pf < 1 ? ramp(pf, -2, 3, EASE.swift) : 1 - ramp(pf, 1, 6, EASE.overshoot));
    }
    if (pf >= 0 && pf < 18) ripple = pf / 18;
  }

  // Interactive UI state responses in Part A
  const gpsPop = frame < CLICK_GPS + 2 ? 0 : springAt(frame, CLICK_GPS + 2, { damping: 14, stiffness: 220 });
  const dragU = ramp(frame, DRAG_START, DRAG_END - DRAG_START, EASE.smooth);
  const radiusKm = Math.round(mix(12, 5, dragU));
  const sliderPct = ((radiusKm - 1) / 24) * 100;
  const saveToast = frame < CLICK_SAVE + 2 ? 0 : springAt(frame, CLICK_SAVE + 2, { damping: 15, stiffness: 210 });

  // Interactive UI state responses in Part B
  const bannerRing = interpolate(frame, [CLICK_BANNER, CLICK_BANNER + 8, CLICK_BANNER + 32], [0, 1, 0.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sortRing = frame < CLICK_SORT + 1 ? 0 : springAt(frame, CLICK_SORT + 1, { damping: 14, stiffness: 220 });

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON.paper, overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.5, y: -0.05 }} fill={{ x: 0.1, y: 1 }} />

      {/* PART A: /dashboard/profile */}
      {swapT < 1 ? (
        <AbsoluteFill
          style={{
            opacity: intro * (1 - swapT),
            transform: `translateX(${(-swapT * 120).toFixed(1)}px)`,
          }}
        >
          <SpeedBlur vx={vA1.x - vA0.x} vy={vA1.y - vA0.y} amount={0.08} max={7}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: PROFILE_W,
                height: PROFILE_H,
                transformOrigin: '0 0',
                transform: `translate(${(960 - cA.x * cA.s).toFixed(2)}px, ${(540 - cA.y * cA.s).toFixed(2)}px) scale(${cA.s.toFixed(5)})`,
              }}
            >
              <Img
                src={staticFile('textures/walkthrough/profile-full.png')}
                style={{ width: PROFILE_W, height: PROFILE_H, display: 'block' }}
              />

              {/* Mask the default login toast at bottom-right so frame stays pristine */}
              <div
                style={{
                  position: 'absolute',
                  right: 12,
                  bottom: 12,
                  width: 410,
                  height: 62,
                  background: PASSITON.paper,
                }}
              />

              {/* Highlight ring on "Approximate area name" when GPS calibrates */}
              {gpsPop > 0.02 ? (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      left: P_AREA.x - 3,
                      top: P_AREA.y - 3,
                      width: P_AREA.w + 6,
                      height: P_AREA.h + 6,
                      borderRadius: 14,
                      border: `2px solid ${ACC}`,
                      boxShadow: `0 0 18px ${alpha(ACC, 0.28 * gpsPop)}`,
                      opacity: gpsPop,
                      pointerEvents: 'none',
                    }}
                  />
                  {/* Floating calibrated status pill right next to the GPS button */}
                  <div
                    style={{
                      position: 'absolute',
                      left: P_GPS.x + P_GPS.w + 10,
                      top: P_GPS.y - 1,
                      height: 38,
                      padding: '0 14px',
                      borderRadius: 999,
                      background: '#dff5f1',
                      border: '1.5px solid #0f766e',
                      color: '#0f766e',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontFamily: FONT_SANS,
                      fontSize: 13,
                      fontWeight: 700,
                      boxShadow: softShadow(8, { color: PASSITON.ink }),
                      opacity: Math.min(1, gpsPop * 1.5),
                      transform: `scale(${(0.84 + 0.16 * gpsPop).toFixed(3)})`,
                      transformOrigin: '0% 50%',
                    }}
                  >
                    <span>✓</span>
                    <span>GPS calibrated</span>
                  </div>
                </>
              ) : null}

              {/* Live animated Default Search Radius slider overlay (12 km -> 5 km) */}
              <div
                style={{
                  position: 'absolute',
                  left: P_SLIDER.x - 4,
                  top: P_SLIDER.y - 30,
                  width: P_SLIDER.w + 8,
                  height: 54,
                  background: PASSITON.paper,
                  padding: '4px 4px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 13, fontWeight: 700, color: PASSITON.ink }}>
                    Default search radius
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 14,
                      fontWeight: 800,
                      color: ACC,
                      padding: '2px 9px',
                      borderRadius: 999,
                      background: PASSITON.surfaceSoft,
                    }}
                  >
                    {radiusKm} km
                  </span>
                </div>
                <div style={{ position: 'relative', height: 8, borderRadius: 999, background: '#dde5ea' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${sliderPct.toFixed(2)}%`,
                      borderRadius: 999,
                      background: ACC,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: `calc(${sliderPct.toFixed(2)}% - 9px)`,
                      top: -5,
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: ACC,
                      border: '2.5px solid #ffffff',
                      boxShadow: '0 2px 6px rgba(25,36,78,0.3)',
                    }}
                  />
                </div>
              </div>

              {/* Save location confirmation pill */}
              {saveToast > 0.02 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: P_SAVE.x + P_SAVE.w + 14,
                    top: P_SAVE.y + 3,
                    height: 38,
                    padding: '0 16px',
                    borderRadius: 999,
                    background: PASSITON.ink,
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: FONT_SANS,
                    fontSize: 13,
                    fontWeight: 700,
                    boxShadow: softShadow(10, { color: PASSITON.ink }),
                    opacity: Math.min(1, saveToast * 1.6),
                    transform: `translateX(${((1 - saveToast) * 14).toFixed(1)}px)`,
                  }}
                >
                  <span style={{ color: PASSITON.surface }}>✓</span>
                  <span>Radius saved (5 km)</span>
                </div>
              ) : null}
            </div>
          </SpeedBlur>
        </AbsoluteFill>
      ) : null}

      {/* PART B: /browse sorted by Closest to me */}
      {swapT > 0 ? (
        <AbsoluteFill
          style={{
            opacity: swapT,
            transform: `translateX(${((1 - swapT) * 120).toFixed(1)}px)`,
          }}
        >
          <SpeedBlur vx={vB1.x - vB0.x} vy={vB1.y - vB0.y} amount={0.08} max={7}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 1920,
                height: BROWSE_H,
                transformOrigin: '0 0',
                transform: `translate(${(960 - cB.x * cB.s).toFixed(2)}px, ${(540 - cB.y * cB.s).toFixed(2)}px) scale(${cB.s.toFixed(5)})`,
              }}
            >
              <Img
                src={staticFile('textures/walkthrough/browse-closest.png')}
                style={{ width: 1920, height: BROWSE_H, display: 'block' }}
              />

              {/* Cleanly replace broken-image slot #0 with non-duplicate Indoor plant starter trio (0.8 km away) matching exact row-1 geometry */}
              <div
                style={{
                  position: 'absolute',
                  left: B_SLOT0.x,
                  top: B_SLOT0.y,
                  width: B_SLOT0.w,
                  height: B_SLOT0.h,
                  background: PASSITON.paper,
                  fontFamily: FONT_SANS,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: B_SLOT0.w,
                    height: 201,
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: '#eef4f4',
                  }}
                >
                  <Img
                    src={staticFile('textures/live/room-full.png')}
                    style={{
                      position: 'absolute',
                      left: -1267,
                      top: -348,
                      width: 1920,
                      height: 1345,
                      display: 'block',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: 10,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: 'rgba(196, 231, 229, 0.94)',
                      color: PASSITON.ink,
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    Plants &amp; Home
                  </div>
                </div>
                <div
                  style={{
                    marginTop: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 6,
                    color: PASSITON.ink,
                    fontSize: 12.5,
                    fontWeight: 700,
                    lineHeight: 1.3,
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Indoor plant tr...
                  </span>
                  <span style={{ whiteSpace: 'nowrap' }}>Rp 65.000</span>
                </div>
                <div
                  style={{
                    marginTop: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 10.5,
                    color: PASSITON.ink2,
                  }}
                >
                  <span
                    style={{
                      padding: '2px 7px',
                      borderRadius: 999,
                      background: PASSITON.surfaceSoft,
                      color: PASSITON.primary,
                      fontWeight: 700,
                      fontSize: 10,
                    }}
                  >
                    Sale
                  </span>
                  <span>Like new · 0.8 km away</span>
                </div>
              </div>

              {/* Proximity banner marigold/cobalt highlight */}
              {bannerRing > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: B_BANNER.x - 4,
                    top: B_BANNER.y - 4,
                    width: B_BANNER.w + 8,
                    height: B_BANNER.h + 8,
                    borderRadius: 14,
                    border: `2.5px solid ${ACC}`,
                    boxShadow: `0 0 22px ${alpha(ACC, 0.25 * bannerRing)}`,
                    opacity: bannerRing,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              {/* Closest-to-me sort pill highlight */}
              {sortRing > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: B_SORT.x - 4,
                    top: B_SORT.y - 4,
                    width: B_SORT.w + 8,
                    height: B_SORT.h + 8,
                    borderRadius: 12,
                    border: `2.5px solid ${GOLD}`,
                    boxShadow: `0 0 20px ${alpha(GOLD, 0.42 * sortRing)}`,
                    opacity: sortRing,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}
            </div>
          </SpeedBlur>
        </AbsoluteFill>
      ) : null}

      {/* Screen-space click ripple + constant-size cursor */}
      {ripple >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: cx - 38,
            top: cy - 38,
            width: 76,
            height: 76,
            borderRadius: '50%',
            border: `3px solid ${alpha(ACC, (1 - ripple) * 0.9)}`,
            background: alpha(ACC, (1 - ripple) * 0.14),
            transform: `scale(${(0.32 + EASE.out(ripple) * 1.25).toFixed(3)})`,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        />
      )}
      <div style={{ position: 'absolute', left: cx, top: cy, opacity: intro, pointerEvents: 'none', zIndex: 41 }}>
        <PointerCursor press={press} />
      </div>

      {/* Concise instructional captions (>=56px per Q11) */}
      <WalkthroughCaption
        frame={frame}
        segments={[
          { step: 'STEP 1', text: 'Calibrate GPS & set your radius', from: 12, to: 162 },
          { step: 'STEP 1', text: 'Browse items sorted by distance', from: 174, to: 274 },
        ]}
      />
    </AbsoluteFill>
  );
};
