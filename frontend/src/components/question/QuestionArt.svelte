<script lang="ts">
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import Icon from '../ui/Icon.svelte';
  import { loadSkillIcons } from '../ui/skillIcons';
  import type { QuestionArtSpec } from './art';

  // Dekoratif (aria-hidden): angka & soal selalu ada di teks prompt. Animasi mati bila reduced-motion.
  let { spec, subject }: { spec: QuestionArtSpec; subject: string } = $props();
  let def = $state<IconDefinition>();
  $effect(() => {
    if (spec.kind === 'topic') {
      const key = spec.icon;
      void loadSkillIcons(subject).then((icons) => (def = icons[key]));
    }
  });
</script>

<div
  class="art"
  style:--art-tint={`var(--subject-${subject}-tint, var(--color-surface))`}
  aria-hidden="true"
>
  {#if spec.kind === 'objects'}
    <div class="sum">
      {#each spec.rows as n, r (r)}
        {#if r > 0}<span class="sign">{spec.sign}</span>{/if}
        <div class="group">
          {#each { length: n }, i (i)}
            <span
              class="thing"
              class:faded={spec.sign === '−' && i >= n - spec.faded}
              style:--i={i}
            >
              🍎
            </span>
          {/each}
        </div>
      {/each}
    </div>
  {:else if spec.kind === 'pattern'}
    <div class="group">
      {#each spec.glyphs as g, i (i)}<span class="motif" style:--i={i}>{g}</span>{/each}
      <span class="motif slot">?</span>
    </div>
  {:else if def}
    <span class="topic" style:color={`var(--subject-${subject}-text, var(--color-ink))`}>
      <Icon {def} size={72} />
    </span>
  {/if}
</div>

<style>
  .art {
    display: grid;
    place-items: center;
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background: var(--art-tint);
    min-height: 5rem;
  }
  .sum {
    display: flex;
    flex-direction: column; /* ponsel: tiap kelompok satu baris, tanda di antaranya */
    align-items: center;
    gap: var(--space-1);
  }
  .group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-1) var(--space-2);
  }
  .group {
    gap: 0 var(--space-1);
  }
  .sign {
    font: var(--weight-heading) var(--text-2xl) var(--font-heading);
  }
  .thing,
  .motif {
    font-size: var(--text-xl);
    animation: art-in var(--duration-base) var(--ease-bounce) backwards;
    animation-delay: calc(var(--i, 0) * 30ms);
  }
  .faded {
    opacity: 0.3;
    filter: grayscale(1);
  }
  .slot {
    display: inline-grid;
    place-items: center;
    min-width: 2.5rem;
    border: 3px dashed var(--color-ink);
    border-radius: var(--radius-md);
    font-family: var(--font-heading);
  }
  .topic {
    animation: art-in var(--duration-slow) var(--ease-bounce) backwards;
  }
  @keyframes art-in {
    from {
      opacity: 0;
      transform: scale(0.6);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .thing,
    .motif,
    .topic {
      animation: none;
    }
  }
  @media (min-width: 768px) {
    .sum {
      flex-direction: row;
      gap: var(--space-2);
    }
    .art {
      min-height: 7rem;
    }
    .thing,
    .motif {
      font-size: var(--text-2xl);
    }
    .group {
      max-width: 28rem;
    }
  }
</style>
