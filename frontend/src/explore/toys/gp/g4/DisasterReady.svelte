<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'bag', icon: '🎒', side: 'a' },
    { key: 'route', icon: '🗺️', side: 'a' },
    { key: 'warning', icon: '📻', side: 'a' },
    { key: 'table', icon: '🪑', side: 'b' },
    { key: 'high', icon: '⛰️', side: 'b' },
    { key: 'crater', icon: '🌋', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🎒', b: '🆘' }} />
