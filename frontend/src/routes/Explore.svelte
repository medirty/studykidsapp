<script lang="ts">
  import { untrack, type Component } from 'svelte';
  import { loc } from '../components/question/text';
  import BackButton from '../components/ui/BackButton.svelte';
  import Button from '../components/ui/Button.svelte';
  import Kiko from '../components/ui/Kiko.svelte';
  import ModeToggle from '../components/ui/ModeToggle.svelte';
  import Spoken from '../components/ui/Spoken.svelte';
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import Icon from '../components/ui/Icon.svelte';
  import { loadSkillIcons } from '../components/ui/skillIcons';
  import SpeakButton from '../components/ui/SpeakButton.svelte';
  import { loadUnit } from '../engine/content';
  import { unitOf } from '../engine/map';
  import { rngFor } from '../engine/rng';
  import type {
    ExploreBlock,
    ExploreToolProps,
    LocalizedText,
    Skill,
    ToyHost,
  } from '../engine/types';
  import { celebrate } from '../lib/confetti';
  import * as sfx from '../lib/sfx';
  import { tools } from '../explore/registry';
  import { isEarlyGrade, provideThingVoice } from '../explore/kit/thingVoice';
  import { toys } from '../explore/toys';
  import { getLocale, t } from '../i18n';
  import { speak, stopSpeaking } from '../services/speech';
  import { profile } from '../stores/profile.svelte';
  import { settings } from '../stores/settings.svelte';

  // Explore tidak menulis progres apa pun (D-015 e): hanya membaca profil dan pref, tanpa api/Dexie.
  type Phase = 'loading' | 'locked' | 'ready' | 'failed';
  type AnyTool = Component<ExploreToolProps<never, never>>;

  let { params = {} }: { params?: { skillId?: string } } = $props();
  const me = $derived(profile.active);
  const skillId = $derived(params.skillId ?? '');
  const visit = Date.now(); // seed kunjungan; tidak disimpan

  let phase = $state<Phase>('loading');
  let skill = $state.raw<Skill | null>(null);
  let Tool = $state.raw<AnyTool | null>(null);
  let Toy = $state.raw<Component<ToyHost> | null>(null);
  let allDone = $state(false);
  let icons = $state.raw<Record<string, IconDefinition>>({});
  let round = $state(0);
  let step = $state(0);
  let sentence = $state.raw<LocalizedText | null>(null);

  const block = $derived<ExploreBlock | undefined>(skill?.explore);
  const rng = $derived(rngFor('explore', skillId, visit, round));
  const reduceMotion = $derived(
    (me?.prefs.reduceMotion ?? false) || matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const stepText = $derived(block ? loc(block.steps[step]) : '');
  let range = $state<[number, number]>([-1, -1]);
  const onword = (a: number, b: number) => (range = [a, b]);

  async function start(id: string) {
    phase = 'loading';
    round = 0;
    step = 0;
    sentence = null;
    allDone = false;
    Tool = Toy = null;
    const unit = await loadUnit(id.split('.').slice(0, 3).join('.'));
    skill = unit?.skills.find((s) => s.id === id) ?? null;
    icons = await loadSkillIcons(id.split('.')[0] ?? '');
    if (!skill) return (phase = 'locked');
    const e = skill.explore;
    const load = e && ('toy' in e ? toys[e.toy]?.load : tools[e.tool]);
    // Tanpa blok atau alatnya belum ada: langsung Challenge (D-018 a), tanpa entri riwayat.
    if (!load) return location.replace(`#/session/${id}`);
    try {
      const mod = await load();
      if (e && 'toy' in e) Toy = mod.default as Component<ToyHost>;
      else Tool = mod.default as unknown as AnyTool;
      phase = 'ready';
    } catch {
      phase = 'failed'; // offline / chunk lama hilang (D-021 g): pesan ramah, bukan layar kosong
    }
  }

  provideThingVoice({
    get hideLabel() {
      return isEarlyGrade(skillId);
    },
    say(name) {
      sfx.tick();
      speak(name, getLocale(), undefined, 'name');
    },
  });

  const host = {
    speak: (x: LocalizedText) => speak(loc(x), getLocale(), undefined, 'result'),
    sfx,
    celebrate() {
      if (allDone) return; // sekali per putaran
      allDone = true;
      sfx.chime();
      void celebrate(reduceMotion);
    },
  };

  function onchange(next: LocalizedText) {
    sentence = next;
    if (Toy && settings.prefs.autoRead) speak(loc(next), getLocale(), undefined, 'result'); // toy: baca hasilnya
    step = Math.min(step + 1, (block?.steps.length ?? 1) - 1);
  }

  function newThings() {
    round += 1;
    step = 0;
    sentence = null;
    allDone = false;
  }

  $effect(() => {
    if (me && skillId) void start(skillId);
  });
  // Baca otomatis hanya bila diaktifkan (FR-8); tanpa Web Speech = diam. Instruksi dibaca
  // sekali saat layar siap, bukan tiap langkah (CR-018); langkah berikutnya lewat 🔊.
  $effect(() => {
    const text = untrack(() => stepText);
    if (phase === 'ready' && settings.prefs.autoRead && text) speak(text, getLocale(), onword);
    return stopSpeaking;
  });
</script>

{#if !me}
  <p>{t('home.noProfile')}</p>
  <BackButton href="#/start" label={t('home.switch')} arrow={false} />
{:else if phase === 'loading'}
  <p role="status">{t('explore.loading')}</p>
{:else if phase === 'locked'}
  <p role="status">{t('session.locked')}</p>
  <BackButton href="#/home" label={t('map.back')} />
{:else if phase === 'failed'}
  <div class="failed" role="alert">
    <Kiko mood="semangat" size={96} />
    <p>{t('explore.loadFailed')}</p>
    <Button onclick={() => (location.hash = `#/session/${skillId}`)}>
      {t('explore.toChallenge')}
    </Button>
    <BackButton href={`#/map/${skillId.split('.')[0]}`} label={t('map.back')} />
  </div>
{:else if skill && block && (Tool || Toy)}
  <header class="top">
    <div class="topic">
      <BackButton
        href={`#/map/${skillId.split('.')[0]}/island/${unitOf(skillId)}`}
        label={t('explore.leave')}
        iconOnly
      />
      <h1>
        {#if skill.icon}<Icon def={icons[skill.icon]} size={28} />{/if}
        {loc(skill.title)}
      </h1>
    </div>
    <ModeToggle {skillId} active="explore" />
  </header>
  <div class="hint">
    <p><Spoken text={stepText} {range} /></p>
    <SpeakButton text={stepText} {onword} />
  </div>
  <div class="stage">
    {#key round}
      {#if Toy && 'toy' in block}
        <svelte:boundary>
          <Toy
            text={block.text ?? {}}
            locale={getLocale()}
            {rng}
            {reduceMotion}
            {onchange}
            {...host}
          />
          {#snippet failed()}
            <p role="alert">{t('explore.loadFailed')}</p>
          {/snippet}
        </svelte:boundary>
      {:else if Tool && 'tool' in block}
        <Tool params={block.params as never} {rng} {reduceMotion} {onchange} />
      {/if}
    {/key}
  </div>
  <div class="again">
    <Button variant="secondary" onclick={newThings}>
      <Icon name="refresh" size={20} />
      {t('explore.newThings')}
    </Button>
  </div>
  <div class="result" role="status" aria-label={t('explore.resultLabel')}>
    <Kiko mood={sentence ? 'semangat' : 'senang'} size={64} />
    {#if allDone}
      <p>{t('explore.allTried')}</p>
    {:else if sentence}
      <p>{loc(sentence)}</p>
      <SpeakButton text={loc(sentence)} />
    {/if}
  </div>
{/if}

<style>
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }
  .topic {
    display: flex;
    flex: 1 1 100%;
    align-items: center;
    gap: var(--space-3);
  }
  .again {
    display: flex;
    justify-content: center;
    margin-bottom: var(--space-3);
  }
  .top h1 {
    flex: 1;
    margin: 0;
    font-size: var(--text-lg);
  }
  .failed {
    display: grid;
    justify-items: center;
    gap: var(--space-4);
    text-align: center;
  }
  .stage {
    margin-bottom: var(--space-4);
  }
  .hint,
  .result {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-3);
    padding: var(--space-3);
    border-radius: var(--radius-md);
  }
  .hint {
    background: var(--color-sunny);
    color: var(--color-ink);
  }
  .result {
    min-height: calc(var(--tap-min) + var(--space-3));
    border: 3px solid var(--color-ink);
    background: var(--color-surface);
  }
  .hint p,
  .result p {
    flex: 1;
    margin: 0;
    font-size: var(--text-md);
  }
</style>
