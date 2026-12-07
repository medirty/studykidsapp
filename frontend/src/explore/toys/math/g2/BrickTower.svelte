<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Blocks from './Blocks.svelte';
  import { pickAdd2 } from './blocks.logic';

  let host: ToyHost = $props();
</script>

<Blocks
  {...host}
  mode="add"
  icons={{ ten: '🧱', one: '🟫', place: '🏗️' }}
  pick={(rng) => {
    const p = pickAdd2(rng, false);
    return [p.a, p.b];
  }}
/>
