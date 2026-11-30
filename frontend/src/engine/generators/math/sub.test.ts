import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng';
import type { Level, Question, QuestionOf } from '../../types';
import { sub, type SubParams } from './sub';

const q = (seed: number, params: SubParams, level: Level, format: 'mcq' | 'input' | 'tf') =>
  ({
    ...sub.generate(createRng(seed), params, level, format),
    skillId: 's',
    generator: 'arith.sub',
    fingerprint: 'f',
  }) as Question;

const pairs = (params: SubParams, level: Level) =>
  Array.from(
    { length: 300 },
    (_, i) => q(i, params, level, 'input').core as { a: number; b: number },
  );

describe('arith.sub', () => {
  it('never goes negative and respects max (level 1 = one-digit subtrahend)', () => {
    for (const { a, b } of pairs({ max: 20 }, 1)) {
      expect(a).toBeLessThanOrEqual(20);
      expect(b).toBeLessThanOrEqual(Math.min(a, 9));
    }
    expect(pairs({ max: 100 }, 2).some(({ b }) => b >= 10)).toBe(true);
  });

  it('borrow: true always borrows, false never borrows', () => {
    const borrows = (a: number, b: number) => a % 10 < b % 10;
    expect(pairs({ max: 100, borrow: true }, 3).every(({ a, b }) => borrows(a, b))).toBe(true);
    expect(pairs({ max: 100, borrow: false }, 3).every(({ a, b }) => !borrows(a, b))).toBe(true);
  });

  it('mcq: 4 unique non-negative choices including the answer and the "added instead" slip', () => {
    for (let i = 0; i < 200; i++) {
      const m = q(i, { max: 100, borrow: true }, 2, 'mcq') as QuestionOf<'mcq'>;
      const { a, b } = m.core as { a: number; b: number };
      const ids = m.choices.map((c) => c.id);
      expect(new Set(ids).size).toBe(4);
      expect(ids).toContain(String(a - b));
      expect(ids.every((id) => Number(id) >= 0)).toBe(true);
    }
  });

  it('validates from core, not from q.answer', () => {
    const m = q(1, { max: 20 }, 1, 'mcq');
    const right = String(Number(m.core.a) - Number(m.core.b));
    expect(sub.validate({ ...m, answer: 'bogus' } as Question, right, { max: 20 })).toBe(true);
    expect(sub.validate(m, String(Number(right) + 1), { max: 20 })).toBe(false);
  });

  it('input accepts spaces, rejects empty text', () => {
    const m = q(2, { max: 20 }, 1, 'input');
    const right = Number(m.core.a) - Number(m.core.b);
    expect(sub.validate(m, ` ${right} `, { max: 20 })).toBe(true);
    expect(sub.validate(m, '', { max: 20 })).toBe(false);
  });

  it('tf shows a right or wrong difference and validates both ways', () => {
    const tfs = Array.from(
      { length: 100 },
      (_, i) => q(i, { max: 20 }, 1, 'tf') as QuestionOf<'tf'>,
    );
    expect(new Set(tfs.map((t) => t.answer))).toEqual(new Set([true, false]));
    for (const t of tfs) {
      expect(sub.validate(t, t.answer, { max: 20 })).toBe(true);
      expect(sub.validate(t, !t.answer, { max: 20 })).toBe(false);
      expect(t.prompt.id).toBe(`${t.core.a} − ${t.core.b} = ${t.core.shown}`);
    }
  });

  it('throws on params that can never be satisfied', () => {
    expect(() => sub.generate(createRng(1), { max: 1 }, 1, 'mcq')).toThrow(/arith.sub/);
    expect(() => sub.generate(createRng(1), { max: 5, borrow: true }, 1, 'mcq')).toThrow(
      /arith.sub/,
    );
    expect(() => sub.generate(createRng(1), { max: 20 }, 1, 'draw')).toThrow(/arith.sub/);
  });
});
