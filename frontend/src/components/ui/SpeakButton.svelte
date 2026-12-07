<script lang="ts">
  import { getLocale, t } from '../../i18n';
  import {
    currentSpeech,
    speak,
    speechSupported,
    stopSpeaking,
    type OnWord,
  } from '../../services/speech';
  import { onDestroy } from 'svelte';
  import Icon from './Icon.svelte';

  let {
    text,
    large = false,
    onword,
  }: { text: string; large?: boolean; onword?: OnWord } = $props();
  let fallback = $state(false);
  let pulse = $state(false);

  const supported = speechSupported();

  // Suara dari tombol ini tidak boleh menimpa layar berikutnya; suara lain (mis. kalimat hasil
  // terakhir saat tombol hasil diganti "semua dicoba") tidak ikut dipotong (CR-018).
  let mine: object | null = null;
  onDestroy(() => {
    if (mine && mine === currentSpeech()) stopSpeaking();
  });

  function onclick() {
    pulse = false;
    requestAnimationFrame(() => (pulse = true));
    fallback = speak(text, getLocale(), onword) === 'fallback';
    mine = currentSpeech();
  }
</script>

{#if supported}
  <button
    class="speak"
    class:large
    class:pulse
    type="button"
    aria-label={t('speech.speak')}
    {onclick}
  >
    <Icon name="speaker" size={large ? 36 : 28} />
  </button>
  {#if fallback}<p class="note" role="status">{t('speech.fallback')}</p>{/if}
{/if}

<style>
  .speak {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--tap-min);
    height: var(--tap-min);
    border: 3px solid var(--color-ink);
    border-radius: var(--radius-full);
    background: var(--color-surface);
    color: var(--color-ink);
    cursor: pointer;
  }
  .large {
    width: 72px;
    height: 72px;
  }
  .speak:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }
  .speak.pulse {
    animation: speak-pop var(--duration-slow) var(--ease-bounce);
  }
  @keyframes speak-pop {
    50% {
      transform: scale(1.18);
    }
  }
  .note {
    flex: 1 1 100%;
    margin: var(--space-2) 0 0;
    font-size: var(--text-sm);
    color: var(--color-ink-soft);
  }
</style>
