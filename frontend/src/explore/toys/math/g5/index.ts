import type { ToyRegistry } from '../../../../engine/types';

const mul = ['place', 'group'];

export default {
  'book-cartons': { text: mul, load: () => import('./BookCartons.svelte') },
  'seed-trays': { text: mul, load: () => import('./SeedTrays.svelte') },
  'market-stalls': { text: mul, load: () => import('./MarketStalls.svelte') },
  'pencil-share': { text: mul, load: () => import('./PencilShare.svelte') },
  'savings-share': { text: mul, load: () => import('./SavingsShare.svelte') },
  'harvest-share': { text: mul, load: () => import('./HarvestShare.svelte') },
} satisfies ToyRegistry;
