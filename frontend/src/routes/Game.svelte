<script lang="ts">
  import type { Component } from 'svelte';
  import BackButton from '../components/ui/BackButton.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import Button from '../components/ui/Button.svelte';
  import Kiko from '../components/ui/Kiko.svelte';
  import { loadGradeIndex, loadUnit } from '../engine/content';
  import { sessionXp } from '../engine/mastery';
  import {
    answer as grade,
    currentQuestion,
    historiesAfter,
    isDone,
    startSession,
    type SessionQuestion,
    type SessionState,
  } from '../engine/session';
  import type { GameHost, GameProps, Skill } from '../engine/types';
  import { gameOf } from '../games/registry';
  import { scoreOf } from '../games/balloon/logic';
  import { getLocale, t, type MessageKey } from '../i18n';
  import { uuidV4 } from '../lib/uuid';
  import { api } from '../services/api';
  import type { ProgressEvent } from '../services/types';
  import { entitlement } from '../stores/entitlement.svelte';
  import { profile } from '../stores/profile.svelte';
  import NotFound from './NotFound.svelte';

  const ROUND_SLOTS = 60; // far more than one round can use
  type Phase = 'loading' | 'locked' | 'play' | 'summary';

  let { params = {} }: { params?: { gameId?: string } } = $props();
  const info = $derived(gameOf(params.gameId ?? ''));
  const me = $derived(profile.active);

  let phase = $state<Phase>('loading');
  let paused = $state(false);
  let saveFailed = $state(false);
  let Game = $state.raw<Component<GameProps> | null>(null);
  let host = $state.raw<GameHost | null>(null);
  let events = $state.raw<ProgressEvent[]>([]);
  let pausePanel = $state<HTMLElement | null>(null);

  /** Skills of unlocked units (demo limit respected) that can make the game's format. */
  async function candidates(
    subject: string,
    grade: 1 | 2 | 3 | 4 | 5 | 6,
    format: string,
    generator?: string,
  ) {
    const [pub] = await Promise.all([api.getPublicSettings(), entitlement.load()]);
    if (!entitlement.isFull && !pub.demo.subjects.includes(subject as never)) return [];
    const index = await loadGradeIndex(subject as never, grade);
    const limit = entitlement.isFull ? Infinity : entitlement.unitLimit;
    const units = await Promise.all(
      (index?.units ?? []).slice(0, limit).map((u) => loadUnit(u.id)),
    );
    return units
      .flatMap((u) => u?.skills ?? [])
      .map((s) => ({
        ...s,
        generators: s.generators.filter((g) => !generator || g.type === generator),
      }))
      .filter((s) => s.generators.some((g) => g.formats.includes(format as never)));
  }

  // Saving must never block play: a failure shows a friendly note and the round goes on.
  async function save(write: () => Promise<void>) {
    try {
      await write();
    } catch {
      saveFailed = true;
    }
  }

  async function start() {
    if (!me || !info) return;
    phase = 'loading';
    paused = false;
    saveFailed = false;
    events = [];
    const [skills, mastery, histories] = await Promise.all([
      candidates(info.subject, me.grade, info.format, info.generator),
      api.listMastery(me.id),
      api.listSkillHistory(me.id),
    ]);
    // Weakest skill first (never practiced = 0), so a round practices what needs it.
    const score = (s: Skill) => mastery.find((m) => m.skillId === s.id)?.mastery ?? 0;
    const skill = skills.toSorted((a, b) => score(a) - score(b))[0];
    if (!skill) return (phase = 'locked');
    let run: SessionState = startSession({
      ...{ profileId: me.id, grade: me.grade, skill, others: [], histories, now: new Date() },
      mastery: mastery.find((m) => m.skillId === skill.id),
      game: { format: info.format, size: ROUND_SLOTS },
    });
    Game = (await info.load()).default;
    await save(() => api.saveSkillHistory(historiesAfter(run)));
    let sq: SessionQuestion;
    host = {
      locale: getLocale(),
      grade: me.grade,
      reduceMotion: me.prefs.reduceMotion,
      nextQuestion() {
        if (!isDone(run)) sq = currentQuestion(run);
        return sq.question;
      },
      async answer(_q, given, durationMs) {
        const r = grade(run, sq, given, durationMs, new Date(), uuidV4());
        run = r.state;
        events = [...events, r.event];
        await save(() => api.recordProgress(r.event));
        await save(() => api.saveSkillHistory(historiesAfter(r.state)));
        return r.correct;
      },
      end: () => (phase = 'summary'),
    };
    phase = 'play';
  }

  $effect(() => {
    if (me && info) void start();
  });
  $effect(() => {
    if (paused) pausePanel?.focus();
  });
  const right = $derived(events.filter((e) => e.correct).length);
  const subject = $derived(info?.subject ?? 'math');
</script>

{#if !info}
  <NotFound />
{:else if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else if phase === 'loading'}
  <p role="status">{t('game.loading')}</p>
{:else if phase === 'locked'}
  <p role="status">{t('game.locked')}</p>
  <BackButton href={`#/map/${subject}/games`} label={t('map.games')} />
{:else if phase === 'summary'}
  <section class="panel" aria-labelledby="h-done">
    <Kiko mood="senang" size={140} />
    <h1 id="h-done">{t('game.done', { name: me.nickname })}</h1>
    <p>
      <span class="badge">{t('game.score', { n: String(scoreOf(right)) })}</span>
      <span class="badge">{t('game.rightCount', { n: String(right) })}</span>
      <span class="badge">{t('session.xp', { n: String(sessionXp(events)) })}</span>
    </p>
  </section>
  {#if saveFailed}<p role="alert">{t('session.saveFailed')}</p>{/if}
  <div class="actions">
    <BackButton href={`#/map/${subject}/games`} label={t('session.backToMap')} />
    <Button onclick={start}>{t('session.again')}</Button>
  </div>
{:else if Game && host}
  <header class="top">
    <BackButton href={`#/map/${subject}/games`} label={t('game.leave')} iconOnly />
    <h2>{t(`game.${info.id}` as MessageKey)}</h2>
    <Button variant="secondary" onclick={() => (paused = true)}>
      <Icon name="pause" size={20} />
      {t('game.pause')}
    </Button>
  </header>
  <div inert={paused}><Game {host} {paused} /></div>
  {#if paused}
    <div
      class="panel"
      role="dialog"
      aria-labelledby="h-paused"
      tabindex="-1"
      bind:this={pausePanel}
    >
      <Kiko mood="tidur" size={120} />
      <h1 id="h-paused">{t('game.paused')}</h1>
      <p>{t('game.pausedBody')}</p>
      <Button onclick={() => (paused = false)}>{t('game.resume')}</Button>
      <Button variant="secondary" onclick={() => (phase = 'summary')}>{t('game.finish')}</Button>
      <BackButton href={`#/map/${subject}/games`} label={t('game.leave')} />
    </div>
  {/if}
  {#if saveFailed}<p role="alert">{t('session.saveFailed')}</p>{/if}
{/if}

<style>
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin: calc(-1 * var(--space-6)) calc(-1 * var(--space-4)) var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-bottom: 3px solid var(--color-ink);
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  .top h2 {
    margin: 0;
    font-size: var(--text-lg);
  }
  .panel {
    display: grid;
    justify-items: center;
    gap: var(--space-2);
    margin-top: var(--space-3);
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    text-align: center;
  }
  .panel h1 {
    margin: 0;
  }
  .badge {
    display: inline-block;
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    font-weight: var(--weight-strong);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-top: var(--space-4);
  }
</style>
