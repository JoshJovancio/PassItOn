// PassItOn visual design tokens & brand mark (extracted directly from frontend/styles/globals.css & Header.tsx)
import React from 'react';
import { continueRender, delayRender } from 'remotion';
import type { Look } from './lib/Look';

export const PASSITON = {
  paper: '#ffffff',
  paperWarm: '#f7fbfb',
  surface: '#c4e7e5',
  surfaceSoft: '#e4f4f3',
  ink: '#19244e',
  ink2: '#58647d',
  ink3: '#8893aa',
  primary: '#253c96',
  primaryLight: '#3b56c4',
  accentYellow: '#f59a1e',
  accentYellowSoft: '#fff0d6',
  line: '#d9e4e8',
  tagRentBg: 'rgba(247, 183, 49, 0.30)',
  tagExchangeBg: 'rgba(63, 169, 245, 0.20)',
  tagFreeBg: '#d9f0ee',
  cat1: '#c4e7e5',
  cat2: '#fce0d5',
  cat3: '#d9f0ee',
  cat4: '#f59a1e',
  cat5: '#dce5f7',
  cat6: '#e7eaf7',
} as const;

export const FONT_SANS = '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
export const FONT_SERIF = '"DM Serif Display", Georgia, "Times New Roman", serif';
export const FONT_MONO = '"JetBrains Mono", "SF Mono", Consolas, monospace';

// Load DM Sans + DM Serif Display cleanly via @font-face / Google Fonts link with Remotion delayRender
let fontLoaded = false;
export function ensurePassItOnFonts() {
  if (fontLoaded || typeof document === 'undefined') return;
  fontLoaded = true;
  const handle = delayRender('Loading DM Sans & DM Serif Display fonts');
  const existing = document.querySelector('link[data-passiton-fonts="1"]');
  if (!existing) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.dataset.passitonFonts = '1';
    link.href =
      'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Serif+Display:ital@0;1&family=JetBrains+Mono:wght@600;700&display=swap';
    document.head.appendChild(link);
  }
  const done = () => continueRender(handle);
  const timer = setTimeout(done, 4500);
  document.fonts.ready.then(() => {
    clearTimeout(timer);
    done();
  });
}

// PassItOn dark stage look (deep indigo navy from --ink #19244e + cobalt + mint/marigold accents)
export const PASSITON_DARK_LOOK: Look = {
  name: 'midnight',
  dark: true,
  bg: ['#152046', '#0e1634', '#090e24'],
  light: '#253c96',
  surface: '#162047',
  surface2: '#1e2c5c',
  line: 'rgba(196, 231, 229, 0.16)',
  ink: '#ffffff',
  ink2: '#c4e7e5',
  ink3: '#8898be',
  accent: '#c4e7e5',
  accent2: '#f59a1e',
  onAccent: '#19244e',
  shadow: '#060a18',
};

// PassItOn light editorial stage look (clean paper + mint wash + indigo ink + cobalt primary)
export const PASSITON_LIGHT_LOOK: Look = {
  name: 'porcelain',
  dark: false,
  bg: ['#ffffff', '#f5fbfa', '#e8f5f4'],
  light: '#ffffff',
  surface: '#ffffff',
  surface2: '#eef7f6',
  line: 'rgba(25, 36, 78, 0.12)',
  ink: '#19244e',
  ink2: '#58647d',
  ink3: '#8a95ad',
  accent: '#253c96',
  accent2: '#f59a1e',
  onAccent: '#ffffff',
  shadow: '#19244e',
};

/** Official PassItOn tilted cobalt speech-tile "P" mark (matches frontend/components/layout/Header.tsx). */
export const PassItOnMark: React.FC<{
  size?: number;
  tone?: 'light' | 'dark';
  style?: React.CSSProperties;
}> = ({ size = 96, tone = 'light', style }) => {
  const bg = tone === 'dark' ? PASSITON.surface : PASSITON.primary;
  const fg = tone === 'dark' ? PASSITON.ink : '#ffffff';
  const rBig = Math.round(size * 0.36);
  const rSmall = Math.round(size * 0.13);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: `${rBig}px ${rBig}px ${rBig}px ${rSmall}px`,
        background: bg,
        color: fg,
        display: 'grid',
        placeItems: 'center',
        fontFamily: FONT_SANS,
        fontSize: Math.round(size * 0.5),
        fontWeight: 700,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        transform: 'rotate(-3deg)',
        boxShadow:
          tone === 'dark'
            ? '0 10px 28px rgba(0, 0, 0, 0.35)'
            : '0 10px 28px rgba(37, 60, 150, 0.28)',
        flexShrink: 0,
        ...style,
      }}
    >
      P
    </div>
  );
};
