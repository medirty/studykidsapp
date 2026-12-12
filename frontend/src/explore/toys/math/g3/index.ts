import type { ToyRegistry } from '../../../../engine/types';

const add = ['place', 'hundred', 'ten', 'one'];
const sub = ['place', 'away', 'hundred', 'ten', 'one'];
const mul = ['place', 'group'];

export default {
  'brick-castle': { text: add, load: () => import('./BrickCastle.svelte') },
  'fruit-truck': { text: sub, load: () => import('./FruitTruck.svelte') },
  'ticket-booth': { text: sub, load: () => import('./TicketBooth.svelte') },
  'cookie-plates': { text: mul, load: () => import('./CookiePlates.svelte') },
  'egg-crates': { text: mul, load: () => import('./EggCrates.svelte') },
  'sticker-sheets': { text: mul, load: () => import('./StickerSheets.svelte') },
} satisfies ToyRegistry;
