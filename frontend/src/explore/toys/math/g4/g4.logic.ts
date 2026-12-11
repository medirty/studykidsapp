import type { Rng } from '../../../../engine/types';

/** `b` bags of `a` (two digits) — few tens/ones so a plate stays small. */
export const pick2 = (rng: Rng) => ({ a: rng.int(1, 4) * 10 + rng.int(1, 5), b: rng.int(2, 4) });

/** `b` bags of `a` (three digits) — hundreds/tens/ones kept small. */
export const pick3 = (rng: Rng) => ({
  a: rng.int(1, 2) * 100 + rng.int(1, 2) * 10 + rng.int(1, 3),
  b: rng.int(2, 3),
});

/** Share equally: `d` baskets, each ends with sum(rounds). Rounds of 1 (ones) or 10 (tens). */
export function pickShare(rng: Rng, tens: boolean) {
  const d = rng.int(2, tens ? 4 : 5);
  const rounds = tens
    ? [
        ...Array.from({ length: rng.int(1, 2) }, () => 10),
        ...Array.from({ length: rng.int(1, 3) }, () => 1),
      ]
    : Array.from({ length: rng.int(2, 5) }, () => 1);
  return { d, rounds };
}

/** "total ÷ d" with its trick: share the tens first, then the ones ("42 ÷ 3 = 10 + 4 = 14"). */
export function divSentence(total: number, d: number) {
  const each = total / d;
  const parts = [each - (each % 10), each % 10].filter(Boolean);
  const middle = parts.length > 1 ? ` = ${parts.join(' + ')}` : '';
  return `${total} ÷ ${d}${middle} = ${each}`;
}
