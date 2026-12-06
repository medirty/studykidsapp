// Engine & content contracts (ADR D-014). Types only, no runtime code.
// Implemented in T3.5 (rng, registry, loader), T3.6 (mastery), T3.7 (session), T3.22–T3.23 (games).
import type { Component } from 'svelte';
import type { Locale } from '../i18n';
import type { Grade, QuestionFormat, SubjectId } from '../services/types';

/** Both languages, always (PRD §6.4). */
export interface LocalizedText {
  id: string;
  en: string;
}

/** Key of a bundled illustration, resolved by the UI. Never a URL (base path, §17.5). */
export type AssetKey = string;

/** Adaptive difficulty; stored as `ProgressEvent.difficulty`. */
export type Level = 1 | 2 | 3;

// ---- Content JSON: src/content/{subject}/g{grade}/index.json + u{unit}.json (D-014 a, i) ----

export interface GeneratorRef {
  type: string; // registry key, e.g. 'arith.add', 'bank'
  params: Record<string, unknown>; // validated by the generator's own test
  formats: QuestionFormat[]; // non-empty subset of Generator.formats
}

export interface Skill {
  id: string; // `${unitId}.s${n}`
  title: LocalizedText;
  icon?: string; // emoji topik di peta (satu karakter); kosong = ▶
  generators: GeneratorRef[]; // ≥ 1
  explain: LocalizedText; // shown after a wrong answer, default hint
  explore?: ExploreBlock; // D-015, D-018; missing = no Explore, the map opens Challenge
}

// ---- Explore mode (CR-011, ADR D-015). Never writes progress, events, mastery, XP or skillHistory. ----

/** Tool params, validated by content-check. Small numbers on purpose: the tool shows the idea. */
export interface ExploreToolParams {
  counters: { op: 'add' | 'sub'; max: 10 | 20 }; // objects + ten frames
  array: { op: 'mul' | 'div'; max: number }; // rows × columns grid, 2–10 per side
  pattern: { maxPeriod: number }; // motifs per repeating unit, 2–4 like `art.pattern` (D-017 b)
  items: { target: ExploreThing; things: ExploreItem[] }; // data-driven "try things", 6–24 things (D-018 b)
}
export type ExploreToolId = keyof ExploreToolParams;

/** `items` tool (CR-013, D-018 b). `icon` = emoji, like `GameInfo.icon`. */
export interface ExploreThing {
  icon: string;
  label: LocalizedText; // unique within the skill (by `id`)
}
export interface ExploreItem extends ExploreThing {
  result: LocalizedText; // what happens at the target; shown (aria-live) and read like `onchange`
  resultIcon?: string; // target shows this instead of its own icon, e.g. 🟠 after mixing paint
}

/** `demonstrate` (D-017 a): the `Question.core` of one Challenge question, picked by `explore/demo.ts`. */
export interface ExploreDemoCore {
  counters: { a: number; b: number }; // a + b or a − b
  array: { a: number; b: number }; // a × b (a rows of b), or a ÷ b (a shared into b rows)
  pattern: { period: string; shown: number }; // as `art.pattern` core
  items: never; // no generator maps to `items`: no "Tunjukkan"
}

/** 1–4 short instruction sentences; the line shows one at a time (D-018 e). */
export type ToolBlock = {
  [T in ExploreToolId]: { tool: T; params: ExploreToolParams[T]; steps: LocalizedText[] };
}[ExploreToolId];

/** A skill's own toy (D-021 e): the code owns behaviour, the JSON owns every word (`text`, `steps`). */
export interface ToyBlock {
  toy: string; // toyId, kebab-case, unique per skill
  text?: Record<string, LocalizedText>;
  steps: LocalizedText[];
}
export type ExploreBlock = ToolBlock | ToyBlock;

/** Props of a toy component (D-021 b). Flat, no Dexie/api; the host reads aloud and celebrates. */
export interface ToyHost {
  text: Record<string, LocalizedText>;
  locale: Locale;
  /** Fresh per "Benda baru" round, read at mount only. */
  rng: Rng;
  reduceMotion: boolean;
  /** After every meaningful action: aria-live line, Kiko, next step. */
  onchange: (sentence: LocalizedText) => void;
  speak: (text: LocalizedText) => void;
  sfx: { tick: () => void; chime: () => void; soft: () => void };
  /** Everything was tried; the host plays chime + confetti at most once per round. */
  celebrate: () => void;
}

export interface ToyInfo {
  text: readonly string[]; // keys the skill's `explore.text` must have, no more, no less
  load: () => Promise<{ default: Component<ToyHost> }>; // the only import of the toy → own lazy chunk
}
export type ToyRegistry = Record<string, ToyInfo>;

/** Props of a tool component. No Dexie, no api: state lives in the component and dies with it. */
export interface ExploreToolProps<P, D> {
  params: P;
  /** Fresh seeded Rng per "Benda baru" round; the host remounts the tool each round (D-018 c). */
  rng: Rng;
  reduceMotion: boolean;
  /** After every tap: the current number sentence ("3 + 4 = 7"); host shows it (aria-live), reads it, Kiko reacts. */
  onchange: (sentence: LocalizedText) => void;
  /** Act out this question's right answer step by step (final state at once if reduceMotion), then free play. */
  demonstrate?: D;
}

/** `explore/registry.ts` satisfies this; `load` is the only import of a tool → one lazy chunk each. */
export type ExploreTools = {
  [T in ExploreToolId]: () => Promise<{
    default: Component<ExploreToolProps<ExploreToolParams[T], ExploreDemoCore[T]>>;
  }>;
};

