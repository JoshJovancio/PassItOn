// PassItOnWalkthrough — 80-second (2,400 frames @ 30fps, 1920x1080) step-by-step product walkthrough.
// Demonstrates all 4 member steps (Set Radius & Browse -> Barter Swap & Accept -> Post a Listing ->
// Private Transaction Room & Safe Handoff) without modifying PassItOnPromo.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ensurePassItOnFonts, PASSITON } from '../brand';
import { FlashCut } from '../lib/FlashCut';
import {
  W_FLASH_CUTS,
  W_SHOTS,
  W_STEP1_CARD_PROPS,
  W_STEP2_CARD_PROPS,
  W_STEP3_CARD_PROPS,
  W_STEP4_CARD_PROPS,
  W_TOTAL_FRAMES,
} from './timeline';
import { BGM_BASE_VOLUME, BGM_FILE, W_SFX_CUES } from './sfx';
import { S1BrandInkOpen } from '../scenes/S1BrandInkOpen';
import { S2SpotlightHeroCard } from '../scenes/S2SpotlightHeroCard';
import { S3PaperTitleCard } from '../scenes/S3PaperTitleCard';
import { S4DeckDealFlyin } from '../scenes/S4DeckDealFlyin';
import { S5TypeAndFilter } from '../scenes/S5TypeAndFilter';
import { S6BarterSwap } from '../scenes/S6BarterSwap';
import { S9OutroLaunch } from '../scenes/S9OutroLaunch';
import { W3PillSlotCycle } from './scenes/W3PillSlotCycle';
import { W5CursorFlyover } from './scenes/W5CursorFlyover';
import { W10SwapAndAccept } from './scenes/W10SwapAndAccept';
import { W12PostListingModes } from './scenes/W12PostListingModes';
import { W14RoomWalkthrough } from './scenes/W14RoomWalkthrough';

export type PassItOnWalkthroughProps = {
  bgm?: boolean;
};

