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
  'line-shape': { text: show, load: () => import('./LineShape.svelte') },
  'texture-touch': { text: show, load: () => import('./TextureTouch.svelte') },
  'mood-colour': { text: show, load: () => import('./MoodColour.svelte') },
  'batik-types': { text: show, load: () => import('./BatikTypes.svelte') },
  'shadow-play': { text: show, load: () => import('./ShadowPlay.svelte') },
  'regional-crafts': { text: show, load: () => import('./RegionalCrafts.svelte') },
} satisfies ToyRegistry;
