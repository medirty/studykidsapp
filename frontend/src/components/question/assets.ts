import type { AssetKey } from '../../engine/types';

// Resolver gambar jawaban (`Choice.image`): registri per mapel `content/<mapel>/art.ts`, kunci → emoji.
// shortcut: glob eager (registri kecil, ikut JS awal), pindah ke lazy bila registri > ~2 KB.
const regs = import.meta.glob<Record<string, string>>('../../content/*/art.ts', {
  eager: true,
  import: 'default',
});
const all = new Map(Object.values(regs).flatMap((r) => Object.entries(r)));

/** Unknown key → null: konten tidak pernah dirender sebagai markup. */
export const choiceArt = (key: AssetKey | undefined): string | null =>
  (key && all.get(key)) || null;
