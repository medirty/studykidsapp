<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Sort from './Sort.svelte';

  let host: ToyHost = $props();
  const cards = [
    { key: 'thanks', icon: '🙏', side: 'a' },
    { key: 'cut', icon: '🏃', side: 'b' },
    { key: 'please', icon: '🙋', side: 'a' },
    { key: 'grab', icon: '✋', side: 'b' },
    { key: 'sorry', icon: '🙇', side: 'a' },
    { key: 'greet', icon: '👋', side: 'a' },
  ] as const;
</script>

<Sort {...host} cards={[...cards]} icons={{ a: '😊', b: '😕' }} />
