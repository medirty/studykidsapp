<script lang="ts">
  // Teks dengan satu kata disorot saat dibacakan (tanpa {@html}); rentang di luar teks = tanpa sorot.
  let { text, range }: { text: string; range: [number, number] } = $props();
  const [a, b] = $derived(range);
  const on = $derived(a >= 0 && b > a && b <= text.length);
</script>

{#if on}{text.slice(0, a)}<mark>{text.slice(a, b)}</mark>{text.slice(b)}{:else}{text}{/if}

<style>
  mark {
    background: var(--color-sunny);
    color: var(--color-ink);
    border-radius: var(--radius-sm);
  }
</style>
