<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'learn', icon: '📚', side: 'a' },
    { key: 'play', icon: '⚽', side: 'a' },
    { key: 'health', icon: '🩺', side: 'a' },
    { key: 'clean', icon: '🧹', side: 'b' },
    { key: 'respect', icon: '🙇', side: 'b' },
    { key: 'rules', icon: '📏', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🎈', b: '🧹' }} />
