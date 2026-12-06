<script lang="ts" module>
  const seenBy = new WeakMap<object, Set<string>>();
</script>

<script lang="ts">
  // Alat "coba benda" berbasis data (D-018 b). Ketuk benda → hasil di target. Tanpa services/stores.
  import { untrack } from 'svelte';
  import type {
    ExploreDemoCore,
    ExploreItem,
    ExploreToolParams,
    ExploreToolProps,
  } from '../../engine/types';
  import { getLocale, t } from '../../i18n';
  import { pickThings } from './logic';

  let {
    params,
    rng,
    onchange,
  }: ExploreToolProps<ExploreToolParams['items'], ExploreDemoCore['items']> = $props();

  // shortcut: "sudah tampil" disimpan di modul per daftar benda (hidup selama tab terbuka), bukan per kunjungan;
  // cukup untuk "Benda baru" bergulir, ganti ke state host bila perlu direset tiap kunjungan.
  const shown = untrack(() => {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- bukan state UI, tidak perlu reaktif
    const seen = seenBy.get(params.things) ?? new Set<string>();
    seenBy.set(params.things, seen);
    const picked = pickThings(rng, params.things, seen);
    picked.forEach((p) => seen.add(p.label.id));
    return picked;
  });
  let tried = $state<string[]>([]);
  let current = $state<ExploreItem | null>(null);

  const name = (x: { label: { id: string; en: string } }) => x.label[getLocale()];

  function tryIt(item: ExploreItem) {
    current = item;
    if (!tried.includes(item.label.id)) tried.push(item.label.id);
    onchange(item.result);
  }
</script>

<section class="toy" aria-label={t('explore.items.label')}>
  <div class="target">
    <span class="big" aria-hidden="true">{current?.resultIcon ?? params.target.icon}</span>
    <span class="tname">{name(params.target)}</span>
  </div>
  <p class="result" role="status">{current ? current.result[getLocale()] : ''}</p>
  <ul class="things">
    {#each shown as item (item.label.id)}
      <li>
        <button
          type="button"
          class="thing"
          class:tried={tried.includes(item.label.id)}
          onclick={() => tryIt(item)}
        >
          <span class="icon" aria-hidden="true">{item.icon}</span>
          <span class="name">{name(item)}</span>
          {#if tried.includes(item.label.id)}<span
              class="check"
              aria-label={t('explore.items.tried')}
            >
              ✓
            </span>{/if}
        </button>
      </li>
    {/each}
  </ul>
</section>

<style>
  .toy {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: 0 5px 0 var(--color-ink);
  }
  .target {
    display: grid;
    justify-items: center;
    gap: var(--space-1);
  }
  .big {
    font-size: 4rem;
    line-height: 1;
  }
  .tname {
    font-weight: var(--weight-heading);
    color: var(--color-ink);
  }
  .result {
    min-height: 3em;
    margin: 0;
    text-align: center;
    color: var(--color-ink);
  }
  .things {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .things > li {
    display: grid; /* tombol meregang setinggi baris */
  }
  .thing {
    display: grid;
    justify-items: center;
    gap: var(--space-1);
    width: 100%;
    min-height: var(--tap-min);
    padding: var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    box-shadow: 0 4px 0 var(--color-ink);
    cursor: pointer;
  }
  .thing.tried {
    border-style: dashed;
  }
  .icon {
    font-size: 2.5rem;
    line-height: 1;
  }
  .name {
    font-size: var(--text-sm);
  }
</style>
