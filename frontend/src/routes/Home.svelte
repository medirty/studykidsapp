<script lang="ts">
  import { push } from 'svelte-spa-router';
  import { getLocale, t, type MessageKey } from '../i18n';
  import { api } from '../services/api';
  import { speak } from '../services/speech';
  import type { PublicSettings, SubjectId } from '../services/types';
  import ProgressBar from '../components/ui/ProgressBar.svelte';
  import SpeakButton from '../components/ui/SpeakButton.svelte';
  import KikoButton from '../components/ui/KikoButton.svelte';
  import SubjectCard from '../components/ui/SubjectCard.svelte';
  import { profile } from '../stores/profile.svelte';

  const subjects: SubjectId[] = [
    'math',
    'english',
    'science',
    'gp',
    'wellbeing',
    'art',
    'music',
    'computing',
  ];
  let pub = $state<PublicSettings | null>(null);
  api
    .getPublicSettings()
    .then((s) => (pub = s))
    .catch(() => (pub = null));

  const me = $derived(profile.active);
  // "Lanjut belajar" = skill yang terakhir dilatih (FR-7).
  let resumeId = $state<string | null>(null);
  $effect(() => {
    if (!me) return;
    let stale = false;
    void api.listMastery(me.id).then((rows) => {
      if (stale) return;
      const last = rows.reduce<(typeof rows)[number] | null>(
        (a, m) => (!a || m.lastPracticedAt > a.lastPracticedAt ? m : a),
        null,
      );
      resumeId = last?.skillId ?? null;
    });
    return () => (stale = true);
  });
  // Level sederhana: 100 XP per level (PRD menyebut "level profil" tanpa rumus).
  const XP_PER_LEVEL = 100;
  const upper = $derived((me?.grade ?? 0) >= 5);
  const xp = $derived(me?.xp ?? 0);
  const level = $derived(Math.floor(xp / XP_PER_LEVEL) + 1);
  const resumeLabel = $derived(
    t('home.resumeSubject', { subject: t(`subject.${resumeId?.split('.')[0]}` as MessageKey) }),
  );
  const stats = $derived(
    [
      t('start.gradeN', { n: String(me?.grade ?? '') }),
      `🔥 ${me?.streak?.count ?? 0} ${t('home.days')}`,
      `⭐ ${xp} ${t('home.xp')}`,
      t('home.level', { n: String(level) }),
    ].join(' · '),
  );
  const free = (s: SubjectId) => (pub?.demo.subjects ?? ['math', 'gp', 'art']).includes(s);
  // Kelas 1–2 belum lancar membaca: ketuk ubin membacakan nama mapel (FR-8, tanpa suara = diam).
  const readAloud = (s: SubjectId) => {
    if (me && me.grade <= 2) speak(t(`subject.${s}` as MessageKey), getLocale());
  };
  const open = (s: SubjectId) => {
    readAloud(s);
    void push(`/map/${s}`);
  };
</script>

{#if me}
  <section class="hello" class:calm={upper} aria-labelledby="h-hi">
    <KikoButton size={upper ? 56 : 96} />
    <div class="who">
      <h1 id="h-hi">{t('home.hello', { name: me.nickname })}</h1>
      {#if upper}
        <p class="muted">{stats}</p>
      {:else}
        <p class="bubble">{t('home.streak')}</p>
      {/if}
    </div>
    {#if !upper}<SpeakButton
        text={`${t('home.hello', { name: me.nickname })} ${t('home.streak')}`}
        large
      />{/if}
  </section>

  <section class="journey" class:upper aria-labelledby="h-go">
    <h2 id="h-go">{upper && resumeId ? resumeLabel : t('home.journey')}</h2>
    {#if !upper}
      <ul class="stats">
        <li><strong>🔥 {me.streak?.count ?? 0}</strong>{t('home.days')}</li>
        <li><strong>⭐ {xp}</strong>{t('home.xp')}</li>
        <li><strong>{t('home.level', { n: String(level) })}</strong></li>
      </ul>
    {/if}
    <ProgressBar
      value={xp % XP_PER_LEVEL}
      max={XP_PER_LEVEL}
      label={t('home.toLevel', { n: String(level + 1) })}
    />
    {#if resumeId}
      <a class="go" href={`#/session/${resumeId}`}>{upper ? t('home.resume') : resumeLabel}</a>
    {:else}
      <p>{t('home.continue')}</p>
    {/if}
  </section>

  <nav class="actions" aria-label={t('home.title')}>
    <a class="pill" href="#/start">{t('home.switch')}</a>
    <a class="pill" href="#/report">{t('home.report')}</a>
  </nav>

  <section aria-labelledby="h-sub">
    <h2 id="h-sub">{t('home.subjects')}</h2>
    <ul class="subjects">
      {#each subjects as s (s)}
        <li>
          <SubjectCard
            subject={s}
            title={t(`subject.${s}` as MessageKey)}
            locked={!free(s)}
            note={free(s) ? t('home.free', { n: String(pub?.demo.unitLimit ?? 2) }) : undefined}
            onclick={() => open(s)}
          />
        </li>
      {/each}
    </ul>
  </section>
{:else}
  <h1>{t('home.title')}</h1>
  <p>{t('home.noProfile')}</p>
{/if}

<style>
  .hello {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin: var(--space-4) 0;
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  .hello.calm {
    padding: 0;
    background: none;
  }
  .who {
    flex: 1;
    min-width: 0;
  }
  .who h1 {
    margin: 0;
  }
  .who p {
    margin: var(--space-2) 0 0;
  }
  .bubble {
    display: inline-block;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    font-weight: var(--weight-strong);
  }
  .muted {
    color: var(--color-ink-soft);
  }
  .journey {
    display: grid;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-teal);
    color: var(--color-ink);
  }
  .journey.upper {
    background: var(--color-sunny);
  }
  .journey h2 {
    margin: 0;
    font-size: var(--text-md);
  }
  .journey p {
    margin: 0;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-2);
    list-style: none;
    margin: 0;
    padding: 0;
    text-align: center;
  }
  .stats li {
    padding: var(--space-3) var(--space-2);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  .stats strong {
    display: block;
    font: var(--weight-heading) var(--text-lg) var(--font-heading);
  }
  .go,
  .pill {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: var(--tap-min);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    text-decoration: none;
  }
  .go {
    background: var(--color-primary);
    min-height: 72px;
    font-size: var(--text-lg);
  }
  .journey.upper .go {
    min-height: var(--tap-min);
    font-size: var(--text-md);
  }
  .actions {
    display: flex;
    gap: var(--space-3);
    margin: var(--space-4) 0;
  }
  .pill {
    flex: 1;
    background: var(--color-surface);
  }
  .subjects {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-3);
  }
  .subjects > :global(li) {
    display: grid;
  }
  /* Tablet/desktop: 4 kolom; layar lebar membagi dua blok atas berdampingan. */
  @media (min-width: 768px) {
    .subjects {
      grid-template-columns: repeat(4, 1fr);
    }
    .actions {
      justify-content: center;
    }
    .pill {
      flex: 0 1 360px;
    }
  }
  :global([data-grade-band='lower']) .subjects :global(.subject) {
    min-height: 168px;
  }
</style>
