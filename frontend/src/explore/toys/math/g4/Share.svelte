<script lang="ts">
  // Shared body of the Math g4 sharing toys (D-021): `d` baskets. Tap a round = every basket gets the
  // same amount; the sentence only counts what was handed out ("6 ÷ 3 = 2").
  import { untrack } from 'svelte';
  import type { Rng, ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';

  type Cfg = {
    icons: { item: string; ten: string; place: string };
    pick: (rng: Rng) => { d: number; rounds: number[] };
  };
  let { text, locale, rng, onchange, sfx, celebrate, icons, pick }: ToyHost & Cfg = $props();

  const BREAK = '​'; // lets a long row of things wrap inside the button
  const { d, rounds } = untrack(() => pick(rng));
  const ids = rounds.map((_, i) => `r${i}`);
  const tried = createTried(ids);
  let given = $state<string[]>([]);

  const word = (k: string) => text[k]?.[locale] ?? k;
  const iconOf = (v: number) => (v === 10 ? icons.ten : icons.item);
  const each = $derived(given.reduce((s, id) => s + rounds[ids.indexOf(id)]!, 0));
  const inBasket = $derived(given.map((id) => iconOf(rounds[ids.indexOf(id)]!)).join(''));

  function give(id: string, to: string | null) {
    if (to !== 'place' || given.includes(id)) return;
    given = [...given, id];
    sfx.tick();
    const sentence = `${each * d} ÷ ${d} = ${each}`;
    onchange({ id: sentence, en: sentence });
    if (tried.mark(id)) celebrate();
  }
</script>

<Scene label={word('place')}>
  <Basket id="place" icon={icons.place} label={word('place')} onsend={() => {}}>
    <span class="in" aria-hidden="true">
      {Array(d)
        .fill(inBasket || '·')
        .join(' | ')}
    </span>
  </Basket>
  <ul class="tray">
    {#each ids.filter((id) => !given.includes(id)) as id (id)}
      <li>
        <Thing
          icon={Array(d)
            .fill(iconOf(rounds[ids.indexOf(id)]!))
            .join(BREAK)}
          label={word('group')}
          onpick={() => give(id, 'place')}
          ondrop={(to) => give(id, to)}
        />
      </li>
    {/each}
  </ul>
</Scene>

<style>
  .in {
    min-height: 2rem;
    font-size: 1.5rem;
    word-break: break-all;
  }
  .tray {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tray > li {
    display: grid;
    flex: 1 1 8rem;
    max-width: 14rem;
  }
</style>
