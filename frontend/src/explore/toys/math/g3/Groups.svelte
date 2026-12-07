<script lang="ts">
  // Shared body of the Math g3 multiplication toys (D-021): `b` plates of `a` things each. Tap/drag a
  // plate into the place; the sentence only counts the plates already there ("3 × 4 = 12").
  import { untrack } from 'svelte';
  import type { Rng, ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';

  type Cfg = {
    icons: { item: string; place: string };
    pick: (rng: Rng) => { a: number; b: number }; // b plates of a things
  };
  let { text, locale, rng, onchange, sfx, celebrate, icons, pick }: ToyHost & Cfg = $props();

  const BREAK = '​'; // lets a long row of things wrap inside the button
  const { a, b } = untrack(() => pick(rng));
  const plates = Array.from({ length: b }, (_, i) => `p${i}`);
  const tried = createTried(plates);
  let placed = $state(0);

  const word = (k: string) => text[k]?.[locale] ?? k;
  const tray = $derived(plates.slice(placed));

  function put(id: string, to: string | null) {
    if (to !== 'place' || !tray.includes(id)) return;
    placed += 1;
    sfx.tick();
    const sentence = `${placed} × ${a} = ${placed * a}`;
    onchange({ id: sentence, en: sentence });
    if (tried.mark(id)) celebrate();
  }
</script>

<Scene label={word('place')}>
  <Basket id="place" icon={icons.place} label={word('place')} onsend={() => {}}>
    <span class="in" aria-hidden="true">{Array(placed).fill(icons.item.repeat(a)).join(' ')}</span>
  </Basket>
  <ul class="tray">
    {#each tray as id (id)}
      <li>
        <Thing
          icon={Array(a).fill(icons.item).join(BREAK)}
          label={word('group')}
          onpick={() => put(id, 'place')}
          ondrop={(to) => put(id, to)}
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
