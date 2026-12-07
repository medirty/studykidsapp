<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'hands', icon: '🖐️', side: 'a' },
    { key: 'teeth', icon: '🪥', side: 'a' },
    { key: 'bath', icon: '🛁', side: 'a' },
    { key: 'shirt', icon: '👕', side: 'b' },
    { key: 'nails', icon: '💅', side: 'b' },
    { key: 'sneeze', icon: '🤧', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🧼', b: '🦠' }} />
