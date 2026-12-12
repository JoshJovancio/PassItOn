// S9: outro-group-photo-launch — Adapted directly from
// demos/outro/outro-group-photo-launch/OutroGroupPhotoLaunch.tsx
// Peak-energy product-launch finale: 9 real PassItOn UI cutouts from every showcased feature fly in
// from all 4 directions with overshoot + directional SpeedBlur -> crane drops in (4°->0) + stage glow +
// deterministic marigold/mint dust -> PassItOn mark & wordmark stamps center -> tagline (used once!)
// + CTA pill -> full 1.5s clean sign-off hold (R1) -> gentle fade to deep indigo.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { PageCam2D } from '../lib/PageCam2D';
import { EASE, Grain, SpeedBlur, ramp, velocity } from '../lib/Polish';
import { FONT_SANS, FONT_SERIF, PASSITON, PassItOnMark } from '../brand';
import layout from '../live-layout.json';

export const S9_OUTRO_DEFAULTS = {
  wordmark: 'PassItOn',
  tagline: 'Good things deserve another life.',
  ctaLabel: 'Browse nearby · List an item',
  duration: 171,
};

export type S9OutroProps = Partial<typeof S9_OUTRO_DEFAULTS>;

const PAGE_H = layout.home.pageH;
const FLY_EASE = Easing.bezier(0.34, 1.4, 0.44, 1); // y1 > 1 true physical overshoot!
const CRANE_EASE = Easing.bezier(0.3, 0, 0.2, 1);

type FlyEl = {
  key: string;
  file: string;
  w: number;
  h: number;
  cx: number;
  cy: number;
  scale: number;
  rot: number;
  dx: number;
  dy: number;
  radius: number;
  cue: number;
  pad?: number;
};

// 9 real PassItOn cutouts positioned with zero overlaps around the center lockup
const ELS: FlyEl[] = [
  { key: 'nav', file: 'nav.png', w: 1920, h: 83, cx: 960, cy: 70, scale: 0.62, rot: 0, dx: 0, dy: -140, radius: 12, cue: 4 },
  { key: 'hero-armchair', file: 'hero-card-hires.png', w: 268, h: 349, cx: 210, cy: 345, scale: 0.80, rot: -4.5, dx: -520, dy: 0, radius: 22, cue: 7, pad: 12 },
  { key: 'coffee-exchange', file: 'browse-card5.png', w: 201, h: 300, cx: 1715, cy: 345, scale: 0.86, rot: 4.5, dx: 520, dy: 0, radius: 20, cue: 10, pad: 10 },
  { key: 'radius-slider', file: 'float-radius.png', w: 198, h: 91, cx: 1365, cy: 178, scale: 1.0, rot: -2, dx: 360, dy: -220, radius: 16, cue: 13, pad: 12 },
  { key: 'picnic-rent', file: 'browse-card2.png', w: 201, h: 277, cx: 210, cy: 800, scale: 0.84, rot: 3.5, dx: -440, dy: 300, radius: 20, cue: 16, pad: 10 },
  { key: 'books-free', file: 'browse-card8.png', w: 201, h: 300, cx: 1715, cy: 790, scale: 0.84, rot: -3.5, dx: 440, dy: 300, radius: 20, cue: 19, pad: 10 },
  { key: 'search-bar', file: 'float-search.png', w: 1136, h: 54, cx: 685, cy: 178, scale: 0.48, rot: -1, dx: 0, dy: -240, radius: 14, cue: 22 },
  { key: 'handoff-plan', file: 'room-handoff.png', w: 278, h: 79, cx: 1335, cy: 932, scale: 1.06, rot: -2, dx: 380, dy: 240, radius: 14, cue: 25 },
  { key: 'distance-banner', file: 'float-banner.png', w: 868, h: 38, cx: 685, cy: 942, scale: 0.62, rot: 1.2, dx: -260, dy: 260, radius: 12, cue: 28 },
];

