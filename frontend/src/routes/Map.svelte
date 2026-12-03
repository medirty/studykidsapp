<script lang="ts">
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Button from '../components/ui/Button.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import Modal from '../components/ui/Modal.svelte';
  import Stars from '../components/ui/Stars.svelte';
  import { subjectUrl } from '../components/ui/subjectArt';
  import { loadGradeIndex, loadUnit } from '../engine/content';
  import { buildMap, type MapIsland } from '../engine/map';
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
    islands = buildMap(index, units, mastery, { unitLimit: entitlement.unitLimit, full });
    view = 'ready';
  }

  $effect(() => {
    if (me && subjectIds.includes(subject)) void load(subject, me.grade, me.id);
  });
  const firstLocked = $derived(islands.findIndex((i) => i.locked));
  const lastOpen = $derived(islands.findLastIndex((i) => !i.locked));

  // Jalur berkelok: pemberhentian bergeser kiri/kanan bergantian; kurvanya digambar SVG di belakang.
  const SWING = [-1, 1];
  const ROW = 100; // tinggi satu baris (unit viewBox); pusat node di y = 38.2 (3,25rem dari 8,5rem)
  const swing = (i: number) => SWING[i % SWING.length]!;
  const nodeX = (i: number) => 50 + 24 * swing(i);
  function trailPath(n: number): string {
    const pt = (i: number) => `${nodeX(i)} ${i * ROW + 38.2}`;
    let d = `M${pt(0)}`;
    for (let i = 1; i < n; i++) {
      const mid = (i - 0.5) * ROW + 38.2;
      d += ` C${nodeX(i - 1)} ${mid} ${nodeX(i)} ${mid} ${pt(i)}`;
    }
    return d;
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
      {#each islands as island, i (island.id)}
        {#if !island.locked}
          {@const withGame = game && i === lastOpen}
          {@const rows = island.skills.length + (withGame ? 1 : 0)}
          <section class="island" aria-labelledby={`h-${island.id}`}>
            <h2 id={`h-${island.id}`}>
              <img src={subjectUrl(subject)} alt="" width="44" height="44" />
              {t('map.island', { n: String(i + 1), title: loc(island.title) })}
            </h2>
            <ol class="trail">
              <svg
                class="path"
                viewBox={`0 0 100 ${rows * ROW}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d={trailPath(rows)} />
              </svg>
              {#each island.skills as s, k (s.id)}
                <li style:--x={swing(k)} class:right={swing(k) > 0}>
                  {#if s.status === 'locked'}
                    <div class="stop lock">
                      <span class="node"><Icon name="lock" size={32} /></span>
                      <span class="label">
                        <span class="name">{loc(s.title)}</span>
                        <span class="tag">{t('ui.locked')}</span>
                      </span>
                    </div>
                  {:else}
                    <a
                      class="stop"
                      class:open={s.status === 'open'}
                      class:done={s.status === 'done'}
                      href={`#/${s.explore ? 'explore' : 'session'}/${s.id}`}
                    >
                      <span class="node">
                        <Icon name={s.status === 'done' ? 'check' : 'play'} size={36} />
                      </span>
                      <span class="label">
                        <span class="name">{loc(s.title)}</span>
                        {#if s.status === 'done'}
                          <Stars value={s.stars} size={22} />
                        {:else}
                          <span class="tag go">{t('map.open')}</span>
                        {/if}
                      </span>
                    </a>
                  {/if}
                </li>
              {/each}
              {#if withGame && game}
                <li
                  style:--x={swing(island.skills.length)}
                  class:right={swing(island.skills.length) > 0}
                >
                  <a class="stop game open" href={`#/game/${game.id}`}>
                    <span class="node"><span aria-hidden="true">{game.icon}</span></span>
                    <span class="label">
                      <span class="name">{gameName}</span>
                      <span class="tag go">{t('map.gameReady')}</span>
                    </span>
                  </a>
                </li>
              {/if}
            </ol>
            {#if island.complete}
              <p class="chest">
                <Icon name="star" size={20} />
                {t('map.chest', { n: String(i + 1) })}
              </p>
            {/if}
          </section>
        {/if}
      {/each}
      {#if firstLocked >= 0}
        <section class="island more" aria-labelledby="h-more">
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
  .island {
    padding: var(--space-4) var(--space-3) var(--space-5);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--tint);
    color: var(--color-ink);
  }
  .island h2 {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin: 0 0 var(--space-4);
    font-size: var(--text-lg);
    line-height: var(--leading-tight);
  }
  .island h2 img {
    flex: none;
    padding: 5px;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--sc);
  }
  .more {
    border-style: dashed;
    background: var(--color-bg);
  }
  .more h2 {
    margin-bottom: var(--space-2);
  }
  .more p {
    margin: 0 0 var(--space-4);
  }
  .trail {
    position: relative;
    max-width: 30rem;
    margin: 0 auto;
    padding: 0;
    list-style: none;
  }
  .path {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .path path {
    fill: none;
    stroke: var(--color-ink-soft);
    stroke-width: 5;
    stroke-linecap: round;
    stroke-dasharray: 1 14;
    vector-effect: non-scaling-stroke;
  }
  .trail > li {
    position: relative;
    display: flex;
    justify-content: center;
    height: 8.5rem;
    padding-top: var(--space-2);
  }
  .stop {
    position: relative;
    left: calc(var(--x) * 24%); /* % = lebar li; sejajar dengan titik kurva SVG */
    width: 5.5rem;
    color: var(--color-ink);
    text-decoration: none;
  }
  .node {
    display: grid;
    place-items: center;
    width: 5.5rem;
    height: 5.5rem;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    box-shadow: 0 5px 0 var(--color-ink);
    transition:
      transform var(--duration-fast) var(--ease-out),
      box-shadow var(--duration-fast) var(--ease-out);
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
  a.stop:active .node {
    transform: translateY(5px);
    box-shadow: none;
  }
  a.stop:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
    border-radius: var(--radius-md);
  }
  .lock {
    color: var(--color-ink-soft);
  }
  .lock .node {
    border-style: dashed;
    background: var(--color-bg);
    box-shadow: none;
  }
  .game .node {
    font-size: 2.25rem;
  }
  /* Label di samping node, di sisi yang lapang (node kiri → label kanan, dan sebaliknya). */
  .label {
    position: absolute;
    top: 2.75rem;
    left: calc(100% + var(--space-3));
    transform: translateY(-50%);
    display: grid;
    justify-items: start;
    gap: var(--space-1);
    width: max-content;
    max-width: min(10.5rem, 40vw);
    text-align: left;
  }
  .right .label {
    left: auto;
    right: calc(100% + var(--space-3));
    justify-items: end;
    text-align: right;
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
  /* Satu momen bergerak: node yang siap dimainkan naik-turun pelan. */
  @media (prefers-reduced-motion: no-preference) {
    .trail .open .node {
      animation: beckon 2.4s var(--ease-out) infinite;
    }
  }
  @keyframes beckon {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-6px);
    }
  }
  @media (min-width: 768px) {
    .actions {
      justify-content: center;
    }
    .pill {
      flex: 0 1 22.5rem;
    }
    .world {
      grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
      align-items: start;
    }
    .more {
      grid-column: 1 / -1;
    }
  }
</style>
