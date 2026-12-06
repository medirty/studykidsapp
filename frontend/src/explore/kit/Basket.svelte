<script lang="ts">
  // A drop target that is also a button (tap alternative). Icon may change to show the result.
  import type { Snippet } from 'svelte';
  let {
    id,
    icon,
    label,
    armed = false,
    onsend,
    children,
  }: {
    id: string;
    icon: string;
    label: string;
    armed?: boolean;
    onsend: () => void;
    children?: Snippet;
  } = $props();
</script>

<button type="button" class="basket" class:armed data-target={id} onclick={onsend}>
  <span class="icon" aria-hidden="true">{icon}</span>
  <span class="name">{label}</span>
  {@render children?.()}
</button>

<style>
  .basket {
    display: grid;
    justify-items: center;
    gap: var(--space-1);
    width: 100%;
    min-height: calc(var(--tap-min) * 2);
    padding: var(--space-3);
    border: 3px dashed var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-bg);
    color: var(--color-ink);
    font: inherit;
    cursor: pointer;
  }
  .armed {
    border-style: solid;
    background: var(--color-sunny);
  }
  .icon {
    font-size: 3rem;
    line-height: 1;
  }
  .name {
    font-weight: var(--weight-heading);
  }
</style>
