<script lang="ts">
  import type { Snippet } from 'svelte';
  let { children }: { children: Snippet } = $props();
</script>

<div class="card">{@render children()}</div>

<style>
  .card {
    background: var(--color-surface);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    box-shadow: 0 4px 0 var(--color-ink);
    padding: var(--space-4);
    color: var(--color-ink);
  }
</style>
