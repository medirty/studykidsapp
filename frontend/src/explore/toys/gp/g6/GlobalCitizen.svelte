<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'peace', icon: '🕊️', side: 'a' },
    { key: 'culture', icon: '🎎', side: 'a' },
    { key: 'relief', icon: '🚑', side: 'a' },
    { key: 'mock', icon: '😝', side: 'b' },
    { key: 'litter', icon: '🗑️', side: 'b' },
    { key: 'refuse', icon: '🙈', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌍', b: '🙈' }} />
