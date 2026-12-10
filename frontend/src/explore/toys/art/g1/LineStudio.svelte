<script lang="ts">
  // art.g1.u2.s1: choose a pen, draw its line on the paper. Trying all five kinds = confetti.
  import type { ToyHost } from '../../../../engine/types';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';

  let { text, locale, onchange, sfx, celebrate }: ToyHost = $props();

  const MAX = 6;
  const pens = [
    { key: 'horizontal', icon: '➖', d: 'M6 14H194' },
    { key: 'vertical', icon: '❙', d: 'M100 2V26' },
    { key: 'wavy', icon: '〰️', d: 'M6 14q12-14 24 0t24 0 24 0 24 0 24 0 24 0 24 0 16 0' },
    {
      key: 'zigzag',
      icon: '⚡',
      d: 'M6 22 22 6 38 22 54 6 70 22 86 6 102 22 118 6 134 22 150 6 166 22 182 6 194 16',
    },
    {
      key: 'curly',
      icon: '➰',
      d: 'M6 14c10-14 20 14 30 0s20 14 30 0 20 14 30 0 20 14 30 0 20 14 30 0',
    },
  ];
  const tried = createTried(pens.map((p) => p.key));
  let stripes = $state<{ n: number; d: string }[]>([]);
  let count = 0;

  const word = (k: string) => text[k]?.[locale] ?? k;

  function draw(key: string, target: string | null) {
    const pen = pens.find((p) => p.key === key);
    if (!pen || target === null || target !== 'paper') return;
    stripes = [...stripes.slice(-(MAX - 1)), { n: count++, d: pen.d }];
    sfx.tick();
    const say = text[`${key}Say`];
    if (say) onchange(say);
    if (tried.mark(key)) celebrate();
  }
</script>

<Scene label={word('paper')}>
  <Basket id="paper" icon="🗒️" label={word('paper')} onsend={() => {}}>
    <span class="sheet">
      {#each stripes as s (s.n)}
        <svg class="stripe" viewBox="0 0 200 28" aria-hidden="true" focusable="false">
          <path
            d={s.d}
            fill="none"
            stroke="currentColor"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      {/each}
    </span>
  </Basket>
  <ul class="pens">
    {#each pens as p (p.key)}
      <li>
        <Thing
          icon={p.icon}
          label={word(p.key)}
          tried={tried.has(p.key)}
          onpick={() => draw(p.key, 'paper')}
          ondrop={(target) => draw(p.key, target)}
        />
      </li>
    {/each}
  </ul>
</Scene>

<style>
  .sheet {
    display: grid;
    gap: var(--space-1);
    width: 100%;
    min-height: 3rem;
    color: var(--color-ink);
  }
  .stripe {
    width: 100%;
    height: 1.75rem;
  }
  .pens {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pens > li {
    display: grid;
  }
</style>
