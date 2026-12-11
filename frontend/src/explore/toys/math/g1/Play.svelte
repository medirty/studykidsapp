<script lang="ts">
  // Shared body of the Math g1 add/subtract toys (D-021): thin per-skill wrappers give each its own chunk.
  // add: tap/drag things into the place. sub: tap/drag the leaving things to "away".
  import { untrack } from 'svelte';
  import type { Rng, ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';
  import { subSentence } from './play.logic';

  type Cfg = {
    mode: 'add' | 'sub';
    icons: { a: string; b: string; place: string; away?: string };
    pick: (rng: Rng) => { x: number; y: number };
    bridge?: boolean; // sub past 10: show "take down to 10 first"
  };
  let {
    text,
    locale,
    rng,
    onchange,
    sfx,
    celebrate,
    mode,
    icons,
    pick,
    bridge = false,
  }: ToyHost & Cfg = $props();

  // add: x of a + y of b come from the tray. sub: x things stay, y leave.
  const { x, y } = untrack(() => pick(rng));
  const adding = untrack(() => mode === 'add');
  const movers = Array.from({ length: adding ? x + y : y }, (_, i) => ({
    id: `m${i}`,
    icon: adding && i < x ? icons.a : icons.b,
    key: adding && i < x ? 'a' : 'b',
  }));
  const tried = createTried(movers.map((m) => m.id));
  let moved = $state<string[]>([]);

  const word = (k: string) => text[k]?.[locale] ?? k;
  const iconOf = (id: string) => movers.find((m) => m.id === id)?.icon;
  const tray = $derived(movers.filter((m) => !moved.includes(m.id)));
  // add: what was moved in. sub: what has not left yet.
  const here = $derived(mode === 'add' ? moved : tray.map((m) => m.id));
  const target = adding ? 'place' : 'away';

  function put(id: string, to: string | null) {
    if (to !== target || moved.includes(id)) return;
    moved.push(id);
    sfx.tick();
    const k = moved.length;
    const sentence =
      mode === 'add'
        ? `${moved.filter((m) => iconOf(m) === icons.a).length} ${icons.a} + ${
            moved.filter((m) => iconOf(m) === icons.b).length
          } ${icons.b} = ${k}`
        : subSentence(x + y, k, bridge);
    onchange({ id: sentence, en: sentence });
    if (tried.mark(id)) celebrate();
  }
</script>

<Scene label={word('place')}>
  <Basket id="place" icon={icons.place} label={word('place')} onsend={() => {}}>
    <span class="in" aria-hidden="true">
      {mode === 'sub' ? icons.a.repeat(x) : ''}{#each here as id (id)}{iconOf(id)}{/each}
    </span>
  </Basket>
  {#if mode === 'sub'}
    <Basket id="away" icon={icons.away ?? '👋'} label={word('away')} onsend={() => {}}>
      <span class="in" aria-hidden="true">
        {#each moved as id (id)}{iconOf(id)}{/each}
      </span>
    </Basket>
  {/if}
  <ul class="tray">
    {#each tray as m (m.id)}
      <li>
        <Thing
          icon={m.icon}
          label={word(m.key)}
          onpick={() => put(m.id, target)}
          ondrop={(to) => put(m.id, to)}
        />
      </li>
    {/each}
  </ul>
</Scene>

<style>
  .in {
    min-height: 2rem;
    font-size: 1.75rem;
    word-break: break-all;
  }
  .tray {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tray > li {
    display: grid;
  }
</style>
