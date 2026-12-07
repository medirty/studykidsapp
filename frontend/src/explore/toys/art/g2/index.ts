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
  'primary-palette': { text: show, load: () => import('./PrimaryPalette.svelte') },
  'warm-cool': { text: show, load: () => import('./WarmCool.svelte') },
  'light-dark': { text: show, load: () => import('./LightDark.svelte') },
  'pattern-row': { text: show, load: () => import('./PatternRow.svelte') },
  'batik-steps': { text: show, load: () => import('./BatikSteps.svelte') },
  'craft-corner': { text: show, load: () => import('./CraftCorner.svelte') },
} satisfies ToyRegistry;
