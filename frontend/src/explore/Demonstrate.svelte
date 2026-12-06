<script lang="ts">
  // "Tunjukkan" (D-017 a): Kiko memperagakan jawaban benar pakai alat Explore. Tidak menulis progres apa pun.
  import type { Component } from 'svelte';
  import Button from '../components/ui/Button.svelte';
  import Kiko from '../components/ui/Kiko.svelte';
  import SpeakButton from '../components/ui/SpeakButton.svelte';
  import { loc } from '../components/question/text';
  import { createRng } from '../engine/rng';
  import type { ExploreToolProps, LocalizedText } from '../engine/types';
  import { t } from '../i18n';
  import type { ExploreDemo } from './demo';
  import { tools } from './registry';

  let {
    demo,
    reduceMotion,
    onclose,
  }: { demo: ExploreDemo; reduceMotion: boolean; onclose: () => void } = $props();

  type AnyTool = Component<ExploreToolProps<never, never>>;
  let Tool = $state.raw<AnyTool | null>(null);
  let said = $state.raw<LocalizedText | null>(null);
  let failed = $state(false);

  $effect(() => {
    const load = tools[demo.tool];
    if (load)
      load()
        .then((m) => (Tool = m.default as unknown as AnyTool))
        .catch(() => (failed = true)); // D-021 g: penjelasan teks di ringkasan tetap ada
  });
  const text = $derived(said ? loc(said) : '');
</script>

<header class="top">
  <button type="button" class="exit" aria-label={t('show.leave')} onclick={onclose}>✕</button>
  <div>
    <h1>{t('show.title')}</h1>
    <p class="sub">{t('show.subtitle')}</p>
  </div>
</header>
{#if Tool}
  <Tool
    params={demo.params as never}
    demonstrate={demo.demonstrate as never}
    rng={createRng(0)}
    {reduceMotion}
    onchange={(s) => (said = s)}
  />
{:else}
  <p role="status">{failed ? t('show.loadFailed') : t('show.loading')}</p>
{/if}
<section class="guide" aria-live="polite">
  <Kiko mood="senang" size={72} />
  <p class="bubble">{text}</p>
  {#if text}<SpeakButton {text} />{/if}
</section>
<div class="actions"><Button onclick={onclose}>{t('show.close')}</Button></div>

<style>
  .top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }
  .top h1 {
    margin: 0;
    font-size: var(--text-lg);
  }
  .sub {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-ink-soft);
  }
  .exit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--tap-min);
    min-height: var(--tap-min);
    border: 0;
    background: none;
    color: var(--color-ink);
    font: inherit;
    font-weight: var(--weight-strong);
    cursor: pointer;
  }
  .guide {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-top: var(--space-4);
  }
  .bubble {
    flex: 1;
    min-height: var(--tap-min);
    margin: 0;
    padding: var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    font-size: var(--text-md);
    font-weight: var(--weight-strong);
  }
  .actions {
    display: flex;
    justify-content: center;
    margin-top: var(--space-4);
  }
</style>
