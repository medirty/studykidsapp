// `arith.mul`: a × b with distractors from common slips (FR-5 rule 4, ADR D-014 b).
import type { Generator, LocalizedText, Level, Rng } from '../../types';
import { parseNumber } from './add';

export interface MulParams {
  aMin: number; // range of the first factor
  aMax: number;
  bMin: number; // range of the second factor (level 1 caps it at 5)
  bMax: number;
}

type Core = { a: number; b: number };

const same = (s: string): LocalizedText => ({ id: s, en: s });

function operands(rng: Rng, p: MulParams, level: Level): Core {
  const { aMin, aMax, bMin, bMax } = p;
  const ints = [aMin, aMax, bMin, bMax].every(Number.isInteger);
  if (!ints || aMin < 1 || bMin < 1 || aMin > aMax || bMin > bMax)
    throw new Error('arith.mul: bad factor ranges');
  const bTop = level === 1 ? Math.max(bMin, Math.min(bMax, 5)) : bMax;
  return { a: rng.int(aMin, aMax), b: rng.int(bMin, bTop) };
}

/** Wrong products: sum instead, one group too many / few, then off by 10. */
function distractors(rng: Rng, { a, b }: Core): number[] {
  const prod = a * b;
  const near = rng.shuffle([a, -a, b, -b, 10, -10]).map((d) => prod + d);
  return [...new Set([a + b, ...near].filter((n) => n >= 0 && n !== prod))].slice(0, 3);
}

export const mul: Generator<MulParams> = {
  type: 'arith.mul',
  formats: ['mcq', 'input', 'tf'],
  generate(rng, params, level, format) {
    const core = operands(rng, params, level);
    const prod = String(core.a * core.b);
    const wrong = distractors(rng, core);
    const prompt = same(`${core.a} × ${core.b} = ?`);
    if (format === 'mcq') {
      const choices = rng
        .shuffle([prod, ...wrong.map(String)])
        .map((id) => ({ id, text: same(id) }));
      return { format, level, prompt, core, choices, answer: prod };
    }
    if (format === 'input')
      return { format, level, prompt, core, inputMode: 'numeric', answer: prod };
    if (format === 'tf') {
      const shown = rng.next() < 0.5 ? Number(prod) : rng.pick(wrong);
      return {
        format,
        level,
        prompt: same(`${core.a} × ${core.b} = ${shown}`),
        core: { ...core, shown },
        answer: shown === Number(prod),
      };
    }
    throw new Error(`arith.mul: format ${format} not supported`);
  },
  validate(q, given) {
    const prod = Number(q.core.a) * Number(q.core.b);
    if (q.format === 'tf') return given === (Number(q.core.shown) === prod);
    if (q.format === 'input') return typeof given === 'string' && parseNumber(given) === prod;
    return given === String(prod);
  },
};