// 20 deterministic marigold/mint dust motes + 6 foreground bokeh
const DUST = Array.from({ length: 20 }, (_, i) => ({
  x: (i * 439 + 137) % 1920,
  y0: (i * 613 + 271) % 1080,
  rise: 0.32 + (i % 5) * 0.11,
  swayAmp: 9 + (i % 4) * 5,
  swayFreq: 0.022 + (i % 3) * 0.008,
  phase: (i * 0.83) % (Math.PI * 2),
  size: 2.8 + (i % 3) * 1.0,
  opacity: 0.38 + ((i * 7) % 5) * 0.09,
  gold: i % 3 !== 0,
}));
const BOKEH = Array.from({ length: 6 }, (_, i) => ({
  x: (i * 701 + 260) % 1920,
  y0: (i * 389 + 640) % 1080,
  rise: 0.55 + (i % 3) * 0.2,
  size: 16 + (i % 3) * 7,
  opacity: 0.12 + (i % 2) * 0.06,
}));

export const S9OutroLaunch: React.FC<S9OutroProps> = (rawProps) => {
  const { wordmark, tagline, ctaLabel, duration } = { ...S9_OUTRO_DEFAULTS, ...rawProps };
  const frame = useCurrentFrame();
  const letters = wordmark.split('');

  const blur = interpolate(frame, [0, 24], [0, 14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.4, 1),
  });
  const rule = interpolate(frame, [58, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.2, 1),
  });
  const tag = ramp(frame, 68, 12, EASE.out);
  const cta = ramp(frame, 78, 12, EASE.out);
  // Full 1.5s+ clean sign-off hold (f90 -> f158 = 68f hold!), then clean 12f fade to deep indigo
  const fadeOut = 1 - ramp(frame, duration - 12, 11, EASE.exit);
  const recede = interpolate(frame, [42, 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Crane camera dropping into place then slow continuous push
  const craneT = interpolate(frame, [0, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CRANE_EASE,
  });
  const pushT = ramp(frame, 36, duration - 36, EASE.smooth);
  const camScale = 1.06 - 0.06 * craneT + 0.035 * pushT;
  const camTilt = 4 * (1 - craneT);

  const sweepX = interpolate(frame, [2, 14], [-700, 2020], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.6, 1),
  });
  const sweepOpacity = interpolate(frame, [2, 5, 11, 14], [0, 0.16, 0.16, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const stageLight = interpolate(frame, [42, 50, 58], [0, 0.65, 0.44], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const vignette = interpolate(frame, [42, 54], [0, 0.14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const ruleExt = interpolate(frame, [58, 66], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.2, 1),
  });
  const ruleExtFade = interpolate(frame, [66, 72], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const wordSpacing = interpolate(frame, [62, 66], [-0.02, -0.005], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.2, 1),
  });

  const markT = interpolate(frame, [38, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.75, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ background: PASSITON.ink }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        {/* Group-photo layer under crane camera */}
        <AbsoluteFill
          style={{
            transform: `perspective(1400px) rotateX(${camTilt}deg) scale(${camScale})`,
            transformOrigin: '50% 45%',
          }}
        >
          <PageCam2D src="textures/live/home-full.png" pageH={PAGE_H} keys={[{ frame: 0, cx: 960, cy: 620, zoom: 0.78 }]} bg={PASSITON.paper} blur={blur} />
          {/* Mint-washed paper scrim keeping PassItOn identity bright and airy */}
          <AbsoluteFill
            style={{
              background: 'radial-gradient(1250px 840px at 50% 48%, rgba(255,255,255,0.92), rgba(228,244,243,0.78) 58%, rgba(196,231,229,0.58))',
              pointerEvents: 'none',
            }}
          />

          {/* 9 real UI cutouts flying in from all sides */}
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {ELS.map((el) => {
              if (frame < el.cue) return null;
              const t = interpolate(frame, [el.cue, el.cue + 12], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: FLY_EASE,
              });
              const opacity = interpolate(frame, [el.cue, el.cue + 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
              const x = el.dx * (1 - t);
              const y = el.dy * (1 - t);
              const rot = el.rot * (2 - t);
              const scale = el.scale * (1.12 - 0.12 * t);
              const air = Math.max(0, 1 - t);
              const shadow =
                air > 0.01
                  ? `0 ${10 + 26 * air}px ${24 + 46 * air}px rgba(25,36,78,${0.16 + 0.1 * air}), 0 2px 6px rgba(25,36,78,.08)`
                  : '0 10px 24px rgba(25,36,78,.15), 0 2px 6px rgba(25,36,78,.08)';
              const settledOpacity = opacity * (1 - 0.14 * recede);
              const saturate = 1 - 0.08 * recede;

              const posAt = (fr: number) => {
                const tt = interpolate(fr, [el.cue, el.cue + 12], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: FLY_EASE,
                });
                return [el.dx * (1 - tt), el.dy * (1 - tt)];
              };
              const vx = velocity((fr) => posAt(fr)[0], frame);
              const vy = velocity((fr) => posAt(fr)[1], frame);
              const land = interpolate(frame, [el.cue + 9, el.cue + 12, el.cue + 16], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

              const pad = el.pad ?? 0;
              const boxW = el.w + pad * 2;
              const boxH = el.h + pad * 2;
              return (
                <SpeedBlur key={el.key} vx={vx} vy={vy} amount={0.28} max={20}>
                  <div
                    style={{
                      position: 'absolute',
                      left: el.cx - boxW / 2,
                      top: el.cy - boxH / 2,
                      width: boxW,
                      height: boxH,
                      transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale * (1 - 0.015 * land)})`,
                      transformOrigin: 'center center',
                      borderRadius: el.radius,
                      overflow: 'hidden',
                      background: PASSITON.paper,
                      border: `1px solid ${PASSITON.line}`,
                      boxSizing: 'border-box',
                      boxShadow:
                        land > 0.01
                          ? `0 ${10 - 5 * land}px ${24 - 12 * land}px rgba(25,36,78,${0.16 + 0.06 * land}), 0 2px 6px rgba(25,36,78,${0.08 + 0.06 * land})`
                          : shadow,
                      opacity: settledOpacity,
                      filter: `saturate(${saturate})`,
                    }}
                  >
                    <Img
                      src={staticFile(`textures/live/${el.file}`)}
                      style={
                        pad > 0
                          ? { position: 'absolute', left: pad, top: pad, width: el.w, height: el.h, display: 'block', objectFit: 'contain' }
                          : { position: 'absolute', inset: 0, width: el.w, height: el.h, display: 'block', objectFit: 'cover' }
                      }
                    />
                  </div>
                </SpeedBlur>
              );
            })}
          </AbsoluteFill>
        </AbsoluteFill>

        {/* Deterministic marigold & mint dust motes */}
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {DUST.map((d, i) => {
            const y = (((d.y0 - frame * d.rise) % 1080) + 1080) % 1080;
            const x = d.x + Math.sin(frame * d.swayFreq + d.phase) * d.swayAmp;
            const twinkle = 0.7 + 0.3 * Math.sin(frame * 0.21 + d.phase * 3);
            const col = d.gold ? PASSITON.accentYellow : PASSITON.primaryLight;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: d.size,
                  height: d.size,
                  borderRadius: '50%',
                  background: col,
                  opacity: d.opacity * twinkle,
                  boxShadow: `0 0 ${d.size * 2.5}px ${d.size * 0.6}px ${col}`,
                }}
              />
            );
          })}
          {BOKEH.map((b, i) => {
            const y = (((b.y0 - frame * b.rise) % 1180) + 1180) % 1180 - 50;
            return (
              <div
                key={`b${i}`}
                style={{
                  position: 'absolute',
                  left: b.x,
                  top: y,
                  width: b.size,
                  height: b.size,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(245,154,30,0.7) 0%, rgba(245,154,30,0.22) 55%, rgba(245,154,30,0) 72%)',
                  opacity: b.opacity,
                  filter: 'blur(2px)',
                }}
              />
            );
          })}
        </AbsoluteFill>

        {/* Opening light sweep */}
        {sweepOpacity > 0 ? (
          <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'overlay' }}>
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: sweepX - 300,
                width: 600,
                background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,1) 50%, rgba(255,255,255,0))',
                opacity: sweepOpacity,
              }}
            />
          </AbsoluteFill>
        ) : null}

        {/* Center stage glow behind PassItOn lockup */}
        {stageLight > 0 ? (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: 'radial-gradient(760px 410px at 960px 510px, rgba(255,255,255,0.98), rgba(255,255,255,0.72) 52%, rgba(255,255,255,0) 78%)',
              opacity: stageLight,
            }}
          />
        ) : null}

        {/* Closing vignette */}
        {vignette > 0 ? (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: 'radial-gradient(1400px 900px at 50% 50%, rgba(25,36,78,0) 56%, rgba(25,36,78,0.45) 100%)',
              opacity: vignette,
            }}
          />
        ) : null}

        {/* Center Brand Sign-off Lockup */}
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 132,
                fontWeight: 400,
                lineHeight: 1.1,
                color: PASSITON.ink,
                letterSpacing: `${wordSpacing}em`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textShadow: '0 2px 0 rgba(255,255,255,0.85), 0 14px 36px rgba(25,36,78,0.14)',
              }}
            >
              <div
                style={{
                  marginRight: 30,
                  opacity: markT,
                  transform: `translateY(${(1 - markT) * 26}px) scale(${1.35 - 0.35 * markT})`,
                  filter: markT < 0.995 ? `blur(${(1 - markT) * 8}px)` : undefined,
                }}
              >
                <PassItOnMark size={134} tone="light" />
              </div>
              {letters.map((ch, i) => {
                const delay = Math.round(42 + i * 2);
                const t = interpolate(frame, [delay, delay + 8], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.bezier(0.2, 0.75, 0.3, 1),
                });
                const isOn = i >= 6;
                return (
                  <span
                    key={i}
                    style={{
                      opacity: t,
                      color: isOn ? PASSITON.primary : PASSITON.ink,
                      transform: `translateY(${(1 - t) * 26}px) scale(${1.35 - 0.35 * t})`,
                      filter: t < 0.99 ? `blur(${(1 - t) * 8}px)` : undefined,
                      display: 'inline-block',
                      whiteSpace: 'pre',
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>

            {/* Marigold rule with extending wing lines */}
            <div style={{ position: 'relative', height: 7, width: 280, margin: '28px auto 0' }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 4, background: PASSITON.accentYellow, transform: `scaleX(${rule})` }} />
              {ruleExt > 0 && ruleExtFade > 0 ? (
                <>
                  <div style={{ position: 'absolute', top: 3, height: 1.5, right: '100%', width: 190 * ruleExt, background: PASSITON.accentYellow, opacity: ruleExtFade }} />
                  <div style={{ position: 'absolute', top: 3, height: 1.5, left: '100%', width: 190 * ruleExt, background: PASSITON.accentYellow, opacity: ruleExtFade }} />
                </>
              ) : null}
            </div>

            {/* Tagline (used ONCE in the entire film per P4) */}
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 48,
                fontWeight: 400,
                color: PASSITON.ink,
                marginTop: 28,
                opacity: tag,
                transform: `translateY(${(1 - tag) * 10}px)`,
              }}
            >
              {tagline}
            </div>

            {/* Clean CTA pill (≥36px per Q11) */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                marginTop: 26,
                padding: '14px 34px',
                borderRadius: 999,
                background: PASSITON.primary,
                color: '#ffffff',
                fontFamily: FONT_SANS,
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: '-0.01em',
                boxShadow: '0 12px 32px rgba(37, 60, 150, 0.28)',
                opacity: cta,
                transform: `translateY(${(1 - cta) * 10}px)`,
              }}
            >
              <span>{ctaLabel}</span>
              <span style={{ color: PASSITON.surface }}>↗</span>
            </div>
          </div>
        </AbsoluteFill>

        <Grain opacity={0.04} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
