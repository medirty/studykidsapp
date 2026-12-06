<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from './Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'peel', icon: '🍌', side: 'a' },
    { key: 'ball', icon: '⚽', side: 'b' },
    { key: 'cup', icon: '🥤', side: 'a' },
    { key: 'book', icon: '📘', side: 'b' },
    { key: 'wrapper', icon: '🍬', side: 'a' },
    { key: 'shoe', icon: '👟', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🗑️', b: '🎒' }} />
