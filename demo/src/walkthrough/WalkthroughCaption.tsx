// Concise high-contrast instructional caption pill for walkthrough scenes (Q11: >=56px text, single line).
import React from 'react';
import { EASE, ramp } from '../lib/Polish';
import { FONT_MONO, FONT_SANS, PASSITON } from '../brand';

export type CaptionSegment = {
  step?: string;
  text: string;
  from: number;
  to: number;
};

export const WalkthroughCaption: React.FC<{
  frame: number;
  segments: CaptionSegment[];
  bottom?: number;
}> = ({ frame, segments, bottom = 38 }) => {
  const active = segments.find((s) => frame >= s.from && frame <= s.to);
  if (!active) return null;

  const fadeIn = ramp(frame, active.from, 10, EASE.out);
  const fadeOut = 1 - ramp(frame, active.to - 8, 8, EASE.exit);
  const alpha = Math.min(fadeIn, fadeOut);
  if (alpha <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50,
        opacity: alpha,
        transform: `translateY(${((1 - fadeIn) * 16).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 20,
          padding: '14px 36px 14px 20px',
          borderRadius: 999,
          background: 'rgba(25, 36, 78, 0.92)',
          border: '1.5px solid rgba(196, 231, 229, 0.50)',
          boxShadow: '0 18px 46px rgba(10, 16, 40, 0.34), inset 0 1px 0 rgba(255,255,255,0.18)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {active.step ? (
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              background: PASSITON.surface,
              color: PASSITON.ink,
              fontFamily: FONT_MONO,
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: '0.06em',
              lineHeight: 1,
              textTransform: 'uppercase',
            }}
          >
            {active.step}
          </span>
        ) : null}
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 56,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1.08,
            color: '#ffffff',
            whiteSpace: 'nowrap',
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};
