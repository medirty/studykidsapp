<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'vaccine', icon: '💉', side: 'a' },
    { key: 'wash', icon: '🧼', side: 'a' },
    { key: 'meal', icon: '🥗', side: 'a' },
    { key: 'water', icon: '🦟', side: 'b' },
    { key: 'cough', icon: '🤧', side: 'b' },
    { key: 'late', icon: '🌙', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '💪', b: '🦠' }} />
