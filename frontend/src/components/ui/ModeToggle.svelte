<script lang="ts">
  import { t } from '../../i18n';

  // Halaman skill punya dua mode = dua route (D-018 a); pindah mode = pindah route.
  let { skillId, active }: { skillId: string; active: 'explore' | 'challenge' } = $props();
</script>

<nav class="mode" aria-label={t('mode.label')}>
  <a
    href={`#/explore/${skillId}`}
    aria-current={active === 'explore' ? 'page' : undefined}
    class:on={active === 'explore'}
  >
    <span aria-hidden="true">🧭</span>
    {t('mode.explore')}
  </a>
  <a
    href={`#/session/${skillId}`}
    aria-current={active === 'challenge' ? 'page' : undefined}
    class:on={active === 'challenge'}
  >
    <span aria-hidden="true">⭐</span>
    {t('mode.challenge')}
  </a>
</nav>

<style>
  .mode {
    display: inline-flex;
    padding: var(--space-1);
    border: 3px solid var(--color-sunny);
    border-radius: var(--radius-full);
    background: var(--color-surface);
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--tap-min);
    padding: 0 var(--space-4);
    border-radius: var(--radius-full);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-sm) var(--font-heading);
    text-decoration: none;
  }
  a.on {
    background: var(--color-sunny);
    box-shadow: 0 3px 0 var(--color-ink);
  }
  a:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
</style>
