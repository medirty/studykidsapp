// Pointer-based drag without dependencies (D-021 c). A tap is always an equal alternative: callers also
// handle `click`. Dropping anywhere that is not a target gives the thing back (no result).
export interface Point {
  x: number;
  y: number;
}
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function dropTarget(p: Point, boxes: { id: string; rect: Box }[]): string | null {
  const hit = boxes.find(
    ({ rect: r }) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom,
  );
  return hit?.id ?? null;
}

const MOVED = 8; // px before a press counts as a drag, so plain taps still click

/** Svelte action: `use:drag={(targetId) => …}`; targets are elements with `data-target="id"`. */
export function drag(node: HTMLElement, ondrop: (target: string | null) => void) {
  let start: Point | null = null;
  let moved = false;

  const down = (e: PointerEvent) => {
    start = { x: e.clientX, y: e.clientY };
    moved = false;
    node.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < MOVED) return;
    moved = true;
    node.style.transform = `translate(${dx}px, ${dy}px)`;
    node.style.zIndex = '5';
  };
  const up = (e: PointerEvent) => {
    if (!start) return;
    start = null;
    node.style.transform = '';
    node.style.zIndex = '';
    if (!moved) return;
    node.addEventListener('click', (c) => c.stopImmediatePropagation(), {
      once: true,
      capture: true,
    });
    const boxes = [...document.querySelectorAll<HTMLElement>('[data-target]')].map((el) => ({
      id: el.dataset.target ?? '',
      rect: el.getBoundingClientRect(),
    }));
    ondrop(dropTarget({ x: e.clientX, y: e.clientY }, boxes));
  };
  const cancel = () => {
    start = null;
    node.style.transform = '';
    node.style.zIndex = '';
  };

  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', cancel);
  return {
    update(next: (target: string | null) => void) {
      ondrop = next;
    },
    destroy() {
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', cancel);
    },
  };
}
