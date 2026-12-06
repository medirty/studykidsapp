<script lang="ts">
  import type { Choice } from '../../engine/types';
  import { t } from '../../i18n';
  import Icon from '../ui/Icon.svelte';
  import type { IconName } from '../ui/icons';
  import { choiceLabel } from './text';

  // Terpilih = border tebal + ikon ✓ (bukan warna saja, §8.5). `label`/`icon` opsional (Tf).
  let {
    choices,
    selected,
    disabled = false,
    blocked = [],
    lang,
    label = choiceLabel,
    icon,
    images = {},
    onselect,
  }: {
    choices: Choice[];
    selected: string[];
    disabled?: boolean;
    blocked?: string[]; // wrong first tries (D-016): marked and not pickable again
    lang?: string;
    label?: (c: Choice) => string;
    icon?: (c: Choice) => IconName | undefined;
    images?: Record<string, string>; // AssetKey → emoji; unknown key = text only (D-021 i)
    onselect: (id: string) => void;
  } = $props();
</script>

<ul class="choices">
  {#each choices as c (c.id)}
    {@const on = selected.includes(c.id)}
    {@const lead = icon?.(c)}
    <li>
      <button
        class="choice"
        type="button"
        aria-pressed={on}
        disabled={disabled || blocked.includes(c.id)}
        {lang}
        onclick={() => onselect(c.id)}
      >
        {#if lead}<Icon name={lead} size={24} />{/if}
        {#if c.image && images[c.image]}<span class="pic" aria-hidden="true">
            {images[c.image]}
          </span>{/if}
        {label(c)}
        {#if on}<Icon name="check" size={24} />{/if}
        {#if blocked.includes(c.id)}<small class="tried">✗ {t('session.tried')}</small>{/if}
      </button>
    </li>
  {/each}
</ul>

<style>
  .choices {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .choices > li {
    display: grid; /* tombol meregang setinggi baris */
  }
  .choice {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    width: 100%;
    min-height: 72px;
    padding: var(--space-2) var(--space-3);
    border: 2px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-xl) var(--font-heading);
    cursor: pointer;
    animation: choice-in var(--duration-slow) var(--ease-bounce) backwards;
    transition: transform var(--duration-fast) var(--ease-out);
  }
  li:nth-child(2) .choice {
    animation-delay: 60ms;
  }
  li:nth-child(3) .choice {
    animation-delay: 120ms;
  }
  li:nth-child(n + 4) .choice {
    animation-delay: 180ms;
  }
  @keyframes choice-in {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.95);
    }
  }
  .choice:active:not(:disabled) {
    transform: scale(0.96);
  }
  .choice[aria-pressed='true'] {
    border: 3px solid var(--color-ink);
    background: var(--color-sunny);
    animation: choice-pop var(--duration-base) var(--ease-bounce);
  }
  @keyframes choice-pop {
    50% {
      transform: scale(1.06);
    }
  }
  .choice:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .pic {
    font-size: var(--text-3xl);
    line-height: 1;
  }
  .tried {
    font: var(--weight-strong) var(--text-xs) var(--font-body);
  }
  .choice:disabled {
    cursor: not-allowed;
    border-style: dashed;
    background: var(--color-line);
    color: var(--color-ink-soft);
  }
</style>
