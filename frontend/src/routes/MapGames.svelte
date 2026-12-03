<script lang="ts">
  import BackButton from '../components/ui/BackButton.svelte';
  import PageBand from '../components/ui/PageBand.svelte';
  import StopTile from '../components/ui/StopTile.svelte';
  import { gameUnlocked } from '../engine/map';
  import { gameFor } from '../games/registry';
  import { t, type MessageKey } from '../i18n';
  import type { SubjectId } from '../services/types';
  import { profile } from '../stores/profile.svelte';
  import { MapView, mapSubjects } from './mapView.svelte';
  import NotFound from './NotFound.svelte';

  let { params = {} }: { params?: { subject?: string } } = $props();

  const subject = $derived(params.subject as SubjectId);
  const game = $derived(gameFor(subject));
  const me = $derived(profile.active);
  const map = new MapView();

  $effect(() => {
    if (me && mapSubjects.includes(subject)) void map.load(subject, me.grade, me.id);
  });
  const unlocked = $derived(gameUnlocked(map.islands));
  const key = $derived(me && game ? `${me.id}:${game.id}` : '');
  const isNew = $derived(unlocked && !map.seenGames.includes(key));
</script>

{#if !mapSubjects.includes(subject) || !game}
  <NotFound />
{:else if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else}
  <PageBand
    headingId="h-games"
    backHref={`#/map/${subject}`}
    backLabel={t('map.title')}
    title={t('map.games')}
    subtitle={t('map.gamesIntro')}
  />
  {#if map.state === 'loading'}
    <p role="status">{t('map.loading')}</p>
  {:else if map.state !== 'ready'}
    <p role="status">{t(map.state === 'soon' ? 'map.soon' : 'map.subjectLocked')}</p>
  {:else}
    <div
      class="world"
      style:--sc="var(--subject-{subject})"
      style:--sct="var(--subject-{subject}-text)"
    >
      <ul class="tiles">
        <li>
          <StopTile
            status={unlocked ? 'open' : 'locked'}
            title={t(`game.${game.id}` as MessageKey)}
            glyph={unlocked ? game.icon : undefined}
            tag={unlocked ? undefined : t('map.gameLocked', { n: '1' })}
            badge={isNew ? t('map.new') : undefined}
            href={`#/game/${game.id}`}
            onclick={() => map.markSeen(key)}
          />
        </li>
      </ul>
    </div>
  {/if}
{/if}

<style>
  .world {
    margin-top: var(--space-5);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: var(--space-4) var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 768px) {
    .tiles {
      grid-template-columns: repeat(auto-fit, minmax(12rem, 15rem));
      justify-content: center;
      gap: var(--space-5) var(--space-4);
    }
  }
  .tiles > li {
    display: grid;
  }
</style>
