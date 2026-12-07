import type { ToyRegistry } from '../../../../engine/types';

const mul = ['place', 'group'];

export default {
  'marble-bags': { text: mul, load: () => import('./MarbleBags.svelte') },
  'brick-pallets': { text: mul, load: () => import('./BrickPallets.svelte') },
  'lunch-boxes': { text: mul, load: () => import('./LunchBoxes.svelte') },
  'candy-share': { text: mul, load: () => import('./CandyShare.svelte') },
  'coin-share': { text: mul, load: () => import('./CoinShare.svelte') },
  'fair-share': { text: mul, load: () => import('./FairShare.svelte') },
} satisfies ToyRegistry;
