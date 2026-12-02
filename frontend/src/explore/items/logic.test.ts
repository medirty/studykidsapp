import { expect, test } from 'vitest';
import { createRng } from '../../engine/rng';
import type { ExploreItem } from '../../engine/types';
import { pickThings, SHOWN } from './logic';

const things = (n: number): ExploreItem[] =>
  Array.from({ length: n }, (_, i) => ({
    icon: 'x',
    label: { id: `b${i}`, en: `t${i}` },
    result: { id: `r${i}`, en: `r${i}` },
  }));

test('pickThings: 6 benda unik; pool ≤ 6 = semuanya (hanya urutan acak)', () => {
  const picked = pickThings(createRng(1), things(12), new Set());
  expect(picked).toHaveLength(SHOWN);
  expect(new Set(picked.map((p) => p.label.id)).size).toBe(SHOWN);
  expect(pickThings(createRng(1), things(6), new Set())).toHaveLength(6);
});

test('pickThings: mengutamakan benda yang belum tampil', () => {
  const all = things(12);
  const seen = new Set(all.slice(0, 6).map((t) => t.label.id));
  for (let s = 0; s < 20; s++) {
    const ids = pickThings(createRng(s), all, seen).map((t) => t.label.id);
    expect(ids.every((id) => !seen.has(id))).toBe(true);
  }
});

test('pickThings: sisa belum tampil < 6 → dilengkapi dari yang sudah tampil; deterministik', () => {
  const all = things(8);
  const seen = new Set(all.slice(0, 5).map((t) => t.label.id)); // 3 baru
  const a = pickThings(createRng(3), all, seen);
  expect(a).toHaveLength(6);
  expect(['b5', 'b6', 'b7'].every((id) => a.some((t) => t.label.id === id))).toBe(true);
  expect(pickThings(createRng(3), all, seen)).toEqual(a);
});
