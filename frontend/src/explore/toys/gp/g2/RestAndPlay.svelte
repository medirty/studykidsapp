<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'run', icon: '🏃', side: 'a' },
    { key: 'stretch', icon: '🧘', side: 'a' },
    { key: 'sleep', icon: '😴', side: 'a' },
    { key: 'screen', icon: '📱', side: 'b' },
    { key: 'late', icon: '🌙', side: 'b' },
    { key: 'thirst', icon: '🥵', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '💪', b: '🥱' }} />
