<script lang="ts">
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Button from '../components/ui/Button.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import Modal from '../components/ui/Modal.svelte';
  import Stars from '../components/ui/Stars.svelte';
  import { subjectUrl } from '../components/ui/subjectArt';
  import { loadGradeIndex, loadUnit } from '../engine/content';
  import { buildMap, gameUnlocked, type MapIsland } from '../engine/map';
  import type { Unit } from '../engine/types';
  import { t, type MessageKey } from '../i18n';
  import { gameFor } from '../games/registry';
  import { api } from '../services/api';
  import type { SubjectId } from '../services/types';
  import { entitlement } from '../stores/entitlement.svelte';
  import { profile } from '../stores/profile.svelte';
  import NotFound from './NotFound.svelte';

  const subjectIds: string[] = [
    'math',
    'english',
    'science',
    'gp',
    'wellbeing',
    'art',
    'music',
    'computing',
  ];
  let { params = {} }: { params?: { subject?: string } } = $props();

  const subject = $derived(params.subject as SubjectId);
  const game = $derived(gameFor(subject));
  const gameName = $derived(game ? t(`game.${game.id}` as MessageKey) : '');
  const me = $derived(profile.active);
  type View = 'loading' | 'subjectLocked' | 'soon' | 'ready';
  let view = $state<View>('loading');
  let islands = $state<MapIsland[]>([]);
  let showUnlock = $state(false);
  let openId = $state<string | null>(null); // satu pulau terbuka sekali waktu
  let seenGames = $state<string[]>([]);

  async function load(s: SubjectId, grade: 1 | 2 | 3 | 4 | 5 | 6, profileId: string) {
    view = 'loading';
    const [pub] = await Promise.all([api.getPublicSettings(), entitlement.load()]);
    const full = entitlement.isFull;
    if (!full && !pub.demo.subjects.includes(s)) return (view = 'subjectLocked');
    const index = await loadGradeIndex(s, grade);
    if (!index) return (view = 'soon');
    const units: Record<string, Unit | null> = {};
    const limit = full ? index.units.length : entitlement.unitLimit;
    await Promise.all(
      index.units.slice(0, limit).map(async (u) => (units[u.id] = await loadUnit(u.id))),
    );
    const mastery = await api.listMastery(profileId);
    seenGames = (await api.getSetting('seenGames')) ?? [];
    islands = buildMap(index, units, mastery, { unitLimit: entitlement.unitLimit, full });
    view = 'ready';
  }

  $effect(() => {
    if (me && subjectIds.includes(subject)) void load(subject, me.grade, me.id);
  });
  const firstLocked = $derived(islands.findIndex((i) => i.locked));
  const unlocked = $derived(gameUnlocked(islands));
  const gameKey = $derived(me && game ? `${me.id}:${game.id}` : '');
  const isNew = $derived(unlocked && !seenGames.includes(gameKey));

  /** Penanda "Baru!" hilang begitu anak membuka mini game (navigasi tetap jalan). */
  async function markSeen() {
    if (!isNew) return;
    const next = [...seenGames, gameKey]; // array biasa: proxy $state tidak bisa dikloning IndexedDB
    seenGames = next;
    await api.setSetting('seenGames', next);
  }
</script>

