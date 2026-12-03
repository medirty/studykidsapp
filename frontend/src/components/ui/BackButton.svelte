<script lang="ts">
  import Icon from './Icon.svelte';

  // Navigasi mundur sebagai tombol 3D (sama keluarga dengan Button), tetap <a> karena berpindah halaman.
  // iconOnly: hanya panah; label dipakai sebagai nama aksesibel.
  let {
    href,
    label,
    arrow = true,
    iconOnly = false,
  }: { href: string; label: string; arrow?: boolean; iconOnly?: boolean } = $props();
</script>

<a class="back" class:icon-only={iconOnly} {href} aria-label={iconOnly ? label : undefined}>
  {#if arrow || iconOnly}<Icon name="arrow-left" size={22} />{/if}
  {#if !iconOnly}<span>{label}</span>{/if}
</a>

<style>
  .back {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: var(--tap-min);
    padding: 0 var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    text-decoration: none;
    box-shadow: 0 4px 0 var(--color-ink);
    transition:
      transform var(--duration-fast) var(--ease-out),
      box-shadow var(--duration-fast) var(--ease-out);
  }
  .icon-only {
    min-width: var(--tap-min);
    padding: 0 var(--space-3);
  }
  .back:active {
    transform: translateY(4px);
    box-shadow: none;
  }
  .back:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  @media (prefers-reduced-motion: reduce) {
    .back:active {
      transform: none;
    }
  }
</style>
