/** Remembers which things were tried; `mark` is true exactly once: when the last one is tried. */
export function createTried(all: readonly string[]) {
  const done = new Set<string>();
  let fired = false;
  return {
    has: (id: string) => done.has(id),
    mark(id: string): boolean {
      if (!all.includes(id)) return false;
      done.add(id);
      if (fired || done.size < all.length) return false;
      fired = true;
      return true;
    },
  };
}
