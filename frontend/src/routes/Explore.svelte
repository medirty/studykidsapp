<script lang="ts">
  import type { Component } from 'svelte';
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
  import type { ExploreBlock, ExploreToolProps, LocalizedText, Skill } from '../engine/types';
  import { tools } from '../explore/registry';
  import { getLocale, t } from '../i18n';
  import { speak, stopSpeaking } from '../services/speech';
  import { profile } from '../stores/profile.svelte';
  import { settings } from '../stores/settings.svelte';

  // Explore tidak menulis progres apa pun (D-015 e): hanya membaca profil dan pref, tanpa api/Dexie.
  type Phase = 'loading' | 'locked' | 'ready';
  type AnyTool = Component<ExploreToolProps<never, never>>;

  let { params = {} }: { params?: { skillId?: string } } = $props();
  const me = $derived(profile.active);
  const skillId = $derived(params.skillId ?? '');
  const visit = Date.now(); // seed kunjungan; tidak disimpan

  let phase = $state<Phase>('loading');
  let skill = $state.raw<Skill | null>(null);
  let Tool = $state.raw<AnyTool | null>(null);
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
    const unit = await loadUnit(id.split('.').slice(0, 3).join('.'));
    skill = unit?.skills.find((s) => s.id === id) ?? null;
    icons = await loadSkillIcons(id.split('.')[0] ?? '');
    if (!skill) return (phase = 'locked');
    const load = skill.explore && tools[skill.explore.tool];
    // Tanpa blok atau alatnya belum ada: langsung Challenge (D-018 a), tanpa entri riwayat.
    if (!load) return location.replace(`#/session/${id}`);
    Tool = (await load()).default as unknown as AnyTool;
    phase = 'ready';
  }

  function onchange(next: LocalizedText) {
    sentence = next;
    step = Math.min(step + 1, (block?.steps.length ?? 1) - 1);
  }

  function newThings() {
    round += 1;
    step = 0;
    sentence = null;
  }

  $effect(() => {
    if (me && skillId) void start(skillId);
  });
  // Baca otomatis hanya bila diaktifkan (FR-8); tanpa Web Speech = diam.
  $effect(() => {
    if (phase === 'ready' && settings.prefs.autoRead && stepText)
      speak(stepText, getLocale(), onword);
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
{:else if skill && block && Tool}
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
  <div class="stage">
    {#key round}
      <Tool params={block.params as never} {rng} {reduceMotion} {onchange} />
    {/key}
  </div>
  <div class="hint">
    <p><Spoken text={stepText} {range} /></p>
    <SpeakButton text={stepText} {onword} />
  </div>
  <div class="again">
    <Button variant="secondary" onclick={newThings}>
      <Icon name="refresh" size={20} />
      {t('explore.newThings')}
    </Button>
  </div>
  <div class="result" role="status" aria-label={t('explore.resultLabel')}>
    <Kiko mood={sentence ? 'semangat' : 'senang'} size={64} />
    {#if sentence}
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
