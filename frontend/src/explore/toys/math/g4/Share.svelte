<script lang="ts">
  // Shared body of the Math g4–g6 sharing toys (D-021, T3.38d). The whole pile (the total) shows
  // first; each tapped round hands the same amount to each of the `d` shares and the pile shrinks.
  // Sentences: "12 − 3 = 9" per round, "12 ÷ 3 = 4" (tens first: "42 ÷ 3 = 10 + 4 = 14") at the end.
  import { untrack } from 'svelte';
  import type { Rng, ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';
  import { divSentence } from './g4.logic';

  type Cfg = {
    icons: { item: string; ten: string; place: string };
    pick: (rng: Rng) => { d: number; rounds: number[] };
  };
  let { text, locale, rng, onchange, sfx, celebrate, icons, pick }: ToyHost & Cfg = $props();

  const BREAK = '​'; // lets a long row of things wrap inside the button
  const { d, rounds } = untrack(() => pick(rng));
  const ids = rounds.map((_, i) => `r${i}`);
  const total = d * rounds.reduce((s, v) => s + v, 0);
  const tried = createTried(ids);
  let given = $state<string[]>([]);

  const word = (k: string) => text[k]?.[locale] ?? k;
  const valueOf = (id: string) => rounds[ids.indexOf(id)]!;
  const iconOf = (v: number) => (v === 10 ? icons.ten : icons.item);
  const each = $derived(given.reduce((s, id) => s + valueOf(id), 0));
  const left = $derived(total - each * d);
  const inShare = $derived(given.map((id) => iconOf(valueOf(id))).join(BREAK));

  function give(id: string, to: string | null) {
    if (to !== 'place' || given.includes(id)) return;
    const before = left;
    given = [...given, id];
    sfx.tick();
    const sentence = left ? `${before} − ${before - left} = ${left}` : divSentence(total, d);
    onchange({ id: sentence, en: sentence });
    if (tried.mark(id)) celebrate();
  }
</script>

<Scene label={word('place')}>
  <div class="pile">
    <p class="count">
      <span aria-hidden="true">{icons.item}</span> <span class="left">{left}</span>
    </p>
    <ul class="tray">
      {#each ids.filter((id) => !given.includes(id)) as id (id)}
        <li>
          <Thing
            icon={Array(d)
              .fill(iconOf(valueOf(id)))
              .join(BREAK)}
            label={word('group')}
            onpick={() => give(id, 'place')}
            ondrop={(to) => give(id, to)}
          />
        </li>
      {/each}
    </ul>
  </div>
  <Basket id="place" icon={icons.place} label={word('place')} onsend={() => {}}>
    <span class="shares">
      {#each Array.from({ length: d }, (_, i) => i) as i (i)}
        <span class="share">
          <span class="in" aria-hidden="true">{inShare}</span>
          <span class="n">{each}</span>
        </span>
      {/each}
    </span>
  </Basket>
</Scene>

<style>
  .pile {
    display: grid;
    gap: var(--space-3);
    padding: var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-bg);
  }
  .count {
    margin: 0;
    font-size: var(--text-2xl);
    font-weight: var(--weight-heading);
    line-height: 1.1;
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
  .shares {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    width: 100%;
  }
  .share {
    display: grid;
    flex: 1 1 5rem;
    align-content: space-between;
    justify-items: center;
    gap: var(--space-1);
    min-height: 5rem;
    padding: var(--space-2);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
  }
  .in {
    font-size: 1.5rem;
    overflow-wrap: anywhere;
    text-align: center;
  }
  .n {
    font-size: var(--text-lg);
    font-weight: var(--weight-heading);
  }
</style>
