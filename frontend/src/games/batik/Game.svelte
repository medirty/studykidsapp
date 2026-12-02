<script lang="ts">
  import { choiceLabel, loc } from '../../components/question/text';
  import SpeakButton from '../../components/ui/SpeakButton.svelte';
  import { MOTIFS } from '../../engine/generators/art/pattern';
  import type { GameProps, QuestionOf } from '../../engine/types';
  import { getLocale, t } from '../../i18n';
  import { ROUNDS, motifsOf } from './logic';

  let { host, paused }: GameProps = $props();

  const FEEDBACK_MS = { right: 700, wrong: 1500 };
  // svelte-ignore state_referenced_locally
  let q = $state.raw(host.nextQuestion() as QuestionOf<'mcq'>);
  let picked = $state<string | null>(null);
  let round = $state(1);
  let right = $state(0);
  let shownAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  $effect(() => () => clearTimeout(timer));

  const lang = getLocale();
  const shapes = $derived(motifsOf(q.core));
  const spoken = $derived(shapes.map((i) => MOTIFS[i]![lang]).join(', '));
  const mark = (id: string) =>
    picked === null ? '' : id === q.answer ? 'right' : id === picked ? 'wrong' : 'gone';

  async function choose(id: string) {
    if (picked !== null || paused) return;
    picked = id;
    const ok = await host.answer(q, id, Date.now() - shownAt);
    if (ok) right += 1;
    timer = setTimeout(
      () => {
        if (round >= ROUNDS) return host.end();
        round += 1;
        q = host.nextQuestion() as QuestionOf<'mcq'>;
        picked = null;
        shownAt = Date.now();
      },
      ok ? FEEDBACK_MS.right : FEEDBACK_MS.wrong,
    );
  }
</script>

<section class="world" class:still={host.reduceMotion} aria-labelledby="h-batik">
  <div class="stats">
    <span class="badge">{t('game.round', { n: String(round), total: String(ROUNDS) })}</span>
    <span class="badge">⭐ {right}</span>
  </div>
  <div class="prompt">
    <h1 id="h-batik">{t('game.batikPrompt')}</h1>
    <SpeakButton text={`${t('game.batikPrompt')} ${spoken}`} />
  </div>
  <ul class="row" aria-label={`${t('game.pattern')}: ${spoken}`}>
    {#each shapes as m, i (i)}
      <li class="motif" aria-hidden="true">{MOTIFS[m]!.glyph}</li>
    {/each}
    <li class="motif gap" aria-label={t('game.empty')}>
      {picked === null ? '?' : MOTIFS[Number(q.answer)]!.glyph}
    </li>
  </ul>
  <ul class="choices" aria-label={t('game.shapes')}>
    {#each q.choices as c (c.id)}
      <li>
        <button
          type="button"
          class="choice {mark(c.id)}"
          disabled={picked !== null}
          aria-label={mark(c.id) === 'right'
            ? `${choiceLabel(c)}, ${t('game.right')}`
            : choiceLabel(c)}
          onclick={() => choose(c.id)}
        >
          <span class="motif" aria-hidden="true">{MOTIFS[Number(c.id)]!.glyph}</span>
          <span>{loc(c.text!).replace(/^\S+\s/, '')}</span>
          {#if mark(c.id) === 'right'}<span aria-hidden="true">✓</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  <p class="note" role="status">
    {picked === null ? '' : picked === q.answer ? t('game.right') : t('game.almostShape')}
  </p>
</section>

<style>
  .world {
    display: grid;
    gap: var(--space-3);
  }
  .stats {
    display: flex;
    gap: var(--space-2);
  }
  .badge {
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    font-weight: var(--weight-strong);
  }
  .prompt {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
  }
  h1 {
    margin: 0;
    font-size: var(--text-xl);
    text-align: center;
  }
  .row,
  .choices {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
    margin: 0;
    padding: var(--space-3);
    list-style: none;
  }
  .row {
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--subject-art-tint);
  }
  .motif {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    border: 2px solid var(--color-ink);
    font-size: var(--text-xl);
    line-height: 1;
  }
  .gap {
    border-style: dashed;
    animation: pulse 1.6s ease-in-out infinite;
  }
  .choice {
    display: grid;
    justify-items: center;
    gap: var(--space-1);
    min-width: 5.5rem;
    min-height: 5.5rem;
    padding: var(--space-2);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    font: var(--weight-strong) var(--text-md) var(--font-body);
    cursor: pointer;
  }
  .choice:disabled {
    cursor: default;
  }
  .right {
    background: var(--color-sunny);
    box-shadow: 0 0 0 4px var(--color-success);
  }
  .wrong {
    border-style: dashed;
  }
  .gone {
    opacity: 0.5;
  }
  .note {
    min-height: 1.5em;
    margin: 0;
    text-align: center;
    font-weight: var(--weight-strong);
  }
  @keyframes pulse {
    50% {
      opacity: 0.55;
    }
  }
  .still .gap {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .gap {
      animation: none;
    }
  }
</style>
