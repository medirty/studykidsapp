<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Blocks from '../g2/Blocks.svelte';
  import { pickAdd3 } from './g3.logic';

  let host: ToyHost = $props();
</script>

<Blocks
  {...host}
  mode="add"
  icons={{ hundred: '🟦', ten: '🟨', one: '🟥', place: '🎪' }}
  pick={(rng) => {
    const p = pickAdd3(rng);
    return [p.a, p.b];
  }}
/>
