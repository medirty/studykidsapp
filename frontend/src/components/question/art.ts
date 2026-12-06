// Panel gambar soal Challenge (D-021 i): pure, membaca `generator` + `core` saja; UI-only.
import { MOTIFS, sequenceOf } from '../../engine/generators/art/pattern';
import type { Question } from '../../engine/types';

export type QuestionArtSpec =
  | { kind: 'objects'; rows: number[]; faded: number; sign: '+' | '−' | '×' }
  | { kind: 'pattern'; glyphs: string[] }
  | { kind: 'topic'; icon: string };

const MAX_OBJECTS = 20;
const objects = (rows: number[], sign: '+' | '−' | '×', faded = 0): QuestionArtSpec | null =>
  rows.reduce((s, n) => s + n, 0) <= MAX_OBJECTS ? { kind: 'objects', rows, faded, sign } : null;

function arith(generator: string, a: number, b: number): QuestionArtSpec | null {
  if (![a, b].every((n) => Number.isInteger(n) && n >= 0)) return null;
  if (generator === 'arith.add') return objects([a, b], '+');
  if (generator === 'arith.sub') return b <= a ? objects([a], '−', b) : null;
  if (generator === 'arith.mul') return objects(Array<number>(a).fill(b), '×');
  return null;
}

export function questionArt(
  q: Pick<Question, 'generator' | 'core'>,
  skill: { icon?: string },
): QuestionArtSpec | null {
  if (q.generator === 'art.pattern') {
    const glyphs = sequenceOf(String(q.core.period), Number(q.core.shown));
    return { kind: 'pattern', glyphs: glyphs.map((i) => MOTIFS[i]!.glyph) };
  }
  // Numbers too big for objects: text only, never a misleading topic icon.
  if (q.generator.startsWith('arith.'))
    return arith(q.generator, Number(q.core.a), Number(q.core.b));
  return skill.icon ? { kind: 'topic', icon: skill.icon } : null;
}
