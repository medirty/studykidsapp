<script lang="ts">
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Kiko from '../components/ui/Kiko.svelte';
  import ProgressBar from '../components/ui/ProgressBar.svelte';
  import { loadUnit } from '../engine/content';
  import { MIN_ATTEMPTS } from '../engine/mastery';
  import { buildReport, type Report, type ReportSkill } from '../engine/report';
  import { t } from '../i18n';
  import { api } from '../services/api';
  import { profile } from '../stores/profile.svelte';

  const me = $derived(profile.active);
  let report = $state<Report | null>(null);
  let titles = $state<Record<string, string>>({});

  async function load(profileId: string) {
    const r = buildReport(await api.listMastery(profileId), new Date());
    const found: Record<string, string> = {};
    for (const s of [...r.strengths, ...r.practice]) {
      const unit = await loadUnit(s.skillId.split('.').slice(0, 3).join('.'));
      const skill = unit?.skills.find((k) => k.id === s.skillId);
      if (skill) found[s.skillId] = loc(skill.title);
    }
    titles = found;
    report = r;
  }
  $effect(() => {
    if (me) void load(me.id);
  });
  // Skill whose unit is not bundled (locked) has no title: skip it rather than show an id.
  const shown = (list: ReportSkill[]) => list.filter((s) => titles[s.skillId]);
</script>

{#if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else}
  {#if !report || report.enough}
    <BackButton href="#/home" label={t('map.back')} />
  {/if}
  {#if !report}
    <p role="status">{t('map.loading')}</p>
  {:else if !report.enough}
    <section class="panel ok" aria-labelledby="h-rep">
      <Kiko mood="semangat" size={120} />
      <h1 id="h-rep">{t('report.notEnough')}</h1>
      <p>{t('report.notEnoughHint', { n: String(MIN_ATTEMPTS - report.progress) })}</p>
      <p class="badge">
        {t('report.count', { n: String(report.progress), max: String(MIN_ATTEMPTS) })}
      </p>
      <ProgressBar
        value={report.progress}
        max={MIN_ATTEMPTS}
        label={t('report.count', { n: String(report.progress), max: String(MIN_ATTEMPTS) })}
      />
    </section>
    <div class="bottom-bar">
      <BackButton href="#/home" label={t('map.back')} />
      <a class="cta" href="#/home">{t('report.start')}</a>
    </div>
  {:else}
    <section class="panel ok">
      <Kiko mood="senang" size={120} />
      <h1>{t('report.title', { name: me.nickname })}</h1>
    </section>
    {#each [{ key: 'strong', list: shown(report.strengths) }, { key: 'practice', list: shown(report.practice) }] as group (group.key)}
      {#if group.list.length}
        <section class="card" aria-labelledby={`h-${group.key}`}>
          <h2 id={`h-${group.key}`}>{t(`report.${group.key}` as 'report.strong')}</h2>
          <ul>
            {#each group.list as s (s.skillId)}
              <li>
                <div class="head">
                  <span>{titles[s.skillId]}</span>
                  <strong>{s.mastery}</strong>
                </div>
                <ProgressBar value={s.mastery} label={`${titles[s.skillId]}: ${s.mastery}/100`} />
                {#if group.key === 'practice'}
                  <a class="cta" href={`#/session/${s.skillId}`}>{t('report.practiceNow')}</a>
                {/if}
              </li>
            {/each}
          </ul>
        </section>
      {/if}
    {/each}
  {/if}
{/if}

<style>
  .panel,
  .card {
    display: grid;
    gap: var(--space-3);
    justify-items: center;
    margin: var(--space-4) 0;
    padding: var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    color: var(--color-ink);
    text-align: center;
  }
  .panel.ok {
    background: var(--color-teal);
  }
  .card {
    justify-items: stretch;
    text-align: start;
  }
  ul {
    list-style: none;
    padding: 0;
    display: grid;
    gap: var(--space-4);
  }
  @media (min-width: 820px) {
    ul {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  .head {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-2);
  }
  .badge {
    margin: 0;
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-sunny);
    font-weight: var(--weight-strong);
  }
  .panel > :global(.bar) {
    width: 100%;
  }
  /* Aksi di jangkauan jempol: bar menempel di bawah (sama dengan Sesi). */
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
    margin-top: 0;
    padding-inline: var(--space-3);
    white-space: nowrap;
  }
  @media (min-width: 768px) {
    .bottom-bar {
      justify-content: center;
    }
    .bottom-bar > :global(*) {
      flex: 0 1 22.5rem;
    }
  }
  .cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: var(--tap-min);
    margin-top: var(--space-3);
    padding: 0 var(--space-5);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-primary);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    text-decoration: none;
  }
</style>
