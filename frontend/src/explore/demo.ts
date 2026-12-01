// "Tunjukkan" (CR-012, ADR D-017 c): which tool acts out a Challenge question, or null when none fits.
// Pure: no services/, no stores/. Tool limits match D-015 b (≤ 20 objects, ≤ 10 × 10 grid).
import type { ExploreDemoCore, ExploreToolId, ExploreToolParams, Question } from '../engine/types';

export type ExploreDemo = {
  [T in ExploreToolId]: {
    tool: T;
    params: ExploreToolParams[T];
    demonstrate: ExploreDemoCore[T];
  };
}[ExploreToolId];

const whole = (n: number) => Number.isInteger(n) && n >= 0;

function arith(generator: string, a: number, b: number): ExploreDemo | null {
  if (!whole(a) || !whole(b)) return null;
  const demonstrate = { a, b };
  const frames = (n: number) => (n <= 10 ? 10 : 20);
  if (generator === 'arith.add' && a + b <= 20)
    return { tool: 'counters', params: { op: 'add', max: frames(a + b) }, demonstrate };
  if (generator === 'arith.sub' && a <= 20)
    return { tool: 'counters', params: { op: 'sub', max: frames(a) }, demonstrate };
  if (generator === 'arith.mul' && a <= 10 && b <= 10)
    return { tool: 'array', params: { op: 'mul', max: Math.max(a, b, 2) }, demonstrate };
  const quotient = a / b;
  if (generator === 'arith.div' && b > 0 && b <= 10 && whole(quotient) && quotient <= 10)
    return { tool: 'array', params: { op: 'div', max: Math.max(b, quotient, 2) }, demonstrate };
  return null;
}

export function demoFor(q: Pick<Question, 'generator' | 'core'>): ExploreDemo | null {
  if (q.generator === 'art.pattern') {
    const period = String(q.core.period);
    const demonstrate = { period, shown: Number(q.core.shown) };
    return { tool: 'pattern', params: { maxPeriod: period.split(',').length }, demonstrate };
  }
  return arith(q.generator, Number(q.core.a), Number(q.core.b));
}
