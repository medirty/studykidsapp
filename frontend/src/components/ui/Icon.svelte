<script lang="ts">
  import { iconEmoji, type IconName } from './icons';

  // label kosong = dekoratif (aria-hidden); isi label (sudah lewat t()) jika ikon bermakna sendiri.
  let { name, label = '', size = 24 }: { name: IconName; label?: string; size?: number } = $props();
</script>

<span
  class="icon"
  style:width="{size}px"
  style:height="{size}px"
  style:font-size="{size * 0.85}px"
  style:line-height="{size}px"
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
>
  {iconEmoji[name]}
</span>

<style>
  .icon {
    flex: none;
    display: inline-block;
    text-align: center;
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
    font-style: normal;
    font-weight: normal;
    vertical-align: middle;
  }
</style>
