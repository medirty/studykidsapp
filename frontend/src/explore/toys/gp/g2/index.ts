import type { ToyRegistry } from '../../../../engine/types';

// Sort toys: two basket labels (a, b), one label + one "why" per card.
const sort = (cards: string[]) => ['a', 'b', ...cards, ...cards.map((k) => `${k}Why`)];

export default {
  'river-rescue': {
    text: sort(['bag', 'can', 'oil', 'pick', 'plants', 'fish']),
    load: () => import('./RiverRescue.svelte'),
  },
  'water-saver': {
    text: sort(['shower', 'leak', 'rinse', 'running', 'cup', 'bath']),
    load: () => import('./WaterSaver.svelte'),
  },
  'recycle-sort': {
    text: sort(['bottle', 'news', 'jar', 'peel', 'tissue', 'nappy']),
    load: () => import('./RecycleSort.svelte'),
  },
  'healthy-plate': {
    text: sort(['veg', 'fruit', 'milk', 'sweets', 'soda', 'chips']),
    load: () => import('./HealthyPlate.svelte'),
  },
  'clean-habits': {
    text: sort(['hands', 'teeth', 'bath', 'shirt', 'nails', 'sneeze']),
    load: () => import('./CleanHabits.svelte'),
  },
  'rest-and-play': {
    text: sort(['run', 'stretch', 'sleep', 'screen', 'late', 'thirst']),
    load: () => import('./RestAndPlay.svelte'),
  },
} satisfies ToyRegistry;
