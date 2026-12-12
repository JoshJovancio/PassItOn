// Single source of truth for the PassItOn 38s promo timeline (1,140 frames @ 30fps).
// All scenes, transitions, SFX cues, and src/workbench.ts derive from SHOTS.

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const SHOTS = {
  s1Open: { id: 's1-open', label: 'S1 Brand Open', from: 0, duration: 84 },
  s2Hero: { id: 's2-hero', label: 'S2 Hero Spotlight', from: 84, duration: 172 },
  s3Card1: { id: 's3-card1', label: 'S3 Title: Within 5 km', from: 256, duration: 54 },
  s4Browse: { id: 's4-browse', label: 'S4 Geofenced Browsing', from: 310, duration: 150 },
  s5Filter: { id: 's5-filter', label: 'S5 Search & Barter Filter', from: 460, duration: 135 },
  s6Swap: { id: 's6-swap', label: 'S6 Barter Proposal', from: 595, duration: 160 },
  s7Card2: { id: 's7-card2', label: 'S7 Title: Private Room', from: 755, duration: 54 },
  s8Room: { id: 's8-room', label: 'S8 Transaction Room', from: 809, duration: 160 },
  s9Outro: { id: 's9-outro', label: 'S9 Outro Launch', from: 969, duration: 171 },
} as const;

export const TOTAL_FRAMES = SHOTS.s9Outro.from + SHOTS.s9Outro.duration; // 1140f = 38.0s

// FlashCut transition seams (straddling hard cuts by ±5f, per shot-transitions A)
export const FLASH_CUTS = [
  { id: 'fc-filter-swap', label: 'Flash: Filter -> Swap', from: SHOTS.s6Swap.from - 5, duration: 10 },
  { id: 'fc-room-outro', label: 'Flash: Room -> Outro', from: SHOTS.s9Outro.from - 5, duration: 10 },
] as const;

export const TITLE_CARD_1_PROPS = {
  text: 'Real finds,\n*within 5 km.*',
  subDigits: '5',
  subPrefix: '',
  subSuffix: 'KM RADIUS · APPROXIMATE AREA ONLY · NEVER YOUR ADDRESS',
  duration: SHOTS.s3Card1.duration,
};

export const TITLE_CARD_2_PROPS = {
  text: 'Accepted? Meet safely\nin a *private room.*',
  subDigits: '2',
  subPrefix: 'LIVE WEBSOCKET CHAT · LOCKED MEETUP · ',
  subSuffix: '-SIDED CONFIRMATION',
  duration: SHOTS.s7Card2.duration,
};
