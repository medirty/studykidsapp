import type { ToyRegistry } from '../../../../engine/types';

// Sort toys: two basket labels (a, b), one label + one "why" per card.
const sort = (cards: string[]) => ['a', 'b', ...cards, ...cards.map((k) => `${k}Why`)];

export default {
  'forest-guard': {
    text: sort(['logging', 'fire', 'poach', 'park', 'replant', 'patrol']),
    load: () => import('./ForestGuard.svelte'),
  },
  'food-roles': {
    text: sort(['grass', 'tree', 'rice', 'grasshopper', 'frog', 'eagle']),
    load: () => import('./FoodRoles.svelte'),
  },
  'nature-care': {
    text: sort(['replant', 'turtle', 'trash', 'coral', 'rare', 'litter']),
    load: () => import('./NatureCare.svelte'),
  },
  'child-rights': {
    text: sort(['school', 'health', 'play', 'hit', 'work', 'silence']),
    load: () => import('./ChildRights.svelte'),
  },
  'healthy-habits': {
    text: sort(['vaccine', 'wash', 'meal', 'water', 'cough', 'late']),
    load: () => import('./HealthyHabits.svelte'),
  },
  'kids-world': {
    text: sort(['language', 'food', 'clothes', 'play', 'friend', 'safe']),
    load: () => import('./KidsWorld.svelte'),
  },
} satisfies ToyRegistry;
