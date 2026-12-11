import { expect, test } from 'vitest';
import { createRng } from '../../../../engine/rng';
import { divSentence, pick2, pick3, pickShare } from './g4.logic';

const seeds = Array.from({ length: 300 }, (_, i) => createRng(i + 1));

test('pick2: dua angka, b 2–4', () => {
  for (const rng of seeds) {
    const { a, b } = pick2(rng);
    expect(a).toBeGreaterThanOrEqual(11);
    expect(a).toBeLessThanOrEqual(45);
    expect(b).toBeGreaterThanOrEqual(2);
    expect(b).toBeLessThanOrEqual(4);
  }
});

test('pick3: tiga angka, b 2–3', () => {
  for (const rng of seeds) {
    const { a, b } = pick3(rng);
    expect(a).toBeGreaterThanOrEqual(111);
    expect(a).toBeLessThanOrEqual(223);
    expect(b).toBeLessThanOrEqual(3);
  }
});

test('pickShare: ≥ 2 putaran, bagian tiap keranjang ≥ 2; puluhan hanya bila diminta', () => {
  for (const rng of seeds) {
    const a = pickShare(rng, false);
    expect(a.rounds.length).toBeGreaterThanOrEqual(2);
    expect(a.rounds.every((v) => v === 1)).toBe(true);
    const b = pickShare(rng, true);
    expect(b.rounds.includes(10)).toBe(true);
    expect(b.d).toBeGreaterThanOrEqual(2);
  }
});

test('divSentence: satuan saja langsung; puluhan dibagi dulu lalu satuan', () => {
  expect(divSentence(12, 3)).toBe('12 ÷ 3 = 4');
  expect(divSentence(42, 3)).toBe('42 ÷ 3 = 10 + 4 = 14');
  expect(divSentence(60, 3)).toBe('60 ÷ 3 = 20');
});
