import type { Rng } from '../../../../engine/types';

/** Number → hundreds, tens, ones (all digits visible as blocks). */
export const placesOf = (n: number) => ({
  hundreds: Math.floor(n / 100),
  tens: Math.floor((n % 100) / 10),
  ones: n % 10,
});

/** Two three-digit numbers, sum < 1000; few tens/ones so the tray stays tappable. */
export function pickAdd3(rng: Rng) {
  const num = () => rng.int(1, 3) * 100 + rng.int(1, 3) * 10 + rng.int(1, 5);
  return { a: num(), b: num() };
}

/** Start and amount taken away (hundreds ≥ 1, few blocks to take); remainder ≥ 1. */
export function pickSub3(rng: Rng) {
  const hy = rng.int(1, 2);
  const y = hy * 100 + rng.int(1, 4) * 10 + rng.int(1, 5);
  const start = rng.int(hy + 1, 9) * 100 + rng.int(5, 9) * 10 + rng.int(0, 9);
  return { start, y };
}

/** `b` groups of `a` things each. */
export const pickMul = (rng: Rng, aMin: number, aMax: number, bMin: number, bMax: number) => ({
  a: rng.int(aMin, aMax),
  b: rng.int(bMin, bMax),
});

/** "k × a" shown with its trick: repeated addition, or (`byPlace`) hundreds/tens/ones multiplied apart. */
export function mulSentence(k: number, a: number, byPlace: boolean) {
  const { hundreds, tens, ones } = placesOf(a);
  const parts = byPlace
    ? [hundreds * 100 * k, tens * 10 * k, ones * k].filter(Boolean)
    : Array<number>(k).fill(a);
  const middle = parts.length > 1 ? ` = ${parts.join(' + ')}` : '';
  return `${k} × ${a}${middle} = ${k * a}`;
}