{#if !subjectIds.includes(subject)}
  <NotFound />
{:else if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else}
  <section class="band" aria-labelledby="h-map">
    <BackButton href="#/home" label={t('map.back')} />
    <h1 id="h-map">
      {t(`subject.${subject}` as MessageKey)} · {t('start.gradeN', { n: String(me.grade) })}
    </h1>
    <p>{t('map.intro')}</p>
  </section>

  {#if view === 'loading'}
    <p role="status">{t('map.loading')}</p>
  {:else if view === 'subjectLocked'}
    <p><Icon name="lock" size={20} /> {t('map.subjectLocked')}</p>
    <Button onclick={() => (showUnlock = true)}>{t('map.unlock')}</Button>
  {:else if view === 'soon'}
    <p role="status">{t('map.soon')}</p>
  {:else}
    <div
      class="world"
      style:--sc="var(--subject-{subject})"
      style:--sct="var(--subject-{subject}-text)"
      style:--tint="var(--subject-{subject}-tint)"
    >
      <ul class="islands">
        {#each islands as island, i (island.id)}
          {#if !island.locked}
            {@const isOpen = openId === island.id}
            {@const done = island.skills.filter((s) => s.status === 'done').length}
            <li class="island" class:expanded={isOpen}>
              <h2>
                <button
                  type="button"
                  class="head"
                  aria-expanded={isOpen}
                  aria-controls={`p-${island.id}`}
                  onclick={() => (openId = isOpen ? null : island.id)}
                >
                  <img src={subjectUrl(subject)} alt="" width="56" height="56" />
                  <span class="info">
                    <span class="title">
                      {t('map.island', { n: String(i + 1), title: loc(island.title) })}
                    </span>
                    <small>
                      {#if island.complete}<Icon name="check" size={16} />{/if}
                      {t('map.progress', {
                        done: String(done),
                        total: String(island.skills.length),
                      })}
                    </small>
                  </span>
                  <span class="chev"><Icon name="chevron-down" size={28} /></span>
                </button>
              </h2>
              <div id={`p-${island.id}`}>
                {#if isOpen}
                  <ol class="tiles">
                    {#each island.skills as s (s.id)}
                      <li>
                        {#if s.status === 'locked'}
                          <div class="tile lock">
                            <span class="node"><Icon name="lock" size={26} /></span>
                            <span class="name">{loc(s.title)}</span>
                            <span class="tag">{t('ui.locked')}</span>
                          </div>
                        {:else}
                          <a
                            class="tile"
                            class:open={s.status === 'open'}
                            class:done={s.status === 'done'}
                            href={`#/${s.explore ? 'explore' : 'session'}/${s.id}`}
                          >
                            <span class="node">
                              <Icon name={s.status === 'done' ? 'check' : 'play'} size={28} />
                            </span>
                            <span class="name">{loc(s.title)}</span>
                            {#if s.status === 'done'}
                              <Stars value={s.stars} size={20} />
                            {:else}
                              <span class="tag go">{t('map.open')}</span>
                            {/if}
                          </a>
                        {/if}
                      </li>
                    {/each}
                  </ol>
                  {#if island.complete}
                    <p class="chest">
                      <Icon name="star" size={20} />
                      {t('map.chest', { n: String(i + 1) })}
                    </p>
                  {/if}
                {/if}
              </div>
            </li>
          {/if}
        {/each}
      </ul>

      {#if game}
        <section class="games" aria-labelledby="h-games">
          <h2 id="h-games">{t('map.games')}</h2>
          {#if unlocked}
            <a class="gamecard" href={`#/game/${game.id}`} onclick={markSeen}>
              <span class="node"><span aria-hidden="true">{game.icon}</span></span>
              <span class="info">
                <span class="title">{gameName}</span>
                <small>{t('map.open')}</small>
              </span>
              {#if isNew}
                <span class="badge"><Icon name="star" size={16} />{t('map.new')}</span>
              {/if}
            </a>
          {:else}
            <div class="gamecard lock">
              <span class="node"><Icon name="lock" size={26} /></span>
              <span class="info">
                <span class="title">{gameName}</span>
                <small>{t('map.gameLocked', { n: '1' })}</small>
              </span>
            </div>
          {/if}
        </section>
      {/if}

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
  .band {
    display: grid;
    justify-items: start;
    gap: var(--space-2);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  .band h1,
  .band p {
    margin: 0;
  }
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
  .pill:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .world {
    display: grid;
    gap: var(--space-4);
    margin-top: var(--space-4);
  }
  .islands,
  .tiles {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .islands {
    display: grid;
    gap: var(--space-3);
    align-items: start;
  }
  .island {
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--tint);
    color: var(--color-ink);
    box-shadow: 0 4px 0 var(--color-ink);
  }
  h2 {
    margin: 0;
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    min-height: 5.5rem;
    padding: var(--space-3);
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .head:focus-visible {
    outline: var(--focus-ring);
    outline-offset: calc(-1 * var(--focus-offset));
  }
  .head img {
    flex: none;
    padding: 6px;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--sc);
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
  .chev {
    display: grid;
    margin-left: auto;
    transition: transform var(--duration-base) var(--ease-out);
  }
  [aria-expanded='true'] .chev {
    transform: rotate(180deg);
  }

  .island > div {
    padding: 0 var(--space-3);
  }
  .island > div:has(.tiles) {
    padding-bottom: var(--space-4);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
    gap: var(--space-3);
  }
  .tiles > li {
    display: grid; /* kotak selebar baris: tinggi sama walau nama beda panjang */
  }
  .tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-1);
    box-sizing: border-box;
    min-height: 9.5rem;
    padding: var(--space-3) var(--space-2);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    text-align: center;
    text-decoration: none;
  }
  a.tile.open {
    box-shadow: 0 4px 0 var(--color-ink);
  }
  a.tile:active {
    transform: translateY(4px);
    box-shadow: none;
  }
  a.tile:focus-visible,
  .gamecard:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .lock {
    border-style: dashed;
    background: var(--color-bg);
    color: var(--color-ink-soft);
  }
  .node {
    flex: none;
    display: grid;
    place-items: center;
    width: 3.5rem;
    height: 3.5rem;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    font-size: 1.75rem;
  }
  .open .node {
    background: var(--sc);
    color: var(--sct);
  }
  .open .node :global(path) {
    fill: currentcolor;
  }
  .done .node {
    background: var(--color-success);
  }
  .lock .node {
    border-style: dashed;
    background: transparent;
  }
  .name {
    font: var(--weight-heading) var(--text-sm) var(--font-heading);
    line-height: var(--leading-tight);
    text-wrap: balance;
  }
  .tag {
    font-size: var(--text-xs);
    font-weight: var(--weight-strong);
  }
  .tag.go {
    padding: 2px var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-sunny);
  }
  .chest {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    margin: var(--space-3) 0 0;
    font-weight: var(--weight-strong);
    text-align: center;
  }
  .games h2 {
    margin-bottom: var(--space-2);
    font-size: var(--text-lg);
  }
  .gamecard {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 5.5rem;
    padding: var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-sunny);
    color: var(--color-ink);
    text-decoration: none;
    box-shadow: 0 4px 0 var(--color-ink);
  }
  .gamecard.lock {
    border-style: dashed;
    background: var(--color-bg);
    color: var(--color-ink-soft);
    box-shadow: none;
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
    margin-bottom: var(--space-2);
    font-size: var(--text-lg);
  }
  .more p {
    margin: 0 0 var(--space-4);
  }
  /* Satu momen bergerak: lencana "Baru!" berdenyut pelan. */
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
    a.tile:active {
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
    .islands {
      grid-template-columns: repeat(2, 1fr);
    }
    .island.expanded {
      grid-column: 1 / -1;
    }
  }
</style>
