// S2: spotlight-hero-card — Adapted directly from demos/opening/spotlight-hero-card/SpotlightHeroCard.tsx
// Preserves theater dimming -> 3-stop spotlight search -> card-shaped page-space light hole ->
// 18f side-horizontal 3D push-in (rotY 34°, 4x hires cutout crossfade) -> rise overshoot + sin bob ->
// 2-lap outline beam -> 3D page-space callout with marigold highlight -> reseat + 30f true hold.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { PageCam2D, type CamKey2D } from '../lib/PageCam2D';
import { EASE, Grain, ramp } from '../lib/Polish';
import { Dust, alpha } from '../lib/Look';
import { FONT_SANS, FONT_SERIF, PASSITON, PASSITON_DARK_LOOK } from '../brand';
import layout from '../live-layout.json';

export const S2_HERO_DEFAULTS = {
  line1: 'Buy, rent, swap,',
  line2: 'or gift nearby.',
  highlightColor: PASSITON.accentYellow,
  duration: 172,
};

export type S2HeroProps = Partial<typeof S2_HERO_DEFAULTS>;

const PAGE_H = layout.home.pageH;
const HERO_IDX = layout.home.heroCardIndex; // Sunny yellow reading armchair (x=971, y=1444, w=268, h=349)
const CARD = layout.home.cards[HERO_IDX];
const MCX = CARD.x + CARD.w / 2; // 1105
const MCY = CARD.y + CARD.h / 2; // 1618.5
const RADIUS = 20;
const FRAME_PAD = 10; // crisp white card border so floating 3D card never looks cut at text edges

const GOLD = PASSITON.accentYellow;
const BEAM_CORE = 'rgba(255, 250, 238, 0.98)';
const LAMP = '255, 240, 214';
const PATCH = PASSITON.paper;

// Exact tuned beat frames from SpotlightHeroCard.tsx
const LOCK = 34;
const PUSH0 = 40;
const PUSH1 = 58;
const RISE0 = 56;
const RISE1 = 66;
const RESEAT0 = 124;
const LAND = 142;

const CAM_KEYS: CamKey2D[] = [
  { frame: 0, cx: 960, cy: 1380, zoom: 0.86, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: PUSH0, cx: 960, cy: 1380, zoom: 0.86, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: PUSH1, cx: MCX - 110, cy: MCY - 6, zoom: 2.35, rotX: 7, rotY: 32, rotZ: 1.5, persp: 1200 },
  { frame: 172, cx: MCX - 110, cy: MCY - 6, zoom: 2.35, rotX: 7, rotY: 32, rotZ: 1.5, persp: 1200 },
];

const PUSH_EASE = Easing.bezier(0.35, 0, 0.2, 1);
const POP_EASE = Easing.bezier(0.2, 1.25, 0.3, 1);
const RESEAT_EASE = Easing.bezier(0.4, 0, 0.3, 1.05);
const clampOpt = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const camAt = (frame: number) => {
  let a = CAM_KEYS[0];
  let b = CAM_KEYS[CAM_KEYS.length - 1];
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    if (frame >= CAM_KEYS[i].frame && frame <= CAM_KEYS[i + 1].frame) {
      a = CAM_KEYS[i];
      b = CAM_KEYS[i + 1];
      break;
    }
  }
  const t = a.frame === b.frame ? 1 : interpolate(frame, [a.frame, b.frame], [0, 1], { ...clampOpt, easing: PUSH_EASE });
  const m = (x?: number, y?: number) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * t;
  return {
    cx: m(a.cx, b.cx),
    cy: m(a.cy, b.cy),
    zoom: m(a.zoom, b.zoom),
    rotX: m(a.rotX, b.rotX),
    rotY: m(a.rotY, b.rotY),
    rotZ: m(a.rotZ, b.rotZ),
    persp: m(a.persp, b.persp),
  };
};

