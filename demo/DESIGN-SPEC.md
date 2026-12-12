# PassItOn 38s Product Demo — Design Spec & Benchmark

## 1. Product Brief & Approved Decisions
- **Mode:** Guided Free Creation (user approved storyboard, audio/CTA choices, and seeded Yogyakarta demo data capture)
- **Product:** PassItOn — local neighbourhood exchange for buying, renting, swapping, and gifting everyday items nearby
- **Specs:** 1920×1080 · 30fps · 1,140 frames (38.0s) · English
- **Audio:** Bundled Mixkit House Vibez (`public/audio/bgm.mp3`, Mixkit Free License) + 10 verified CC0 Freesound SFX (`public/audio/sfx/`, manifest & credits included). Delivered in two versions from the same timeline: `out/passiton-promo.mp4` (with BGM) and `out/passiton-promo-nobgm.mp4` (SFX-only via `--props=props-nobgm.json`).
- **Data Safety:** 100% synthetic seeded Yogyakarta demo listings (`member@gmail.com`, `Maya Putri`, `Raka Wijaya`, `Nadia Santoso` at `@passiton.local`, Unsplash photos); no real personal/customer data; broken-image test listing (`LAPTOP ASUS ROG STRIX`) excluded from card slots.

## 2. Visual System (Grown from `frontend/styles/globals.css`)
- **Palette:** Paper `#FFFFFF`, Mint Surface `#C4E7E5`, Soft Mint `#E4F4F3`, Indigo Ink `#19244E`, Cobalt Primary `#253C96`, Marigold Accent `#F59A1E`, Muted Slate `#58647D`, Line `#D9E4E8`
- **Typography:** `DM Serif Display` (editorial headlines) + `DM Sans` (UI copy & CTAs) + `JetBrains Mono` (counters & kickers)
- **Brand Mark:** Tilted `-3deg` cobalt rounded-speech-tile `P` badge + `PassItOn` (with `On` in cobalt `#253C96`)

## 3. Verified Shot Recipe Mapping & Frame Timeline (`src/timeline.ts`)

| # | Frames (30fps) | Duration | Feature | Shot Recipe (`card-name`) | Reference Demo TSX | Scene File |
|---|---|---|---|---|---|---|
| S1 | `0–84` | 2.8s | Hook / Brand Open | `brand-ink-open` | `demos/typography/brand-ink-open/BrandInkOpen.tsx` | `src/scenes/S1BrandInkOpen.tsx` |
| S2 | `84–256` | 5.7s | Hero Listing Spotlight | `spotlight-hero-card` | `demos/opening/spotlight-hero-card/SpotlightHeroCard.tsx` | `src/scenes/S2SpotlightHeroCard.tsx` |
| S3 | `256–310` | 1.8s | Breather 1: Within 5 km | `paper-title-card` | `demos/typography/paper-title-card/PaperTitleCard.tsx` | `src/scenes/S3PaperTitleCard.tsx` |
| S4 | `310–460` | 5.0s | Geofenced Proximity Browse | `deck-deal-flyin` (+ whip-pan exit) | `demos/ui-entrance/deck-deal-flyin/DeckDealFlyin.tsx` | `src/scenes/S4DeckDealFlyin.tsx` |
| S5 | `460–595` | 4.5s | Search & Barter Filter | `type-and-filter` (+ `FlashCut`) | `demos/interaction/type-and-filter/TypeAndFilter.tsx` | `src/scenes/S5TypeAndFilter.tsx` |
| S6 | `595–755` | 5.3s | Bartering / Exchange Proposal | `product-card-progressive-assemble` | `demos/ui-entrance/product-card-progressive-assemble/ProductCardProgressiveAssemble.tsx` | `src/scenes/S6BarterSwap.tsx` |
| S7 | `755–809` | 1.8s | Breather 2: Private Room | `paper-title-card` | `demos/typography/paper-title-card/PaperTitleCard.tsx` | `src/scenes/S3PaperTitleCard.tsx` |
| S8 | `809–969` | 5.3s | Private Transaction Room | `document-typewriter-reveal` (+ `FlashCut`) | `demos/ui-entrance/document-typewriter-reveal/DocumentTypewriterReveal.tsx` | `src/scenes/S8TransactionRoom.tsx` |
| S9 | `969–1140` | 5.7s | Outro Product Launch CTA | `outro-group-photo-launch` | `demos/outro/outro-group-photo-launch/OutroGroupPhotoLaunch.tsx` | `src/scenes/S9OutroLaunch.tsx` |

## 4. Aesthetic Rule Compliance Notes
- **R1:** Opening wordmark holds 34f (>1.0s); Outro lockup holds 68f (>2.2s) before 12f fade.
- **R2:** S4 uses physical deck-dealing metaphor with hard-accelerating cues and >0.8s full-board hold.
- **R3:** S2 hero arc spans 108f (3.6s); S5 search typing runs at 3f/char unhurried pace.
- **Q1/Q2:** Real 2x captures of `/`, `/browse`, `/listings/[id]`, `/transactions/[id]` + 4x cutout of hero armchair card (`hero-card-hires.png`) with layout-level CSS `zoom` in `PageCam2D`.
- **P4:** Every hero animation grammar appears once; `"Good things deserve another life."` appears once (S9 Outro only).
