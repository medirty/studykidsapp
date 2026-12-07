<script lang="ts">
  // Shared body of the Math g2 add/subtract toys (D-021): tens and ones blocks. The place always shows
  // its number as tens + ones, so 13 ones turn into 1 ten (carry) and a ten gives ones back (borrow).
  // add: tap/drag the blocks of both numbers into the place. sub: tap/drag the blocks to take away.
  import { untrack } from 'svelte';
  import type { Rng, ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';
  import { blocksOf } from './blocks.logic';

  type Cfg = {
    mode: 'add' | 'sub';
    icons: { ten: string; one: string; place: string; away?: string };
    // add: the two numbers; sub: [start, amount taken away]
    pick: (rng: Rng) => [number, number];
  };
  let { text, locale, rng, onchange, sfx, celebrate, mode, icons, pick }: ToyHost & Cfg = $props();

  const [n1, n2] = untrack(() => pick(rng));
  const adding = untrack(() => mode === 'add');
  const part = (id: string, n: number, kind: 'ten' | 'one', count: number) =>
    Array.from({ length: count }, (_, i) => ({ id: `${id}${kind}${i}`, kind, value: n }));
  const unit = (id: string, n: number) => {
    const { tens, ones } = blocksOf(n);
    return [...part(id, 10, 'ten', tens), ...part(id, 1, 'one', ones)];
  };
  const movers = untrack(() => (adding ? [...unit('a', n1), ...unit('b', n2)] : unit('y', n2)));
  const total = adding ? n1 + n2 : n1;
  const tried = createTried(movers.map((m) => m.id));
  let moved = $state<string[]>([]);

  const word = (k: string) => text[k]?.[locale] ?? k;
  const tray = $derived(movers.filter((m) => !moved.includes(m.id)));
  const amount = $derived(
    moved.reduce((sum, id) => sum + (movers.find((m) => m.id === id)?.value ?? 0), 0),
  );
  const shown = $derived(blocksOf(adding ? amount : n1 - amount));
  const gone = $derived(blocksOf(amount));
  const target = adding ? 'place' : 'away';
  const row = (b: { tens: number; ones: number }) =>
    icons.ten.repeat(b.tens) + icons.one.repeat(b.ones);

  function put(id: string, to: string | null) {
    if (to !== target || moved.includes(id)) return;
    moved.push(id);
    sfx.tick();
    // add: only what is placed so far, the full sum once everything is in (never the remainder)
    const sentence = !adding
      ? `${n1} − ${amount} = ${n1 - amount}`
      : moved.length < movers.length
        ? `${amount}`
        : `${n1} + ${n2} = ${total}`;
    onchange({ id: sentence, en: sentence });
    if (tried.mark(id)) celebrate();
  }
</script>

<Scene label={word('place')}>
  <Basket id="place" icon={icons.place} label={word('place')} onsend={() => {}}>
    <span class="in" aria-hidden="true">{row(shown)}</span>
  </Basket>
  {#if !adding}
    <Basket id="away" icon={icons.away ?? '👋'} label={word('away')} onsend={() => {}}>
      <span class="in" aria-hidden="true">{row(gone)}</span>
    </Basket>
  {/if}
  <ul class="tray">
    {#each tray as m (m.id)}
      <li>
        <Thing
          icon={m.kind === 'ten' ? icons.ten : icons.one}
          label={word(m.kind)}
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
