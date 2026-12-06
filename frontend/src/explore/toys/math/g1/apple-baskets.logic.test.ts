import { expect, test } from 'vitest';
import { createRng } from '../../../../engine/rng';
import { pickApples } from './apple-baskets.logic';

test('apel: merah ≥ 1, hijau ≥ 1, jumlah ≤ 10 (selaras skill "tanpa melewati 10")', () => {
  for (let seed = 0; seed < 200; seed++) {
    const { red, green } = pickApples(createRng(seed));
    expect(red).toBeGreaterThanOrEqual(1);
    expect(green).toBeGreaterThanOrEqual(1);
    expect(red + green).toBeLessThanOrEqual(10);
  }
});

test('apel: seed sama = hasil sama; seed beda menghasilkan variasi', () => {
  expect(pickApples(createRng(3))).toEqual(pickApples(createRng(3)));
  const sums = new Set(Array.from({ length: 50 }, (_, s) => pickApples(createRng(s)).red));
  expect(sums.size).toBeGreaterThan(2);
});
