import type { ExploreItem, Rng } from '../../engine/types';

export const SHOWN = 6;

/** 6 things for one round: unseen ones first, topped up from seen ones (D-018 c). Pure; `rng` decides. */
export function pickThings(
  rng: Rng,
  things: ExploreItem[],
  seen: ReadonlySet<string>,
): ExploreItem[] {
  const fresh = rng.shuffle(things.filter((x) => !seen.has(x.label.id)));
  const old = rng.shuffle(things.filter((x) => seen.has(x.label.id)));
  return rng.shuffle([...fresh, ...old].slice(0, SHOWN));
}
