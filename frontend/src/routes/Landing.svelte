<script lang="ts">
  import { getLocale, t, type MessageKey } from '../i18n';
  import { fetchHealth } from '../services/health';
  import { api } from '../services/api';
  import type { PublicSettings, SubjectId } from '../services/types';
  import Card from '../components/ui/Card.svelte';
  import SubjectCard from '../components/ui/SubjectCard.svelte';
  import KikoButton from '../components/ui/KikoButton.svelte';

  const subjects: SubjectId[] = [
    'math',
    'english',
    'science',
    'gp',
    'wellbeing',
    'art',
    'music',
    'computing',
  ];
  const whys = [1, 2, 3] as const;
  const faqs = [1, 2, 3] as const;

  const showHealth = import.meta.env.DEV && import.meta.env.VITE_API_MODE !== 'local';
  const health = showHealth ? fetchHealth() : null;

  let pub = $state<PublicSettings | null>(null);
  api
    .getPublicSettings()
    .then((s) => (pub = s))
    .catch(() => (pub = null));

  const free = (s: SubjectId) => (pub?.demo.subjects ?? ['math', 'gp', 'art']).includes(s);
  const rp = (n: number) => n.toLocaleString(getLocale() === 'id' ? 'id-ID' : 'en-US');
  const money = (n: number) => `Rp${rp(n)}`;

  // Meta SEO ikut bahasa (FR-1, FR-3).
  $effect(() => {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t('landing.metaDesc'));
  });
</script>

<div class="landing">
  <section class="hero" aria-labelledby="h-hero">
    <div class="copy">
      <h1 id="h-hero">{t('landing.title')}</h1>
      <p>{t('landing.lead')}</p>
      <a class="cta" href="#/start">{t('landing.cta')}</a>
    </div>
    <KikoButton size={180} />
  </section>

  <section aria-labelledby="h-subj">
    <h2 id="h-subj">{t('landing.subjectsTitle')}</h2>
    <ul class="subjects">
      {#each subjects as s (s)}
        <li>
          <SubjectCard
            subject={s}
            title={t(`subject.${s}` as MessageKey)}
            locked={!free(s)}
            plain
          />
        </li>
      {/each}
    </ul>
    <p class="note">{t('landing.freeNote', { units: String(pub?.demo.unitLimit ?? 2) })}</p>
  </section>

  <section aria-labelledby="h-why">
    <h2 id="h-why">{t('landing.whyTitle')}</h2>
    <ul class="list">
      {#each whys as n (n)}
        <li>
          <Card>
            <strong>{t(`landing.why${n}.title`)}</strong>
            <p>{t(`landing.why${n}.body`)}</p>
          </Card>
        </li>
      {/each}
    </ul>
  </section>

  {#if pub}
    <section aria-labelledby="h-price">
      <Card>
        <h2 id="h-price">{t('landing.priceTitle')}</h2>
        <p class="price">
          {money(pub.priceEarlyMonthly)}<small> / {t('landing.perMonth')}</small>
        </p>
        <p>
          {t('landing.priceNow', {
            early: rp(pub.priceEarlyMonthly),
            normal: rp(pub.priceNormalMonthly),
          })}
        </p>
        {#if pub.earlyBirdSlotsLeft !== null}
          <p class="slots">{t('landing.slots', { n: String(pub.earlyBirdSlotsLeft) })}</p>
        {/if}
        <p class="note">{t('landing.priceNote')}</p>
      </Card>
    </section>
  {/if}

  <section aria-labelledby="h-faq">
    <h2 id="h-faq">{t('landing.faqTitle')}</h2>
    {#each faqs as n (n)}
      <details>
        <summary>{t(`landing.faq${n}.q`)}</summary>
        <p>{t(`landing.faq${n}.a`)}</p>
      </details>
    {/each}
  </section>

  <footer class="note">
    {t('landing.disclaimer')}
    {t('landing.iconCredit')}
    <a href="https://fontawesome.com" rel="noopener noreferrer">{t('landing.iconLib')}</a>,
    <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">
      {t('landing.iconLicense')}
    </a>.
  </footer>

  {#if health}
    {#await health then h}
      <p class="note" data-state={h.api === 'ok' && h.db === 'ok' ? 'ok' : 'error'}>
        {t('dev.health', { api: h.api, db: h.db })}
      </p>
    {/await}
  {/if}
</div>

<style>
  .landing {
    display: grid;
    gap: var(--space-6);
  }
  .hero {
    display: grid;
    gap: var(--space-4);
    align-items: center;
    justify-items: center;
    text-align: center;
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  .copy {
    display: grid;
    gap: var(--space-4);
    justify-items: stretch;
  }
  h1 {
    color: var(--color-ink);
    font-size: var(--text-2xl);
  }
  h2 {
    font-size: var(--text-xl);
    margin-bottom: var(--space-3);
  }
  .cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: var(--tap-min);
    padding: 0 var(--space-6);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-primary);
    color: var(--color-ink);
    font: var(--weight-heading) var(--text-lg) var(--font-heading);
    text-decoration: none;
  }
  .cta:focus-visible,
  summary:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .list,
  .subjects {
    display: grid;
    gap: var(--space-3);
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .subjects {
    grid-template-columns: repeat(2, 1fr);
  }
  .subjects > li {
    display: grid;
  }
  .list strong {
    font: var(--weight-heading) var(--text-md) var(--font-heading);
  }
  small {
    color: var(--color-ink-soft);
    font-size: var(--text-xs);
  }
  .price {
    font: var(--weight-heading) var(--text-3xl) var(--font-heading);
    text-align: center;
  }
  .slots {
    font-weight: var(--weight-strong);
  }
  details {
    border-bottom: 1px solid var(--color-line);
    padding: var(--space-3) 0;
  }
  summary {
    display: flex;
    align-items: center;
    min-height: var(--tap-min);
    font-weight: var(--weight-strong);
    cursor: pointer;
  }
  .note {
    color: var(--color-ink-soft);
    font-size: var(--text-xs);
  }
  @media (min-width: 768px) {
    .hero {
      grid-template-columns: 1fr 1fr;
      text-align: left;
      padding: var(--space-6);
    }
    .cta {
      justify-self: start;
    }
    .list {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  @media (min-width: 1024px) {
    .subjects {
      grid-template-columns: repeat(4, 1fr);
    }
  }
</style>
