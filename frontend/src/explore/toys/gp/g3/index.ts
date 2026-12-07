import type { ToyRegistry } from '../../../../engine/types';

// Sort toys: two basket labels (a, b), one label + one "why" per card.
const sort = (cards: string[]) => ['a', 'b', ...cards, ...cards.map((k) => `${k}Why`)];

export default {
  'energy-sources': {
    text: sort(['sun', 'wind', 'water', 'oil', 'coal', 'gas']),
    load: () => import('./EnergySources.svelte'),
  },
  'socket-safety': {
    text: sort(['dry', 'head', 'adult', 'wet', 'object', 'frayed']),
    load: () => import('./SocketSafety.svelte'),
  },
  'clean-ride': {
    text: sort(['bike', 'walk', 'bus', 'car', 'idle', 'smoky']),
    load: () => import('./CleanRide.svelte'),
  },
  'festival-sort': {
    text: sort(['aug', 'pledge', 'heroes', 'eid', 'xmas', 'vesak']),
    load: () => import('./FestivalSort.svelte'),
  },
  'region-sort': {
    text: sort(['gadang', 'rendang', 'ulos', 'kebaya', 'wayang', 'joglo']),
    load: () => import('./RegionSort.svelte'),
  },
  'unity-sort': {
    text: sort(['together', 'peace', 'ceremony', 'fight', 'tease', 'selfish']),
    load: () => import('./UnitySort.svelte'),
  },
} satisfies ToyRegistry;
