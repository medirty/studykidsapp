<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Share from './Share.svelte';
  import { pickShare } from './g4.logic';
  let host: ToyHost = $props();
</script>

<Share
  {...host}
  icons={{ item: '🍬', ten: '🍭', place: '🧺' }}
  pick={(rng) => pickShare(rng, false)}
/>