export const PassItOnWalkthrough: React.FC<PassItOnWalkthroughProps> = ({ bgm = true }) => {
  ensurePassItOnFonts();
  const frame = useCurrentFrame();

  // bgm.mp3 is 111.5s long, covering the full 80.0s walkthrough seamlessly with fade-in & fade-out
  const bgmVol =
    BGM_BASE_VOLUME *
    interpolate(frame, [0, 24, W_TOTAL_FRAMES - 42, W_TOTAL_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON.paper }}>
      {/* W1: Brand Ink Open (3.0s) */}
      <Sequence from={W_SHOTS.w1Open.from} durationInFrames={W_SHOTS.w1Open.duration} name={W_SHOTS.w1Open.label}>
        <S1BrandInkOpen wordmark="PassItOn" kicker="PRODUCT WALKTHROUGH" duration={W_SHOTS.w1Open.duration} />
      </Sequence>

      {/* W2: Home Spotlight Hero Card (5.73s) */}
      <Sequence from={W_SHOTS.w2Hero.from} durationInFrames={W_SHOTS.w2Hero.duration} name={W_SHOTS.w2Hero.label}>
        <S2SpotlightHeroCard />
      </Sequence>

      {/* W3: Pill Slot Cycle — 4 Ways to Pass It On (5.6s) */}
      <Sequence from={W_SHOTS.w3PillCycle.from} durationInFrames={W_SHOTS.w3PillCycle.duration} name={W_SHOTS.w3PillCycle.label}>
        <W3PillSlotCycle />
      </Sequence>

      {/* W4: Step 1 Title Card (2.0s) */}
      <Sequence from={W_SHOTS.w4CardStep1.from} durationInFrames={W_SHOTS.w4CardStep1.duration} name={W_SHOTS.w4CardStep1.label}>
        <S3PaperTitleCard {...W_STEP1_CARD_PROPS} />
      </Sequence>

      {/* W5: Cursor Flyover — Profile GPS Radius & Browse Closest (9.33s) */}
      <Sequence from={W_SHOTS.w5ProfileBrowse.from} durationInFrames={W_SHOTS.w5ProfileBrowse.duration} name={W_SHOTS.w5ProfileBrowse.label}>
        <W5CursorFlyover />
      </Sequence>

      {/* W6: Deck Deal Flyin — Nearby Listings Grid (5.0s) */}
      <Sequence from={W_SHOTS.w6BrowseDeck.from} durationInFrames={W_SHOTS.w6BrowseDeck.duration} name={W_SHOTS.w6BrowseDeck.label}>
        <S4DeckDealFlyin />
      </Sequence>

      {/* W7: Type and Filter — Search "coffee" + Exchange pill (4.5s) */}
      <Sequence from={W_SHOTS.w7SearchFilter.from} durationInFrames={W_SHOTS.w7SearchFilter.duration} name={W_SHOTS.w7SearchFilter.label}>
        <S5TypeAndFilter query="coffee" caption="Search & filter by Exchange." />
      </Sequence>

      {/* W8: Step 2 Title Card (2.0s) */}
      <Sequence from={W_SHOTS.w8CardStep2.from} durationInFrames={W_SHOTS.w8CardStep2.duration} name={W_SHOTS.w8CardStep2.label}>
        <S3PaperTitleCard {...W_STEP2_CARD_PROPS} />
      </Sequence>

      {/* W9: Listing Detail Progressive Assemble — Open to Swap (5.5s) */}
      <Sequence from={W_SHOTS.w9SwapDetail.from} durationInFrames={W_SHOTS.w9SwapDetail.duration} name={W_SHOTS.w9SwapDetail.label}>
        <S6BarterSwap offeredItem="Warm LED study desk lamp" duration={W_SHOTS.w9SwapDetail.duration} />
      </Sequence>

      {/* W10: Exchange Modal + Incoming Requests RowEmbed + Owner Accept (8.83s) */}
      <Sequence from={W_SHOTS.w10ModalAccept.from} durationInFrames={W_SHOTS.w10ModalAccept.duration} name={W_SHOTS.w10ModalAccept.label}>
        <W10SwapAndAccept />
      </Sequence>

      {/* W11: Step 3 Title Card (2.0s) */}
      <Sequence from={W_SHOTS.w11CardStep3.from} durationInFrames={W_SHOTS.w11CardStep3.duration} name={W_SHOTS.w11CardStep3.label}>
        <S3PaperTitleCard {...W_STEP3_CARD_PROPS} />
      </Sequence>

      {/* W12: Post a Listing — 4 Modes SegmentedThumbHero + Photos & GPS (8.5s) */}
      <Sequence from={W_SHOTS.w12PostModes.from} durationInFrames={W_SHOTS.w12PostModes.duration} name={W_SHOTS.w12PostModes.label}>
        <W12PostListingModes />
      </Sequence>

      {/* W13: Step 4 Title Card (2.0s) */}
      <Sequence from={W_SHOTS.w13CardStep4.from} durationInFrames={W_SHOTS.w13CardStep4.duration} name={W_SHOTS.w13CardStep4.label}>
        <S3PaperTitleCard {...W_STEP4_CARD_PROPS} />
      </Sequence>

      {/* W14: Private Transaction Room Extended Walkthrough (10.0s) */}
      <Sequence
        from={W_SHOTS.w14RoomWalkthrough.from}
        durationInFrames={W_SHOTS.w14RoomWalkthrough.duration}
        name={W_SHOTS.w14RoomWalkthrough.label}
      >
        <W14RoomWalkthrough />
      </Sequence>

      {/* W15: Outro Group Photo Launch (6.0s) */}
      <Sequence from={W_SHOTS.w15Outro.from} durationInFrames={W_SHOTS.w15Outro.duration} name={W_SHOTS.w15Outro.label}>
        <S9OutroLaunch duration={W_SHOTS.w15Outro.duration} />
      </Sequence>

      {/* Transition FlashCut seams */}
      {W_FLASH_CUTS.map((fc) => (
        <Sequence key={fc.id} from={fc.from} durationInFrames={fc.duration} name={fc.label}>
          <FlashCut duration={fc.duration} />
        </Sequence>
      ))}

      {/* BGM (toggled via `bgm` inputProp) */}
      {bgm ? <Audio src={staticFile(BGM_FILE)} volume={bgmVol} /> : null}

      {/* SFX Registry (relative to W_SHOTS, offset-compensated) */}
      {W_SFX_CUES.map((cue) => (
        <Sequence key={cue.id} from={cue.from} durationInFrames={cue.durationInFrames ?? 90} name={cue.label}>
          <Audio src={staticFile(cue.src)} volume={cue.volume} startFrom={cue.startFrom ?? 0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
