<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import { pickSub } from './play.logic';
  import Play from './Play.svelte';

  let host: ToyHost = $props();
</script>

<Play
  {...host}
  mode="sub"
  icons={{ a: '🐦', b: '🦋', place: '🌳', away: '🌸' }}
  pick={(rng) => pickSub(rng, 11, 18, true)}
  bridge
/>
