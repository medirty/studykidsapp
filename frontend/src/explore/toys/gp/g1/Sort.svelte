<script lang="ts">
  // Shared GP g1 sorter: put each card in basket "a" or "b". Wrong = it comes back + a gentle why.
  import type { ToyHost } from '../../../../engine/types';
  import Badge from '../../../kit/Badge.svelte';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';

  type Card = { key: string; icon: string; side: 'a' | 'b' };
  let {
    text,
    locale,
    reduceMotion,
    onchange,
    sfx,
    celebrate,
    cards,
    icons,
  }: ToyHost & { cards: Card[]; icons: { a: string; b: string } } = $props();

  // svelte-ignore state_referenced_locally
  const tried = createTried(cards.map((c) => c.key));
  let placed = $state<string[]>([]);
  let selected = $state<string | null>(null);
  let verdict = $state<{ ok: boolean; why: string } | null>(null);

  const tray = $derived(cards.filter((c) => !placed.includes(c.key)));
  const word = (k: string) => text[k]?.[locale] ?? k;

  function send(key: string, target: 'a' | 'b' | null) {
    selected = null;
    const card = cards.find((c) => c.key === key);
    if (!card || target === null) return; // dropped nowhere: it goes back, no result
    const ok = card.side === target;
    const why = text[`${key}Why`];
    verdict = { ok, why: word(`${key}Why`) };
    if (why) onchange(why);
    if (!ok) return sfx.soft();
    placed.push(key);
    sfx.chime();
    if (tried.mark(key)) celebrate();
  }
  const pick = (key: string) => (selected = selected === key ? null : key);
</script>

<Scene label={`${word('a')} / ${word('b')}`}>
  <div class="baskets">
    <Basket
      id="a"
      icon={icons.a}
      label={word('a')}
      armed={selected !== null}
      onsend={() => selected && send(selected, 'a')}
    />
    <Basket
      id="b"
      icon={icons.b}
      label={word('b')}
      armed={selected !== null}
      onsend={() => selected && send(selected, 'b')}
    />
  </div>
  {#if verdict}<Badge ok={verdict.ok} text={verdict.why} {reduceMotion} />{/if}
  <ul class="tray">
    {#each tray as c (c.key)}
      <li>
        <Thing
          icon={c.icon}
          label={word(c.key)}
          selected={selected === c.key}
          onpick={() => pick(c.key)}
          ondrop={(target) => send(c.key, target === 'a' || target === 'b' ? target : null)}
        />
      </li>
    {/each}
  </ul>
</Scene>

<style>
  .baskets,
  .tray {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .baskets {
    grid-template-columns: 1fr 1fr;
  }
  .tray {
    grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
  }
  .tray > li {
    display: grid;
  }
</style>
