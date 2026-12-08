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
  'perspective-road': { text: show, load: () => import('./PerspectiveRoad.svelte') },
  'light-shadow': { text: show, load: () => import('./LightShadow.svelte') },
  'body-proportion': { text: show, load: () => import('./BodyProportion.svelte') },
  'nusantara-art': { text: show, load: () => import('./NusantaraArt.svelte') },
  'world-art': { text: show, load: () => import('./WorldArt.svelte') },
  'art-styles': { text: show, load: () => import('./ArtStyles.svelte') },
} satisfies ToyRegistry;
