<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from '../g1/Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'language', icon: '🗣️', side: 'a' },
    { key: 'food', icon: '🍜', side: 'a' },
    { key: 'clothes', icon: '🧥', side: 'a' },
    { key: 'play', icon: '🎲', side: 'b' },
    { key: 'friend', icon: '🤝', side: 'b' },
    { key: 'safe', icon: '🏠', side: 'b' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '🌈', b: '🤗' }} />
