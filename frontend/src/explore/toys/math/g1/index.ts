import type { ToyRegistry } from '../../../../engine/types';

const add = ['place', 'a', 'b'];
const sub = ['place', 'away', 'a', 'b'];

export default {
  'chick-yard': { text: add, load: () => import('./ChickYard.svelte') },
  'apple-baskets': {
    text: ['basket', 'red', 'green'],
    load: () => import('./AppleBaskets.svelte'),
  },
  'duck-pond': { text: add, load: () => import('./DuckPond.svelte') },
  'balloon-sky': { text: sub, load: () => import('./BalloonSky.svelte') },
  'bird-branch': { text: sub, load: () => import('./BirdBranch.svelte') },
  'cake-plate': { text: sub, load: () => import('./CakePlate.svelte') },
} satisfies ToyRegistry;