/** `u{n}.json`: only units the demo may open live in src/content (FR-10). */
export interface Unit {
  id: string; // `${subject}.g${grade}.u${n}`
  title: LocalizedText;
  skills: Skill[]; // ≥ 3 (§6.5)
}

/** `index.json`: every unit of a grade, titles only; a unit without `u{n}.json` is locked. */
export interface GradeIndex {
  id: string; // `${subject}.g${grade}`
  units: { id: string; title: LocalizedText }[];
}

/** Answer option inside a bank item: text, picture, or both. */
export interface BankOption {
  text?: LocalizedText;
  image?: AssetKey;
}

interface BankItemBase {
  id: string; // unique within the skill; the item's fingerprint core
  prompt: LocalizedText;
  level?: Level; // default 1
}

export type BankItem = BankItemBase &
  (
    | {
        format: 'mcq' | 'listen' | 'tap';
        correct: BankOption[];
        wrong: BankOption[];
        speak?: LocalizedText;
      }
    | { format: 'input'; accept: string[] }
    | { format: 'tf'; answer: boolean }
    | { format: 'order'; sequence: BankOption[] }
    | { format: 'match'; pairs: [BankOption, BankOption][] }
    | { format: 'dragdrop'; groups: { target: BankOption; items: BankOption[] }[] }
    | { format: 'draw'; template?: AssetKey }
  );

/** `params` of a `{ "type": "bank" }` generator ref. */
export interface BankParams {
  items: BankItem[];
}

// ---- Question & Answer, 9 formats (D-014 c) ----

/** Choice ids are canonical values (generators) or `c<n>`/`w<n>` (bank): unique per question. */
export interface Choice {
  id: string;
  text?: LocalizedText;
  image?: AssetKey;
}

export interface AnswerByFormat {
  mcq: string; // choice id
  input: string;
  tf: boolean;
  dragdrop: Record<string, string>; // item id → target id
  match: Record<string, string>; // left id → right id
  order: string[]; // item ids, first to last
  tap: string[]; // all correct choice ids (set)
  listen: string; // choice id
  draw: 'done'; // not graded (FR-5)
}
export type Answer = AnswerByFormat[QuestionFormat];

interface FieldsByFormat {
  mcq: { choices: Choice[] };
  input: { inputMode: 'numeric' | 'text' };
  tf: Record<never, never>;
  dragdrop: { items: Choice[]; targets: Choice[] };
  match: { left: Choice[]; right: Choice[] };
  order: { items: Choice[] }; // shown shuffled
  tap: { choices: Choice[] };
  listen: { speak: LocalizedText; choices: Choice[] };
  draw: { template?: AssetKey };
}

interface QuestionBase {
  skillId: string;
  generator: string; // GeneratorRef.type
  level: Level;
  prompt: LocalizedText;
  hint?: LocalizedText; // falls back to Skill.explain
  core: Record<string, string | number | boolean>; // core params; fingerprint input
  fingerprint: string; // cyrb53(generator + sorted core) as hex
}

export type QuestionOf<F extends QuestionFormat> = QuestionBase & {
  format: F;
  answer: AnswerByFormat[F];
} & FieldsByFormat[F];
export type Question = { [F in QuestionFormat]: QuestionOf<F> }[QuestionFormat];

/** What a generator returns; the engine adds skillId, generator and fingerprint. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type GeneratedQuestion = DistributiveOmit<Question, 'skillId' | 'generator' | 'fingerprint'>;

// ---- Generator contract (D-014 b) ----

/** Seeded PRNG (mulberry32 over a cyrb53 seed). All randomness in the engine goes through it. */
export interface Rng {
  next(): number; // [0, 1)
  int(min: number, max: number): number; // inclusive
  pick<T>(items: readonly T[]): T;
  shuffle<T>(items: readonly T[]): T[];
}

export interface Generator<P = Record<string, unknown>> {
  type: string;
  formats: readonly QuestionFormat[];
  generate(rng: Rng, params: P, level: Level, format: QuestionFormat): GeneratedQuestion;
  /** Recomputes the truth from `q.core` + params, never from `q.answer`. */
  validate(q: Question, given: Answer, params: P): boolean;
}

// ---- Local state (Dexie v2 table `skillHistory`, D-014 d, f) ----

export interface SkillHistory {
  profileId: string;
  skillId: string;
  sessionCounter: number; // +1 when a session or game run starts
  recent: string[][]; // fingerprints per session, oldest first, max 5
}

/** Device-local calendar day `YYYY-MM-DD`. */
export type LocalDay = string;

/** Kept on the profile (T3.6). One missed day per ISO week is forgiven (FR-7). */
export interface StreakState {
  count: number;
  lastDay: LocalDay | null;
  restWeek: string | null; // ISO week `YYYY-Www` whose free day is used
}

// ---- Mini game contract (D-014 h) ----

export interface GameHost {
  locale: Locale;
  grade: Grade;
  reduceMotion: boolean;
  nextQuestion(): Question;
  /** Host validates, records the event (mastery, XP, sync queue) and returns correctness. */
  answer(q: Question, given: Answer, durationMs: number): Promise<boolean>;
  end(): void;
}

export interface GameProps {
  host: GameHost;
  paused: boolean; // host owns the pause button and overlay
}

/** Entry in games/registry.ts; `load` is the only import of the game's lazy chunk. */
export interface GameInfo {
  id: string;
  subject: SubjectId;
  format: QuestionFormat;
  generator?: string; // only skills with this generator type feed the game
  icon: string;
  load: () => Promise<{ default: Component<GameProps> }>;
}
