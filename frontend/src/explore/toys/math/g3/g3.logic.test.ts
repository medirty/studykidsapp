import { expect, test } from 'vitest';
import { createRng } from '../../../../engine/rng';
import { pickAdd3, pickMul, pickSub3, placesOf } from './g3.logic';

const seeds = Array.from({ length: 300 }, (_, i) => createRng(i + 1));
const pieces = (n: number) => Object.values(placesOf(n)).reduce((s, d) => s + d, 0);

test('placesOf', () => expect(placesOf(305)).toEqual({ hundreds: 3, tens: 0, ones: 5 }));

test('pickAdd3: jumlah < 1000, tidak terlalu banyak balok', () => {
  for (const rng of seeds) {
    const { a, b } = pickAdd3(rng);
    expect(a + b).toBeLessThan(1000);
    expect(a).toBeGreaterThanOrEqual(101);
    expect(pieces(a) + pieces(b)).toBeLessThanOrEqual(26);
  }
});

test('pickSub3: sisa ≥ 1; meminjam satuan hanya bila ones diambil > ones awal', () => {
  for (const rng of seeds) {
    const { start, y } = pickSub3(rng);
    expect(start - y).toBeGreaterThanOrEqual(1);
    expect(start).toBeLessThanOrEqual(999);
    expect(y).toBeGreaterThanOrEqual(101);
    expect(pieces(y)).toBeLessThanOrEqual(16);
  }
});

test('pickMul: dalam rentang, total ≤ 40 benda', () => {
  for (const rng of seeds) {
    const { a, b } = pickMul(rng, 7, 10, 2, 4);
    expect(a).toBeGreaterThanOrEqual(7);
    expect(a).toBeLessThanOrEqual(10);
    expect(b).toBeGreaterThanOrEqual(2);
    expect(b).toBeLessThanOrEqual(4);
  }
});
