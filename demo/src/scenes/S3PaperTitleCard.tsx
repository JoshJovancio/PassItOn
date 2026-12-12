// S3 / S7: paper-title-card — Adapted directly from demos/typography/paper-title-card/PaperTitleCard.tsx
// Preserves 54f breather rhythm, word-by-word letterpress (scale 1.28->1 + blur 7->0),
// single italic accent phrase, marigold rule scaleX 0->1, DigitRoll sub-line, and 8f fade out.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { DigitRoll } from '../lib/DigitRoll';
import { FONT_MONO, FONT_SERIF, PASSITON } from '../brand';

export const PAPER_TITLE_CARD_DEFAULTS = {
  text: 'Real finds,\n*within 5 km.*',
  subDigits: '5',
  subPrefix: 'KM RADIUS · APPROXIMATE AREA ONLY · ',
  subSuffix: ' NEVER YOUR ADDRESS',
  accentColor: PASSITON.primary,
  ruleColor: PASSITON.accentYellow,
  duration: 54,
};

export type PaperTitleCardProps = Partial<typeof PAPER_TITLE_CARD_DEFAULTS>;

type WordToken = { text: string; accent?: boolean; br?: boolean };

function parseWords(dsl: string): WordToken[] {
  const lines = dsl.split('\n');
  const tokens: WordToken[] = [];
  lines.forEach((line, lineIdx) => {
    const parts = line.split(/(\*[^*]+\*)/g).filter(Boolean);
    parts.forEach((part) => {
      const isAccent = part.startsWith('*') && part.endsWith('*');
      const clean = isAccent ? part.slice(1, -1) : part;
      clean
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .forEach((word) => {
          tokens.push({ text: word, accent: isAccent });
        });
    });
    if (lineIdx < lines.length - 1 && tokens.length > 0) {
      tokens[tokens.length - 1].br = true;
    }
  });
  return tokens;
}

export const S3PaperTitleCard: React.FC<PaperTitleCardProps> = (rawProps) => {
  const { text, subDigits, subPrefix, subSuffix, accentColor, ruleColor, duration } = {
    ...PAPER_TITLE_CARD_DEFAULTS,
    ...rawProps,
  };
  const frame = useCurrentFrame();
  const words = React.useMemo(() => parseWords(text), [text]);

  const fadeOut = interpolate(frame, [duration - 8, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const underline = interpolate(frame, [16, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.3, 0, 0.2, 1),
  });
  const subT = interpolate(frame, [10, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PASSITON.paper,
        backgroundImage: `radial-gradient(1200px 780px at 50% 42%, ${PASSITON.surface} 0%, ${PASSITON.surfaceSoft} 40%, ${PASSITON.paper} 78%)`,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: fadeOut,
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 1540, padding: '0 64px' }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 118,
            fontWeight: 400,
            lineHeight: 1.14,
            color: PASSITON.ink,
            letterSpacing: '-0.015em',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: '0.26em',
          }}
        >
          {words.map((w, i) => {
            const delay = 4 + i * 3.6;
            const t = interpolate(frame, [delay, delay + 9], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.2, 0.75, 0.3, 1),
            });
            return (
              <React.Fragment key={i}>
                <span
                  style={{
                    opacity: t,
                    transform: `scale(${1.28 - 0.28 * t})`,
                    filter: t < 0.99 ? `blur(${(1 - t) * 7}px)` : undefined,
                    display: 'inline-block',
                    fontStyle: w.accent ? 'italic' : 'normal',
                    color: w.accent ? accentColor : PASSITON.ink,
                  }}
                >
                  {w.text}
                </span>
                {w.br && <span style={{ flexBasis: '100%', height: 0 }} />}
              </React.Fragment>
            );
          })}
        </div>

        {/* Marigold accent rule */}
        <div
          style={{
            height: 7,
            width: 240,
            margin: '38px auto 0',
            borderRadius: 4,
            background: ruleColor,
            transform: `scaleX(${underline})`,
          }}
        />

        {/* Mono subline (≥32px per Q11) */}
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: '0.09em',
            color: PASSITON.ink2,
            marginTop: 34,
            opacity: subT,
            textTransform: 'uppercase',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'baseline',
            flexWrap: 'wrap',
          }}
        >
          {subPrefix ? <span style={{ whiteSpace: 'pre' }}>{subPrefix}</span> : null}
          {subDigits ? <DigitRoll value={subDigits} delay={10} fontSize={34} color={accentColor} /> : null}
          {subSuffix ? (
            <span style={{ whiteSpace: 'pre', marginLeft: subDigits && !subSuffix.startsWith('-') ? '0.28em' : 0 }}>
              {subSuffix}
            </span>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
