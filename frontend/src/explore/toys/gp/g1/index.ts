import type { ToyRegistry } from '../../../../engine/types';

const things = ['tapOff', 'tapOn', 'lampOff', 'tvOn', 'rainBucket', 'longBath'];
// Sort toys: two basket labels (a, b), one label + one "why" per card.
const sort = (cards: string[]) => ['a', 'b', ...cards, ...cards.map((k) => `${k}Why`)];

export default {
  'save-or-waste': {
    text: ['save', 'waste', ...things, ...things.map((k) => `${k}Why`)],
    load: () => import('./SaveOrWaste.svelte'),
  },
  'street-clean': {
    text: sort(['peel', 'ball', 'cup', 'book', 'wrapper', 'shoe']),
    load: () => import('./StreetClean.svelte'),
  },
  'garden-help': {
    text: sort(['water', 'candy', 'sun', 'plastic', 'bee', 'worm']),
    load: () => import('./GardenHelp.svelte'),
  },
  'food-or-art': {
    text: sort(['rendang', 'angklung', 'satay', 'dance', 'gadogado', 'batik']),
    load: () => import('./FoodOrArt.svelte'),
  },
  'help-home': {
    text: sort(['sweep', 'scatter', 'plates', 'shout', 'grandma', 'plants']),
    load: () => import('./HelpHome.svelte'),
  },
  'kind-words': {
    text: sort(['thanks', 'cut', 'please', 'grab', 'sorry', 'greet']),
    load: () => import('./KindWords.svelte'),
  },
} satisfies ToyRegistry;
