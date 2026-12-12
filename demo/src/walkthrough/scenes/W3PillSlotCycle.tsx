// W3: pill-slot-cycle — Adapted directly from demos/typography/pill-slot-cycle/PillSlotCycle.tsx
// Fixed left-anchored sentence stem ("Pass items on —") + vertical 3D roller pill cycling through
// PassItOn's 4 transaction modes (Buy locally -> Rent by day -> Swap items -> Gift free)
// before landing on the complete editorial conclusion ("Pass items on — all nearby.") with a >=45f hold.
import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { Backdrop, EASE, innerHighlight, mix, ramp, softShadow } from '../../lib/Polish';
import { FONT_SANS, FONT_SERIF, PASSITON } from '../../brand';

export const W3_PILL_CYCLE_DURATION = 168; // 5.6s @30fps

type ModeKey = 'sale' | 'rent' | 'exchange' | 'free';

const PILLS: {
  label: string;
  key: ModeKey;
  accent: string;
  tileBg: string;
  borderTint: string;
}[] = [
  {
    label: 'Buy locally',
    key: 'sale',
    accent: PASSITON.primary,
    tileBg: 'rgba(37, 60, 150, 0.12)',
    borderTint: 'rgba(37, 60, 150, 0.22)',
  },
  {
    label: 'Rent by day',
    key: 'rent',
    accent: '#c27006',
    tileBg: PASSITON.tagRentBg,
    borderTint: 'rgba(245, 154, 30, 0.35)',
  },
  {
    label: 'Swap items',
    key: 'exchange',
    accent: '#1565c0',
    tileBg: PASSITON.tagExchangeBg,
    borderTint: 'rgba(63, 169, 245, 0.35)',
  },
  {
    label: 'Gift free',
    key: 'free',
    accent: '#0f766e',
    tileBg: PASSITON.tagFreeBg,
    borderTint: 'rgba(15, 118, 110, 0.28)',
  },
];

const STEM = 'Pass items on —';
const FINALE = 'all nearby.';

const INTRO = 12; // Stem enter
const BEAT = 24; // 0.8s per pill (8f swap + 16f calm read hold)
const CYCLES = PILLS.length; // 4 modes -> 96f
const SWAP = 8; // First 8f of each beat executes 3D roller swap
const FIN = 14; // Finale word lands with single back(1.4) overshoot
const CENTER = 24; // Gentle recenter once full sentence completes
// 12 + 4*24 = 108; finale finishes at 122; hold 122..168 = 46f (>1.5s hold!)

const STEM_LEFT = 240;
const STEM_GAP = 34;
const WORD_GAP = 22;

const ModeIcon: React.FC<{ k: ModeKey }> = ({ k }) => {
  const p = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg width={34} height={34} viewBox="0 0 24 24" style={{ display: 'block' }}>
      {k === 'sale' && (
        <>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" {...p} />
          <circle cx="7" cy="7" r="1.4" fill="currentColor" stroke="none" />
        </>
      )}
      {k === 'rent' && (
        <>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" {...p} />
          <path d="M8 3v4M16 3v4M3.5 10.5h17" {...p} />
          <path d="M9.5 15l1.8 1.8 3.6-3.6" {...p} />
        </>
      )}
      {k === 'exchange' && (
        <>
          <path d="M7 16l-4-4 4-4" {...p} />
          <path d="M3 12h15" {...p} />
          <path d="M17 8l4 4-4 4" {...p} />
          <path d="M21 12H6" {...p} />
        </>
      )}
      {k === 'free' && (
        <>
          <rect x="3.5" y="8.5" width="17" height="4" rx="1" {...p} />
          <path d="M12 8.5v12M5 12.5v6.5a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" {...p} />
          <path d="M12 8.5H8.5a2.2 2.2 0 1 1 0-4.4C11 4.1 12 8.5 12 8.5zM12 8.5h3.5a2.2 2.2 0 1 0 0-4.4C13 4.1 12 8.5 12 8.5z" {...p} />
        </>
      )}
    </svg>
  );
};

