<script lang="ts">
  // Shared Art g1 "show me": tap a thing (or drag it to the box) and the box shows it + one sentence.
  import type { ToyHost } from '../../../../engine/types';
  import Badge from '../../../kit/Badge.svelte';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';

  type Item = { key: string; icon: string };
  let {
    text,
    locale,
    reduceMotion,
    onchange,
    sfx,
    celebrate,
    things,
    icon,
  }: ToyHost & { things: Item[]; icon: string } = $props();

  // svelte-ignore state_referenced_locally
  const tried = createTried(things.map((t) => t.key));
  let shown = $state<Item | null>(null);

  const word = (k: string) => text[k]?.[locale] ?? k;

  function show(key: string, target: string | null) {
    const item = things.find((t) => t.key === key);
    if (!item || target !== 'target') return; // dropped elsewhere: it goes back, no result
    shown = item;
    sfx.chime();
    const say = text[`${key}Say`];
    if (say) onchange(say);
    if (tried.mark(key)) celebrate();
  }
</script>

<Scene label={word('target')}>
  <Basket id="target" icon={shown?.icon ?? icon} label={word('target')} onsend={() => {}} />
  {#if shown}<Badge ok text={word(`${shown.key}Say`)} {reduceMotion} />{/if}
  <ul class="tray">
    {#each things as t (t.key)}
      <li>
        <Thing
          icon={t.icon}
          label={word(t.key)}
          tried={tried.has(t.key)}
          onpick={() => show(t.key, 'target')}
          ondrop={(target) => show(t.key, target)}
        />
      </li>
    {/each}
  </ul>
</Scene>

<style>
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
    min-width: 0;
  }
  /* some things are 2–4 emoji wide: smaller + wrap so a 360 px row never overflows */
  .tray :global(.icon) {
    font-size: 1.75rem;
    overflow-wrap: anywhere;
    text-align: center;
  }
</style>
