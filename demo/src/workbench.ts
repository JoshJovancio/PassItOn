// Motion Workbench manifest (video-shotcraft references/workbench.md §2–3).
// Shares SHOTS, FLASH_CUTS, TITLE_CARD_*_PROPS, and SFX_CUES directly with PassItOnPromo.tsx.
import { PASSITON } from './brand';
import { FlashCut } from './lib/FlashCut';
import { PassItOnPromo } from './PassItOnPromo';
import { BGM_BASE_VOLUME, BGM_FILE, SFX_CUES } from './sfx';
import { FLASH_CUTS, FPS, HEIGHT, SHOTS, TITLE_CARD_1_PROPS, TITLE_CARD_2_PROPS, TOTAL_FRAMES, WIDTH } from './timeline';
import { S1_OPEN_DEFAULTS, S1BrandInkOpen } from './scenes/S1BrandInkOpen';
import { S2_HERO_DEFAULTS, S2SpotlightHeroCard } from './scenes/S2SpotlightHeroCard';
import { PAPER_TITLE_CARD_DEFAULTS, S3PaperTitleCard } from './scenes/S3PaperTitleCard';
import { S4_BROWSE_DEFAULTS, S4DeckDealFlyin } from './scenes/S4DeckDealFlyin';
import { S5_FILTER_DEFAULTS, S5TypeAndFilter } from './scenes/S5TypeAndFilter';
import { S6_SWAP_DEFAULTS, S6BarterSwap } from './scenes/S6BarterSwap';
import { S8_ROOM_DEFAULTS, S8TransactionRoom } from './scenes/S8TransactionRoom';
import { S9_OUTRO_DEFAULTS, S9OutroLaunch } from './scenes/S9OutroLaunch';

