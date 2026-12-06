<script lang="ts">
  import { t } from '../../i18n';
  import type { SubjectId } from '../../services/types';
  import Icon from './Icon.svelte';
  import { subjectEmoji } from './subjectArt';

  // title = nama mapel (sudah lewat t()). Warna & teks dari token mapel. Terkunci = grayout + gembok kecil (CR-015), teks hanya sr-only.
  let {
    subject,
    title,
    locked = false,
    note,
    plain = false,
    onclick,
  }: {
    subject: SubjectId;
    title: string;
    locked?: boolean;
    note?: string;
    plain?: boolean;
    onclick?: () => void;
  } = $props();
</script>

<!-- plain = ubin statis (Landing), bukan tombol; onclick hanya dipasang pada <button>. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<svelte:element
  this={plain ? 'div' : 'button'}
  class="subject"
  class:plain
  class:locked
  style:--c="var(--subject-{subject})"
  style:--tt="var(--subject-{subject}-text)"
  {onclick}
>
  {#if locked}
    <span class="lockmark" aria-hidden="true"><Icon name="lock" size={14} /></span>
    <span class="sr-only">{t('ui.locked')}</span>
  {/if}
  <span class="art" aria-hidden="true">{subjectEmoji(subject)}</span>
  <span class="title">{title}</span>
  {#if note}<small>{note}</small>{/if}
</svelte:element>

<style>
  .subject {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: var(--space-1);
    min-height: 148px;
    width: 100%;
    padding: var(--space-3);
    background: var(--c);
    border: 0;
    border-radius: var(--radius-md);
    color: var(--tt);
    cursor: pointer;
    text-align: center;
    box-shadow: 0 4px 0 var(--color-ink);
  }
  .subject:active {
    transform: translateY(4px);
    box-shadow: none;
  }
  .subject:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .art {
    font-size: 4.5rem;
    line-height: 1;
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  }
  .title {
    font: var(--weight-heading) var(--text-md) var(--font-heading);
    line-height: var(--leading-tight);
  }
  small {
    font: var(--weight-strong) var(--text-xs) var(--font-body);
  }
  /* Etalase (Landing, CR-016): bukan tombol, jadi tanpa kursor, tekan, atau bayangan 3D. */
  .subject.plain {
    cursor: default;
    box-shadow: none;
  }
  .subject.plain:active {
    transform: none;
  }
  .locked {
    filter: grayscale(1);
    opacity: 0.75;
  }
  .lockmark {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: var(--radius-full);
    background: var(--color-ink);
    color: var(--color-ink-on-dark);
  }
  @media (prefers-reduced-motion: reduce) {
    .subject:active {
      transform: none;
    }
  }
</style>
