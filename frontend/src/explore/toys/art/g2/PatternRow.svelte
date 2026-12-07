<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Reveal from '../g1/Reveal.svelte';

  let host: ToyHost = $props();
  const things = [
    { key: 't1', icon: '🔴🔵🔴🔵' },
    { key: 't2', icon: '🔴🔴🔵🔵' },
    { key: 't3', icon: '⭐🌙⭐🌙' },
    { key: 't4', icon: '🍎🍎🍌🍌' },
    { key: 't5', icon: '🔺🔵🔺🔵' },
    { key: 't6', icon: '🟡🟡🟢🟢' },
  ];
</script>

<Reveal {...host} {things} icon="🧵" />
