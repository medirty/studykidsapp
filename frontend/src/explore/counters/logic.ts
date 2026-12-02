// Pure logic of the "counters" tool (ADR D-015 c, D-017 a): things + ten frames, no UI, no services.
import type { Rng } from '../../engine/types';

export type Op = 'add' | 'sub';
export type StepKind = 'put' | 'more' | 'away' | 'count' | 'left';
export interface DemoStep {
  base: number; // things sitting in the frame at the start
  moved: number; // things put in (add) or taken away (sub) so far
  kind: StepKind;
  n: number; // number said in the guide sentence
}

export function pickNumbers(rng: Rng, op: Op, max: number): { a: number; b: number } {
  if (op === 'add') {
    const a = rng.int(1, max - 1);
    return { a, b: rng.int(1, max - a) };
  }
  const a = rng.int(2, max);
  return { a, b: rng.int(1, a - 1) };
}

export const thingsIn = (op: Op, base: number, moved: number) =>
  op === 'add' ? base + moved : base - moved;

const SIGN = { add: '+', sub: '−' } as const;

export function sentenceOf(op: Op, a: number, moved: number): string {
  return `${a} ${SIGN[op]} ${moved} = ${thingsIn(op, a, moved)}`;
}

/** Big equation on the toy: the answer stays "?" until every thing has been moved. */
export function equationOf(op: Op, a: number, b: number, moved: number): string {
  return `${a} ${SIGN[op]} ${b} = ${moved === b ? thingsIn(op, a, b) : '?'}`;
}

export function demoSteps(op: Op, a: number, b: number): DemoStep[] {
  const result = thingsIn(op, a, b);
  return op === 'add'
    ? [
        { base: a, moved: 0, kind: 'put', n: a },
        { base: a, moved: b, kind: 'more', n: b },
        { base: a, moved: b, kind: 'count', n: result },
      ]
    : [
        { base: a, moved: 0, kind: 'put', n: a },
        { base: a, moved: b, kind: 'away', n: b },
        { base: a, moved: b, kind: 'left', n: result },
      ];
}
