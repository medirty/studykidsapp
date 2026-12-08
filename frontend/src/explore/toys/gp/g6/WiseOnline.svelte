<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'source', icon: '📰', side: 'a' },
    { key: 'kind', icon: '💬', side: 'a' },
    { key: 'screen', icon: '⏰', side: 'a' },
    { key: 'password', icon: '🔒', side: 'b' },
    { key: 'address', icon: '📍', side: 'b' },
    { key: 'stranger', icon: '🙋', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🛡️', b: '⚠️' }} />
