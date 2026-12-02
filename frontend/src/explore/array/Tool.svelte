<script lang="ts">
  // Alat "kisi susun" (D-015 c, D-017 a). Tanpa services/stores: state hidup di komponen ini saja.
  import { onDestroy, onMount, untrack } from 'svelte';
  import Button from '../../components/ui/Button.svelte';
  import type { ExploreDemoCore, ExploreToolParams, ExploreToolProps } from '../../engine/types';
  import { t } from '../../i18n';
  import { demoSteps, equationOf, pickNumbers, sentenceOf, targetOf, type DemoStep } from './logic';

  const STEP_MS = 600;
  let {
    params,
    rng,
    reduceMotion,
    onchange,
    demonstrate,
  }: ExploreToolProps<ExploreToolParams['array'], ExploreDemoCore['array']> = $props();

  // Props dibaca sekali: host me-remount alat tiap putaran (D-018 c).
  const { op, a, b, startEmpty } = untrack(() => ({
    op: params.op,
    ...(demonstrate ?? pickNumbers(rng, params.op, params.max)),
    startEmpty: demonstrate !== undefined,
  }));
  const target = targetOf(op, a, b);
  const fixedRows = op === 'div'; // bagi: jumlah baris = pembagi, hanya kolom yang bertambah

  let rows = $state(fixedRows ? target.rows : startEmpty ? 0 : 1);
  let cols = $state(startEmpty ? 0 : 1);
  let locked = $state(startEmpty);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const total = $derived(rows * cols);
  const say = (text: string) => onchange({ id: text, en: text }); // angka sama di dua bahasa

  function change(dRows: number, dCols: number) {
    const r = rows + dRows;
    const c = cols + dCols;
    if (locked || r < 1 || c < 1 || r > target.rows || c > target.cols) return;
    rows = r;
    cols = c;
    say(sentenceOf(op, rows, cols));
  }

  function showStep(s: DemoStep) {
    rows = s.rows;
    cols = s.cols;
    say(t(`explore.array.${s.kind}`, { n: String(s.n) }));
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

<section class="toy" aria-label={t('explore.array.label')}>
  <p class="toy-eq">{equationOf(op, a, b, rows, cols)}</p>
  <div
    class="grid"
    style:grid-template-columns="repeat({Math.max(cols, 1)}, minmax(0, var(--tap-min)))"
    role="img"
    aria-label={t('explore.array.grid', {
      rows: String(rows),
      cols: String(cols),
      n: String(total),
    })}
  >
    {#each Array.from({ length: total }, (_, k) => k + 1) as n (n)}
      <span class="gc" aria-hidden="true">{n}</span>
    {/each}
  </div>
  <div class="controls">
    {#if !fixedRows}
      <Button
        variant="secondary"
        disabled={locked || rows >= target.rows}
        onclick={() => change(1, 0)}
      >
        {t('explore.array.addRow')}
      </Button>
      <Button variant="secondary" disabled={locked || rows <= 1} onclick={() => change(-1, 0)}>
        {t('explore.array.removeRow')}
      </Button>
    {/if}
    <Button
      variant="secondary"
      disabled={locked || cols >= target.cols}
      onclick={() => change(0, 1)}
    >
      {t('explore.array.addCol')}
    </Button>
    <Button variant="secondary" disabled={locked || cols <= 1} onclick={() => change(0, -1)}>
      {t('explore.array.removeCol')}
    </Button>
  </div>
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
  .grid {
    display: grid;
    justify-content: center;
    gap: var(--space-1);
    min-height: var(--tap-min);
  }
  .gc {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-sm);
    background: var(--subject-math);
    color: var(--color-ink-on-dark);
    font-size: var(--text-sm);
    font-weight: var(--weight-strong);
    overflow: hidden;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
  }
</style>
