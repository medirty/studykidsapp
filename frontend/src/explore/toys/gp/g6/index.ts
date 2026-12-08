import type { ToyRegistry } from '../../../../engine/types';

// Sort toys: two basket labels (a, b), one label + one "why" per card.
const sort = (cards: string[]) => ['a', 'b', ...cards, ...cards.map((k) => `${k}Why`)];

export default {
  'climate-action': {
    text: sort(['factory', 'vehicle', 'cut', 'plant', 'save', 'bike']),
    load: () => import('./ClimateAction.svelte'),
  },
  'clean-energy': {
    text: sort(['solar', 'wind', 'hydro', 'coal', 'oil', 'diesel']),
    load: () => import('./CleanEnergy.svelte'),
  },
  'climate-people': {
    text: sort(['flood', 'harvest', 'heat', 'team', 'mangrove', 'drought']),
    load: () => import('./ClimatePeople.svelte'),
  },
  'global-citizen': {
    text: sort(['peace', 'culture', 'relief', 'mock', 'litter', 'refuse']),
    load: () => import('./GlobalCitizen.svelte'),
  },
  'world-trade': {
    text: sort(['coffee', 'rubber', 'spice', 'wheat', 'soy', 'machine']),
    load: () => import('./WorldTrade.svelte'),
  },
  'wise-online': {
    text: sort(['source', 'kind', 'screen', 'password', 'address', 'stranger']),
    load: () => import('./WiseOnline.svelte'),
  },
} satisfies ToyRegistry;
