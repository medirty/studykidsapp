<script lang="ts">
  import { t } from '../../i18n';
  import Icon from './Icon.svelte';

  let { value, max = 3, size = 28 }: { value: number; max?: number; size?: number } = $props();
</script>

<span class="stars" role="img" aria-label={t('ui.stars', { n: String(value), max: String(max) })}>
  {#each Array.from({ length: max }, (_, i) => i) as i (i)}
    <span class="star" class:on={i < value}><Icon name="star" {size} /></span>
  {/each}
</span>

<style>
  .stars {
    display: inline-flex;
    gap: var(--space-1);
  }
  .star {
    display: inline-flex;
    filter: grayscale(1);
    opacity: 0.35; /* bintang belum didapat: abu-abu pucat */
  }
  .on {
    filter: none;
    opacity: 1;
  }
</style>
