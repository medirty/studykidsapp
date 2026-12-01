// Contract examples for ADR D-014: `satisfies` makes `npm run typecheck` fail when a type drifts from the ADR.
import { describe, expect, it } from 'vitest';
import type { QuestionFormat } from '../services/types';
import { createRng } from './rng';
import type { Component } from 'svelte';
import type {
  AnswerByFormat,
  BankParams,
  ExploreBlock,
  ExploreDemoCore,
  ExploreToolParams,
  ExploreToolProps,
  ExploreTools,
  GradeIndex,
  Question,
  Skill,
  Unit,
} from './types';

const t = (id: string, en: string) => ({ id, en });

const unit = {
  id: 'gp.g1.u1',
  title: t('Aku dan Lingkunganku', 'Me and My Surroundings'),
  skills: [
    {
      id: 'gp.g1.u1.s1',
      title: t('Menjaga kebersihan', 'Keeping things clean'),
      generators: [
        {
          type: 'bank',
          formats: ['mcq', 'tf'],
          params: {
            items: [
              {
                id: 'i01',
                format: 'mcq',
                prompt: t('Sampah plastik dibuang ke…', 'Plastic waste goes in the…'),
                correct: [{ text: t('tempat sampah', 'bin') }],
                wrong: [{ text: t('sungai', 'river') }, { text: t('halaman', 'yard') }],
              },
              {
                id: 'i02',
                format: 'tf',
                prompt: t('Cuci tangan sebelum makan.', 'Wash hands before eating.'),
                answer: true,
              },
            ],
          } satisfies BankParams,
        },
      ],
      explain: t('Sampah dibuang ke tempatnya.', 'Waste belongs in the bin.'),
    },
  ],
} satisfies Unit;

const index = {
  id: 'gp.g1',
  units: [
    { id: 'gp.g1.u1', title: unit.title },
    { id: 'gp.g1.u3', title: t('Makanan Sehat', 'Healthy Food') },
  ],
} satisfies GradeIndex;

const base = {
  skillId: 'math.g1.u1.s1',
  generator: 'arith.add',
  level: 1,
  prompt: t('3 + 4 = ?', '3 + 4 = ?'),
  fingerprint: '1a2b3c4d5e6f7',
  core: { a: 3, b: 4 },
} as const;
const pick = [
  { id: '7', text: t('7', '7') },
  { id: '6', text: t('6', '6') },
];

const questions = [
  { ...base, format: 'mcq', choices: pick, answer: '7' },
  { ...base, format: 'input', inputMode: 'numeric', answer: '7' },
  { ...base, format: 'tf', answer: false },
  { ...base, format: 'dragdrop', items: pick, targets: pick, answer: { '7': '6' } },
  { ...base, format: 'match', left: pick, right: pick, answer: { '7': '7', '6': '6' } },
  { ...base, format: 'order', items: pick, answer: ['6', '7'] },
  { ...base, format: 'tap', choices: pick, answer: ['7'] },
  { ...base, format: 'listen', speak: t('tujuh', 'seven'), choices: pick, answer: '7' },
  { ...base, format: 'draw', answer: 'done' },
] satisfies Question[];

// ---- Explore contract examples (D-015) ----
const steps = [
  t('Ketuk kotak untuk menaruh apel.', 'Tap a box to put an apple.'),
  t('Hitung semuanya.', 'Count them all.'),
];
const explores = [
  { tool: 'counters', params: { op: 'add', max: 20 }, steps },
  { tool: 'array', params: { op: 'mul', max: 10 }, steps },
  { tool: 'pattern', params: { maxPeriod: 3 }, steps },
  {
    tool: 'items',
    params: {
      target: { icon: '♻️', label: t('tong daur ulang', 'recycling bin') },
      things: [
        {
          icon: '🧴',
          label: t('botol plastik', 'plastic bottle'),
          result: t('Botol plastik: bisa didaur ulang!', 'Plastic bottle: can be recycled!'),
          resultIcon: '✅',
        },
      ],
    },
    steps: [t('Ketuk benda, lihat apa yang terjadi!', 'Tap a thing and see what happens!')],
  },
] satisfies ExploreBlock[];

// @ts-expect-error `generic` is replaced by `items` (CR-013, D-018)
const oldGeneric = { tool: 'generic', steps } satisfies ExploreBlock;

const mathSkill = {
  id: 'math.g1.u1.s1',
  title: t('Menjumlah sampai 20', 'Adding to 20'),
  generators: [{ type: 'arith.add', params: { max: 20 }, formats: ['mcq', 'input'] }],
  explain: t('Gabungkan lalu hitung.', 'Join, then count.'),
  explore: { tool: 'counters', params: { op: 'add', max: 20 }, steps },
} satisfies Skill;

// @ts-expect-error counters only takes add/sub
const wrongOp = { tool: 'counters', params: { op: 'mul', max: 20 }, steps } satisfies ExploreBlock;

// Each tool is one lazy chunk; the props it gets never include Dexie or the api.
const fakeTool = {} as Component<ExploreToolProps<unknown, unknown>>;
const tools = {
  counters: () => Promise.resolve({ default: fakeTool }),
  array: () => Promise.resolve({ default: fakeTool }),
  pattern: () => Promise.resolve({ default: fakeTool }),
  items: () => Promise.resolve({ default: fakeTool }),
} satisfies ExploreTools;

// `demonstrate` = the core of one Challenge question; the tool acts out the right answer (D-017 a).
// `rng` = new seeded Rng per "Benda baru" round (D-018 c).
const showMe = {
  params: { op: 'add', max: 10 },
  rng: createRng(1),
  reduceMotion: true,
  onchange: () => {},
  demonstrate: { a: 3, b: 4 },
} satisfies ExploreToolProps<ExploreToolParams['counters'], ExploreDemoCore['counters']>;

const patternDemo = { period: '0,1,2', shown: 7 } satisfies ExploreDemoCore['pattern'];

// @ts-expect-error a counters demo takes the a/b core, not a pattern core
const wrongDemo = { period: '0,1', shown: 4 } satisfies ExploreDemoCore['counters'];

describe('explore contract examples (D-015, D-017)', () => {
  it('has one block and one registry entry per tool id (D-018: items, no generic)', () => {
    expect(explores.map((e) => e.tool)).toEqual(['counters', 'array', 'pattern', 'items']);
    expect(Object.keys(tools)).toEqual(['counters', 'array', 'pattern', 'items']);
    expect(oldGeneric.tool).toBe('generic');
    expect(showMe.demonstrate).toEqual({ a: 3, b: 4 });
    expect(patternDemo.shown).toBe(7);
    expect(wrongDemo.shown).toBe(4);
    expect(mathSkill.explore.steps).toHaveLength(2);
    expect(wrongOp.tool).toBe('counters');
  });
});

describe('engine contract examples (D-014)', () => {
  it('covers all 9 formats exactly once', () => {
    const formats: QuestionFormat[] = questions.map((q) => q.format);
    const all: (keyof AnswerByFormat)[] = [
      'mcq',
      'input',
      'tf',
      'dragdrop',
      'match',
      'order',
      'tap',
      'listen',
      'draw',
    ];
    expect(new Set(formats)).toEqual(new Set(all));
  });

  it('lists locked units in the grade index only', () => {
    expect(index.units.map((u) => u.id)).toContain('gp.g1.u3');
    expect(unit.skills[0]?.id.startsWith(`${unit.id}.s`)).toBe(true);
  });
});
