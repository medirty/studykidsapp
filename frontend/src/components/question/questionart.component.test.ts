// @vitest-environment jsdom
import { faStar } from '@fortawesome/free-solid-svg-icons/faStar';
import { render } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import type { Question } from '../../engine/types';
import QuestionView from './QuestionView.svelte';

const mcq = (generator: string, core: object, image?: string) =>
  ({
    format: 'mcq',
    generator,
    core,
    level: 1,
    prompt: { id: 'Soal', en: 'Q' },
    answer: 'a',
    choices: [
      { id: 'a', text: { id: 'A', en: 'A' }, image },
      { id: 'b', text: { id: 'B', en: 'B' } },
    ],
  }) as unknown as Question;

test('soal add kecil: panel gambar berisi benda (dekoratif, aria-hidden)', () => {
  const { container } = render(QuestionView, {
    question: mcq('arith.add', { a: 2, b: 3 }),
    onchange: () => {},
  });
  const art = container.querySelector('.art');
  expect(art?.getAttribute('aria-hidden')).toBe('true');
  expect(art?.querySelectorAll('.dot')).toHaveLength(5);
});

test('soal bank: ikon topik besar; tanpa ikon = tanpa panel', () => {
  const q = mcq('bank', {});
  const withIcon = render(QuestionView, { question: q, icon: faStar, onchange: () => {} });
  expect(withIcon.container.querySelector('.art svg')).not.toBeNull();
  const none = render(QuestionView, { question: q, onchange: () => {} });
  expect(none.container.querySelector('.art')).toBeNull();
});

test('Choice.image dirender dari resolver; kunci tak dikenal = teks saja', () => {
  const known = render(QuestionView, {
    question: mcq('bank', {}, 'cat'),
    images: { cat: '🐱' },
    onchange: () => {},
  });
  expect(known.container.querySelector('.pic')?.textContent).toBe('🐱');
  const unknown = render(QuestionView, {
    question: mcq('bank', {}, 'zzz'),
    images: {},
    onchange: () => {},
  });
  expect(unknown.container.querySelector('.pic')).toBeNull();
});
