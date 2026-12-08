<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'logging', icon: '🪓', side: 'a' },
    { key: 'fire', icon: '🔥', side: 'a' },
    { key: 'poach', icon: '🏹', side: 'a' },
    { key: 'park', icon: '🏞️', side: 'b' },
    { key: 'replant', icon: '🌳', side: 'b' },
    { key: 'patrol', icon: '🧑‍✈️', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '⚠️', b: '🛡️' }} />
