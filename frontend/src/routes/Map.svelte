<script lang="ts">
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Button from '../components/ui/Button.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import Modal from '../components/ui/Modal.svelte';
  import PageBand from '../components/ui/PageBand.svelte';
  import { subjectEmoji } from '../components/ui/subjectArt';
  import { gameUnlocked } from '../engine/map';
  import { t, type MessageKey } from '../i18n';
  import { gameFor } from '../games/registry';
  import type { SubjectId } from '../services/types';
  import { profile } from '../stores/profile.svelte';
  import { MapView, mapSubjects } from './mapView.svelte';
  import NotFound from './NotFound.svelte';

  let { params = {} }: { params?: { subject?: string } } = $props();

  const subject = $derived(params.subject as SubjectId);
  const game = $derived(gameFor(subject));
  const me = $derived(profile.active);
  const map = new MapView();
  let showUnlock = $state(false);

  $effect(() => {
    if (me && mapSubjects.includes(subject)) void map.load(subject, me.grade, me.id);
  });
  const firstLocked = $derived(map.islands.findIndex((i) => i.locked));
  const unlocked = $derived(gameUnlocked(map.islands));
  const isNew = $derived(
    !!me && !!game && unlocked && !map.seenGames.includes(`${me.id}:${game.id}`),
  );
</script>

{#if !mapSubjects.includes(subject)}
  <NotFound />
{:else if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else}
  <PageBand
    headingId="h-map"
    backHref="#/home"
    backLabel={t('map.back')}
    title={`${t(`subject.${subject}` as MessageKey)} · ${t('start.gradeN', { n: String(me.grade) })}`}
    subtitle={t('map.intro')}
  />

  {#if map.state === 'loading'}
    <p role="status">{t('map.loading')}</p>
  {:else if map.state === 'subjectLocked'}
    <p><Icon name="lock" size={20} /> {t('map.subjectLocked')}</p>
    <Button onclick={() => (showUnlock = true)}>{t('map.unlock')}</Button>
  {:else if map.state === 'soon'}
    <p role="status">{t('map.soon')}</p>
  {:else}
    <div
      class="world"
      style:--sc="var(--subject-{subject})"
      style:--tint="var(--subject-{subject}-tint)"
    >
      <ul class="cards">
        {#each map.islands as island, i (island.id)}
          {#if !island.locked}
            {@const done = island.skills.filter((s) => s.status === 'done').length}
            <li>
              <a class="card island" href={`#/map/${subject}/island/${island.id}`}>
                <span class="art" aria-hidden="true">{subjectEmoji(subject)}</span>
                <span class="info">
                  <span class="title">
                    {t('map.island', { n: String(i + 1), title: loc(island.title) })}
                  </span>
                  <small>
                    {#if island.complete}<Icon name="check" size={16} />{/if}
                    {t('map.progress', { done: String(done), total: String(island.skills.length) })}
                  </small>
                </span>
                <span class="go"><Icon name="arrow-right" size={28} /></span>
              </a>
            </li>
          {/if}
        {/each}
        {#if game}
          <li>
            <a class="card games" class:lock={!unlocked} href={`#/map/${subject}/games`}>
              {#if isNew}
                <span class="badge"><Icon name="star" size={16} />{t('map.new')}</span>
              {/if}
              <span class="node">
                {#if unlocked}<span aria-hidden="true">{game.icon}</span>
                {:else}<Icon name="lock" size={26} />{/if}
              </span>
              <span class="info">
                <span class="title">{t('map.games')}</span>
                <small>{unlocked ? t('map.open') : t('map.gameLocked', { n: '1' })}</small>
              </span>
              <span class="go"><Icon name="arrow-right" size={28} /></span>
            </a>
          </li>
        {/if}
      </ul>

      {#if firstLocked >= 0}
        <section class="more" aria-labelledby="h-more">
          <h2 id="h-more">
            <Icon name="lock" size={28} />
            {t('map.more', { n: String(firstLocked + 1) })}
          </h2>
          <p>{t('map.moreBody')}</p>
          <div class="cta">
            <Button onclick={() => (showUnlock = true)}>{t('map.unlock')}</Button>
          </div>
        </section>
      {/if}
    </div>
  {/if}
  <nav class="actions" aria-label={t('map.nav')}>
    <a class="pill" href="#/home">{t('map.back')}</a>
    <a class="pill" href="#/report">{t('home.report')}</a>
  </nav>
  {#if showUnlock}
    <Modal title={t('map.unlockTitle')} onclose={() => (showUnlock = false)}>
      <p>{t('map.unlockBody')}</p>
    </Modal>
  {/if}
{/if}

<style>
  .cta :global(.btn) {
    width: 100%;
  }
  .actions {
    display: flex;
    gap: var(--space-3);
    margin: var(--space-5) 0 var(--space-4);
  }
  .pill {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: var(--tap-min);
    padding: 0 var(--space-4);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    text-decoration: none;
    box-shadow: 0 4px 0 var(--color-ink);
  }
  .pill:focus-visible,
  .card:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .world {
    display: grid;
    gap: var(--space-4);
    margin-top: var(--space-4);
  }
  .cards {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .card {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    box-sizing: border-box;
    height: 100%;
    min-height: 5.5rem;
    padding: var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--tint);
    color: var(--color-ink);
    text-decoration: none;
    box-shadow: 0 4px 0 var(--color-ink);
  }
  .card:active {
    transform: translateY(4px);
    box-shadow: none;
  }
  .island .art,
  .node {
    flex: none;
    box-sizing: border-box;
    width: 3.5rem;
    height: 3.5rem;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
  }
  .island .art {
    display: grid;
    place-items: center;
    background: var(--sc);
    font-size: 1.9rem;
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  }
  .node {
    display: grid;
    place-items: center;
    background: var(--color-surface);
    font-size: 1.75rem;
  }
  .games {
    background: var(--color-sunny);
  }
  .games.lock {
    border-style: dashed;
    background: var(--color-bg);
    color: var(--color-ink-soft);
    box-shadow: none;
  }
  .games.lock .node {
    border-style: dashed;
    background: transparent;
  }
  .info {
    display: grid;
    gap: var(--space-1);
    min-width: 0;
  }
  .title {
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    line-height: var(--leading-tight);
  }
  .info small {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    font: var(--weight-strong) var(--text-xs) var(--font-body);
  }
  .go {
    display: grid;
    margin-left: auto;
  }
  .badge {
    position: absolute;
    top: calc(-1 * var(--space-3));
    right: var(--space-3);
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: 2px var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-bubblegum);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-xs) var(--font-heading);
  }
  .more {
    padding: var(--space-4);
    border: 3px dashed var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-bg);
  }
  .more h2 {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0 0 var(--space-2);
    font-size: var(--text-lg);
  }
  .more p {
    margin: 0 0 var(--space-4);
  }
  @media (prefers-reduced-motion: no-preference) {
    .badge {
      animation: beckon 1.8s var(--ease-out) infinite;
    }
  }
  @keyframes beckon {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .card:active {
      transform: none;
    }
  }
  @media (min-width: 768px) {
    .actions {
      justify-content: center;
    }
    .pill {
      flex: 0 1 22.5rem;
    }
    .cards {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
