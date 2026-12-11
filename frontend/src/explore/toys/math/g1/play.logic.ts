import type { Rng } from '../../../../engine/types';

/** Two groups to put together: x, y ≥ 1, x ≤ xMax, y ≤ yMax, x + y ≤ sumMax. */
export function pickAdd(rng: Rng, xMax: number, yMax: number, sumMax: number) {
  const x = rng.int(1, Math.min(xMax, sumMax - 1));
  return { x, y: rng.int(1, Math.min(yMax, sumMax - x)) };
}

/** x stay, y leave (≥ 1 each), start = x + y. `crossTen`: start 11–18 and y ≤ 9, so x ≤ 9. */
export function pickSub(rng: Rng, startMin: number, startMax: number, crossTen = false) {
  const start = rng.int(startMin, startMax);
  const y = rng.int(crossTen ? start - 9 : 1, crossTen ? 9 : start - 1);
  return { x: start - y, y };
}

/** "start − k = left". `bridge`: once past 10, show the trick "take down to 10 first" (13 − 3 − 2 = 8). */
export function subSentence(start: number, k: number, bridge: boolean) {
  const toTen = start - 10;
  return bridge && toTen > 0 && k > toTen
    ? `${start} − ${toTen} − ${k - toTen} = ${start - k}`
    : `${start} − ${k} = ${start - k}`;
}
