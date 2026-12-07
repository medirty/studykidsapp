<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'rain', icon: '🌧️', side: 'a' },
    { key: 'hot', icon: '☀️', side: 'a' },
    { key: 'gust', icon: '💨', side: 'a' },
    { key: 'seasons', icon: '🗓️', side: 'b' },
    { key: 'tropics', icon: '🌴', side: 'b' },
    { key: 'ice', icon: '🧊', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌦️', b: '📅' }} />
