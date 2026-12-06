<script lang="ts">
  // gp.g1.u1.s3: sort habits into "Hemat" (saves) or "Boros" (wastes). Wrong = it comes back + a gentle why.
  import type { ToyHost } from '../../../../engine/types';
  import Badge from '../../../kit/Badge.svelte';
  import Basket from '../../../kit/Basket.svelte';
  import Scene from '../../../kit/Scene.svelte';
  import Thing from '../../../kit/Thing.svelte';
  import { createTried } from '../../../kit/tried';

  let { text, locale, reduceMotion, onchange, sfx, celebrate }: ToyHost = $props();

  const habits = [
    { key: 'tapOff', icon: '🪥', saves: true },
    { key: 'tapOn', icon: '🚰', saves: false },
    { key: 'lampOff', icon: '💡', saves: true },
    { key: 'tvOn', icon: '📺', saves: false },
    { key: 'rainBucket', icon: '🪣', saves: true },
    { key: 'longBath', icon: '🛁', saves: false },
  ];
  const tried = createTried(habits.map((h) => h.key));
  let placed = $state<string[]>([]);
  let selected = $state<string | null>(null);
  let verdict = $state<{ ok: boolean; why: string } | null>(null);

  const tray = $derived(habits.filter((h) => !placed.includes(h.key)));
  const word = (k: string) => text[k]?.[locale] ?? k;

  function send(key: string, target: string | null) {
    selected = null;
    const habit = habits.find((h) => h.key === key);
    if (!habit || target === null) return; // dropped nowhere: it goes back, no result
    const ok = habit.saves === (target === 'save');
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

<Scene label={word('save')}>
  <div class="baskets">
    <Basket
      id="save"
      icon="💚"
      label={word('save')}
      armed={selected !== null}
      onsend={() => selected && send(selected, 'save')}
    />
    <Basket
      id="waste"
      icon="🗑️"
      label={word('waste')}
      armed={selected !== null}
      onsend={() => selected && send(selected, 'waste')}
    />
  </div>
  {#if verdict}<Badge ok={verdict.ok} text={verdict.why} {reduceMotion} />{/if}
  <ul class="tray">
    {#each tray as h (h.key)}
      <li>
        <Thing
          icon={h.icon}
          label={word(h.key)}
          selected={selected === h.key}
          onpick={() => pick(h.key)}
          ondrop={(target) => send(h.key, target)}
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
