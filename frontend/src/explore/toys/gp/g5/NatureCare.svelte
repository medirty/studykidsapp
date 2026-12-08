<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'replant', icon: '🌳', side: 'a' },
    { key: 'turtle', icon: '🐢', side: 'a' },
    { key: 'trash', icon: '🚯', side: 'a' },
    { key: 'coral', icon: '🪸', side: 'b' },
    { key: 'rare', icon: '🚫', side: 'b' },
    { key: 'litter', icon: '🗑️', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '💚', b: '💔' }} />
