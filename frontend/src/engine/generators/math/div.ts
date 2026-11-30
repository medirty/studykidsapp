// `arith.div`: exact a ÷ b (no remainder) with distractors from common slips.
import type { Generator, LocalizedText, Level, Rng } from '../../types';
import { parseNumber } from './add';

export interface DivParams {
  divisorMin: number; // range of b (level 1 caps it at 5)
  divisorMax: number;
  quotientMin: number; // range of the answer
  quotientMax: number;
}

type Core = { a: number; b: number };

const same = (s: string): LocalizedText => ({ id: s, en: s });

function operands(rng: Rng, p: DivParams, level: Level): Core {
  const { divisorMin, divisorMax, quotientMin, quotientMax } = p;
  const ints = [divisorMin, divisorMax, quotientMin, quotientMax].every(Number.isInteger);
  if (
    !ints ||
    divisorMin < 2 ||
    quotientMin < 1 ||
    divisorMin > divisorMax ||
    quotientMin > quotientMax
  )
    throw new Error('arith.div: bad ranges');
  const top = level === 1 ? Math.max(divisorMin, Math.min(divisorMax, 5)) : divisorMax;
  const b = rng.int(divisorMin, top);
  return { a: b * rng.int(quotientMin, quotientMax), b };
}

/** Wrong quotients: the divisor itself, then off by 1 / 2 / 10. */
function distractors(rng: Rng, { a, b }: Core): number[] {
  const q = a / b;
  const near = rng.shuffle([1, -1, 2, -2, 10, -10]).map((d) => q + d);
  return [...new Set([b, ...near].filter((n) => n >= 0 && n !== q))].slice(0, 3);
}

export const div: Generator<DivParams> = {
  type: 'arith.div',
  formats: ['mcq', 'input', 'tf'],
  generate(rng, params, level, format) {
    const core = operands(rng, params, level);
    const quot = String(core.a / core.b);
    const wrong = distractors(rng, core);
    const prompt = same(`${core.a} ÷ ${core.b} = ?`);
    if (format === 'mcq') {
      const choices = rng
        .shuffle([quot, ...wrong.map(String)])
        .map((id) => ({ id, text: same(id) }));
      return { format, level, prompt, core, choices, answer: quot };
    }
    if (format === 'input')
      return { format, level, prompt, core, inputMode: 'numeric', answer: quot };
    if (format === 'tf') {
      const shown = rng.next() < 0.5 ? Number(quot) : rng.pick(wrong);
      return {
        format,
        level,
        prompt: same(`${core.a} ÷ ${core.b} = ${shown}`),
        core: { ...core, shown },
        answer: shown === Number(quot),
      };
    }
    throw new Error(`arith.div: format ${format} not supported`);
  },
  validate(q, given) {
    const quot = Number(q.core.a) / Number(q.core.b);
    if (q.format === 'tf') return given === (Number(q.core.shown) === quot);
    if (q.format === 'input') return typeof given === 'string' && parseNumber(given) === quot;
    return given === String(quot);
  },
};
