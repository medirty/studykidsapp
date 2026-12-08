<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'coffee', icon: '☕', side: 'a' },
    { key: 'rubber', icon: '🛞', side: 'a' },
    { key: 'spice', icon: '🌶️', side: 'a' },
    { key: 'wheat', icon: '🌾', side: 'b' },
    { key: 'soy', icon: '🫘', side: 'b' },
    { key: 'machine', icon: '⚙️', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '📤', b: '📥' }} />
