import { expect, test } from 'vitest';
import { createRng } from '../../../../engine/rng';
import { blocksOf, pickAdd2, pickSub2 } from './blocks.logic';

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
