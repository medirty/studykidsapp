<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from './Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'water', icon: '💧', side: 'a' },
    { key: 'candy', icon: '🍬', side: 'b' },
    { key: 'sun', icon: '☀️', side: 'a' },
    { key: 'plastic', icon: '🛍️', side: 'b' },
    { key: 'bee', icon: '🐝', side: 'a' },
    { key: 'worm', icon: '🪱', side: 'a' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌱', b: '🥀' }} />