const Pill: React.FC<{
  item: (typeof PILLS)[number];
  lift?: number;
  style?: React.CSSProperties;
}> = ({ item, lift = 0, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 20,
      padding: '15px 40px 15px 18px',
      borderRadius: 999,
      background: 'linear-gradient(180deg, #ffffff 0%, #f8fcfb 100%)',
      border: `1.5px solid ${item.borderTint}`,
      boxShadow: `${innerHighlight(0.95)}, ${softShadow(6 + lift * 28, { color: PASSITON.ink })}`,
      fontFamily: FONT_SANS,
      fontWeight: 700,
      fontSize: 66,
      letterSpacing: '-0.025em',
      color: PASSITON.ink,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    <span
      style={{
        width: 66,
        height: 66,
        borderRadius: 20,
        background: item.tileBg,
        boxShadow: `inset 0 0 0 1.5px ${item.borderTint}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: item.accent,
        flexShrink: 0,
      }}
    >
      <ModeIcon k={item.key} />
    </span>
    {item.label}
  </div>
);

const VBlur: React.FC<{ id: string; std: number }> = ({ id, std }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
    <filter id={id} x="-10%" y="-60%" width="120%" height="220%">
      <feGaussianBlur stdDeviation={`0 ${std.toFixed(2)}`} />
    </filter>
  </svg>
);

const inYAt = (bf: number) => mix(120, 0, ramp(bf, 0, SWAP, EASE.snappy));
const outYAt = (bf: number) => mix(0, -130, ramp(bf, 0, SWAP - 1, EASE.exit));

export const W3PillSlotCycle: React.FC = () => {
  const frame = useCurrentFrame();

  const finalRef = useRef<HTMLDivElement>(null);
  const [finalW, setFinalW] = useState(1180);
  useLayoutEffect(() => {
    if (finalRef.current) setFinalW(finalRef.current.offsetWidth || 1180);
  }, []);

  const stemT = ramp(frame, 0, INTRO, EASE.out);
  const cycleStart = INTRO;
  const cycleEnd = cycleStart + CYCLES * BEAT; // 108

  const rel = frame - cycleStart;
  const idx = Math.max(0, Math.min(Math.floor(rel / BEAT), CYCLES - 1));
  const beatFrame = rel - idx * BEAT;

  const isFinale = frame >= cycleEnd;
  const finT = interpolate(frame, [cycleEnd, cycleEnd + FIN], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });
  const centerT = ramp(frame, cycleEnd + FIN - 2, CENTER, EASE.smooth);
  const shiftX = centerT * ((1920 - finalW) / 2 - STEM_LEFT);

  // Subtle eyebrow & bottom progress dots
  const dotFade = 1 - ramp(frame, cycleEnd, 10, EASE.exit);

  const stemStyle: React.CSSProperties = {
    fontFamily: FONT_SERIF,
    fontWeight: 400,
    fontSize: 100,
    color: PASSITON.ink,
    letterSpacing: '-0.02em',
    whiteSpace: 'nowrap',
  };

  let slot: React.ReactNode = null;
  if (!isFinale && rel >= 0) {
    const incoming = PILLS[idx];
    const outgoing = idx > 0 ? PILLS[idx - 1] : null;

    const inT = ramp(beatFrame, 0, SWAP, EASE.snappy);
    const inY = inYAt(beatFrame);
    const inV = Math.abs(inYAt(beatFrame + 0.5) - inYAt(beatFrame - 0.5));
    const inBlur = Math.min(14, inV * 0.55);

    const outT = ramp(beatFrame, 0, SWAP - 1, EASE.exit);
    const outY = outYAt(beatFrame);
    const outV = Math.abs(outYAt(beatFrame + 0.5) - outYAt(beatFrame - 0.5));
    const outBlur = Math.min(12, outV * 0.45);

    slot = (
      <div style={{ position: 'relative', display: 'inline-block', perspective: 1400 }}>
        <VBlur id="w3-psc-in" std={inBlur} />
        <VBlur id="w3-psc-out" std={outBlur} />
        <Pill item={incoming} style={{ visibility: 'hidden' }} />
        {outgoing && outT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              transformOrigin: '50% 100%',
              transform: `translateY(${outY.toFixed(2)}px) rotateX(${(34 * outT).toFixed(2)}deg) scale(${mix(1, 0.94, outT).toFixed(4)})`,
              opacity: 1 - outT,
              filter: outBlur > 0.3 ? 'url(#w3-psc-out)' : undefined,
            }}
          >
            <Pill item={outgoing} lift={outT} />
          </div>
        )}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transformOrigin: '50% 0%',
            transform: `translateY(${inY.toFixed(2)}px) rotateX(${(-38 * (1 - inT)).toFixed(2)}deg) scale(${mix(0.94, 1, inT).toFixed(4)})`,
            opacity: idx === 0 ? inT : Math.min(1, inT * 1.6),
            filter: inBlur > 0.3 ? 'url(#w3-psc-in)' : undefined,
          }}
        >
          <Pill item={incoming} lift={1 - inT} />
        </div>
      </div>
    );
  } else if (isFinale) {
    const lastOutT = ramp(frame, cycleEnd, 7, EASE.exit);
    const fv = Math.abs(
      interpolate(frame + 0.5, [cycleEnd, cycleEnd + FIN], [90, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.back(1.4)),
      }) -
        interpolate(frame - 0.5, [cycleEnd, cycleEnd + FIN], [90, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.4)),
        }),
    );
    const finBlur = Math.min(10, fv * 0.5);
    slot = (
      <div style={{ position: 'relative', display: 'inline-block', perspective: 1400 }}>
        <VBlur id="w3-psc-fin" std={finBlur} />
        <VBlur id="w3-psc-last" std={Math.min(12, lastOutT * 12)} />
        <span
          style={{
            ...stemStyle,
            fontStyle: 'italic',
            color: PASSITON.primary,
            display: 'inline-block',
            marginLeft: WORD_GAP - STEM_GAP,
            opacity: Math.min(1, finT * 1.4),
            transform: `translateY(${((1 - finT) * 90).toFixed(2)}px)`,
            filter: finBlur > 0.3 ? 'url(#w3-psc-fin)' : undefined,
          }}
        >
          {FINALE}
        </span>
        {lastOutT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: -8,
              transformOrigin: '50% 100%',
              transform: `translateY(${(-130 * lastOutT).toFixed(2)}px) rotateX(${(34 * lastOutT).toFixed(2)}deg) scale(${mix(1, 0.94, lastOutT).toFixed(4)})`,
              opacity: 1 - lastOutT,
              filter: lastOutT > 0.03 ? 'url(#w3-psc-last)' : undefined,
            }}
          >
            <Pill item={PILLS[CYCLES - 1]} lift={lastOutT} />
          </div>
        )}
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: PASSITON.paper }}>
      <Backdrop tone="light" light={{ x: 0.42, y: 0.32 }} accent={PASSITON.surface} grain={0.04} vignette={0.12} />
      {/* Soft mint editorial wash */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(1200px 760px at 50% 48%, ${PASSITON.surfaceSoft} 0%, rgba(255,255,255,0) 72%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Hidden exact-width measurer for complete finale sentence */}
      <div ref={finalRef} style={{ position: 'absolute', visibility: 'hidden', display: 'flex', gap: WORD_GAP }}>
        <span style={stemStyle}>{STEM}</span>
        <span style={{ ...stemStyle, fontStyle: 'italic' }}>{FINALE}</span>
      </div>

      {/* Left-anchored stem during cycling; glides cleanly to center once finale lands */}
      <div
        style={{
          position: 'absolute',
          left: STEM_LEFT,
          top: 528,
          transform: `translate(${shiftX.toFixed(2)}px, calc(-50% + ${((1 - stemT) * 48).toFixed(2)}px))`,
          display: 'flex',
          alignItems: 'center',
          gap: STEM_GAP,
          opacity: stemT,
          filter: stemT < 0.98 ? `blur(${((1 - stemT) * 6).toFixed(2)}px)` : undefined,
        }}
      >
        <span style={stemStyle}>{STEM}</span>
        {slot}
      </div>

      {/* Subtle 4-mode indicator dots while cycling */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 120,
          display: 'flex',
          justifyContent: 'center',
          gap: 14,
          opacity: stemT * dotFade,
        }}
      >
        {PILLS.map((p, i) => {
          const active = !isFinale && rel >= 0 && i === idx;
          return (
            <div
              key={p.key}
              style={{
                width: active ? 42 : 12,
                height: 12,
                borderRadius: 999,
                background: active ? p.accent : 'rgba(25, 36, 78, 0.16)',
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
