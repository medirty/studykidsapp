<script lang="ts">
  import { answerText, givenText } from '../components/question/answerText';
  import { canRetry } from '../components/question/retry';
  import QuestionView from '../components/question/QuestionView.svelte';
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Button from '../components/ui/Button.svelte';
  import Kiko from '../components/ui/Kiko.svelte';
  import ModeToggle from '../components/ui/ModeToggle.svelte';
  import ProgressBar from '../components/ui/ProgressBar.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import SpeakButton from '../components/ui/SpeakButton.svelte';
  import Stars from '../components/ui/Stars.svelte';
  import { loadGradeIndex, loadUnit } from '../engine/content';
  import { checkAnswer } from '../engine/generators/registry';
  import { sessionXp, xpFor } from '../engine/mastery';
  import { unitOf } from '../engine/map';
  import {
    answer as grade,
    currentQuestion,
    historiesAfter,
    isDone,
    startSession,
    type PracticedSkill,
    type SessionQuestion,
    type SessionState,
  } from '../engine/session';
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import type { Answer, Skill } from '../engine/types';
  import Demonstrate from '../explore/Demonstrate.svelte';
  import { demoFor, type ExploreDemo } from '../explore/demo';
  import { tools } from '../explore/registry';
  import { t } from '../i18n';
  import { celebrate } from '../lib/confetti';
  import { chime, soft } from '../lib/sfx';
  import { loadSkillIcons } from '../components/ui/skillIcons';
  import { uuidV4 } from '../lib/uuid';
  import { api } from '../services/api';
  import type { Grade, ProgressEvent, SkillMastery, SubjectId } from '../services/types';
  import { profile } from '../stores/profile.svelte';

  type Phase = 'loading' | 'locked' | 'ask' | 'feedback' | 'summary';
  interface Verdict {
    correct: boolean;
    right: string | null;
    yours: string | null;
    explain: string;
    xp: number;
  }
  interface Missed {
    q: string;
    right: string | null;
    explain: string;
    demo: ExploreDemo | null; // "Tunjukkan" hanya bila ada alat untuk soal ini (D-017 c)
  }
  interface Delta {
    title: string;
    diff: number;
  }

  let { params = {} }: { params?: { skillId?: string } } = $props();
  const me = $derived(profile.active);
  const skillId = $derived(params.skillId ?? '');
  const subject = $derived(skillId.split('.')[0] as SubjectId);

  let phase = $state<Phase>('loading');
  let run = $state.raw<SessionState | null>(null);
  let sq = $state.raw<SessionQuestion | null>(null);
  let given = $state.raw<Answer | null>(null);
  let verdict = $state<Verdict | null>(null);
  let saveFailed = $state(false);
  let showing = $state.raw<ExploreDemo | null>(null);
  let topic = $state('');
  let topicIcon = $state.raw<IconDefinition | undefined>(); // picture panel for bank questions
  let hasExplore = $state(false); // skill punya blok `explore` → toggle Explore/Challenge tampil
  let summary = $state<{
    stars: number;
    xp: number;
    right: number;
    total: number;
    deltas: Delta[];
    missed: Missed[];
  } | null>(null);
  let retry = $state<{ hint: string; blocked: string[]; n: number } | null>(null); // D-016: UI only
  let missed: Missed[] = []; // first try wrong; memory only (§8.4)
  let events: ProgressEvent[] = [];
  let skills: Record<string, Skill> = {};
  let before: Record<string, number> = {};
  let shownAt = 0;

  /** Skills of the same subject & grade that the child has practiced (review pool, FR-5 rule 6). */
  async function loadPool(mainId: string, mastery: SkillMastery[]): Promise<PracticedSkill[]> {
    const [subj, g] = mainId.split('.');
    const index = await loadGradeIndex(subj as SubjectId, Number(g!.slice(1)) as Grade);
    const units = await Promise.all((index?.units ?? []).map((u) => loadUnit(u.id)));
    for (const s of units.flatMap((u) => u?.skills ?? [])) skills[s.id] = s;
    return mastery.flatMap((m) =>
      skills[m.skillId] ? [{ skill: skills[m.skillId]!, mastery: m }] : [],
    );
  }

  async function start() {
    if (!me) return;
    phase = 'loading';
    events = [];
    missed = [];
    saveFailed = false;
    skills = {};
    const mastery = await api.listMastery(me.id);
    const others = await loadPool(skillId, mastery);
    const skill = skills[skillId];
    const unlocked = skill && (await loadUnit(skillId.split('.').slice(0, 3).join('.')));
    if (!skill || !unlocked) return (phase = 'locked');
    hasExplore = skill.explore !== undefined;
    topic = loc(skill.title);
    topicIcon = skill.icon ? (await loadSkillIcons(subject))[skill.icon] : undefined;
    before = Object.fromEntries(mastery.map((m) => [m.skillId, m.mastery]));
    run = startSession({
      ...{ profileId: me.id, grade: me.grade, skill, others, now: new Date() },
      mastery: mastery.find((m) => m.skillId === skillId),
      histories: await api.listSkillHistory(me.id),
    });
    await save(() => api.saveSkillHistory(historiesAfter(run!)));
    next();
  }

  // Saving must never block learning: a failure shows a friendly note and the session goes on.
  async function save(write: () => Promise<void>) {
    try {
      await write();
    } catch {
      saveFailed = true;
    }
  }

  function next() {
    if (!run) return;
    if (isDone(run)) return void finish();
    sq = currentQuestion(run);
    given = null;
    retry = null;
    shownAt = Date.now();
    phase = 'ask';
  }

  // Second try (D-016): graded by checkAnswer only, no event/XP/save; first answer already counted.
  function checkRetry() {
    if (!sq || given === null || !retry) return;
    const correct = checkAnswer(sq.question, given, sq.ref);
    verdict = {
      correct,
      right: correct ? null : answerText(sq.question),
      yours: correct ? null : givenText(sq.question, given),
      explain: retry.hint,
      xp: 0,
    };
    phase = 'feedback';
    (correct ? chime : soft)();
  }

  async function check() {
    if (!run || !sq || given === null) return;
    if (retry) return checkRetry();
    const skill = run.slots[run.index]!.skill;
    const first = given;
    const r = grade(run, sq, given, Date.now() - shownAt, new Date(), uuidV4());
    run = r.state;
    events.push(r.event);
    const explain = loc(sq.question.hint ?? skill.explain);
    const right = answerText(sq.question);
    if (!r.correct) {
      const demo = demoFor(sq.question);
      missed.push({
        q: loc(sq.question.prompt),
        right,
        explain,
        demo: demo && tools[demo.tool] ? demo : null,
      });
    }
    const again = !r.correct && canRetry(sq.question);
    if (again) {
      retry = { hint: explain, blocked: typeof first === 'string' ? [first] : [], n: 1 };
      given = null;
      soft();
    } else {
      const yours = r.correct ? null : givenText(sq.question, first);
      verdict = { correct: r.correct, right, yours, explain, xp: xpFor(r.event) };
      phase = 'feedback';
      (r.correct ? chime : soft)();
    }
    await save(() => api.recordProgress(r.event));
    await save(() => api.saveSkillHistory(historiesAfter(r.state)));
  }

  async function finish() {
    if (!me) return;
    const after = await api.listMastery(me.id);
    const ids = [...new Set(events.map((e) => e.skillId))];
    summary = {
      stars: after.find((m) => m.skillId === skillId)?.stars ?? 0,
      xp: sessionXp(events),
      right: events.filter((e) => e.correct).length,
      total: events.length,
      missed,
      deltas: ids.flatMap((id) => {
        const now = after.find((m) => m.skillId === id)?.mastery;
        const diff = now === undefined ? 0 : Math.round(now - (before[id] ?? 0));
        return skills[id] && diff !== 0 ? [{ title: loc(skills[id]!.title), diff }] : [];
      }),
    };
    phase = 'summary';
    void celebrate(me.prefs.reduceMotion);
  }

  $effect(() => {
    if (me && skillId) void start();
  });
  const total = $derived(run?.slots.length ?? 0);
  const position = $derived(run ? (phase === 'ask' ? run.index + 1 : run.index) : 0);
