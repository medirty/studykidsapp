<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'flood', icon: '🌊', side: 'a' },
    { key: 'harvest', icon: '🌾', side: 'a' },
    { key: 'heat', icon: '🔥', side: 'a' },
    { key: 'team', icon: '🤝', side: 'b' },
    { key: 'mangrove', icon: '🌿', side: 'b' },
    { key: 'drought', icon: '🌱', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '😟', b: '🤝' }} />