export const WORKBENCH = {
  name: 'PassItOn · 38s Product Demo',
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
  total: TOTAL_FRAMES,
  background: PASSITON.paper,
  shots: [
    {
      id: SHOTS.s1Open.id,
      label: SHOTS.s1Open.label,
      from: SHOTS.s1Open.from,
      duration: SHOTS.s1Open.duration,
      component: S1BrandInkOpen,
      props: { ...S1_OPEN_DEFAULTS },
      durationProp: 'duration',
      schema: [
        { type: 'text', key: 'wordmark', label: 'Wordmark', default: S1_OPEN_DEFAULTS.wordmark },
        { type: 'text', key: 'kicker', label: 'Kicker', default: S1_OPEN_DEFAULTS.kicker },
        { type: 'color', key: 'accentColor', label: 'Accent color', default: S1_OPEN_DEFAULTS.accentColor },
        { type: 'color', key: 'primaryColor', label: 'Primary color', default: S1_OPEN_DEFAULTS.primaryColor },
      ],
    },
    {
      id: SHOTS.s2Hero.id,
      label: SHOTS.s2Hero.label,
      from: SHOTS.s2Hero.from,
      duration: SHOTS.s2Hero.duration,
      component: S2SpotlightHeroCard,
      props: { ...S2_HERO_DEFAULTS },
      schema: [
        { type: 'text', key: 'line1', label: 'Callout line 1', default: S2_HERO_DEFAULTS.line1 },
        { type: 'text', key: 'line2', label: 'Callout line 2', default: S2_HERO_DEFAULTS.line2 },
        { type: 'color', key: 'highlightColor', label: 'Highlight color', default: S2_HERO_DEFAULTS.highlightColor },
      ],
    },
    {
      id: SHOTS.s3Card1.id,
      label: SHOTS.s3Card1.label,
      from: SHOTS.s3Card1.from,
      duration: SHOTS.s3Card1.duration,
      component: S3PaperTitleCard,
      props: { ...PAPER_TITLE_CARD_DEFAULTS, ...TITLE_CARD_1_PROPS },
      durationProp: 'duration',
      cardId: 'paper-title-card',
      cardName: 'Paper Title Card',
      schema: [
        { type: 'textarea', key: 'text', label: 'Title (*accent*)', default: TITLE_CARD_1_PROPS.text },
        { type: 'text', key: 'subDigits', label: 'Roll digits', default: TITLE_CARD_1_PROPS.subDigits },
        { type: 'text', key: 'subPrefix', label: 'Sub prefix', default: TITLE_CARD_1_PROPS.subPrefix },
        { type: 'text', key: 'subSuffix', label: 'Sub suffix', default: TITLE_CARD_1_PROPS.subSuffix },
        { type: 'color', key: 'accentColor', label: 'Accent color', default: PAPER_TITLE_CARD_DEFAULTS.accentColor },
        { type: 'color', key: 'ruleColor', label: 'Rule color', default: PAPER_TITLE_CARD_DEFAULTS.ruleColor },
      ],
    },
    {
      id: SHOTS.s4Browse.id,
      label: SHOTS.s4Browse.label,
      from: SHOTS.s4Browse.from,
      duration: SHOTS.s4Browse.duration,
      component: S4DeckDealFlyin,
      props: { ...S4_BROWSE_DEFAULTS },
      durationProp: 'duration',
      schema: [
        { type: 'text', key: 'headline1', label: 'Headline 1', default: S4_BROWSE_DEFAULTS.headline1 },
        { type: 'text', key: 'headline2', label: 'Headline 2', default: S4_BROWSE_DEFAULTS.headline2 },
        { type: 'text', key: 'counterLabel', label: 'Counter label', default: S4_BROWSE_DEFAULTS.counterLabel },
      ],
    },
    {
      id: SHOTS.s5Filter.id,
      label: SHOTS.s5Filter.label,
      from: SHOTS.s5Filter.from,
      duration: SHOTS.s5Filter.duration,
      component: S5TypeAndFilter,
      props: { ...S5_FILTER_DEFAULTS },
      schema: [
        { type: 'text', key: 'query', label: 'Search query', default: S5_FILTER_DEFAULTS.query },
        { type: 'text', key: 'caption', label: 'Caption', default: S5_FILTER_DEFAULTS.caption },
      ],
    },
    {
      id: SHOTS.s6Swap.id,
      label: SHOTS.s6Swap.label,
      from: SHOTS.s6Swap.from,
      duration: SHOTS.s6Swap.duration,
      component: S6BarterSwap,
      props: { ...S6_SWAP_DEFAULTS },
      schema: [
        { type: 'text', key: 'title', label: 'Item title', default: S6_SWAP_DEFAULTS.title },
        { type: 'text', key: 'swapLabel', label: 'Swap label', default: S6_SWAP_DEFAULTS.swapLabel },
        { type: 'text', key: 'offeredItem', label: 'Offered item', default: S6_SWAP_DEFAULTS.offeredItem },
        { type: 'text', key: 'ctaText', label: 'CTA text', default: S6_SWAP_DEFAULTS.ctaText },
      ],
    },
    {
      id: SHOTS.s7Card2.id,
      label: SHOTS.s7Card2.label,
      from: SHOTS.s7Card2.from,
      duration: SHOTS.s7Card2.duration,
      component: S3PaperTitleCard,
      props: { ...PAPER_TITLE_CARD_DEFAULTS, ...TITLE_CARD_2_PROPS },
      durationProp: 'duration',
      cardId: 'paper-title-card',
      cardName: 'Paper Title Card',
      schema: [
        { type: 'textarea', key: 'text', label: 'Title (*accent*)', default: TITLE_CARD_2_PROPS.text },
        { type: 'text', key: 'subDigits', label: 'Roll digits', default: TITLE_CARD_2_PROPS.subDigits },
        { type: 'text', key: 'subPrefix', label: 'Sub prefix', default: TITLE_CARD_2_PROPS.subPrefix },
        { type: 'text', key: 'subSuffix', label: 'Sub suffix', default: TITLE_CARD_2_PROPS.subSuffix },
        { type: 'color', key: 'accentColor', label: 'Accent color', default: PAPER_TITLE_CARD_DEFAULTS.accentColor },
        { type: 'color', key: 'ruleColor', label: 'Rule color', default: PAPER_TITLE_CARD_DEFAULTS.ruleColor },
      ],
    },
    {
      id: SHOTS.s8Room.id,
      label: SHOTS.s8Room.label,
      from: SHOTS.s8Room.from,
      duration: SHOTS.s8Room.duration,
      component: S8TransactionRoom,
      props: { ...S8_ROOM_DEFAULTS },
      schema: [
        { type: 'text', key: 'headline1', label: 'Headline 1', default: S8_ROOM_DEFAULTS.headline1 },
        { type: 'text', key: 'headline2', label: 'Headline 2', default: S8_ROOM_DEFAULTS.headline2 },
      ],
    },
    {
      id: SHOTS.s9Outro.id,
      label: SHOTS.s9Outro.label,
      from: SHOTS.s9Outro.from,
      duration: SHOTS.s9Outro.duration,
      component: S9OutroLaunch,
      props: { ...S9_OUTRO_DEFAULTS },
      durationProp: 'duration',
      schema: [
        { type: 'text', key: 'wordmark', label: 'Wordmark', default: S9_OUTRO_DEFAULTS.wordmark },
        { type: 'text', key: 'tagline', label: 'Tagline', default: S9_OUTRO_DEFAULTS.tagline },
        { type: 'text', key: 'ctaLabel', label: 'CTA label', default: S9_OUTRO_DEFAULTS.ctaLabel },
      ],
    },
  ],
  transitions: FLASH_CUTS.map((fc) => ({
    id: fc.id,
    label: fc.label,
    from: fc.from,
    duration: fc.duration,
    component: FlashCut,
    props: { duration: fc.duration },
    durationProp: 'duration',
    cardId: 'flash-cut',
    cardName: 'Flash Cut',
    schema: [],
  })),
  captions: [],
  overlays: [],
  sfx: SFX_CUES.map((s) => ({
    from: s.from,
    duration: s.durationInFrames ?? 90,
    src: s.src,
    volume: s.volume,
  })),
  bgm: [{ from: 0, duration: TOTAL_FRAMES, src: BGM_FILE, volume: BGM_BASE_VOLUME }],
  order: ['transitions', 'captions', 'overlays'],
  original: PassItOnPromo,
};