</script>

{#snippet topline()}
  <nav class="topline" aria-label={t('session.leave')}>
    <BackButton
      href={`#/map/${subject}/island/${unitOf(skillId)}`}
      label={t('session.leave')}
      iconOnly
    />
    <p class="topic">{topic}</p>
    {#if hasExplore}<ModeToggle {skillId} active="challenge" />{/if}
  </nav>
  <p class="qcount">{t('session.progress', { n: String(position), max: String(total) })}</p>
  <div class="progress" style:--bar-fill={`var(--subject-${subject}, var(--subject-math))`}>
    <ProgressBar value={position} max={total} label={t('session.progressLabel')} />
  </div>
{/snippet}

{#if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else if phase === 'loading'}
  <p role="status">{t('session.loading')}</p>
{:else if phase === 'locked'}
  <p role="status">{t('session.locked')}</p>
  <BackButton href="#/home" label={t('map.back')} />
{:else if showing}
  <Demonstrate
    demo={showing}
    reduceMotion={me.prefs.reduceMotion ||
      !!matchMedia?.('(prefers-reduced-motion: reduce)').matches}
    onclose={() => (showing = null)}
  />
{:else if phase === 'summary' && summary}
  <div class="stack">
    <section class="panel band" aria-labelledby="h-sum">
      <Kiko mood="senang" size={140} />
      <h1 id="h-sum">{t('session.done', { name: me.nickname })}</h1>
      <p class="stars">
        <Stars value={summary.stars} />
        {t('ui.stars', { n: String(summary.stars), max: '3' })}
      </p>
      <p>
        <span class="badge">{t('session.xp', { n: String(summary.xp) })}</span>
        <span class="badge">
          {t('session.correctCount', { n: String(summary.right), max: String(summary.total) })}
        </span>
      </p>
    </section>
    {#if summary.deltas.length > 0}
      <section class="card" aria-labelledby="h-skills">
        <h2 id="h-skills">{t('session.skills')}</h2>
        <ul class="skills">
          {#each summary.deltas as d (d.title)}
            <li>
              <span>{d.title}</span>
              <span class="delta">
                {d.diff > 0
                  ? `▲ ${t('session.up')} +${d.diff}`
                  : `▼ ${t('session.more')} ${d.diff}`}
              </span>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if summary.missed.length > 0}
      <section class="card" aria-labelledby="h-missed">
        <h2 id="h-missed">{t('session.review')}</h2>
        <ul class="review">
          {#each summary.missed as m, i (i)}
            <li>
              <p class="q">{m.q}</p>
              <p>
                {#if m.right}<strong>{t('session.correctAnswer', { a: m.right })}</strong><br
                  />{/if}
                {m.explain}
              </p>
              <div class="acts">
                <SpeakButton text={m.explain} />
                {#if m.demo}
                  {@const demo = m.demo}
                  <Button onclick={() => (showing = demo)}>
                    <Icon name="show" size={20} />
                    {t('show.button')}
                  </Button>
                {/if}
              </div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if saveFailed}<p role="alert">{t('session.saveFailed')}</p>{/if}
  </div>
  <div class="bottom-bar">
    <BackButton
      href={`#/map/${subject}/island/${unitOf(skillId)}`}
      label={t('session.backToMap')}
    />
    <Button onclick={start}>{t('session.again')}</Button>
  </div>
{:else if run && sq}
  <div class="stack">
    {@render topline()}
    {#if phase === 'ask'}
      {#key `${run.index}:${retry ? 1 : 0}`}
        <QuestionView
          question={sq.question}
          blocked={retry?.blocked ?? []}
          icon={topicIcon}
          onchange={(a) => (given = a)}
        />
      {/key}
      {#if retry}
        <p class="banner" role="note">
          <Icon name="think" size={22} />
          <strong>{t('session.tryAgain')} {retry.hint}</strong>
        </p>
        <SpeakButton text={retry.hint} />
      {:else if sq.hint}
        <p class="banner" role="note"><Icon name="hint" size={20} /> {loc(sq.hint)}</p>
      {/if}
    {:else if verdict}
      <section class="panel" class:ok={verdict.correct} aria-live="polite">
        <div class:hop={verdict.correct} class:shake={!verdict.correct}>
          <Kiko mood={verdict.correct ? 'senang' : 'semangat'} size={140} />
        </div>
        <h1>
          <Icon name={verdict.correct ? 'check' : 'cross'} size={28} />
          {t(verdict.correct ? 'session.right' : 'session.almost')}
        </h1>
        {#if verdict.correct}
          <p><span class="badge">{t('session.xp', { n: String(verdict.xp) })}</span></p>
        {:else}
          {#if verdict.yours}<p>{t('session.yourAnswer', { a: verdict.yours })}</p>{/if}
          {#if verdict.right}
            <p class="right">
              <strong>✓ {t('session.correctAnswer', { a: verdict.right })}</strong>
            </p>
          {/if}
        {/if}
      </section>
      {#if !verdict.correct}
        <section class="card" aria-labelledby="h-explain">
          <h2 id="h-explain">{t('session.explain')}</h2>
          <p>{verdict.explain}</p>
          <SpeakButton text={verdict.explain} />
        </section>
      {/if}
      {#if saveFailed}<p role="alert">{t('session.saveFailed')}</p>{/if}
    {/if}
  </div>
  <div class="bottom-bar">
    {#if phase === 'ask'}
      <Button variant="success" disabled={given === null} onclick={check}>
        <span aria-hidden="true">✅</span>
        {t('session.check')}
      </Button>
    {:else}
      <Button onclick={next}>{t('session.next')}</Button>
    {/if}
  </div>
{/if}

<style>
  .stack {
    display: grid;
    gap: var(--space-4);
  }
  .topline {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }
  .topic {
    flex: 1 1 8rem;
    margin: 0;
    font: var(--weight-heading) var(--text-lg) var(--font-heading);
  }
  .qcount {
    margin: 0;
    text-align: center;
    color: var(--color-ink-soft);
    font-weight: var(--weight-strong);
  }
  .panel,
  .card {
    display: grid;
    justify-items: center;
    gap: var(--space-2);
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    text-align: center;
  }
  .panel {
    /* salah = kuning lembut, bukan merah (CR-013); benar = hijau. Beda warna + ikon + teks. */
    background: color-mix(in srgb, var(--color-sunny) 28%, var(--color-surface));
    box-shadow: 0 4px 0 var(--color-sunny);
  }
  .panel.ok {
    background: color-mix(in srgb, var(--color-success) 18%, var(--color-surface));
    border-color: var(--color-success);
    box-shadow: 0 4px 0 var(--color-success);
  }
  .panel h1 {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: 1.5rem;
  }
  .panel.band {
    border: 0;
    box-shadow: none;
    background: var(--color-sunny);
  }
  .card {
    justify-items: stretch;
    text-align: left;
  }
  .hop {
    animation: kiko-hop var(--duration-slow) var(--ease-bounce);
  }
  @keyframes kiko-hop {
    40% {
      transform: translateY(-14px) scale(1.08);
    }
  }
  .shake {
    animation: kiko-shake var(--duration-slow) var(--ease-out);
  }
  @keyframes kiko-shake {
    20%,
    60% {
      transform: translateX(-0.25rem);
    }
    40%,
    80% {
      transform: translateX(0.25rem);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .shake,
    .hop {
      animation: none;
    }
  }
  .panel h1,
  .card h2,
  .panel p,
  .card p {
    margin: 0;
  }
  .right {
    color: var(--color-ink);
  }
  .stars {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-weight: var(--weight-heading);
  }
  .badge {
    display: inline-block;
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    font-weight: var(--weight-strong);
  }
  .banner {
    margin: 0;
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  .skills,
  .review {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .skills li {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-2) 0;
    border-bottom: 1px solid var(--color-line);
  }
  .review {
    display: grid;
    gap: var(--space-3);
    margin-top: var(--space-2);
  }
  .review li {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  .review .q {
    font-weight: var(--weight-strong);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }
  /* Aksi utama di jangkauan jempol: bar menempel di bawah, tombol penuh lebar (PRD 9.1). */
  .bottom-bar {
    position: sticky;
    bottom: 0;
    display: flex;
    gap: var(--space-3);
    margin: var(--space-4) calc(-1 * var(--space-4)) calc(-1 * var(--space-6));
    padding: var(--space-3) var(--space-4);
    border-top: 1px solid var(--color-line);
    background: var(--color-surface);
  }
  .bottom-bar > :global(*) {
    flex: 1;
  }
  @media (min-width: 768px) {
    .bottom-bar {
      justify-content: center;
    }
    .bottom-bar > :global(*) {
      flex: 0 1 22.5rem;
    }
  }
</style>
