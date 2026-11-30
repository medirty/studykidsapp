import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng';
import type { Level, Question, QuestionOf } from '../../types';
import { mul, type MulParams } from './mul';
import { div, type DivParams } from './div';

const P: MulParams = { aMin: 2, aMax: 9, bMin: 2, bMax: 9 };
const D: DivParams = { divisorMin: 2, divisorMax: 9, quotientMin: 2, quotientMax: 9 };
type Fmt = 'mcq' | 'input' | 'tf';

const qm = (seed: number, params: MulParams, level: Level, f: Fmt) =>
  ({
    ...mul.generate(createRng(seed), params, level, f),
    skillId: 's',
    generator: 'arith.mul',
    fingerprint: 'f',
  }) as Question;
const qd = (seed: number, params: DivParams, level: Level, f: Fmt) =>
  ({
    ...div.generate(createRng(seed), params, level, f),
    skillId: 's',
    generator: 'arith.div',
    fingerprint: 'f',
  }) as Question;

describe('arith.mul', () => {
  it('stays inside the factor ranges; level 1 keeps b ≤ 5', () => {
    for (let i = 0; i < 200; i++) {
      const { a, b } = qm(i, P, 1, 'input').core as { a: number; b: number };
      expect(a).toBeGreaterThanOrEqual(2);
      expect(a).toBeLessThanOrEqual(9);
      expect(b).toBeLessThanOrEqual(5);
    }
  });

  it('mcq: 4 unique non-negative choices including the product', () => {
    const big = { aMin: 10, aMax: 99, bMin: 2, bMax: 9 };
    for (let i = 0; i < 200; i++) {
      const m = qm(i, big, 2, 'mcq') as QuestionOf<'mcq'>;
      const ids = m.choices.map((c) => c.id);
      expect(new Set(ids).size).toBe(4);
      expect(ids).toContain(String(Number(m.core.a) * Number(m.core.b)));
    }
  });

  it('validates from core; input trims; tf both ways', () => {
    const m = qm(3, P, 2, 'input');
    const right = Number(m.core.a) * Number(m.core.b);
    expect(mul.validate({ ...m, answer: 'x' } as Question, ` ${right} `, P)).toBe(true);
    expect(mul.validate(m, String(right + 1), P)).toBe(false);
    expect(mul.validate(m, '', P)).toBe(false);
    for (let i = 0; i < 60; i++) {
      const t = qm(i, P, 2, 'tf') as QuestionOf<'tf'>;
      expect(mul.validate(t, t.answer, P)).toBe(true);
      expect(mul.validate(t, !t.answer, P)).toBe(false);
    }
  });

  it('throws on bad params / format', () => {
    const bad = { ...P, aMin: 9, aMax: 2 };
    expect(() => mul.generate(createRng(1), bad, 1, 'mcq')).toThrow(/arith.mul/);
    expect(() => mul.generate(createRng(1), P, 1, 'draw')).toThrow(/arith.mul/);
  });
});

describe('arith.div', () => {
  it('always divides exactly, inside ranges', () => {
    for (let i = 0; i < 200; i++) {
      const { a, b } = qd(i, D, 2, 'input').core as { a: number; b: number };
      expect(a % b).toBe(0);
      expect(b).toBeGreaterThanOrEqual(2);
      expect(b).toBeLessThanOrEqual(9);
      expect(a / b).toBeGreaterThanOrEqual(2);
      expect(a / b).toBeLessThanOrEqual(9);
    }
  });

  it('mcq: 4 unique choices including the quotient; validates from core', () => {
    for (let i = 0; i < 200; i++) {
      const m = qd(i, D, 2, 'mcq') as QuestionOf<'mcq'>;
      const right = String(Number(m.core.a) / Number(m.core.b));
      const ids = m.choices.map((c) => c.id);
      expect(new Set(ids).size).toBe(4);
      expect(ids).toContain(right);
      expect(div.validate({ ...m, answer: 'x' } as Question, right, D)).toBe(true);
    }
  });

  it('tf both ways; throws on bad params', () => {
    for (let i = 0; i < 60; i++) {
      const t = qd(i, D, 2, 'tf') as QuestionOf<'tf'>;
      expect(div.validate(t, t.answer, D)).toBe(true);
      expect(div.validate(t, !t.answer, D)).toBe(false);
    }
    const bad = { ...D, quotientMin: 9, quotientMax: 2 };
    expect(() => div.generate(createRng(1), bad, 1, 'mcq')).toThrow(/arith.div/);
  });
});
