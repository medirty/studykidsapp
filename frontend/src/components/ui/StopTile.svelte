<script lang="ts">
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import { t } from '../../i18n';
  import Icon from './Icon.svelte';
  import Stars from './Stars.svelte';

  // Satu kotak materi di halaman peta. Terkunci = putus-putus + gembok kecil, teks hanya sr-only (CR-015).
  // Warna mapel datang dari --sc / --sct milik halaman. def = ikon topik skill (Font Awesome), icon = emoji ikon game.
  let {
    status,
    title,
    href,
    stars = 0,
    icon,
    def,
    tag,
    badge,
    onclick,
  }: {
    status: 'done' | 'open' | 'locked';
    title: string;
    href?: string;
    stars?: number;
    icon?: string;
    def?: IconDefinition;
    tag?: string;
    badge?: string;
    onclick?: () => void;
  } = $props();
</script>

{#snippet inner()}
  {#if badge}<span class="badge"><Icon name="star" size={16} />{badge}</span>{/if}
  <span class="node">
    {#if icon}<span class="emoji" aria-hidden="true">{icon}</span>{:else}<span class="emoji">
        <Icon name="play" {def} size={44} />
      </span>{/if}
    {#if status !== 'open'}
      <span class="mark" class:ok={status === 'done'}>
        <Icon name={status === 'done' ? 'check' : 'lock'} size={14} />
      </span>
    {/if}
  </span>
  <span class="name">{title}</span>
  {#if status === 'done'}
    <Stars value={stars} size={20} />
  {:else if status === 'open'}
    <span class="tag go">{tag ?? t('map.open')}</span>
  {:else if tag}
    <span class="tag">{tag}</span>
  {:else}
    <span class="sr-only">{t('ui.locked')}</span>
  {/if}
{/snippet}

{#if status === 'locked'}
  <div class="tile lock">{@render inner()}</div>
{:else}
  <a class="tile" class:open={status === 'open'} class:done={status === 'done'} {href} {onclick}>
    {@render inner()}
  </a>
{/if}

<style>
  .tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-1);
    box-sizing: border-box;
    min-height: 10rem;
    padding: var(--space-4) var(--space-2) var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-ink);
    text-align: center;
    text-decoration: none;
  }
  a.tile {
    box-shadow: 0 4px 0 var(--color-ink);
  }
  a.tile:active {
    transform: translateY(4px);
    box-shadow: none;
  }
  a.tile:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .lock {
    border-style: dashed;
    background: var(--color-bg);
    color: var(--color-ink-soft);
  }
  .node {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    width: 3.5rem;
    height: 3.5rem;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    font-size: 1.75rem;
  }
  .open .node {
    background: var(--sc);
    color: var(--sct);
  }
  .done .node {
    background: var(--color-success);
  }
  .lock .node {
    border-style: dashed;
    background: transparent;
  }
  .emoji {
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
    line-height: 1;
  }
  .lock .emoji {
    filter: grayscale(1);
    opacity: 0.55; /* terkunci: emoji redup */
  }
  /* Lencana status di pojok node: ✓ selesai, kunci terkunci (teks status hanya untuk pembaca layar). */
  .mark {
    position: absolute;
    right: -0.5rem;
    bottom: -0.5rem;
    display: grid;
    place-items: center;
    width: 1.6rem;
    height: 1.6rem;
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    color: var(--color-ink);
  }
  .mark.ok {
    background: var(--color-success);
  }
  .name {
    font: var(--weight-heading) var(--text-sm) var(--font-heading);
    line-height: var(--leading-tight);
    text-wrap: balance;
  }
  .tag {
    font-size: var(--text-xs);
    font-weight: var(--weight-strong);
    text-wrap: balance;
  }
  .tag.go {
    padding: 2px var(--space-3);
    border: 2px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-sunny);
  }
  .badge {
    position: absolute;
    top: calc(-1 * var(--space-3));
    right: var(--space-2);
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: 2px var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-bubblegum);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-xs) var(--font-heading);
  }
  /* Tablet/desktop: kotak lebih besar agar halaman terasa penuh dan mudah ditekan. */
  @media (min-width: 768px) {
    .tile {
      min-height: 13rem;
      gap: var(--space-2);
    }
    .node {
      width: 4.75rem;
      height: 4.75rem;
      font-size: 2.25rem;
    }
    .name {
      font-size: var(--text-md);
    }
    .tag {
      font-size: var(--text-sm);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .badge {
      animation: beckon 1.8s var(--ease-out) infinite;
    }
  }
  @keyframes beckon {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    a.tile:active {
      transform: none;
    }
  }
</style>
