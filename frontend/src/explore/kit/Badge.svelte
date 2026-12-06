<script lang="ts">
  // Result badge: icon AND text, never colour alone (D-021 c).
  let {
    ok,
    text,
    reduceMotion = false,
  }: { ok: boolean; text: string; reduceMotion?: boolean } = $props();
</script>

<p class="badge" class:ok class:pop={!reduceMotion} role="status">
  <span aria-hidden="true">{ok ? '✓' : '↺'}</span>
  {text}
</p>

<style>
  .badge {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-sunny);
    color: var(--color-ink);
    text-align: center;
  }
  .ok {
    background: var(--color-teal);
  }
  .pop {
    animation: pop 0.2s ease-out;
  }
  @keyframes pop {
    from {
      transform: scale(0.9);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pop {
      animation: none;
    }
  }
</style>
