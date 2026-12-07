<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'shower', icon: '🚿', side: 'a' },
    { key: 'leak', icon: '💦', side: 'b' },
    { key: 'rinse', icon: '🧺', side: 'a' },
    { key: 'running', icon: '🚰', side: 'b' },
    { key: 'cup', icon: '🥛', side: 'a' },
    { key: 'bath', icon: '🛁', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '💧', b: '💦' }} />
