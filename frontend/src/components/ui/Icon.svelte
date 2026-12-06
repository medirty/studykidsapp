<script lang="ts">
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import { iconDefs, type IconName } from './icons';

  // name = ikon UI; def = ikon topik skill (registri mapel). label kosong = dekoratif (aria-hidden);
  // isi label (sudah lewat t()) jika ikon bermakna sendiri. Path berasal dari paket, bukan dari konten.
  let {
    name,
    def,
    label = '',
    size = 24,
  }: { name?: IconName; def?: IconDefinition; label?: string; size?: number } = $props();

  const [w, h, , , path] = $derived((def ?? iconDefs[name ?? 'play']).icon);
</script>

<span
  class="icon"
  style:width="{size / 16}rem"
  style:height="{size / 16}rem"
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
>
  <svg viewBox="0 0 {w} {h}" fill="currentColor" focusable="false" aria-hidden="true">
    <path d={path as string} />
  </svg>
</span>

<style>
  .icon {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
  }
  svg {
    width: 82%;
    height: 82%;
  }
</style>
