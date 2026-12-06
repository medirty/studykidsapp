// Challenge visual (ADR D-021 i): which picture goes above a question. Pure, reads only `generator` + `core`.
import { MOTIFS, sequenceOf } from '../../engine/generators/art/pattern';
import type { Question } from '../../engine/types';

export type QuestionArt =
  | { kind: 'objects'; groups: number[]; sign: '+' | '−' | '' }
  | { kind: 'pattern'; motifs: string[] }
  | { kind: 'icon' };

const MAX_OBJECTS = 20;
const small = (...n: number[]) =>
  n.every(Number.isInteger) && n.reduce((s, x) => s + x, 0) <= MAX_OBJECTS;

function objects(generator: string, a: number, b: number): QuestionArt | null {
  if (generator === 'arith.add' && small(a, b))
    return { kind: 'objects', groups: [a, b], sign: '+' };
  if (generator === 'arith.sub' && small(a, b))
    return { kind: 'objects', groups: [a, b], sign: '−' };
  if (generator === 'arith.mul' && small(a * b))
    return { kind: 'objects', groups: Array<number>(a).fill(b), sign: '' };
  return null; // div and large numbers: text only
}

export function questionArt(q: Pick<Question, 'generator' | 'core'>): QuestionArt | null {
  if (q.generator === 'art.pattern') {
    const shown = sequenceOf(String(q.core.period), Number(q.core.shown));
    return { kind: 'pattern', motifs: shown.map((i) => MOTIFS[i]!.glyph) };
  }
  if (q.generator.startsWith('arith.'))
    return objects(q.generator, Number(q.core.a), Number(q.core.b));
  return { kind: 'icon' };
}
