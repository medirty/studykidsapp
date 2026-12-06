<script lang="ts">
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import Icon from '../ui/Icon.svelte';
  import type { QuestionArt } from './art';

  // Decorative: the prompt text already says everything (aria-hidden), so no information is picture-only.
  let { art, icon }: { art: QuestionArt | null; icon?: IconDefinition } = $props();
</script>

{#if art?.kind === 'objects'}
  <div class="art" aria-hidden="true">
    {#each art.groups as n, i (i)}
      {#if i > 0 && art.sign}<span class="sign">{art.sign}</span>{/if}
      <span class="group">
        {#each Array.from({ length: n }, (_, k) => k) as k (k)}<span class="dot"></span>{/each}
      </span>
    {/each}
  </div>
{:else if art?.kind === 'pattern'}
  <div class="art" aria-hidden="true">
    {#each art.motifs as m, i (i)}<span class="motif">{m}</span>{/each}
    <span class="motif ask">?</span>
  </div>
{:else if art?.kind === 'icon' && icon}
  <div class="art icon" aria-hidden="true"><Icon def={icon} size={72} /></div>
{/if}

<style>
  .art {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-3);
    padding: var(--space-3);
    border: 3px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    animation: art-in var(--duration-slow) var(--ease-bounce);
  }
  .icon {
    color: var(--color-ink-soft);
  }
  .group {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    max-width: 12rem;
    justify-content: center;
  }
  .dot {
    width: 1.5rem;
    height: 1.5rem;
    border: 2px solid var(--color-ink);
    border-radius: 50%;
    background: var(--color-sunny);
  }
  .sign,
  .motif {
    font: var(--weight-heading) var(--text-2xl) var(--font-heading);
  }
  .ask {
    color: var(--color-ink-soft);
  }
  @keyframes art-in {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .art {
      animation: none;
    }
  }
</style>
