// Single source of truth for the PassItOn 80-second step-by-step walkthrough (2,400 frames @ 30fps).
// Keeps PassItOnPromo (src/timeline.ts) 100% untouched.

export const W_FPS = 30;
export const W_WIDTH = 1920;
export const W_HEIGHT = 1080;

export const W_SHOTS = {
  w1Open: { id: 'w1-open', label: 'W1 Brand Open', from: 0, duration: 90 },
  w2Hero: { id: 'w2-hero', label: 'W2 Home Spotlight', from: 90, duration: 172 },
  w3PillCycle: { id: 'w3-pill-cycle', label: 'W3 Four Ways to Pass It On', from: 262, duration: 168 },
  w4CardStep1: { id: 'w4-card-step1', label: 'W4 Step 1: Radius & Privacy', from: 430, duration: 60 },
  w5ProfileBrowse: { id: 'w5-profile-browse', label: 'W5 GPS Radius & Nearby Sort', from: 490, duration: 280 },
  w6BrowseDeck: { id: 'w6-browse-deck', label: 'W6 Nearby Listings Grid', from: 770, duration: 150 },
  w7SearchFilter: { id: 'w7-search-filter', label: 'W7 Search & Exchange Filter', from: 920, duration: 135 },
  w8CardStep2: { id: 'w8-card-step2', label: 'W8 Step 2: Propose a Swap', from: 1055, duration: 60 },
  w9SwapDetail: { id: 'w9-swap-detail', label: 'W9 Listing Detail & Swap', from: 1115, duration: 165 },
  w10ModalAccept: { id: 'w10-modal-accept', label: 'W10 Swap Modal & Owner Accept', from: 1280, duration: 265 },
  w11CardStep3: { id: 'w11-card-step3', label: 'W11 Step 3: List in Minutes', from: 1545, duration: 60 },
  w12PostModes: { id: 'w12-post-modes', label: 'W12 Post Listing 4 Modes', from: 1605, duration: 255 },
  w13CardStep4: { id: 'w13-card-step4', label: 'W13 Step 4: Private Room', from: 1860, duration: 60 },
  w14RoomWalkthrough: { id: 'w14-room-walkthrough', label: 'W14 Live Chat & Safe Handoff', from: 1920, duration: 300 },
  w15Outro: { id: 'w15-outro', label: 'W15 Outro Launch', from: 2220, duration: 180 },
} as const;

export const W_TOTAL_FRAMES = W_SHOTS.w15Outro.from + W_SHOTS.w15Outro.duration; // 2400f = 80.0s

// FlashCut transition seams straddling key high-energy hard cuts
export const W_FLASH_CUTS = [
  { id: 'wfc-filter-step2', label: 'Flash: Filter -> Step 2', from: W_SHOTS.w8CardStep2.from - 5, duration: 10 },
  { id: 'wfc-room-outro', label: 'Flash: Room -> Outro', from: W_SHOTS.w15Outro.from - 5, duration: 10 },
] as const;

export const W_STEP1_CARD_PROPS = {
  text: 'Step 1: Set your radius,\n*keep your privacy.*',
  subDigits: '25',
  subPrefix: '1–',
  subSuffix: 'KM RADIUS · APPROXIMATE AREA ONLY',
  duration: W_SHOTS.w4CardStep1.duration,
};

export const W_STEP2_CARD_PROPS = {
  text: 'Step 2: Propose a swap\n*without cash.*',
  subDigits: '',
  subPrefix: 'OFFER AN ITEM YOU ALREADY OWN · ZERO FEES',
  subSuffix: '',
  duration: W_SHOTS.w8CardStep2.duration,
};

export const W_STEP3_CARD_PROPS = {
  text: 'Step 3: List an item\n*in minutes.*',
  subDigits: '5',
  subPrefix: 'UP TO ',
  subSuffix: 'PHOTOS · AUTO NEIGHBOURHOOD TAG',
  duration: W_SHOTS.w11CardStep3.duration,
};

export const W_STEP4_CARD_PROPS = {
  text: 'Step 4: Meet safely\nin a *private room.*',
  subDigits: '2',
  subPrefix: 'LIVE WEBSOCKET CHAT · LOCKED MEETUP · ',
  subSuffix: '-SIDED CONFIRMATION',
  duration: W_SHOTS.w13CardStep4.duration,
};
