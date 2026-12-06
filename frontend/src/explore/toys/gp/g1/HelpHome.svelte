<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from './Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'sweep', icon: '🧹', side: 'a' },
    { key: 'scatter', icon: '🧸', side: 'b' },
    { key: 'plates', icon: '🍽️', side: 'a' },
    { key: 'shout', icon: '📢', side: 'b' },
    { key: 'grandma', icon: '👵', side: 'a' },
    { key: 'plants', icon: '🪴', side: 'a' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🤝', b: '🙈' }} />
