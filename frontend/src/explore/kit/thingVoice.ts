// Grade 1–2 readers get icon + voice instead of a text label (CR-018). Explore provides this via
// context, so the 7 shared toys stay untouched; with no provider (tests, other pages) labels stay visible.
import { getContext, setContext } from 'svelte';

export interface ThingVoice {
  /** Grade 1–2: hide the visible name (it stays as aria-label + title). */
  hideLabel: boolean;
  /** Read the name aloud and tick. */
  say: (name: string) => void;
}

const KEY = Symbol('thing-voice');
const none: ThingVoice = { hideLabel: false, say: () => {} };

export const provideThingVoice = (voice: ThingVoice) => setContext(KEY, voice);
export const useThingVoice = (): ThingVoice => getContext<ThingVoice | undefined>(KEY) ?? none;

/** Skill ids look like `math.g1.u1.s1`; only grades 1 and 2 hide labels. */
export const isEarlyGrade = (skillId: string) => /^[a-z]+\.g[12]\./.test(skillId);
