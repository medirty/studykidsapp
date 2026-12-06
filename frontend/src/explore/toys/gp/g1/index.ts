import type { ToyRegistry } from '../../../../engine/types';

const things = ['tapOff', 'tapOn', 'lampOff', 'tvOn', 'rainBucket', 'longBath'];

export default {
  'save-or-waste': {
    text: ['save', 'waste', ...things, ...things.map((k) => `${k}Why`)],
    load: () => import('./SaveOrWaste.svelte'),
  },
} satisfies ToyRegistry;
