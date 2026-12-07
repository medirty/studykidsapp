<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'together', icon: '🤝', side: 'a' },
    { key: 'peace', icon: '🕊️', side: 'a' },
    { key: 'ceremony', icon: '🎖️', side: 'a' },
    { key: 'fight', icon: '😠', side: 'b' },
    { key: 'tease', icon: '🗯️', side: 'b' },
    { key: 'selfish', icon: '🙅', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🤝', b: '💔' }} />
