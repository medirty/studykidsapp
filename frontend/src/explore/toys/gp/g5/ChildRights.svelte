<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'school', icon: '📚', side: 'a' },
    { key: 'health', icon: '🏥', side: 'a' },
    { key: 'play', icon: '🎮', side: 'a' },
    { key: 'hit', icon: '🚫', side: 'b' },
    { key: 'work', icon: '⛏️', side: 'b' },
    { key: 'silence', icon: '🤐', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🧒', b: '🙅' }} />
