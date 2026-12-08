<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'gamelan', icon: '🥁', side: 'a' },
    { key: 'angklung', icon: '🎋', side: 'a' },
    { key: 'kolintang', icon: '🎹', side: 'a' },
    { key: 'saman', icon: '🙌', side: 'b' },
    { key: 'piring', icon: '🍽️', side: 'b' },
    { key: 'pendet', icon: '🌺', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🎶', b: '💃' }} />
