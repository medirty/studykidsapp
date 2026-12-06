import type { Rng } from '../../../../engine/types';

/** Red + green apples to count together; ≥ 1 of each, sum ≤ 10 (skill "tanpa melewati 10"). */
export function pickApples(rng: Rng): { red: number; green: number } {
  const red = rng.int(1, 8);
  return { red, green: rng.int(1, Math.min(9, 10 - red)) };
}
