<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from './Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'rendang', icon: '🍛', side: 'a' },
    { key: 'angklung', icon: '🎶', side: 'b' },
    { key: 'satay', icon: '🍢', side: 'a' },
    { key: 'dance', icon: '💃', side: 'b' },
    { key: 'gadogado', icon: '🥗', side: 'a' },
    { key: 'batik', icon: '👘', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🍛', b: '🎶' }} />
