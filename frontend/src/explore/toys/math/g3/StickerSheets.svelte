<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Groups from './Groups.svelte';
  import { pickMul } from './g3.logic';

  let host: ToyHost = $props();
</script>

<Groups {...host} icons={{ item: '⭐', place: '📒' }} pick={(rng) => pickMul(rng, 2, 10, 2, 5)} />
