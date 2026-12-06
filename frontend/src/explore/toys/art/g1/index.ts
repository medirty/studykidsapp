import type { ToyRegistry } from '../../../../engine/types';

const pens = ['straight', 'wavy', 'zigzag', 'curly'];

export default {
  'line-studio': {
    text: ['paper', ...pens, ...pens.map((k) => `${k}Say`)],
    load: () => import('./LineStudio.svelte'),
  },
} satisfies ToyRegistry;
