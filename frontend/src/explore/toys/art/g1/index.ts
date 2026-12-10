import type { ToyRegistry } from '../../../../engine/types';

const pens = ['horizontal', 'vertical', 'wavy', 'zigzag', 'curly'];
// "Show me" toys: one box label + six things, each with one sentence.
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
  'line-studio': {
    text: ['paper', ...pens, ...pens.map((k) => `${k}Say`)],
    load: () => import('./LineStudio.svelte'),
  },
  'colour-parade': { text: show, load: () => import('./ColourParade.svelte') },
  'colour-mixer': { text: show, load: () => import('./ColourMixer.svelte') },
  'shape-hunt': { text: show, load: () => import('./ShapeHunt.svelte') },
  'pattern-cloth': { text: show, load: () => import('./PatternCloth.svelte') },
  'batik-corner': { text: show, load: () => import('./BatikCorner.svelte') },
} satisfies ToyRegistry;
