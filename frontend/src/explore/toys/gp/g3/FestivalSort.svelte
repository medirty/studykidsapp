<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'aug', icon: '🚩', side: 'a' },
    { key: 'pledge', icon: '🎤', side: 'a' },
    { key: 'heroes', icon: '🎖️', side: 'a' },
    { key: 'eid', icon: '🌙', side: 'b' },
    { key: 'xmas', icon: '🎄', side: 'b' },
    { key: 'vesak', icon: '🪷', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🚩', b: '🙏' }} />
