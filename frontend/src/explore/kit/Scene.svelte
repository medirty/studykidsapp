<script lang="ts">
  // Responsive stage panel shared by every toy (D-021 c).
  import type { Snippet } from 'svelte';
  let { label, children }: { label: string; children: Snippet } = $props();
</script>

<section class="scene" aria-label={label}>{@render children()}</section>

<style>
  .scene {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: 0 5px 0 var(--color-ink);
  }
</style>
