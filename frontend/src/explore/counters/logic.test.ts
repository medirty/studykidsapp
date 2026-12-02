import { describe, expect, it } from 'vitest';
import { createRng } from '../../engine/rng';
import { demoSteps, equationOf, pickNumbers, sentenceOf, thingsIn } from './logic';

describe('counters logic (D-017 a)', () => {
  it('picks numbers that fit the frames', () => {
    for (let seed = 0; seed < 200; seed++) {
      for (const max of [10, 20] as const) {
        const add = pickNumbers(createRng(seed), 'add', max);
        expect(add.a).toBeGreaterThanOrEqual(1);
        expect(add.b).toBeGreaterThanOrEqual(1);
        expect(add.a + add.b).toBeLessThanOrEqual(max);
        const sub = pickNumbers(createRng(seed), 'sub', max);
        expect(sub.b).toBeGreaterThanOrEqual(1);
        expect(sub.b).toBeLessThan(sub.a);
        expect(sub.a).toBeLessThanOrEqual(max);
      }
    }
  });

  it('counts things in the frame', () => {
    expect(thingsIn('add', 8, 2)).toBe(10);
    expect(thingsIn('sub', 8, 3)).toBe(5);
  });

  it('writes the current sentence and the equation', () => {
    expect(sentenceOf('add', 8, 2)).toBe('8 + 2 = 10');
    expect(sentenceOf('sub', 8, 3)).toBe('8 − 3 = 5');
    expect(equationOf('add', 8, 7, 2)).toBe('8 + 7 = ?');
    expect(equationOf('add', 8, 7, 7)).toBe('8 + 7 = 15');
    expect(equationOf('sub', 8, 3, 3)).toBe('8 − 3 = 5');
  });

  it('plans the demonstration steps', () => {
    expect(demoSteps('add', 8, 7)).toEqual([
      { base: 8, moved: 0, kind: 'put', n: 8 },
      { base: 8, moved: 7, kind: 'more', n: 7 },
      { base: 8, moved: 7, kind: 'count', n: 15 },
    ]);
    expect(demoSteps('sub', 9, 4).map((s) => [s.kind, s.n, s.moved])).toEqual([
      ['put', 9, 0],
      ['away', 4, 4],
      ['left', 5, 4],
    ]);
  });
});
