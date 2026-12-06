<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import { pickAdd } from './play.logic';
  import Play from './Play.svelte';

  let host: ToyHost = $props();
</script>

<Play
  {...host}
  mode="add"
  icons={{ a: '🦆', b: '🐸', place: '🌊' }}
  pick={(rng) => pickAdd(rng, 6, 4, 10)}
/>
