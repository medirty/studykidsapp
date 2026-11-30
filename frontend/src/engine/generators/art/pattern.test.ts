import { expect, test } from 'vitest';
import { rngFor } from '../../rng';
import { checkAnswer, makeQuestion } from '../registry';
import { sequenceOf } from './pattern';

const ref = { type: 'art.pattern', params: { maxPeriod: 4 }, formats: ['mcq' as const] };
const ask = (level: 1 | 2 | 3, i: number) =>
  makeQuestion('art.g1.u2.s4', ref, rngFor('p', 's', i), level, 'mcq');

test('sequenceOf repeats the period', () => {
  expect(sequenceOf('0,1,2', 7)).toEqual([0, 1, 2, 0, 1, 2, 0]);
});

test('level sets the period (2, 3, 4) and the answer is the next motif', () => {
  for (const level of [1, 2, 3] as const) {
    const q = ask(level, 3);
    expect(String(q.core.period).split(',')).toHaveLength(level + 1);
    expect(checkAnswer(q, q.answer, ref)).toBe(true);
    const wrong = q.format === 'mcq' ? q.choices.find((c) => c.id !== q.answer)!.id : '';
    expect(checkAnswer(q, wrong, ref)).toBe(false);
  }
});

test('maxPeriod caps the period and bad params throw', () => {
  const small = { ...ref, params: { maxPeriod: 2 } };
  const q = makeQuestion('s', small, rngFor('p', 's', 1), 3, 'mcq');
  expect(String(q.core.period).split(',')).toHaveLength(2);
  expect(() =>
    makeQuestion('s', { ...ref, params: { maxPeriod: 9 } }, rngFor('p', 's', 1), 1, 'mcq'),
  ).toThrow();
});
