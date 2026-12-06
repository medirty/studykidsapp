import { expect, it } from 'vitest';
import type { Unit } from '../engine/types';

const files = import.meta.glob<Unit>('./*/g*/u*.json', { eager: true, import: 'default' });
const regs = import.meta.glob<Record<string, string>>('./*/art.ts', {
  eager: true,
  import: 'default',
});

it('setiap Choice.image di konten ada di registri gambar mapelnya', () => {
  const bad = Object.entries(files).flatMap(([path, u]) => {
    const reg = regs[`./${path.split('/')[1]}/art.ts`] ?? {};
    return u.skills.flatMap(
      (s) =>
        JSON.stringify(s)
          .match(/"image":"([^"]+)"/g)
          ?.map((m) => m.slice(9, -1))
          .filter((k) => !(k in reg))
          .map((k) => `${s.id}: ${k}`) ?? [],
    );
  });
  expect(bad).toEqual([]);
});

it('registri gambar: tiap mapel punya entri, nilainya emoji pendek', () => {
  expect(Object.keys(regs).length).toBe(3);
  for (const r of Object.values(regs)) {
    expect(Object.keys(r).length).toBeGreaterThan(0);
    for (const v of Object.values(r)) expect(v.length).toBeLessThanOrEqual(8);
  }
});
