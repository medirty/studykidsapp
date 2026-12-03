<script lang="ts">
  import BackButton from './BackButton.svelte';

  // Pita kuning di puncak halaman peta: tombol kembali + judul + keterangan singkat.
  let {
    backHref,
    backLabel,
    title,
    subtitle,
    headingId,
  }: { backHref: string; backLabel: string; title: string; subtitle?: string; headingId: string } =
    $props();
</script>

<section class="band" aria-labelledby={headingId}>
  <BackButton href={backHref} label={backLabel} />
  <h1 id={headingId}>{title}</h1>
  {#if subtitle}<p>{subtitle}</p>{/if}
</section>

<style>
  .band {
    display: grid;
    justify-items: start;
    gap: var(--space-2);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  h1,
  p {
    margin: 0;
  }
</style>
