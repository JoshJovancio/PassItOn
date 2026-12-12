// Central SFX registry derived strictly from SHOTS (never bare absolute frame numbers).
// Compensates per-file RMS energy peak lag (measured by scripts/download-sfx.py)
// and Remotion 4.x AAC 48kHz output priming offset (1.28f @ 30fps, per sound-design.md §4.6).
import { SHOTS } from './timeline';

export type SfxCue = {
  id: string;
  label: string;
  from: number;
  src: string; // relative to public/
  volume: number;
  durationInFrames?: number;
  startFrom?: number;
  note: string;
};

// Pipeline offset: Remotion 4.0.549 + AAC 48kHz mp4 (~2048 priming samples = 1.28f @ 30fps)
export const OUTPUT_AUDIO_OFFSET_F = 1.28;

// Measured 10ms RMS peak frames @ 30fps from public/audio/sfx/audio-manifest.json
export const PEAK_F: Record<string, number> = {
  'audio/sfx/fs-878248.mp3': 0.9, // swish-soft
  'audio/sfx/fs-475896.mp3': 4.2, // whoosh-fast
  'audio/sfx/fs-812675.mp3': 3.0, // whoosh-big
  'audio/sfx/fs-879272.mp3': 0.3, // thud-low
  'audio/sfx/fs-558238.mp3': 4.2, // impact-deep
  'audio/sfx/fs-859482.mp3': 68.4, // riser-cine (peaks near end of 3.0s build)
  'audio/sfx/fs-878247.mp3': 0.0, // sparkle-glass
  'audio/sfx/fs-278205.mp3': 0.9, // switch-click
  'audio/sfx/fs-872341.mp3': 0.0, // click-alt
  'audio/sfx/fs-152586.mp3': 0.0, // keyboard-typing (continuous stream, aligned to start)
};

export const sfxFrom = (targetPeakF: number, src: string, alignPeak = true): number => {
  const lag = alignPeak ? (PEAK_F[src] ?? 0) : 0;
  return Math.max(0, Math.round(targetPeakF - lag - OUTPUT_AUDIO_OFFSET_F));
};

export const BGM_FILE = 'audio/bgm.mp3';
export const BGM_BASE_VOLUME = 0.24;

