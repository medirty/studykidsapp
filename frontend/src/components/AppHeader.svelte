<script lang="ts">
  import { brand } from '../brand.config';
  import { getLocale, t } from '../i18n';
  import { settings } from '../stores/settings.svelte';
  import logo from '../assets/brand/logo-horizontal.svg?url';

  const toggle = () => settings.setLocale(getLocale() === 'id' ? 'en' : 'id');
</script>

<header>
  <a class="logo" href="#/" aria-label={t('header.home', { brand: brand.name })}>
    <img src={logo} alt={brand.name} height="40" />
  </a>
  <button type="button" class="lang" aria-label={t('header.switchLang')} onclick={toggle}>
    {t('header.langCode')}
  </button>
</header>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-2) var(--space-4);
    background: var(--color-surface);
    border-bottom: 3px solid var(--color-ink);
  }
  .logo {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--tap-min);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    text-decoration: none;
  }
  img {
    display: block;
    height: 40px;
    width: auto;
  }
  .lang {
    padding: 0 var(--space-3);
    min-width: var(--tap-min);
    min-height: var(--tap-min);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: transparent;
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    cursor: pointer;
  }
  a:focus-visible,
  .lang:focus-visible {
    outline: 3px solid var(--color-ink);
    outline-offset: 2px;
  }
</style>
