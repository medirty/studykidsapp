<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'bag', icon: '🛍️', side: 'b' },
    { key: 'can', icon: '🥫', side: 'b' },
    { key: 'oil', icon: '🛢️', side: 'b' },
    { key: 'pick', icon: '🧤', side: 'a' },
    { key: 'plants', icon: '🌱', side: 'a' },
    { key: 'fish', icon: '🐟', side: 'a' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '💧', b: '🗑️' }} />
