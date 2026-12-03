<script lang="ts">
  import { onMount } from 'svelte';
  import type { LocalizedText } from '../../engine/types';
  import { getLocale } from '../../i18n';
  import { speak, stopSpeaking } from '../../services/speech';
  import { settings } from '../../stores/settings.svelte';
  import Spoken from '../ui/Spoken.svelte';
  import SpeakButton from '../ui/SpeakButton.svelte';
  import { loc } from './text';

  let { prompt, speakText }: { prompt: LocalizedText; speakText?: LocalizedText } = $props();

  let range = $state<[number, number]>([-1, -1]);
  const onword = (a: number, b: number) => (range = [a, b]);

  // Auto-baca hanya bila diaktifkan (FR-8); tanpa Web Speech = diam.
  onMount(() => {
    if (settings.prefs.autoRead) speak(loc(speakText ?? prompt), getLocale(), onword);
    return stopSpeaking;
  });
</script>

<div class="prompt">
  <h1><Spoken text={loc(prompt)} range={speakText ? [-1, -1] : range} /></h1>
  <SpeakButton text={loc(speakText ?? prompt)} {onword} />
</div>

<style>
  .prompt {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3);
    border: 3px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    animation: prompt-in var(--duration-slow) var(--ease-out);
  }
  @keyframes prompt-in {
    from {
      opacity: 0;
      transform: translateY(-8px);
    }
  }
  h1 {
    flex: 1 1 0;
    min-width: 0;
    margin: 0;
    font-size: var(--text-xl);
  }
  /* Tablet: soal jadi fokus utama, bukan setara teks biasa. */
  @media (min-width: 768px) {
    h1 {
      font-size: var(--text-2xl);
    }
  }
</style>
