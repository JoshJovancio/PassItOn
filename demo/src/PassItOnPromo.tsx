// Main PassItOn 38-second product promo composition (1,140 frames @ 30fps, 1920x1080).
// BGM is controlled independently via the `bgm` inputProp so both with-BGM and SFX-only
// versions render cleanly from the exact same timeline.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ensurePassItOnFonts, PASSITON } from './brand';
import { FlashCut } from './lib/FlashCut';
import { FLASH_CUTS, SHOTS, TITLE_CARD_1_PROPS, TITLE_CARD_2_PROPS, TOTAL_FRAMES } from './timeline';
import { BGM_BASE_VOLUME, BGM_FILE, SFX_CUES } from './sfx';
import { S1BrandInkOpen } from './scenes/S1BrandInkOpen';
import { S2SpotlightHeroCard } from './scenes/S2SpotlightHeroCard';
import { S3PaperTitleCard } from './scenes/S3PaperTitleCard';
import { S4DeckDealFlyin } from './scenes/S4DeckDealFlyin';
import { S5TypeAndFilter } from './scenes/S5TypeAndFilter';
import { S6BarterSwap } from './scenes/S6BarterSwap';
import { S8TransactionRoom } from './scenes/S8TransactionRoom';
import { S9OutroLaunch } from './scenes/S9OutroLaunch';

export type PassItOnPromoProps = {
  bgm?: boolean;
};

export const PassItOnPromo: React.FC<PassItOnPromoProps> = ({ bgm = true }) => {
  ensurePassItOnFonts();
  const frame = useCurrentFrame();

  // Smooth BGM envelope: gentle fade-in (0->24f), steady groove, graceful fade-out (last 36f)
  const bgmVol =
    BGM_BASE_VOLUME *
    interpolate(frame, [0, 24, TOTAL_FRAMES - 36, TOTAL_FRAMES], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON.paper }}>
      {/* --- Visual Shots (single source of truth: SHOTS) --- */}
      <Sequence from={SHOTS.s1Open.from} durationInFrames={SHOTS.s1Open.duration} name={SHOTS.s1Open.label}>
        <S1BrandInkOpen />
      </Sequence>

      <Sequence from={SHOTS.s2Hero.from} durationInFrames={SHOTS.s2Hero.duration} name={SHOTS.s2Hero.label}>
        <S2SpotlightHeroCard />
      </Sequence>

      <Sequence from={SHOTS.s3Card1.from} durationInFrames={SHOTS.s3Card1.duration} name={SHOTS.s3Card1.label}>
        <S3PaperTitleCard {...TITLE_CARD_1_PROPS} />
      </Sequence>

      <Sequence from={SHOTS.s4Browse.from} durationInFrames={SHOTS.s4Browse.duration} name={SHOTS.s4Browse.label}>
        <S4DeckDealFlyin />
      </Sequence>

      <Sequence from={SHOTS.s5Filter.from} durationInFrames={SHOTS.s5Filter.duration} name={SHOTS.s5Filter.label}>
        <S5TypeAndFilter />
      </Sequence>

      <Sequence from={SHOTS.s6Swap.from} durationInFrames={SHOTS.s6Swap.duration} name={SHOTS.s6Swap.label}>
        <S6BarterSwap />
      </Sequence>

      <Sequence from={SHOTS.s7Card2.from} durationInFrames={SHOTS.s7Card2.duration} name={SHOTS.s7Card2.label}>
        <S3PaperTitleCard {...TITLE_CARD_2_PROPS} />
      </Sequence>

      <Sequence from={SHOTS.s8Room.from} durationInFrames={SHOTS.s8Room.duration} name={SHOTS.s8Room.label}>
        <S8TransactionRoom />
      </Sequence>

      <Sequence from={SHOTS.s9Outro.from} durationInFrames={SHOTS.s9Outro.duration} name={SHOTS.s9Outro.label}>
        <S9OutroLaunch />
      </Sequence>

      {/* --- Transition Seams (FlashCut straddling hard cuts) --- */}
      {FLASH_CUTS.map((fc) => (
        <Sequence key={fc.id} from={fc.from} durationInFrames={fc.duration} name={fc.label}>
          <FlashCut duration={fc.duration} />
        </Sequence>
      ))}

      {/* --- BGM (toggled via `bgm` inputProp) --- */}
      {bgm ? <Audio src={staticFile(BGM_FILE)} volume={bgmVol} /> : null}

      {/* --- SFX Registry (relative to SHOTS, offset-compensated) --- */}
      {SFX_CUES.map((cue) => (
        <Sequence
          key={cue.id}
          from={cue.from}
          durationInFrames={cue.durationInFrames ?? 90}
          name={cue.label}
        >
          <Audio src={staticFile(cue.src)} volume={cue.volume} startFrom={cue.startFrom ?? 0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
