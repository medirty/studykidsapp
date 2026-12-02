import type { Question } from '../../engine/types';

/** D-016/D-017 d: no second try when it is near-certain or meaningless (tf, draw, ≤ 2 choices). */
export function canRetry(q: Question): boolean {
  if (q.format === 'tf' || q.format === 'draw') return false;
  if (q.format === 'mcq' || q.format === 'listen') return q.choices.length > 2;
  return true;
}
