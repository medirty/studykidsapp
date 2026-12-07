<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'dry', icon: '🧻', side: 'a' },
    { key: 'head', icon: '🔌', side: 'a' },
    { key: 'adult', icon: '🧑‍🔧', side: 'a' },
    { key: 'wet', icon: '💧', side: 'b' },
    { key: 'object', icon: '✏️', side: 'b' },
    { key: 'frayed', icon: '⚡', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '✅', b: '⚠️' }} />
