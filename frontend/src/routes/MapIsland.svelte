<script lang="ts">
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import PageBand from '../components/ui/PageBand.svelte';
  import StopTile from '../components/ui/StopTile.svelte';
  import { t, type MessageKey } from '../i18n';
  import type { SubjectId } from '../services/types';
  import { profile } from '../stores/profile.svelte';
  import { MapView, mapSubjects } from './mapView.svelte';
  import NotFound from './NotFound.svelte';

  let { params = {} }: { params?: { subject?: string; unit?: string } } = $props();

  const subject = $derived(params.subject as SubjectId);
  const me = $derived(profile.active);
  const map = new MapView();

  $effect(() => {
    if (me && mapSubjects.includes(subject)) void map.load(subject, me.grade, me.id);
  });
  const at = $derived(map.islands.findIndex((i) => i.id === params.unit));
  const island = $derived(map.islands[at]);
  const mapHref = $derived(`#/map/${subject}`);
</script>

{#if !mapSubjects.includes(subject)}
  <NotFound />
{:else if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else if map.state === 'loading'}
  <p role="status">{t('map.loading')}</p>
{:else if map.state !== 'ready' || !island}
  <PageBand
    headingId="h-island"
    backHref={mapHref}
    backLabel={t('map.title')}
    title={t(`subject.${subject}` as MessageKey)}
  />
  <p role="status">{t(map.state === 'soon' ? 'map.soon' : 'map.subjectLocked')}</p>
{:else}
  <PageBand
    headingId="h-island"
    backHref={mapHref}
    backLabel={t('map.title')}
    title={t('map.island', { n: String(at + 1), title: loc(island.title) })}
    subtitle={island.locked
      ? undefined
      : t('map.progress', {
          done: String(island.skills.filter((s) => s.status === 'done').length),
          total: String(island.skills.length),
        })}
  />
  <div
    class="world"
    style:--sc="var(--subject-{subject})"
    style:--sct="var(--subject-{subject}-text)"
  >
    {#if island.locked}
      <p><Icon name="lock" size={20} /> {t('map.moreBody')}</p>
    {:else}
      <ol class="tiles">
        {#each island.skills as s (s.id)}
          <li>
            <StopTile
              status={s.status}
              title={loc(s.title)}
              stars={s.stars}
              def={map.icons[s.icon ?? '']}
              href={`#/${s.explore ? 'explore' : 'session'}/${s.id}`}
            />
          </li>
        {/each}
      </ol>
      {#if island.complete}
        <p class="chest">
          <Icon name="star" size={20} />
          {t('map.chest', { n: String(at + 1) })}
        </p>
      {/if}
    {/if}
  </div>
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
  /* Ponsel 2 kolom: ubin ganjil terakhir ditengah, lebar sama (bukan yatim di kiri). */
  @media (max-width: 767px) {
    .tiles > li:last-child:nth-child(odd) {
      grid-column: 1 / -1;
      justify-self: center;
      width: calc(50% - var(--space-3) / 2);
    }
  }
  .chest {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    margin: var(--space-5) 0 0;
    font-weight: var(--weight-strong);
    text-align: center;
  }
</style>
