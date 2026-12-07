<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'bike', icon: '🚲', side: 'a' },
    { key: 'walk', icon: '🚶', side: 'a' },
    { key: 'bus', icon: '🚌', side: 'a' },
    { key: 'car', icon: '🚗', side: 'b' },
    { key: 'idle', icon: '⏳', side: 'b' },
    { key: 'smoky', icon: '🏍️', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌍', b: '💨' }} />
