<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'gadang', icon: '🏠', side: 'a' },
    { key: 'rendang', icon: '🍖', side: 'a' },
    { key: 'ulos', icon: '🧣', side: 'a' },
    { key: 'kebaya', icon: '👘', side: 'b' },
    { key: 'wayang', icon: '🎭', side: 'b' },
    { key: 'joglo', icon: '🛖', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌴', b: '🌾' }} />
