<script lang="ts">
  // Alat "pola batik" (D-015 c, D-017 b). Tanpa services/stores: state hidup di komponen ini saja.
  import { onDestroy, onMount, untrack } from 'svelte';
  import { MOTIFS, sequenceOf } from '../../engine/generators/art/pattern';
  import type { ExploreDemoCore, ExploreToolParams, ExploreToolProps } from '../../engine/types';
  import { t } from '../../i18n';
  import { demoSteps, pickPattern, sentenceOf, slotState } from './logic';

  const STEP_MS = 700;
  let {
    params,
    rng,
    reduceMotion,
    onchange,
    demonstrate,
  }: ExploreToolProps<ExploreToolParams['pattern'], ExploreDemoCore['pattern']> = $props();

  // Props dibaca sekali: host me-remount alat tiap putaran (D-018 c).
  const { period, shown, startLocked } = untrack(() => ({
    ...(demonstrate ?? pickPattern(rng, params.maxPeriod)),
    startLocked: demonstrate !== undefined,
  }));
  const unitLen = period.split(',').length;
  const row = sequenceOf(period, shown);
  const palette = Array.from(new Set([...period.split(',').map(Number)])).sort((x, y) => x - y);
  const choices = [
    ...palette,
    ...MOTIFS.map((_, i) => i).filter((i) => !palette.includes(i)),
  ].slice(0, Math.max(unitLen + 1, 3));

  let placed = $state<number | null>(null);
  let locked = $state(startLocked);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slotCls = $derived(slotState(period, shown, placed));

  const say = (id: string, en = id) => onchange({ id, en });

  function pick(motif: number) {
    if (locked) return;
    placed = motif;
    if (slotState(period, shown, motif) === 'right') onchange(sentenceOf(motif));
    else say(t('explore.pattern.tryAgain'));
  }

  function showStep(kind: 'unit' | 'next', filled: number | null) {
    placed = filled;
    if (kind === 'unit') say(t('explore.pattern.unit', { n: String(unitLen) }));
    else onchange(sentenceOf(filled!));
  }

  function play(i = 0) {
    const steps = demoSteps(period, shown);
    showStep(steps[i]!.kind, steps[i]!.filled);
    if (i + 1 < steps.length) timer = setTimeout(() => play(i + 1), STEP_MS);
    else locked = false; // lalu bebas dimainkan, tanpa skor
  }

  onMount(() => {
    if (!demonstrate) return;
    if (!reduceMotion) return play();
    const last = demoSteps(period, shown).at(-1)!; // reduced motion: final state at once
    showStep(last.kind, last.filled);
    locked = false;
  });
  onDestroy(() => clearTimeout(timer));
</script>

<section class="toy" aria-label={t('explore.pattern.label')}>
  <ol class="row" aria-label={t('explore.pattern.row')}>
    {#each row as m, i (i)}
      <li class="cell" class:unit={locked && i < unitLen}>
        <span aria-hidden="true">{MOTIFS[m]!.glyph}</span>
        <span class="sr">{MOTIFS[m]!.id}</span>
      </li>
    {/each}
    <li class="cell slot" class:right={slotCls === 'right'} class:wrong={slotCls === 'wrong'}>
      <span aria-hidden="true">{placed === null ? '?' : MOTIFS[placed]!.glyph}</span>
      <span class="sr">{placed === null ? '?' : MOTIFS[placed]!.id}</span>
    </li>
  </ol>
  <div class="controls">
    {#each choices as m (m)}
      <button type="button" class="choice" disabled={locked} onclick={() => pick(m)}>
        <span aria-hidden="true">{MOTIFS[m]!.glyph}</span>
        <span class="name">{MOTIFS[m]!.id}</span>
      </button>
    {/each}
  </div>
</section>

<style>
  .toy {
    display: grid;
    gap: var(--space-4);
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--subject-art-tint);
    box-shadow: 0 5px 0 var(--color-ink);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .cell {
    display: grid;
    place-items: center;
    min-width: var(--tap-min);
    min-height: var(--tap-min);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-ink);
    font-size: var(--text-2xl);
  }
  .unit {
    background: var(--subject-art-tint);
    box-shadow: 0 3px 0 var(--color-ink);
  }
  .slot {
    border-style: dashed;
  }
  .slot.right {
    border-style: solid;
  }
  .slot.wrong {
    opacity: 0.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
  }
  .choice {
    display: grid;
    place-items: center;
    min-width: var(--tap-min);
    min-height: var(--tap-min);
    padding: var(--space-2) var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-size: var(--text-xl);
    box-shadow: 0 4px 0 var(--color-ink);
    cursor: pointer;
  }
  .choice:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .name {
    font-size: var(--text-sm);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
</style>
