import { expect, test } from 'vitest';
import type { Question } from '../../engine/types';
import { questionArt } from './art';
import { choiceArt } from './assets';

const q = (generator: string, core: Record<string, number | string>, extra = {}) =>
  ({ generator, core, ...extra }) as unknown as Pick<Question, 'generator' | 'core'>;

test('questionArt: tambah kecil → dua kelompok benda', () => {
  expect(questionArt(q('arith.add', { a: 3, b: 4 }), {})).toEqual({
    kind: 'objects',
    rows: [3, 4],
    faded: 0,
    sign: '+',
  });
});

test('questionArt: kurang kecil → satu kelompok, sebagian pudar', () => {
  expect(questionArt(q('arith.sub', { a: 9, b: 4 }), {})).toEqual({
    kind: 'objects',
    rows: [9],
    faded: 4,
    sign: '−',
  });
});

test('questionArt: kali kecil → baris benda', () => {
  expect(questionArt(q('arith.mul', { a: 3, b: 4 }), {})).toEqual({
    kind: 'objects',
    rows: [4, 4, 4],
    faded: 0,
    sign: '×',
  });
});

test('questionArt: angka besar → tanpa panel (teks saja)', () => {
  expect(questionArt(q('arith.add', { a: 120, b: 340 }), { icon: 'plus' })).toBeNull();
  expect(questionArt(q('arith.mul', { a: 7, b: 8 }), { icon: 'plus' })).toBeNull();
});

test('questionArt: pola → pita motif', () => {
  const art = questionArt(q('art.pattern', { period: '0,1', shown: 5 }), {});
  expect(art).toEqual({ kind: 'pattern', glyphs: ['●', '◆', '●', '◆', '●'] });
});

test('questionArt: bank → ikon topik skill; tanpa ikon → null', () => {
  expect(questionArt(q('bank', {}), { icon: 'tree' })).toEqual({ kind: 'topic', icon: 'tree' });
  expect(questionArt(q('bank', {}), {})).toBeNull();
});

test('choiceArt: kunci dikenal → emoji, tak dikenal/kosong → null', () => {
  expect(choiceArt('apple')).toBe('🍎');
  expect(choiceArt('tidak-ada')).toBeNull();
  expect(choiceArt(undefined)).toBeNull();
  expect(choiceArt('toString')).toBeNull(); // bukan kunci prototype
});
