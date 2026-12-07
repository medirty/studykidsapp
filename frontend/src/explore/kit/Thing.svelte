<script lang="ts">
  // A thing the child can drag onto a target, or tap (then tap a target). Same handler either way.
  import { drag } from './drag';
  import { useThingVoice } from './thingVoice';
  let {
    icon,
    label,
    selected = false,
    tried = false,
    onpick,
    ondrop,
  }: {
    icon: string;
    label: string;
    selected?: boolean;
    tried?: boolean;
    onpick: () => void;
    ondrop: (target: string | null) => void;
  } = $props();

  const voice = useThingVoice();
  const hidden = $derived(voice.hideLabel);
  // Pointer down = tap or pick-up; keyboard activation (detail 0) has no pointer event.
  const announce = () => voice.say(label);
</script>

<button
  type="button"
  class="thing"
  class:selected
  class:tried
  aria-pressed={selected}
  aria-label={hidden ? label : undefined}
  title={hidden ? label : undefined}
  onpointerdown={announce}
  onclick={(e) => {
    if (e.detail === 0) announce();
    onpick();
  }}
  use:drag={ondrop}
>
  <span class="icon" aria-hidden="true">{icon}</span>
  {#if !hidden}<span class="name">{label}</span>{/if}
  {#if tried}<span class="check" aria-hidden="true">✓</span>{/if}
</button>

<style>
  .thing {
    position: relative;
    display: grid;
    justify-items: center;
    gap: var(--space-1);
    width: 100%;
    min-height: var(--tap-min);
    padding: var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    box-shadow: 0 4px 0 var(--color-ink);
    cursor: grab;
    touch-action: none; /* only the thing: the page still scrolls elsewhere */
    user-select: none;
  }
  .selected {
    background: var(--color-sunny);
    outline: var(--focus-ring);
  }
  .tried {
    border-style: dashed;
  }
  .icon {
    font-size: 2.5rem;
    line-height: 1;
  }
  .name {
    font-size: var(--text-sm);
  }
  .check {
    position: absolute;
    top: var(--space-1);
    right: var(--space-2);
  }
</style>
