import { expect, test } from 'vitest';
import { createRng } from '../../../../engine/rng';
import { blocksOf, expanded, pickAdd2, pickSub2 } from './blocks.logic';

const seeds = Array.from({ length: 300 }, (_, i) => createRng(i + 1));

test('pickAdd2: jumlah ≤ 100; menyimpan hanya bila diminta', () => {
  for (const regroup of [true, false])
    for (const rng of seeds) {
      const { a, b } = pickAdd2(rng, regroup);
      expect(a + b).toBeLessThanOrEqual(100);
      expect(a).toBeGreaterThanOrEqual(11);
      expect(b).toBeGreaterThanOrEqual(11);
      expect((a % 10) + (b % 10) >= 10).toBe(regroup);
    }
});

test('pickSub2: sisa ≥ 1; meminjam hanya bila diminta', () => {
  for (const borrow of [true, false])
    for (const rng of seeds) {
      const { start, y } = pickSub2(rng, borrow);
      expect(start - y).toBeGreaterThanOrEqual(1);
      expect(start).toBeLessThanOrEqual(99);
      expect(y % 10 > start % 10).toBe(borrow);
    }
});

test('blocksOf', () => expect(blocksOf(83)).toEqual({ tens: 8, ones: 3 }));

test('expanded: angka dipecah per nilai tempat, nol dilewati', () => {
  expect(expanded(34)).toBe('30 + 4');
  expect(expanded(345)).toBe('300 + 40 + 5');
  expect(expanded(305)).toBe('300 + 5');
  expect(expanded(40)).toBe('40');
  expect(expanded(7)).toBe('7');
});
