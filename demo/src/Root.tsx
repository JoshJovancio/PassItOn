import React from 'react';
import { Composition } from 'remotion';
import { PassItOnPromo } from './PassItOnPromo';
import { PassItOnWalkthrough } from './walkthrough/PassItOnWalkthrough';
import { FPS, HEIGHT, SHOTS, TITLE_CARD_1_PROPS, TITLE_CARD_2_PROPS, TOTAL_FRAMES, WIDTH } from './timeline';
import { W_FPS, W_HEIGHT, W_SHOTS, W_TOTAL_FRAMES, W_WIDTH } from './walkthrough/timeline';
import { S1BrandInkOpen } from './scenes/S1BrandInkOpen';
import { S2SpotlightHeroCard } from './scenes/S2SpotlightHeroCard';
import { S3PaperTitleCard } from './scenes/S3PaperTitleCard';
import { S4DeckDealFlyin } from './scenes/S4DeckDealFlyin';
import { S5TypeAndFilter } from './scenes/S5TypeAndFilter';
import { S6BarterSwap } from './scenes/S6BarterSwap';
import { S8TransactionRoom } from './scenes/S8TransactionRoom';
import { S9OutroLaunch } from './scenes/S9OutroLaunch';
import { W3PillSlotCycle } from './walkthrough/scenes/W3PillSlotCycle';
import { W5CursorFlyover } from './walkthrough/scenes/W5CursorFlyover';
import { W10SwapAndAccept } from './walkthrough/scenes/W10SwapAndAccept';
import { W12PostListingModes } from './walkthrough/scenes/W12PostListingModes';
import { W14RoomWalkthrough } from './walkthrough/scenes/W14RoomWalkthrough';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PassItOnPromo"
        component={PassItOnPromo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ bgm: true }}
      />
      <Composition
        id="PassItOnWalkthrough"
        component={PassItOnWalkthrough}
        durationInFrames={W_TOTAL_FRAMES}
        fps={W_FPS}
        width={W_WIDTH}
        height={W_HEIGHT}
        defaultProps={{ bgm: true }}
      />
      <Composition id="W3-PillSlotCycle" component={W3PillSlotCycle} durationInFrames={W_SHOTS.w3PillCycle.duration} fps={W_FPS} width={W_WIDTH} height={W_HEIGHT} />
      <Composition id="W5-CursorFlyover" component={W5CursorFlyover} durationInFrames={W_SHOTS.w5ProfileBrowse.duration} fps={W_FPS} width={W_WIDTH} height={W_HEIGHT} />
      <Composition id="W10-SwapAndAccept" component={W10SwapAndAccept} durationInFrames={W_SHOTS.w10ModalAccept.duration} fps={W_FPS} width={W_WIDTH} height={W_HEIGHT} />
      <Composition id="W12-PostListingModes" component={W12PostListingModes} durationInFrames={W_SHOTS.w12PostModes.duration} fps={W_FPS} width={W_WIDTH} height={W_HEIGHT} />
      <Composition id="W14-RoomWalkthrough" component={W14RoomWalkthrough} durationInFrames={W_SHOTS.w14RoomWalkthrough.duration} fps={W_FPS} width={W_WIDTH} height={W_HEIGHT} />
      <Composition id="S1-BrandOpen" component={S1BrandInkOpen} durationInFrames={SHOTS.s1Open.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="S2-HeroSpotlight" component={S2SpotlightHeroCard} durationInFrames={SHOTS.s2Hero.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="S3-TitleCard1" component={S3PaperTitleCard} durationInFrames={SHOTS.s3Card1.duration} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={TITLE_CARD_1_PROPS} />
      <Composition id="S4-DeckDealBrowse" component={S4DeckDealFlyin} durationInFrames={SHOTS.s4Browse.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="S5-TypeAndFilter" component={S5TypeAndFilter} durationInFrames={SHOTS.s5Filter.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="S6-BarterSwap" component={S6BarterSwap} durationInFrames={SHOTS.s6Swap.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="S7-TitleCard2" component={S3PaperTitleCard} durationInFrames={SHOTS.s7Card2.duration} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={TITLE_CARD_2_PROPS} />
      <Composition id="S8-TransactionRoom" component={S8TransactionRoom} durationInFrames={SHOTS.s8Room.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="S9-OutroLaunch" component={S9OutroLaunch} durationInFrames={SHOTS.s9Outro.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
