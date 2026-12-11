import { expect, test } from 'vitest';
import { createRng } from '../../../../engine/rng';
import { pickAdd, pickSub, subSentence } from './play.logic';

test('pickAdd: kedua kelompok ≥ 1, batas masing-masing dan jumlah dipatuhi', () => {
  for (let s = 0; s < 300; s++) {
    const { x, y } = pickAdd(createRng(s), 9, 9, 18);
    expect(x).toBeGreaterThanOrEqual(1);
    expect(y).toBeGreaterThanOrEqual(1);
    expect(x).toBeLessThanOrEqual(9);
    expect(y).toBeLessThanOrEqual(9);
    expect(x + y).toBeLessThanOrEqual(18);
    const small = pickAdd(createRng(s), 6, 4, 10);
    expect(small.x + small.y).toBeLessThanOrEqual(10);
  }
});

test('pickSub: tinggal ≥ 1, pergi ≥ 1, mulai dalam rentang', () => {
  for (let s = 0; s < 300; s++) {
    const { x, y } = pickSub(createRng(s), 3, 10);
    expect(x).toBeGreaterThanOrEqual(1);
    expect(y).toBeGreaterThanOrEqual(1);
    expect(x + y).toBeGreaterThanOrEqual(3);
    expect(x + y).toBeLessThanOrEqual(10);
  }
});

test('pickSub melewati 10: mulai 11–18, sisa 1–9', () => {
  for (let s = 0; s < 300; s++) {
    const { x, y } = pickSub(createRng(s), 11, 18, true);
    expect(x + y).toBeGreaterThanOrEqual(11);
    expect(x + y).toBeLessThanOrEqual(18);
    expect(x).toBeLessThanOrEqual(9);
    expect(y).toBeLessThanOrEqual(9);
  }
});

test('seed sama = hasil sama', () => {
  expect(pickSub(createRng(5), 3, 10)).toEqual(pickSub(createRng(5), 3, 10));
});

test('subSentence: tanpa jembatan = kalimat biasa; dengan jembatan, lewat 10 dulu (T3.38c)', () => {
  expect(subSentence(13, 2, false)).toBe('13 − 2 = 11');
  expect(subSentence(13, 2, true)).toBe('13 − 2 = 11');
  expect(subSentence(13, 3, true)).toBe('13 − 3 = 10');
  expect(subSentence(13, 5, true)).toBe('13 − 3 − 2 = 8');
  expect(subSentence(11, 9, true)).toBe('11 − 1 − 8 = 2');
});
