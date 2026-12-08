import type { ToyRegistry } from '../../../../engine/types';

const mul = ['place', 'group'];

export default {
  'crate-ships': { text: mul, load: () => import('./CrateShips.svelte') },
  'tile-boxes': { text: mul, load: () => import('./TileBoxes.svelte') },
  'warehouse-rows': { text: mul, load: () => import('./WarehouseRows.svelte') },
  'rice-sacks': { text: mul, load: () => import('./RiceSacks.svelte') },
  'bus-seats': { text: mul, load: () => import('./BusSeats.svelte') },
  'class-trip': { text: mul, load: () => import('./ClassTrip.svelte') },
} satisfies ToyRegistry;
