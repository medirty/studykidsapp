<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'sun', icon: '☀️', side: 'a' },
    { key: 'wind', icon: '💨', side: 'a' },
    { key: 'water', icon: '🌊', side: 'a' },
    { key: 'oil', icon: '🛢️', side: 'b' },
    { key: 'coal', icon: '🪨', side: 'b' },
    { key: 'gas', icon: '🔥', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '☀️', b: '🛢️' }} />
