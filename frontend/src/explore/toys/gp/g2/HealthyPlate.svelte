<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'veg', icon: '🥦', side: 'a' },
    { key: 'fruit', icon: '🍎', side: 'a' },
    { key: 'milk', icon: '🥛', side: 'a' },
    { key: 'sweets', icon: '🍬', side: 'b' },
    { key: 'soda', icon: '🥤', side: 'b' },
    { key: 'chips', icon: '🍟', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🍽️', b: '🍭' }} />
