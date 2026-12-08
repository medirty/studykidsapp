<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'factory', icon: '🏭', side: 'a' },
    { key: 'vehicle', icon: '🚗', side: 'a' },
    { key: 'cut', icon: '🪓', side: 'a' },
    { key: 'plant', icon: '🌳', side: 'b' },
    { key: 'save', icon: '💡', side: 'b' },
    { key: 'bike', icon: '🚲', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌡️', b: '🌍' }} />
