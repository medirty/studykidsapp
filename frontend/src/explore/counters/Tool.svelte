<script lang="ts">
  // Alat "benda + kotak sepuluh" (D-015 c, D-017 a). Tanpa services/stores: state hidup di komponen ini saja.
  import { onDestroy, onMount, untrack } from 'svelte';
  import type { ExploreDemoCore, ExploreToolParams, ExploreToolProps } from '../../engine/types';
  import { t } from '../../i18n';
  import { demoSteps, equationOf, pickNumbers, sentenceOf, thingsIn, type DemoStep } from './logic';

  const STEP_MS = 600;
  let {
    params,
    rng,
    reduceMotion,
    onchange,
    demonstrate,
  }: ExploreToolProps<ExploreToolParams['counters'], ExploreDemoCore['counters']> = $props();

  // Props dibaca sekali: host me-remount alat tiap putaran (D-018 c), jadi tidak ada yang berubah di tempat.
  const { op, max, a, b, startEmpty } = untrack(() => ({
    ...params,
    ...(demonstrate ?? pickNumbers(rng, params.op, params.max)),
    startEmpty: demonstrate !== undefined,
  }));
  const frames = max / 10;
  const range = (n: number) => [...Array(n).keys()];

  let base = $state(startEmpty ? 0 : a);
  let moved = $state(0);
  let locked = $state(startEmpty);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const shown = $derived(thingsIn(op, base, moved));
  const label = (n: number) => t('explore.counters.frame', { n: String(n) });
  const say = (text: string) => onchange({ id: text, en: text }); // angka/kalimat sama di dua bahasa

  function move(delta: number) {
    if (locked || moved + delta < 0 || moved + delta > b) return;
    moved += delta;
    say(sentenceOf(op, a, moved));
  }

  function showStep(s: DemoStep) {
    base = s.base;
    moved = s.moved;
    say(t(`explore.counters.${s.kind}`, { n: String(s.n) }));
  }

  function play(steps: DemoStep[], i = 0) {
    showStep(steps[i]!);
    if (i + 1 < steps.length) timer = setTimeout(() => play(steps, i + 1), STEP_MS);
    else locked = false; // lalu bebas dimainkan, tanpa skor
  }

  onMount(() => {
    if (!demonstrate) return;
    const steps = demoSteps(op, a, b);
    if (!reduceMotion) return play(steps);
    showStep(steps[steps.length - 1]!); // reduced motion: final state at once
    locked = false;
  });
  onDestroy(() => clearTimeout(timer));
</script>

<section class="toy" aria-label={t('explore.counters.label')}>
  <p class="toy-eq">{equationOf(op, a, b, moved)}</p>
  <div class="frames">
    {#each range(frames) as f (f)}
      {@const inFrame = Math.max(0, Math.min(10, shown - f * 10))}
      <div class="tenframe" role="group" aria-label={label(inFrame)}>
        {#each range(10) as c (c)}
          {@const i = f * 10 + c}
          <span class="cell">
            {#if i < shown}
              {#if op === 'add' && i >= base}
                <button
                  type="button"
                  class="thing b"
                  disabled={locked}
                  aria-label={t('explore.counters.undo')}
                  onclick={() => move(-1)}
                ></button>
              {:else if op === 'sub'}
                <button
                  type="button"
                  class="thing"
                  disabled={locked || moved === b}
                  aria-label={t('explore.counters.take')}
                  onclick={() => move(1)}
                ></button>
              {:else}
                <span class="thing" aria-hidden="true"></span>
              {/if}
            {/if}
          </span>
        {/each}
      </div>
    {/each}
  </div>
  <ul class="things">
    {#each range(b) as k (k)}
      <li>
        {#if op === 'add' && k >= moved}
          <button
            type="button"
            class="thing b"
            disabled={locked}
            aria-label={t('explore.counters.place')}
            onclick={() => move(1)}
          ></button>
        {:else if op === 'sub' && k < moved}
          <button
            type="button"
            class="thing off"
            disabled={locked}
            aria-label={t('explore.counters.restore')}
            onclick={() => move(-1)}
          ></button>
        {:else}
          <span class="thing off" aria-hidden="true"></span>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<style>
  .toy {
    display: grid;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--subject-math-tint);
    box-shadow: 0 5px 0 var(--color-ink);
  }
  .toy-eq {
    margin: 0;
    text-align: center;
    font: var(--weight-heading) var(--text-2xl) var(--font-heading);
    color: var(--color-ink);
    font-variant-numeric: tabular-nums;
  }
  .frames {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-3);
  }
  .tenframe {
    display: grid;
    flex: 0 1 20rem;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--space-2);
    padding: var(--space-2);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
  }
  .cell {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    min-height: var(--tap-min);
    border: 2px solid var(--color-line);
    border-radius: var(--radius-sm);
  }
  .things {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .thing {
    display: block;
    box-sizing: border-box;
    width: var(--tap-min);
    height: var(--tap-min);
    padding: 0;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-sunny);
  }
  .cell .thing {
    width: 100%;
    height: 100%;
    border-radius: var(--radius-sm);
  }
  .thing.b {
    background: var(--color-teal);
  }
  .thing.off {
    border-style: dashed;
    background: var(--color-surface);
  }
  button.thing {
    cursor: pointer;
    transition: transform var(--duration-fast) var(--ease-out);
  }
  button.thing:active:not(:disabled) {
    transform: scale(0.92);
  }
  button.thing:disabled {
    cursor: default;
  }
  @media (prefers-reduced-motion: reduce) {
    button.thing {
      transition: none;
    }
    button.thing:active:not(:disabled) {
      transform: none;
    }
  }
</style>
