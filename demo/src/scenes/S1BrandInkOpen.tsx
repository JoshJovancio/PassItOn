// S1: brand-ink-open — Adapted directly from demos/typography/brand-ink-open/BrandInkOpen.tsx
// Preserves crosshair SVG draw-on -> glyph-by-glyph letterpress (scale 1.6->1 + blur 6->0 + accent glint)
// -> mono typewriter kicker -> full 1.0s (30f) wordmark hold (R1) -> 7f lift/shrink/fade exit.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { FONT_MONO, FONT_SANS, FONT_SERIF, PASSITON, PassItOnMark } from '../brand';

export const S1_OPEN_DEFAULTS = {
  wordmark: 'PassItOn',
  kicker: 'NEIGHBOURHOOD EXCHANGE',
  accentColor: PASSITON.accentYellow,
  primaryColor: PASSITON.primary,
  duration: 84,
};

export type S1OpenProps = Partial<typeof S1_OPEN_DEFAULTS>;

export const S1BrandInkOpen: React.FC<S1OpenProps> = (rawProps) => {
  const { wordmark, kicker, accentColor, primaryColor, duration } = {
    ...S1_OPEN_DEFAULTS,
    ...rawProps,
  };
  const frame = useCurrentFrame();

  // Crosshair draw-on (SVG pathLength = 100): vertical 0->9f, horizontal 8->18f, fades 22->32f
  const vDraw = interpolate(frame, [0, 9], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.2, 1),
  });
  const hDraw = interpolate(frame, [8, 18], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.linear,
  });
  const crossFade = interpolate(frame, [22, 32], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // PassItOn tilted P mark enters 4f before first letter (same letterpress formula)
  const markT = interpolate(frame, [6, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.7, 0.25, 1),
  });

  // Wordmark: "PassItOn" (8 chars) -> delay = 10 + i*3 -> last char finishes at 10 + 21 + 12 = 43f
  // Kicker typewriter: starts at 24f, 0.7f/char (22 chars -> finishes ~39.4f)
  const perChar = 0.7;
  const kickStart = 24;
  const kickChars = Math.floor(Math.max(0, frame - kickStart) / perChar);
  const kickDone = kickStart + kicker.length * perChar;
  const exitStart = duration - 7; // 77f -> leaves full 34f (>1.0s) complete lockup hold (43->77f)!
  const cursorOn = (() => {
    if (frame < kickStart) return false;
    if (frame < kickDone) return true;
    if (frame > exitStart - 2) return false;
    return Math.floor((frame - kickDone) / 2) % 2 === 0;
  })();

  // Clean 7f exit: lift 40px + shrink 12% + fade out
  const brandOut = interpolate(frame, [exitStart, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.5, 1),
  });
  const brandOpacity = 1 - brandOut;
  const groupY = -brandOut * 40;
  const groupScale = 1 - brandOut * 0.12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PASSITON.paper,
        backgroundImage: `radial-gradient(1200px 800px at 50% 44%, ${PASSITON.surfaceSoft} 0%, ${PASSITON.paper} 68%)`,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          opacity: brandOpacity,
          transform: `translateY(${groupY}px) scale(${groupScale})`,
        }}
      >
        {/* Crosshair drawn in marigold accent before fading out */}
        <svg
          width={56}
          height={56}
          viewBox="0 0 64 64"
          style={{ display: 'block', margin: '0 auto 28px', opacity: crossFade }}
        >
          <line
            x1={32}
            y1={2}
            x2={32}
            y2={62}
            stroke={accentColor}
            strokeWidth={5}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={vDraw}
          />
          <line
            x1={2}
            y1={32}
            x2={62}
            y2={32}
            stroke={primaryColor}
            strokeWidth={5}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={hDraw}
          />
        </svg>

        {/* Official PassItOn lockup: tilted cobalt P mark + letterpressed wordmark */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 28,
          }}
        >
          <div
            style={{
              opacity: markT,
              transform: `scale(${1.45 - 0.45 * markT})`,
              filter: markT < 0.99 ? `blur(${(1 - markT) * 6}px)` : undefined,
            }}
          >
            <PassItOnMark size={118} tone="light" />
          </div>

          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 138,
              fontWeight: 400,
              color: PASSITON.ink,
              letterSpacing: '-0.02em',
              lineHeight: 1,
              whiteSpace: 'pre',
              display: 'inline-flex',
              alignItems: 'flex-end',
            }}
          >
            {wordmark.split('').map((ch, i) => {
              const delay = 10 + i * 3;
              const t = interpolate(frame, [delay, delay + 12], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.bezier(0.2, 0.7, 0.25, 1),
              });
              const glintCenter = delay + 12;
              const glint = interpolate(frame, [glintCenter - 4, glintCenter, glintCenter + 4], [0, 1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const isOn = i >= 6; // Highlight "On" in PassItOn primary cobalt (matches Header.tsx!)
              return (
                <span
                  key={i}
                  style={{
                    position: 'relative',
                    display: 'inline-block',
                    opacity: t,
                    color: isOn ? primaryColor : PASSITON.ink,
                    transform: `scale(${1.6 - 0.6 * t})`,
                    transformOrigin: 'center bottom',
                    filter: t < 0.99 ? `blur(${(1 - t) * 6}px)` : undefined,
                  }}
                >
                  {ch}
                  <span
                    style={{
                      position: 'absolute',
                      left: '50%',
                      bottom: -8,
                      transform: 'translateX(-50%)',
                      width: `${glint * 100}%`,
                      height: 4,
                      background: accentColor,
                      opacity: glint,
                      borderRadius: 3,
                    }}
                  />
                </span>
              );
            })}
          </div>
        </div>

        {/* Kicker mono typewriter + marigold cursor */}
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: '0.18em',
            color: PASSITON.ink2,
            marginTop: 34,
            textTransform: 'uppercase',
            height: 36,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: FONT_SANS, fontWeight: 700, whiteSpace: 'pre' }}>
            {kicker.slice(0, kickChars)}
          </span>
          <span
            style={{
              display: 'inline-block',
              width: 14,
              height: 26,
              marginLeft: 6,
              borderRadius: 2,
              background: accentColor,
              opacity: cursorOn ? 0.9 : 0,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