const NoteCam: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) => {
  const c = camAt(frame);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, perspective: `${c.persp * c.zoom}px`, perspectiveOrigin: '960px 540px' }}>
        <div
          style={{
            position: 'absolute',
            width: 1920,
            height: PAGE_H,
            zoom: c.zoom,
            transformOrigin: `${c.cx}px ${c.cy}px`,
            transformStyle: 'preserve-3d',
            transform: `translate(${960 / c.zoom - c.cx}px, ${540 / c.zoom - c.cy}px) rotateY(${c.rotY}deg) rotateX(${c.rotX}deg) rotateZ(${c.rotZ}deg)`,
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S2SpotlightHeroCard: React.FC<S2HeroProps> = (rawProps) => {
  const { line1, line2, highlightColor } = { ...S2_HERO_DEFAULTS, ...rawProps };
  const frame = useCurrentFrame();

  // Stage lamp switch-on: flash -> dip -> steady
  const lamp = interpolate(frame, [1, 3, 4, 6], [0, 1, 0.62, 1], clampOpt);

  // Screen-space spotlight wandering 3 intermediate stops -> locking onto hero card (x=1105, y=1618 -> ~57%, 69%)
  const ST = [4, 10, 13, 19, 22, 28, LOCK, PUSH1];
  const spotX = interpolate(frame, ST, [34, 34, 68, 68, 46, 46, 56, 62], { ...clampOpt, easing: EASE.smooth });
  const spotY = interpolate(frame, ST, [36, 36, 44, 44, 64, 64, 68, 54], { ...clampOpt, easing: EASE.smooth });
  const poolBase = interpolate(frame, [22, LOCK, PUSH1], [380, 290, 460], { ...clampOpt, easing: EASE.swift });
  const pulse = interpolate(frame, [LOCK, LOCK + 4, LOCK + 10], [0, 0.06, 0], clampOpt);
  const breathe = 1 + 0.015 * Math.sin((frame - LAND) / 14) * ramp(frame, LAND, 20, EASE.out);
  const poolRx = poolBase * (1 + pulse) * breathe;
  const poolRy = poolBase * interpolate(frame, [PUSH0, PUSH1], [0.85, 0.96], clampOpt) * (1 + pulse) * breathe;
  const dark = interpolate(frame, [0, LOCK, PUSH1], [0.88, 0.91, 0.93], clampOpt);

  const cardLight = ramp(frame, LOCK + 4, PUSH1 - LOCK - 4, EASE.smooth);
  const holdBreath = 1 + 0.012 * Math.sin((frame - LAND) / 14) * ramp(frame, LAND, 20, EASE.out);

  // Card arc: rise -> hover bob -> reseat + landing press
  const rise = interpolate(frame, [RISE0, RISE1], [0, 1], { ...clampOpt, easing: POP_EASE });
  const reseat = interpolate(frame, [RESEAT0, LAND], [0, 1], { ...clampOpt, easing: RESEAT_EASE });
  const lift = rise * (1 - reseat);
  const bob = Math.sin(((frame - RISE1) / 40) * Math.PI * 2) * 4 * lift;
  const z = 105 * lift + bob;
  const landed = frame >= LAND;
  const press = interpolate(frame, [LAND - 4, LAND - 1, LAND], [1, 0.996, 1], clampOpt);
  const shadow = `${-10 * lift}px ${10 * lift}px ${12 + 12 * lift}px rgba(10,14,28,${0.38 * lift}), ${-36 * lift}px ${48 * lift}px ${90 * lift}px rgba(10,14,28,${0.46 * lift})`;

  const slotVis = Math.min(1, rise * 2) * (1 - reseat);
  const landPulse = interpolate(frame, [LAND - 4, LAND, LAND + 14], [0, 1, 0], clampOpt);
  const slotEdge = Math.min(1, 0.45 * (1 - reseat)) + landPulse * 0.5;

  // Outline beam: 2 laps (lap1 fast & bright, lap2 slower & subtler)
  const beam1Prog = interpolate(frame, [68, 82], [0, 1], { ...clampOpt, easing: EASE.linear });
  const beam1On = frame >= 67 && frame <= 83;
  const beam2Prog = interpolate(frame, [88, 108], [0, 1], { ...clampOpt, easing: EASE.swift });
  const beam2On = frame >= 87 && frame <= 109;
  const beamTrail = interpolate(frame, [108, 122], [0.4, 0], clampOpt);
  const bw = CARD.w + FRAME_PAD * 2 + 6;
  const bh = CARD.h + FRAME_PAD * 2 + 6;

  // Crossfade to 4x hero cutout during push-in (Q2)
  const hiresIn = interpolate(frame, [PUSH0, PUSH0 + 6], [0, 1], clampOpt);
  const rimOn = 0.5 * Math.min(1, lift + ramp(frame, PUSH0, 16, EASE.linear));

  // 3D page-space annotation (C3)
  const noteIn = ramp(frame, 70, 14, EASE.out);
  const noteSettle = interpolate(frame, [RESEAT0 - 4, LAND], [0, 1], { ...clampOpt, easing: RESEAT_EASE });
  const noteZ = 4 + (84 + Math.sin(((frame - 70) / 44) * Math.PI * 2) * 3) * (1 - noteSettle);
  const hl = ramp(frame, 84, 12, EASE.swift);

  // Volumetric light cone from upper right
  const px = (spotX / 100) * 1920;
  const py = (spotY / 100) * 1080;
  const sx = px + 420;
  const sy = -720;
  const coneW = poolRx * 0.6;
  const cone = `${sx - 26}px ${sy}px, ${sx + 26}px ${sy}px, ${px + coneW}px ${py}px, ${px - coneW}px ${py}px`;

  // Clean replacement for slot 0 on home-full.png if broken image exists
  const slot0 = layout.home.cards[0];
  const cleanSwap = layout.home.cards[4]; // Manual stainless burr coffee grinder

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON_DARK_LOOK.bg[2] }}>
      <PageCam2D src="textures/live/home-full.png" pageH={PAGE_H} keys={CAM_KEYS} ease={PUSH_EASE} bg={PASSITON_DARK_LOOK.bg[1]}>
        {/* Patch slot 0 cleanly if its image failed to load on the live dev server */}
        {!slot0.imgOk && cleanSwap ? (
          <div style={{ position: 'absolute', left: slot0.x, top: slot0.y, width: slot0.w, height: slot0.h, background: PASSITON.paper, borderRadius: 17, overflow: 'hidden' }}>
            <Img src={staticFile(`textures/live/${cleanSwap.file}`)} style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        ) : null}

        {/* Subtle rim light along bottom edge */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(196,231,229,0.75)', filter: 'blur(6px)', opacity: rimOn, pointerEvents: 'none' }} />

        {/* Page-space dark theater mask with soft card-shaped cutout (translateZ 1px under hero card) */}
        {cardLight > 0.001 ? (
          <svg width={1920} height={PAGE_H} style={{ position: 'absolute', left: 0, top: 0, transform: 'translateZ(1px)', opacity: cardLight, pointerEvents: 'none' }}>
            <defs>
              <filter id="p-shc-tight" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20" /></filter>
              <filter id="p-shc-wide" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="56" /></filter>
              <mask id="p-shc-hole" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={PAGE_H}>
                <rect x={0} y={0} width={1920} height={PAGE_H} fill="white" />
                <rect x={CARD.x - 64} y={CARD.y - 54} width={CARD.w + 128} height={CARD.h + 108} rx={68} fill="#262626" filter="url(#p-shc-wide)" />
                <rect x={CARD.x - FRAME_PAD - 12} y={CARD.y - FRAME_PAD - 12} width={CARD.w + FRAME_PAD * 2 + 24} height={CARD.h + FRAME_PAD * 2 + 24} rx={RADIUS + 12} fill="black" filter="url(#p-shc-tight)" />
              </mask>
            </defs>
            <rect x={0} y={0} width={1920} height={PAGE_H} fill="rgb(14,19,42)" fillOpacity={Math.min(0.96, 0.93 * holdBreath)} mask="url(#p-shc-hole)" />
          </svg>
        ) : null}

        <div style={{ transformStyle: 'preserve-3d' }}>
          {/* Home slot outline left behind while hero card hovers */}
          {slotVis > 0.02 || landPulse > 0.02 ? (
            <div
              style={{
                position: 'absolute',
                left: CARD.x - FRAME_PAD - 2,
                top: CARD.y - FRAME_PAD - 2,
                width: CARD.w + FRAME_PAD * 2 + 4,
                height: CARD.h + FRAME_PAD * 2 + 4,
                transform: 'translateZ(1.5px)',
                background: slotVis > 0.02 ? PATCH : 'transparent',
                borderRadius: RADIUS,
                boxShadow: `inset 0 0 24px rgba(37,60,150,${(0.16 * slotEdge).toFixed(3)})`,
                opacity: Math.max(slotVis, landPulse),
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: RADIUS,
                  border: `1.5px solid ${highlightColor}`,
                  opacity: slotEdge,
                  boxShadow: landPulse > 0.02 ? `0 0 ${(24 * landPulse).toFixed(1)}px ${alpha(highlightColor, 0.85)}` : undefined,
                }}
              />
            </div>
          ) : null}

          {/* Floating Hero Listing Card (4x cutout inside a crisp 10px white card border) */}
          <div
            style={{
              position: 'absolute',
              left: CARD.x - FRAME_PAD,
              top: CARD.y - FRAME_PAD,
              width: CARD.w + FRAME_PAD * 2,
              height: CARD.h + FRAME_PAD * 2,
              transform: `translateZ(${(z + 2).toFixed(2)}px) scale(${press})`,
              transformOrigin: 'center center',
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: RADIUS,
                overflow: 'hidden',
                background: PASSITON.paper,
                border: `1px solid ${PASSITON.line}`,
                boxSizing: 'border-box',
                boxShadow: landed ? 'none' : shadow,
              }}
            >
              <Img
                src={staticFile(`textures/live/${CARD.file}`)}
                style={{ position: 'absolute', left: FRAME_PAD, top: FRAME_PAD, width: CARD.w, height: CARD.h, display: 'block' }}
              />
              <Img
                src={staticFile('textures/live/hero-card-hires.png')}
                style={{ position: 'absolute', left: FRAME_PAD, top: FRAME_PAD, width: CARD.w, height: CARD.h, display: 'block', opacity: hiresIn }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(200deg, rgba(${LAMP},0.28), rgba(${LAMP},0) 45%, rgba(25,36,78,0.08) 100%)`,
                  opacity: lift,
                  pointerEvents: 'none',
                }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: RADIUS,
                boxShadow: `inset 0 0 0 1px rgba(255,255,255,${(0.7 * lift).toFixed(3)}), 0 0 0 1.5px rgba(196,231,229,${(0.72 * cardLight).toFixed(3)}), 0 0 42px rgba(245,154,30,${(0.18 * cardLight).toFixed(3)})`,
                pointerEvents: 'none',
              }}
            />

            {/* 2-lap marigold outline beam (Q4: single hero light accent, clipped to rounded border) */}
            {(beam1On || beam2On) && lift > 0.4 ? (
              <svg
                width={bw}
                height={bh}
                viewBox={`0 0 ${bw} ${bh}`}
                style={{
                  position: 'absolute',
                  left: -3,
                  top: -3,
                  overflow: 'visible',
                  pointerEvents: 'none',
                  opacity: beam1On ? 1 : 0.62,
                  filter: `drop-shadow(0 0 6px ${alpha(highlightColor, 0.9)}) drop-shadow(0 0 16px rgba(255,236,200,0.55))`,
                }}
              >
                <rect
                  x={2}
                  y={2}
                  width={bw - 4}
                  height={bh - 4}
                  rx={RADIUS}
                  fill="none"
                  stroke={highlightColor}
                  strokeWidth={beam1On ? 4.5 : 3}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="0.16 1"
                  strokeDashoffset={-(beam1On ? beam1Prog : beam2Prog)}
                />
                <rect
                  x={2}
                  y={2}
                  width={bw - 4}
                  height={bh - 4}
                  rx={RADIUS}
                  fill="none"
                  stroke={BEAM_CORE}
                  strokeWidth={beam1On ? 2 : 1.5}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="0.16 1"
                  strokeDashoffset={-(beam1On ? beam1Prog : beam2Prog)}
                />
              </svg>
            ) : null}
            {beamTrail > 0.01 ? (
              <div style={{ position: 'absolute', inset: -3, borderRadius: RADIUS + 3, border: `1.5px solid ${GOLD}`, opacity: beamTrail, pointerEvents: 'none' }} />
            ) : null}
          </div>
        </div>
      </PageCam2D>

      {/* Screen-space theater lighting layers */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(${(poolRx * 1.35).toFixed(1)}px ${(poolRy * 1.35).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(14,19,42,0) 0%, rgba(14,19,42,0) 26%, rgba(14,19,42,${(dark * 0.25).toFixed(3)}) 44%, rgba(14,19,42,${(dark * 0.62).toFixed(3)}) 62%, rgba(14,19,42,${(dark * 0.9).toFixed(3)}) 80%, rgba(14,19,42,${dark.toFixed(3)}) 100%)`,
          mixBlendMode: 'multiply',
          pointerEvents: 'none',
          opacity: lamp * (1 - cardLight),
        }}
      />
      <AbsoluteFill style={{ background: 'rgba(14,19,42,1)', mixBlendMode: 'multiply', opacity: 0.84 * (1 - lamp), pointerEvents: 'none' }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(${(poolRx * 1.2).toFixed(1)}px ${(poolRy * 1.2).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(${LAMP},0.22) 0%, rgba(${LAMP},0.10) 50%, rgba(${LAMP},0) 80%)`,
          mixBlendMode: 'soft-light',
          pointerEvents: 'none',
          opacity: lamp * (1 - cardLight),
        }}
      />

      {/* Volumetric light beam + deterministic dust */}
      <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none', opacity: lamp * (1 - 0.45 * ramp(frame, PUSH0, 18, EASE.smooth)) }}>
        <div style={{ position: 'absolute', inset: 0, filter: 'blur(28px)' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: `polygon(${cone})`,
              background: `linear-gradient(${((Math.atan2(py - sy, px - sx) * 180) / Math.PI - 90).toFixed(1)}deg, rgba(${LAMP},0.32) 0%, rgba(${LAMP},0.14) 60%, rgba(${LAMP},0.05) 100%)`,
            }}
          />
        </div>
        <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${cone})` }}>
          <Dust look={PASSITON_DARK_LOOK} count={32} seed={4} drift={0.28} opacity={0.55} color="#fff1dc" />
        </div>
      </AbsoluteFill>

      {/* 3D Page-space Callout (C3: same camera perspective, rendered above lighting so it stays crisp) */}
      <NoteCam frame={frame}>
        {frame >= 70 ? (
          <div style={{ transformStyle: 'preserve-3d', pointerEvents: 'none' }}>
            {/* Soft scrim behind callout — right edge strictly stops left of CARD.x (971) */}
            <div
              style={{
                position: 'absolute',
                left: CARD.x - 390,
                top: CARD.y + 42,
                width: 365,
                height: 220,
                transform: `translateZ(${(noteZ - 1).toFixed(2)}px) translateY(${((1 - noteIn) * 24).toFixed(2)}px)`,
                background: 'radial-gradient(ellipse 52% 52% at 50% 50%, rgba(14,19,42,0.96) 0%, rgba(14,19,42,0.88) 62%, rgba(14,19,42,0) 100%)',
                filter: 'blur(6px)',
                opacity: noteIn,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: CARD.x - 318,
                top: CARD.y + 92,
                width: 'max-content',
                whiteSpace: 'nowrap',
                transform: `translateZ(${noteZ.toFixed(2)}px) translateY(${((1 - noteIn) * 24).toFixed(2)}px)`,
                opacity: noteIn,
                filter: noteIn < 1 ? `blur(${((1 - noteIn) * 4).toFixed(2)}px)` : undefined,
                fontFamily: FONT_SERIF,
                letterSpacing: '-0.02em',
                lineHeight: 1.14,
              }}
            >
              <div style={{ fontSize: 36, fontWeight: 400, color: '#ffffff', textShadow: '0 2px 16px rgba(0,0,0,0.65)' }}>
                {line1}
              </div>
              <div style={{ position: 'relative', display: 'inline-block', marginTop: 6 }}>
                <div
                  style={{
                    position: 'absolute',
                    left: -6,
                    top: '8%',
                    bottom: '2%',
                    width: `calc(${hl.toFixed(4)} * (100% + 12px))`,
                    background: highlightColor,
                    borderRadius: 6,
                  }}
                />
                <div style={{ position: 'relative', fontSize: 36, fontWeight: 400, color: hl > 0.55 ? PASSITON.ink : '#ffffff' }}>
                  {line2}
                </div>
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontFamily: FONT_SANS,
                  fontSize: 17,
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  color: PASSITON.surface,
                  opacity: hl,
                }}
              >
                Verified neighbours · 4.5 km away
              </div>
            </div>
          </div>
        ) : null}
      </NoteCam>

      <Grain opacity={0.055} blend="soft-light" />
    </AbsoluteFill>
  );
};
