import type { ToyRegistry } from '../../../../engine/types';

const add = ['place', 'ten', 'one'];
const sub = ['place', 'away', 'ten', 'one'];

export default {
  'brick-tower': { text: add, load: () => import('./BrickTower.svelte') },
  'egg-trays': { text: add, load: () => import('./EggTrays.svelte') },
  'shop-shelf': { text: add, load: () => import('./ShopShelf.svelte') },
  'coin-jar': { text: sub, load: () => import('./CoinJar.svelte') },
  'sticker-book': { text: sub, load: () => import('./StickerBook.svelte') },
  'market-basket': { text: sub, load: () => import('./MarketBasket.svelte') },
} satisfies ToyRegistry;
