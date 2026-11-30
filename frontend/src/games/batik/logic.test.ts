import { expect, test } from 'vitest';
import { motifsOf, ROUNDS } from './logic';

test('motifsOf shows the visible motifs of a question core', () => {
  expect(ROUNDS).toBe(8);
  expect(motifsOf({ period: '4,2', shown: 5 })).toEqual([4, 2, 4, 2, 4]);
});
