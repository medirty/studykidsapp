<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'tree', icon: '🌳', side: 'a' },
    { key: 'bag', icon: '🛍️', side: 'a' },
    { key: 'sort', icon: '♻️', side: 'a' },
    { key: 'river', icon: '🌊', side: 'b' },
    { key: 'burn', icon: '🔥', side: 'b' },
    { key: 'light', icon: '💡', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌱', b: '🗑️' }} />