export const SFX_CUES: SfxCue[] = [
  // --- S1: Brand Open ---
  {
    id: 's1-wordmark',
    label: 'S1 Wordmark settle',
    from: sfxFrom(SHOTS.s1Open.from + 12, 'audio/sfx/fs-878248.mp3'),
    src: 'audio/sfx/fs-878248.mp3',
    volume: 0.36,
    note: 'Soft air swish as PassItOn wordmark presses in',
  },
  {
    id: 's1-exit',
    label: 'S1 Exit whoosh',
    from: sfxFrom(SHOTS.s1Open.from + 78, 'audio/sfx/fs-475896.mp3'),
    src: 'audio/sfx/fs-475896.mp3',
    volume: 0.34,
    note: 'Quick whoosh handing off from brand open to Home spotlight',
  },

  // --- S2: Hero Spotlight ---
  {
    id: 's2-lamp-on',
    label: 'S2 Theater lamp switch',
    from: sfxFrom(SHOTS.s2Hero.from + 3, 'audio/sfx/fs-879272.mp3'),
    src: 'audio/sfx/fs-879272.mp3',
    volume: 0.42,
    note: 'Low thud for tungsten theater light switch-on',
  },
  {
    id: 's2-card-rise',
    label: 'S2 Hero card lift',
    from: sfxFrom(SHOTS.s2Hero.from + 56, 'audio/sfx/fs-812675.mp3'),
    src: 'audio/sfx/fs-812675.mp3',
    volume: 0.44,
    note: 'Cinematic whoosh as hero listing card rises into 3D hover',
  },
  {
    id: 's2-beam-sparkle',
    label: 'S2 Outline beam shimmer',
    from: sfxFrom(SHOTS.s2Hero.from + 68, 'audio/sfx/fs-878247.mp3'),
    src: 'audio/sfx/fs-878247.mp3',
    volume: 0.34,
    note: 'Glass ping as marigold/cobalt outline beam traces hero card',
  },
  {
    id: 's2-reseat',
    label: 'S2 Card reseat',
    from: sfxFrom(SHOTS.s2Hero.from + 142, 'audio/sfx/fs-879272.mp3'),
    src: 'audio/sfx/fs-879272.mp3',
    volume: 0.38,
    note: 'Grounded seat thud when hero card returns to Home grid',
  },

  // --- S3: Title Card 1 ---
  {
    id: 's3-card-in',
    label: 'S3 Title Card 1 swish',
    from: sfxFrom(SHOTS.s3Card1.from + 4, 'audio/sfx/fs-878248.mp3'),
    src: 'audio/sfx/fs-878248.mp3',
    volume: 0.36,
    note: 'Consistent title-card entrance swish',
  },

  // --- S4: Deck Deal Flyin (Geofenced Browsing) ---
  {
    id: 's4-deal-start',
    label: 'S4 Deck deal launch',
    from: sfxFrom(SHOTS.s4Browse.from + 36, 'audio/sfx/fs-812675.mp3'),
    src: 'audio/sfx/fs-812675.mp3',
    volume: 0.46,
    note: 'Big whoosh as deck bursts out across /browse grid',
  },
  {
    id: 's4-deal-accel-1',
    label: 'S4 Deal wave 1',
    from: sfxFrom(SHOTS.s4Browse.from + 58, 'audio/sfx/fs-475896.mp3'),
    src: 'audio/sfx/fs-475896.mp3',
    volume: 0.34,
    note: 'Fast swoosh reinforcing hard-accelerating card deal',
  },
  {
    id: 's4-deal-accel-2',
    label: 'S4 Deal wave 2',
    from: sfxFrom(SHOTS.s4Browse.from + 76, 'audio/sfx/fs-475896.mp3'),
    src: 'audio/sfx/fs-475896.mp3',
    volume: 0.28,
    note: 'Second swoosh fading into full-board hold',
  },
  {
    id: 's4-whip-exit',
    label: 'S4 Whip-pan to filter',
    from: sfxFrom(SHOTS.s4Browse.from + 142, 'audio/sfx/fs-475896.mp3'),
    src: 'audio/sfx/fs-475896.mp3',
    volume: 0.42,
    note: 'Whip-pan transition into /browse filter interaction',
  },

  // --- S5: Type and Filter (Geofence + Barter Discovery) ---
  {
    id: 's5-typing',
    label: 'S5 Search typing',
    from: sfxFrom(SHOTS.s5Filter.from + 14, 'audio/sfx/fs-152586.mp3', false),
    src: 'audio/sfx/fs-152586.mp3',
    volume: 1.5, // -13.62dB peak compensated; startFrom=52 hits active typing burst around 2.0s
    startFrom: 52,
    durationInFrames: 18, // strictly trimmed to 6-char "coffee" typing window (f14..32)
    note: 'Real desktop keyboard typing trimmed strictly to 6-char query',
  },
  {
    id: 's5-exchange-click',
    label: 'S5 Exchange filter click',
    from: sfxFrom(SHOTS.s5Filter.from + 48, 'audio/sfx/fs-278205.mp3'),
    src: 'audio/sfx/fs-278205.mp3',
    volume: 0.44,
    note: 'Mechanical switch click on Exchange filter pill',
  },
  {
    id: 's5-grid-collapse',
    label: 'S5 Grid collapse',
    from: sfxFrom(SHOTS.s5Filter.from + 60, 'audio/sfx/fs-878248.mp3'),
    src: 'audio/sfx/fs-878248.mp3',
    volume: 0.34,
    note: 'Soft air swish as non-matching cards exit and coffee grinder glides to slot 1',
  },
  {
    id: 's5-card-click',
    label: 'S5 Target listing click',
    from: sfxFrom(SHOTS.s5Filter.from + 104, 'audio/sfx/fs-278205.mp3'),
    src: 'audio/sfx/fs-278205.mp3',
    volume: 0.56,
    note: 'Hero mechanical click before pushing into Exchange detail',
  },

  // --- S6: Barter / Exchange Proposal ---
  {
    id: 's6-hop-1',
    label: 'S6 Reticle lock photo',
    from: sfxFrom(SHOTS.s6Swap.from + 10, 'audio/sfx/fs-872341.mp3'),
    src: 'audio/sfx/fs-872341.mp3',
    volume: 0.32,
    note: 'Crisp mechanical click as focus frame locks onto item photo',
  },
  {
    id: 's6-hop-2',
    label: 'S6 Reticle lock pills',
    from: sfxFrom(SHOTS.s6Swap.from + 30, 'audio/sfx/fs-278205.mp3'),
    src: 'audio/sfx/fs-278205.mp3',
    volume: 0.28,
    note: 'Alternating mechanical click as Exchange/Condition pills pop',
  },
  {
    id: 's6-swap-flip',
    label: 'S6 Open to swap spring',
    from: sfxFrom(SHOTS.s6Swap.from + 60, 'audio/sfx/fs-878247.mp3'),
    src: 'audio/sfx/fs-878247.mp3',
    volume: 0.38,
    note: 'Glass accent aligned exactly to PRICE_DROP (f60) cash-free flip',
  },
  {
    id: 's6-cta-confirm',
    label: 'S6 Send request fill',
    from: sfxFrom(SHOTS.s6Swap.from + 114, 'audio/sfx/fs-872341.mp3'),
    src: 'audio/sfx/fs-872341.mp3',
    volume: 0.48,
    note: 'Confident mechanical click as swap proposal locks in',
  },

  // --- S7: Title Card 2 ---
  {
    id: 's7-card-in',
    label: 'S7 Title Card 2 swish',
    from: sfxFrom(SHOTS.s7Card2.from + 4, 'audio/sfx/fs-878248.mp3'),
    src: 'audio/sfx/fs-878248.mp3',
    volume: 0.36,
    note: 'Consistent title-card entrance swish',
  },

  // --- S8: Private Transaction Room ---
  {
    id: 's8-chat-msg1',
    label: 'S8 Live chat reveal 1',
    from: sfxFrom(SHOTS.s8Room.from + 12, 'audio/sfx/fs-152586.mp3', false),
    src: 'audio/sfx/fs-152586.mp3',
    volume: 1.35,
    startFrom: 50,
    durationInFrames: 22, // strictly matches first chat bubble wipe (f12..34)
    note: 'Keyboard foley synced strictly to message 1 reveal',
  },
  {
    id: 's8-chat-msg2',
    label: 'S8 Live chat reveal 2',
    from: sfxFrom(SHOTS.s8Room.from + 38, 'audio/sfx/fs-152586.mp3', false),
    src: 'audio/sfx/fs-152586.mp3',
    volume: 1.25,
    startFrom: 62,
    durationInFrames: 12, // strictly matches reply bubble wipe (f38..50)
    note: 'Keyboard foley synced strictly to reply reveal',
  },
  {
    id: 's8-step-1',
    label: 'S8 Stepper 1 (Requested)',
    from: sfxFrom(SHOTS.s8Room.from + 68, 'audio/sfx/fs-872341.mp3'),
    src: 'audio/sfx/fs-872341.mp3',
    volume: 0.36,
    note: 'Alternating descending step clicks (S2 anti-machine-gun)',
  },
  {
    id: 's8-step-2',
    label: 'S8 Stepper 2 (Accepted)',
    from: sfxFrom(SHOTS.s8Room.from + 76, 'audio/sfx/fs-278205.mp3'),
    src: 'audio/sfx/fs-278205.mp3',
    volume: 0.31,
    note: 'Step 2 lock-in',
  },
  {
    id: 's8-step-3',
    label: 'S8 Stepper 3 (In Meeting)',
    from: sfxFrom(SHOTS.s8Room.from + 84, 'audio/sfx/fs-872341.mp3'),
    src: 'audio/sfx/fs-872341.mp3',
    volume: 0.27,
    note: 'Step 3 public meetup locked',
  },
  {
    id: 's8-step-4',
    label: 'S8 Stepper 4 (Handoff)',
    from: sfxFrom(SHOTS.s8Room.from + 92, 'audio/sfx/fs-278205.mp3'),
    src: 'audio/sfx/fs-278205.mp3',
    volume: 0.23,
    note: 'Step 4 dual handoff confirmation ready',
  },

  // --- S9: Outro Product Launch (riser -> impact -> sparkle trio per sound-design §4.3) ---
  {
    id: 's9-riser',
    label: 'S9 Outro riser build',
    from: sfxFrom(SHOTS.s9Outro.from + 42, 'audio/sfx/fs-859482.mp3'),
    src: 'audio/sfx/fs-859482.mp3',
    volume: 0.38,
    durationInFrames: 72,
    note: 'Cinematic riser building into wordmark stamp (peaks at outro+42)',
  },
  {
    id: 's9-impact',
    label: 'S9 Wordmark peak impact',
    from: sfxFrom(SHOTS.s9Outro.from + 42, 'audio/sfx/fs-558238.mp3'),
    src: 'audio/sfx/fs-558238.mp3',
    volume: 0.48,
    note: 'Peak energy impact anchoring PassItOn outro wordmark',
  },
  {
    id: 's9-sparkle',
    label: 'S9 Rule & tagline shimmer',
    from: sfxFrom(SHOTS.s9Outro.from + 64, 'audio/sfx/fs-878247.mp3'),
    src: 'audio/sfx/fs-878247.mp3',
    volume: 0.38,
    note: 'Glass sparkle on marigold rule extension & sign-off',
  },
];
