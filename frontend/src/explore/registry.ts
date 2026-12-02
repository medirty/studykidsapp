// Explore tools (ADR D-015 c): `load` is the only import of a tool, so each one is its own lazy chunk.
import type { ExploreTools } from '../engine/types';

export const tools = {
  counters: () => import('./counters/Tool.svelte'),
  array: () => import('./array/Tool.svelte'),
  pattern: () => import('./pattern/Tool.svelte'),
  items: () => import('./items/Tool.svelte'),
} satisfies ExploreTools;
