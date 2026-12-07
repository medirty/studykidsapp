import type { ToyRegistry } from '../../../../engine/types';

// Sort toys: two basket labels (a, b), one label + one "why" per card.
const sort = (cards: string[]) => ['a', 'b', ...cards, ...cards.map((k) => `${k}Why`)];

export default {
  'weather-climate': {
    text: sort(['rain', 'hot', 'gust', 'seasons', 'tropics', 'ice']),
    load: () => import('./WeatherClimate.svelte'),
  },
  'disaster-ready': {
    text: sort(['bag', 'route', 'warning', 'table', 'high', 'crater']),
    load: () => import('./DisasterReady.svelte'),
  },
  'green-earth': {
    text: sort(['tree', 'bag', 'sort', 'river', 'burn', 'light']),
    load: () => import('./GreenEarth.svelte'),
  },
  'tolerance-sort': {
    text: sort(['listen', 'worship', 'befriend', 'tease', 'refuse', 'forbid']),
    load: () => import('./ToleranceSort.svelte'),
  },
  'music-dance': {
    text: sort(['gamelan', 'angklung', 'kolintang', 'saman', 'piring', 'pendet']),
    load: () => import('./MusicDance.svelte'),
  },
  'rights-duties': {
    text: sort(['learn', 'play', 'health', 'clean', 'respect', 'rules']),
    load: () => import('./RightsDuties.svelte'),
  },
} satisfies ToyRegistry;
