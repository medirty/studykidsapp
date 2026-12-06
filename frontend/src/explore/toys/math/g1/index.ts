import type { ToyRegistry } from '../../../../engine/types';

export default {
  'apple-baskets': {
    text: ['basket', 'red', 'green'],
    load: () => import('./AppleBaskets.svelte'),
  },
} satisfies ToyRegistry;
