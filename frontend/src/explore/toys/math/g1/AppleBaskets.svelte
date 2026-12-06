<script lang="ts">
  // math.g1.u1.s2: put red and green apples in one basket and watch the sum grow (D-021).
  import { untrack } from 'svelte';
  import type { ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';
  import { pickApples } from './apple-baskets.logic';

  let { text, locale, rng, onchange, sfx, celebrate }: ToyHost = $props();

  const { red, green } = untrack(() => pickApples(rng));
  const apples = [
    ...Array.from({ length: red }, (_, i) => ({ id: `r${i}`, icon: '🍎', kind: 'red' as const })),
    ...Array.from({ length: green }, (_, i) => ({
      id: `g${i}`,
      icon: '🍏',
      kind: 'green' as const,
    })),
  ];
  const tried = createTried(apples.map((a) => a.id));
  let inBasket = $state<string[]>([]);

  const tray = $derived(apples.filter((a) => !inBasket.includes(a.id)));
  const word = (k: string) => text[k]?.[locale] ?? k;

  function put(id: string, target: string | null) {
    if (target !== 'basket' || inBasket.includes(id)) return;
    inBasket.push(id);
    sfx.tick();
    const r = inBasket.filter((x) => x.startsWith('r')).length;
    const g = inBasket.length - r;
    const sentence = `${r} 🍎 + ${g} 🍏 = ${r + g}`;
    onchange({ id: sentence, en: sentence });
    if (tried.mark(id)) celebrate();
  }
</script>

<Scene label={word('basket')}>
  <Basket id="basket" icon="🧺" label={word('basket')} onsend={() => {}}>
    <span class="in" aria-hidden="true">
      {#each inBasket as id (id)}{apples.find((a) => a.id === id)?.icon}{/each}
    </span>
  </Basket>
  <ul class="tray">
    {#each tray as a (a.id)}
      <li>
        <Thing
          icon={a.icon}
          label={word(a.kind)}
          onpick={() => put(a.id, 'basket')}
          ondrop={(target) => put(a.id, target)}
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
