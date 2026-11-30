// `arith.sub`: a − b ≥ 0 with distractors from common mistakes (FR-5 rule 4, ADR D-014 b).
import type { Generator, Level, LocalizedText, Rng } from '../../types';
import { parseNumber } from './add';

export interface SubParams {
  max: number; // upper bound of the minuend, ≥ 2
  borrow?: boolean; // true = must borrow, false = never borrows, absent = either
}

type Core = { a: number; b: number };

const same = (s: string): LocalizedText => ({ id: s, en: s });
const borrows = ({ a, b }: Core) => a % 10 < b % 10;

function operands(rng: Rng, { max, borrow }: SubParams, level: Level): Core {
  if (!Number.isInteger(max) || max < 2) throw new Error('arith.sub: max ≥ 2');
  for (let i = 0; i < 1000; i++) {
    const a = rng.int(1, max);
    const b = rng.int(0, level === 1 ? Math.min(a, 9) : a);
    if (borrow === undefined || borrows({ a, b }) === borrow) return { a, b };
  }
  throw new Error('arith.sub: no operands match params');
}

/** Three wrong differences: added instead, ones-digit swapped, then off by 1 / 10 / 2. */
function distractors(rng: Rng, core: Core): number[] {
  const { a, b } = core;
  const diff = a - b;
  const swapped = a - (a % 10) + Math.abs((a % 10) - (b % 10));
  const near = rng
    .shuffle([1, -1, 10, -10])
    .concat([2, -2])
    .map((d) => diff + d);
  const all = [a + b, swapped, ...near].filter((n) => n >= 0 && n !== diff);
  return [...new Set(all)].slice(0, 3);
}

export const sub: Generator<SubParams> = {
  type: 'arith.sub',
  formats: ['mcq', 'input', 'tf'],
  generate(rng, params, level, format) {
    const core = operands(rng, params, level);
    const diff = String(core.a - core.b);
    const wrong = distractors(rng, core);
    const prompt = same(`${core.a} − ${core.b} = ?`);
    if (format === 'mcq') {
      const choices = rng
        .shuffle([diff, ...wrong.map(String)])
        .map((id) => ({ id, text: same(id) }));
      return { format, level, prompt, core, choices, answer: diff };
    }
    if (format === 'input')
      return { format, level, prompt, core, inputMode: 'numeric', answer: diff };
    if (format === 'tf') {
      const shown = rng.next() < 0.5 ? Number(diff) : rng.pick(wrong);
      const tfPrompt = same(`${core.a} − ${core.b} = ${shown}`);
      return {
        format,
        level,
        prompt: tfPrompt,
        core: { ...core, shown },
        answer: shown === Number(diff),
      };
    }
    throw new Error(`arith.sub: format ${format} not supported`);
  },
  validate(q, given) {
    const diff = Number(q.core.a) - Number(q.core.b);
    if (q.format === 'tf') return given === (Number(q.core.shown) === diff);
    if (q.format === 'input') return typeof given === 'string' && parseNumber(given) === diff;
    return given === String(diff);
  },
};
