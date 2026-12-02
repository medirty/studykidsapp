// Pure logic of the "array" tool (ADR D-015 c, D-017 a): rows × columns grid, no UI, no services.
import type { Rng } from '../../engine/types';

export type Op = 'mul' | 'div';
export type StepKind = 'rows' | 'cols' | 'count' | 'share' | 'each';
export interface DemoStep {
  rows: number;
  cols: number;
  kind: StepKind;
  n: number; // number said in the guide sentence
}

/** mul: a rows of b. div: `a` boxes shared into `b` rows, a ÷ b in each row (a = b × q). */
export function pickNumbers(rng: Rng, op: Op, max: number): { a: number; b: number } {
  const x = rng.int(2, max);
  const y = rng.int(2, max);
  return op === 'mul' ? { a: x, b: y } : { a: x * y, b: x };
}

/** Rows and columns the toy must reach (the answer shows once both are there). */
export function targetOf(op: Op, a: number, b: number) {
  return op === 'mul' ? { rows: a, cols: b } : { rows: b, cols: a / b };
}

export function equationOf(op: Op, a: number, b: number, rows: number, cols: number): string {
  const t = targetOf(op, a, b);
  const done = rows === t.rows && cols === t.cols;
  const sign = op === 'mul' ? '×' : '÷';
  return `${a} ${sign} ${b} = ${done ? (op === 'mul' ? a * b : a / b) : '?'}`;
}

export function sentenceOf(op: Op, rows: number, cols: number): string {
  return op === 'mul' ? `${rows} × ${cols} = ${rows * cols}` : `${rows * cols} ÷ ${rows} = ${cols}`;
}

export function demoSteps(op: Op, a: number, b: number): DemoStep[] {
  const t = targetOf(op, a, b);
  return op === 'mul'
    ? [
        { rows: t.rows, cols: 1, kind: 'rows', n: a },
        { rows: t.rows, cols: t.cols, kind: 'cols', n: b },
        { rows: t.rows, cols: t.cols, kind: 'count', n: a * b },
      ]
    : [
        { rows: t.rows, cols: 1, kind: 'share', n: b },
        { rows: t.rows, cols: t.cols, kind: 'each', n: t.cols },
        { rows: t.rows, cols: t.cols, kind: 'count', n: t.cols },
      ];
}
