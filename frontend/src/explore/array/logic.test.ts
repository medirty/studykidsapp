import { expect, test } from 'vitest';
import { createRng } from '../../engine/rng';
import { demoSteps, equationOf, pickNumbers, sentenceOf, targetOf } from './logic';

test('pickNumbers: kali dalam rentang, bagi selalu habis', () => {
  for (let s = 0; s < 50; s++) {
    const m = pickNumbers(createRng(s), 'mul', 6);
    expect(m.a).toBeGreaterThanOrEqual(2);
    expect(m.b).toBeLessThanOrEqual(6);
    const d = pickNumbers(createRng(s), 'div', 6);
    expect(d.a % d.b).toBe(0);
    expect(d.a / d.b).toBeLessThanOrEqual(6);
  }
});

test('equationOf: jawaban terbuka hanya saat kisi mencapai target', () => {
  expect(targetOf('div', 12, 3)).toEqual({ rows: 3, cols: 4 });
  expect(equationOf('mul', 3, 4, 3, 3)).toBe('3 × 4 = ?');
  expect(equationOf('mul', 3, 4, 3, 4)).toBe('3 × 4 = 12');
  expect(equationOf('div', 12, 3, 3, 4)).toBe('12 ÷ 3 = 4');
});

test('sentenceOf & demoSteps: berakhir di jawaban', () => {
  expect(sentenceOf('mul', 2, 5)).toBe('2 × 5 = 10');
  expect(sentenceOf('div', 3, 4)).toBe('12 ÷ 3 = 4');
  expect(demoSteps('mul', 3, 4).at(-1)).toEqual({ rows: 3, cols: 4, kind: 'count', n: 12 });
  expect(demoSteps('div', 12, 3).at(-1)).toEqual({ rows: 3, cols: 4, kind: 'count', n: 4 });
});
