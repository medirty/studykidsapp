<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'listen', icon: '👂', side: 'a' },
    { key: 'worship', icon: '🕊️', side: 'a' },
    { key: 'befriend', icon: '🧑‍🤝‍🧑', side: 'a' },
    { key: 'tease', icon: '😝', side: 'b' },
    { key: 'refuse', icon: '🙅', side: 'b' },
    { key: 'forbid', icon: '🤐', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🤝', b: '🚫' }} />
