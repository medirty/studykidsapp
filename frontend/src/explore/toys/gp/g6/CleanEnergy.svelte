<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'solar', icon: '☀️', side: 'a' },
    { key: 'wind', icon: '💨', side: 'a' },
    { key: 'hydro', icon: '💧', side: 'a' },
    { key: 'coal', icon: '🪨', side: 'b' },
    { key: 'oil', icon: '🛢️', side: 'b' },
    { key: 'diesel', icon: '⛽', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '☀️', b: '🏭' }} />
