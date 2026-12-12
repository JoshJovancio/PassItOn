# PassItOn — 80-Second Product Walkthrough Design Spec (`PassItOnWalkthrough`)

## Identity & Scope
- **Composition ID:** `PassItOnWalkthrough` (registered alongside intact 38s `PassItOnPromo` in `src/Root.tsx`)
- **Format:** 1920×1080 · 30fps · 2,400 frames = **80.00 seconds (1:20)**
- **Palette & Fonts:** PassItOn Paper `#ffffff`, Mint Surface `#c4e7e5`, Soft Mint `#e4f4f3`, Indigo Ink `#19244e`, Cobalt Primary `#253c96`, Marigold `#f59a1e`, Line `#d9e4e8`; `DM Serif Display` + `DM Sans` + `JetBrains Mono`.
- **Scope:** 4-step member walkthrough (NO `/admin`), concise `≥56px` bottom step captions on walkthrough scenes, crisp white mat borders on all 3D-animated listing cards.

## Shot List (15 Shots, 2,400 Frames)
| Shot | Frames | Dur | Recipe | Beat & Content |
|------|--------|-----|--------|----------------|
| W1 | 0–90 | 3.0s | `brand-ink-open` | `PassItOn` / `PRODUCT WALKTHROUGH`, 1.3s hold |
| W2 | 90–262 | 5.73s | `spotlight-hero-card` | `/` Home spotlight on white-framed armchair card (4.5 km) |
| W3 | 262–430 | 5.6s | `pill-slot-cycle` | `"Pass items on — [Buy locally / Rent by day / Swap items / Gift free]"` → `"all nearby."` |
| W4 | 430–490 | 2.0s | `paper-title-card` | `"Step 1: Set your radius,\n*keep your privacy.*"` (`1–25 KM RADIUS`) |
| W5 | 490–770 | 9.33s | `cursor-flyover` | `/dashboard/profile` GPS calibration (`Sariharjo, Sleman Regency`) + 5 km slider → `/browse` proximity banner + `Closest to me` sort |
| W6 | 770–920 | 5.0s | `deck-deal-flyin` | 3D white-bordered card deck deals nearby items into `/browse` 4-col grid → whip-pan |
| W7 | 920–1055 | 4.5s | `type-and-filter` | `/browse` search `"coffee"` + `Exchange` filter → click *Burr coffee grinder* → `FlashCut` |
| W8 | 1055–1115 | 2.0s | `paper-title-card` | `"Step 2: Propose a swap\n*without cash.*"` |
| W9 | 1115–1280 | 5.5s | `product-card-progressive-assemble` | *Burr coffee grinder* detail → `Open to swap` → offered item (*Warm LED study desk lamp*) → `Send exchange request` |
| W10 | 1280–1545 | 8.83s | `row-embed` | Real Exchange Request Modal (`Send request`) → whip-pan → `/dashboard/transactions` rows drop & embed → Owner clicks `Accept` → Transaction Room unlocked toast |
| W11 | 1545–1605 | 2.0s | `paper-title-card` | `"Step 3: List an item\n*in minutes.*"` (`UP TO 5 PHOTOS`) |
| W12 | 1605–1860 | 8.5s | `segmented-thumb-hero` | Hero 4-mode segmented pill (`Sale → Rent → Exchange → Free`, strict 8f thumb glides) + live morphing `/post` cards → scroll to Photos dropzone, Pickup neighbourhood (`Sariharjo, Sleman Regency`), & `Publish listing` |
| W13 | 1860–1920 | 2.0s | `paper-title-card` | `"Step 4: Meet safely\nin a *private room.*"` (`2-SIDED CONFIRMATION`) |
| W14 | 1920–2220 | 10.0s | `document-typewriter-reveal` | Extended 10s walkthrough of `/transactions/[id]` — Live WebSocket chat reveal, locked `UGM Central Library Main Lobby`, 4-stage stepper, dual handoff confirmation highlight → `FlashCut` |
| W15 | 2220–2400 | 6.0s | `outro-group-photo-launch` | 9 white-framed UI cutouts converging around `P PassItOn` → `"Good things deserve another life."` → CTA pill → ≥2.0s clean hold |

## Audio Architecture
- **BGM:** `audio/bgm.mp3` (111.5s, seamless full coverage, 24f fade-in, 42f fade-out, base vol `0.24`, toggled via `--props=props-nobgm.json`).
- **SFX:** 56 cues in `src/walkthrough/sfx.ts` derived from `W_SHOTS`, peak-aligned with `PEAK_F` & `OUTPUT_AUDIO_OFFSET_F = 1.28`, strictly trimmed keyboard windows (`startFrom: 50–62`), alternating mechanical clicks, and outro `riser → impact → sparkle` trio.
