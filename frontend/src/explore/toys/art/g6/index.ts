import type { ToyRegistry } from '../../../../engine/types';

// "Show me" toys: one box label + six things, each with one sentence (same shape as g1).
const show = [
  'target',
  't1',
  't2',
  't3',
  't4',
  't5',
  't6',
  't1Say',
  't2Say',
  't3Say',
  't4Say',
  't5Say',
  't6Say',
];

export default {
  'design-for-all': { text: show, load: () => import('./DesignForAll.svelte') },
  'info-graphics': { text: show, load: () => import('./InfoGraphics.svelte') },
  'recycle-art': { text: show, load: () => import('./RecycleArt.svelte') },
  'colour-meaning': { text: show, load: () => import('./ColourMeaning.svelte') },
  'art-history': { text: show, load: () => import('./ArtHistory.svelte') },
  'art-viewer': { text: show, load: () => import('./ArtViewer.svelte') },
} satisfies ToyRegistry;
