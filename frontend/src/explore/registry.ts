// Explore tools (ADR D-015 c): `load` is the only import of a tool, so each one is its own lazy chunk.
import type { ExploreTools } from '../engine/types';

// shortcut: registri parsial, alat didaftarkan satu per satu oleh T3.23p–s (items belum); ganti ke `satisfies ExploreTools`
// (semua alat wajib) begitu semuanya ada, supaya alat yang belum terdaftar gagal typecheck.
export const tools: Partial<ExploreTools> = {
  counters: () => import('./counters/Tool.svelte'),
  array: () => import('./array/Tool.svelte'),
  pattern: () => import('./pattern/Tool.svelte'),
};
