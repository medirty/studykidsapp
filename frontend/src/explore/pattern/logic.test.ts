import { expect, test } from 'vitest';
import { createRng } from '../../engine/rng';
import { MOTIFS } from '../../engine/generators/art/pattern';
import { demoSteps, pickPattern, sentenceOf, slotState } from './logic';

test('pickPattern: periode 2..maxPeriod motif unik, tampil ≥ 2 periode', () => {
  for (let s = 0; s < 50; s++) {
    const p = pickPattern(createRng(s), 3);
    const n = p.period.split(',').length;
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(3);
    expect(new Set(p.period.split(',')).size).toBe(n);
    expect(p.shown).toBeGreaterThanOrEqual(2 * n);
  }
});

test('slotState: kosong / salah / benar', () => {
  expect(slotState('0,1', 4, null)).toBe('empty');
  expect(slotState('0,1', 4, 0)).toBe('right');
  expect(slotState('0,1', 4, 1)).toBe('wrong');
});

test('sentenceOf memuat nama motif ID/EN', () => {
  expect(sentenceOf(0)).toEqual({
    id: `${MOTIFS[0].glyph} ${MOTIFS[0].id}`,
    en: `${MOTIFS[0].glyph} ${MOTIFS[0].en}`,
  });
});

test('demoSteps: berakhir dengan slot terisi jawaban benar', () => {
  const steps = demoSteps('2,0,1', 7);
  expect(steps.at(-1)).toEqual({ kind: 'next', filled: 0 });
  expect(steps[0]!.kind).toBe('unit');
});
