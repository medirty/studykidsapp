import { expect, it } from 'vitest';
import type { Unit } from '../engine/types';

const files = import.meta.glob<Unit>('./*/g*/u*.json', { eager: true, import: 'default' });
const skills = Object.values(files).flatMap((u) => u.skills);
const graphemes = (s: string) => [
  ...new Intl.Segmenter('id', { granularity: 'grapheme' }).segment(s),
];

it('konten ditemukan (guard supaya tes ini tidak lolos kosong)', () => {
  expect(skills.length).toBeGreaterThan(100);
});

it('setiap skill punya tepat satu emoji sebagai icon topik', () => {
  const bad = skills
    .filter(
      (s) =>
        !s.icon || graphemes(s.icon).length !== 1 || !/\p{Extended_Pictographic}/u.test(s.icon),
    )
    .map((s) => s.id);
  expect(bad).toEqual([]);
});
