import type { Rng } from '../../../../engine/types';

/** Two numbers to 100 (tens ≥ 1 each, tens sum ≤ 9, ≤ 8 when carrying). `regroup`: ones add up to 10 or more. */
export function pickAdd2(rng: Rng, regroup: boolean) {
  const ta = rng.int(1, 7);
  const tb = rng.int(1, (regroup ? 8 : 9) - ta); // carry adds a ten: keep the sum ≤ 100
  const oa = regroup ? rng.int(2, 9) : rng.int(1, 8);
  const ob = regroup ? rng.int(10 - oa, 9) : rng.int(1, 9 - oa);
  return { a: ta * 10 + oa, b: tb * 10 + ob };
}

/** Start and amount taken away, both two-digit. `borrow`: taken ones > start ones. */
export function pickSub2(rng: Rng, borrow: boolean) {
  const ts = rng.int(2, 9);
  const os = borrow ? rng.int(0, 8) : rng.int(1, 9);
  const oy = borrow ? rng.int(os + 1, 9) : rng.int(1, os);
  return { start: ts * 10 + os, y: rng.int(1, ts - 1) * 10 + oy };
}

/** Number → tens and ones; 13 ones show as 1 ten + 3 ones, so carrying/borrowing is visible. */
export const blocksOf = (n: number) => ({ tens: Math.floor(n / 10), ones: n % 10 });

/** 34 → "30 + 4": a partial sum shown by place value (zeros skipped). */
export const expanded = (n: number) =>
  [Math.floor(n / 100) * 100, Math.floor((n % 100) / 10) * 10, n % 10]
    .filter(Boolean)
    .join(' + ') || '0';
