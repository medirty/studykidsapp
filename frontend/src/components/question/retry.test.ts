import { expect, test } from 'vitest';
import type { Question } from '../../engine/types';
import { canRetry } from './retry';

const choice = (id: string) => ({ id, text: { id, en: id } });
const q = (format: string, extra: object = {}) => ({ format, ...extra }) as unknown as Question;

test('canRetry: tf, draw, dan pilihan ≤ 2 tidak boleh coba lagi', () => {
  expect(canRetry(q('tf'))).toBe(false);
  expect(canRetry(q('draw'))).toBe(false);
  expect(canRetry(q('mcq', { choices: [choice('a'), choice('b')] }))).toBe(false);
  expect(canRetry(q('listen', { choices: [choice('a'), choice('b')] }))).toBe(false);
});

test('canRetry: mcq/listen ≥ 3 pilihan dan format lain boleh', () => {
  const three = { choices: [choice('a'), choice('b'), choice('c')] };
  expect(canRetry(q('mcq', three))).toBe(true);
  expect(canRetry(q('listen', three))).toBe(true);
  for (const f of ['input', 'tap', 'dragdrop', 'match', 'order']) expect(canRetry(q(f))).toBe(true);
});
