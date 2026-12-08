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
  'composition-lab': { text: show, load: () => import('./CompositionLab.svelte') },
  'colour-temperature': { text: show, load: () => import('./ColourTemperature.svelte') },
  'shade-texture': { text: show, load: () => import('./ShadeTexture.svelte') },
  'poster-design': { text: show, load: () => import('./PosterDesign.svelte') },
  'package-design': { text: show, load: () => import('./PackageDesign.svelte') },
  'sign-icons': { text: show, load: () => import('./SignIcons.svelte') },
} satisfies ToyRegistry;
