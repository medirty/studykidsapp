<script lang="ts">
  import { choiceLabel, loc } from '../../components/question/text';
  import Icon from '../../components/ui/Icon.svelte';
  import SpeakButton from '../../components/ui/SpeakButton.svelte';
  import type { GameProps, QuestionOf } from '../../engine/types';
  import { t } from '../../i18n';
  import { DURATION_S, balloonTone, formatTime, scoreOf } from './logic';

  let { host, paused }: GameProps = $props();

  const FEEDBACK_MS = { right: 600, wrong: 1400 };
  // svelte-ignore state_referenced_locally
  let q = $state.raw(host.nextQuestion() as QuestionOf<'mcq'>);
  let picked = $state<string | null>(null);
  let right = $state(0);
  let left = $state(DURATION_S);
  let shownAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;

  // The clock only runs while not paused; the host ends the round at 0.
  $effect(() => {
    if (paused || left <= 0) return;
    const tick = setInterval(() => {
      left -= 1;
      if (left <= 0) host.end();
    }, 1000);
    return () => clearInterval(tick);
  });
  $effect(() => () => clearTimeout(timer));

  async function pop(id: string) {
    if (picked !== null || paused) return;
    picked = id;
    const ok = await host.answer(q, id, Date.now() - shownAt);
    if (ok) right += 1;
    timer = setTimeout(
      () => {
        q = host.nextQuestion() as QuestionOf<'mcq'>;
        picked = null;
        shownAt = Date.now();
      },
      ok ? FEEDBACK_MS.right : FEEDBACK_MS.wrong,
    );
  }
  const popState = (id: string) =>
    picked === null ? '' : id === q.answer ? 'right' : id === picked ? 'wrong' : 'gone';
</script>

<section class="world" class:still={host.reduceMotion} aria-labelledby="h-balloon">
  <div class="stats">
    <span class="badge">{t('game.score', { n: String(scoreOf(right)) })}</span>
    <span class="badge" role="timer" aria-label={t('game.time')}>
      <Icon name="timer" size={18} />
      {formatTime(left)}
    </span>
  </div>
  <div class="prompt">
    <h1 id="h-balloon">{loc(q.prompt)}</h1>
    <SpeakButton text={loc(q.prompt)} />
  </div>
  <ul class="sky" aria-label={t('game.balloons')}>
    <li class="cloud c1" aria-hidden="true"></li>
    <li class="cloud c2" aria-hidden="true"></li>
    {#each q.choices as c, i (c.id)}
      <li>
        <button
          type="button"
          class="balloon {balloonTone(i)} {popState(c.id)}"
          disabled={picked !== null}
          aria-label={popState(c.id) === 'right'
            ? `${choiceLabel(c)}, ${t('game.right')}`
            : choiceLabel(c)}
          onclick={() => pop(c.id)}
        >
          {popState(c.id) === 'right' ? '✓ ' : popState(c.id) === 'wrong' ? '✗ ' : ''}{choiceLabel(
            c,
          )}
        </button>
      </li>
    {/each}
  </ul>
  <p class="note" role="status">
    {picked === null ? '' : picked === q.answer ? t('game.right') : t('game.almost')}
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
  .sky {
    position: relative;
    overflow: hidden;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-3);
    margin: 0;
    padding: var(--space-4) var(--space-3);
    list-style: none;
    min-height: clamp(320px, 50vh, 600px); /* tablet: arena mengikuti tinggi layar */
    align-content: space-around;
    justify-items: center;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--subject-math);
  }
  .cloud {
    position: absolute;
    width: 96px;
    height: 30px;
    border-radius: var(--radius-full);
    background: var(--color-surface);
    opacity: 0.95;
  }
  .cloud::before {
    content: '';
    position: absolute;
    left: 18px;
    top: -16px;
    width: 44px;
    height: 36px;
    border-radius: var(--radius-full);
    background: inherit;
  }
  .c1 {
    top: 12px;
    left: -16px;
  }
  .c2 {
    top: 150px;
    right: -24px;
  }
  .sky > li:not(.cloud) {
    position: relative;
    z-index: 1;
  }
  .balloon {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 4.5rem; /* rem: ikut membesar di tablet */
    height: 5.25rem;
    padding: 0 var(--space-2);
    border: 3px solid var(--color-ink);
    border-radius: 50% 50% 48% 48%;
    box-shadow: 0 4px 0 var(--color-ink);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-xl) var(--font-heading);
    cursor: pointer;
    animation: bob 3s ease-in-out infinite;
  }
  .balloon::before {
    content: '';
    position: absolute;
    top: 12px;
    left: 14px;
    width: 14px;
    height: 20px;
    border-radius: var(--radius-full);
    background: var(--color-surface);
    opacity: 0.7;
    transform: rotate(20deg);
  }
  .b1 {
    background: var(--color-sunny);
  }
  .b2 {
    background: var(--color-teal);
  }
  .b3 {
    background: var(--color-bubblegum);
  }
  .balloon:disabled {
    cursor: default;
  }
  .right {
    background: var(--color-surface);
    border-style: dashed;
    box-shadow: 0 0 0 4px var(--color-success);
  }
  .wrong {
    animation: wobble 0.5s ease-in-out 2;
  }
  .gone {
    opacity: 0.5;
  }
  .right::before,
  .wrong::before {
    display: none;
  }
  .note {
    min-height: 1.5em;
    margin: 0;
    text-align: center;
    font-weight: var(--weight-strong);
  }
  @keyframes bob {
    50% {
      transform: translateY(-8px);
    }
  }
  @keyframes wobble {
    25% {
      transform: rotate(-6deg);
    }
    75% {
      transform: rotate(6deg);
    }
  }
  .still .balloon,
  .still .wrong {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .balloon,
    .wrong {
      animation: none;
    }
  }
</style>
