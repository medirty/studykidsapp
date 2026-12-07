<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Blocks from '../g2/Blocks.svelte';
  import { pickSub3 } from './g3.logic';

  let host: ToyHost = $props();
</script>

<Blocks
  {...host}
  mode="sub"
  icons={{ hundred: '📦', ten: '🧺', one: '🍎', place: '🚚', away: '🛒' }}
  pick={(rng) => {
    const p = pickSub3(rng);
    return [p.start, p.y];
  }}
/>
