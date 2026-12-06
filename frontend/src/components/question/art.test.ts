import { expect, test } from 'vitest';
import type { Question } from '../../engine/types';
import { questionArt } from './art';

const q = (generator: string, core: Record<string, number | string>) =>
  ({ generator, core }) as unknown as Question;

test('add/sub kecil → dua kelompok benda dengan tanda operasi', () => {
  expect(questionArt(q('arith.add', { a: 3, b: 4 }))).toEqual({
    kind: 'objects',
    groups: [3, 4],
    sign: '+',
  });
  expect(questionArt(q('arith.sub', { a: 9, b: 4 }))).toEqual({
    kind: 'objects',
    groups: [9, 4],
    sign: '−',
  });
});

test('mul/div kecil → kelompok sama banyak; angka besar → tanpa panel angka', () => {
  expect(questionArt(q('arith.mul', { a: 3, b: 4 }))).toEqual({
    kind: 'objects',
    groups: [4, 4, 4],
    sign: '',
  });
  expect(questionArt(q('arith.add', { a: 40, b: 50 }))).toBeNull();
  expect(questionArt(q('arith.mul', { a: 12, b: 12 }))).toBeNull();
});

test('art.pattern → pita motif + ? ; soal bank → ikon topik', () => {
  expect(questionArt(q('art.pattern', { period: '0,1', shown: 3 }))).toEqual({
    kind: 'pattern',
    motifs: ['●', '◆', '●'],
  });
  expect(questionArt(q('bank', {}))).toEqual({ kind: 'icon' });
});
