<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Blocks from './Blocks.svelte';
  import { pickSub2 } from './blocks.logic';

  let host: ToyHost = $props();
</script>

<Blocks
  {...host}
  mode="sub"
  icons={{ ten: '🪙', one: '🔸', place: '🫙', away: '🛍️' }}
  pick={(rng) => {
    const p = pickSub2(rng, false);
    return [p.start, p.y];
  }}
/>
