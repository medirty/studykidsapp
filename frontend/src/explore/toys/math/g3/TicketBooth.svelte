<script lang="ts">
  // "Story to 1000" mixes join and take-away, so the booth picks one per round (rng) — the child decides which story it is.
  import { untrack } from 'svelte';
  import type { ToyHost } from '../../../../engine/types';
  import Blocks from '../g2/Blocks.svelte';
  import { pickAdd3, pickSub3 } from './g3.logic';

  let host: ToyHost = $props();
  const sub = untrack(() => host.rng.int(0, 1) === 1);
</script>

<Blocks
  {...host}
  mode={sub ? 'sub' : 'add'}
  icons={{ hundred: '🟦', ten: '🟨', one: '🟥', place: '🎪', away: '🎟️' }}
  pick={(rng) => {
    if (!sub) {
      const p = pickAdd3(rng);
      return [p.a, p.b];
    }
    const p = pickSub3(rng);
    return [p.start, p.y];
  }}
/>
