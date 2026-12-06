import { describe, expect, it } from 'vitest';
import { checkContentSet, checkIndex, checkUnit } from './content-check';
import type { GradeIndex, Skill, Unit } from './types';

const t = (s: string) => ({ id: s, en: s });
const skill = (id: string, extra: Partial<Skill> = {}): Skill => ({
  id,
  title: t('skill'),
  explain: t('explain'),
  generators: [{ type: 'arith.add', params: { digits: 1 }, formats: ['mcq'] }],
  explore: { tool: 'counters', params: { op: 'add', max: 10 }, steps: [t('step')] },
  ...extra,
});
const unit = (id = 'math.g1.u1', skills = [1, 2, 3].map((n) => skill(`${id}.s${n}`))): Unit => ({
  id,
  title: t('unit'),
  skills,
});
const P = '../content/math/g1/u1.json';
const IP = '../content/math/g1/index.json';
const index: GradeIndex = { id: 'math.g1', units: [{ id: 'math.g1.u1', title: t('unit') }] };
const demo = { subjects: ['math' as const], unitLimit: 2 };

describe('checkUnit', () => {
  it('accepts a valid unit', () => {
    expect(checkUnit(unit(), P)).toEqual([]);
  });

  it('id must match the path; ≥ 3 skills; skill ids `${unitId}.s<n>`', () => {
    expect(checkUnit(unit('math.g1.u2'), P).join()).toMatch(/math\.g1\.u1/);
    expect(checkUnit(unit('math.g1.u1', [skill('math.g1.u1.s1')]), P).join()).toMatch(/3 skill/);
    expect(
      checkUnit(
        unit(
          'math.g1.u1',
          [1, 2, 3].map(() => skill('x.s1')),
        ),
        P,
      ).join(),
    ).toMatch(/x\.s1/);
    expect(checkUnit(unit(), 'somewhere/else.json').join()).toMatch(/path/);
  });

  it('texts need both languages', () => {
    const u = unit();
    u.title = { id: 'judul', en: ' ' };
    (u.skills[0] as Skill).explain = { id: 'x' } as never;
    expect(checkUnit(u, P)).toHaveLength(2);
  });

  it('generator refs: registered type, ≥ 1 ref, formats non-empty and supported', () => {
    const bad = [
      skill('math.g1.u1.s1', { generators: [] }),
      skill('math.g1.u1.s2', { generators: [{ type: 'nope', params: {}, formats: ['mcq'] }] }),
      skill('math.g1.u1.s3', {
        generators: [{ type: 'arith.add', params: { digits: 1 }, formats: ['draw'] }],
      }),
    ];
    const errors = checkUnit(
      unit('math.g1.u1', [
        ...bad,
        skill('math.g1.u1.s4', { generators: [{ type: 'arith.add', params: {}, formats: [] }] }),
      ]),
      P,
    );
    expect(errors.join('\n')).toMatch(/generator/);
    expect(errors.join('\n')).toMatch(/nope/);
    expect(errors.join('\n')).toMatch(/draw/);
    expect(errors).toHaveLength(4);
  });

  it('bank items: unique ids, bilingual prompt, format listed in the ref, every ref format has items', () => {
    const items = [
      { id: 'a', format: 'tf', prompt: t('p'), answer: true },
      { id: 'a', format: 'tf', prompt: t('p'), answer: false },
      { id: 'b', format: 'input', prompt: { id: 'p', en: '' }, accept: ['x'] },
    ];
    const s = skill('math.g1.u1.s1', {
      generators: [{ type: 'bank', params: { items }, formats: ['tf', 'mcq'] }],
    });
    const errors = checkUnit(
      unit('math.g1.u1', [s, skill('math.g1.u1.s2'), skill('math.g1.u1.s3')]),
      P,
    );
    expect(errors.join('\n')).toMatch(/duplicate.*a/);
    expect(errors.join('\n')).toMatch(/b.*prompt/);
    expect(errors.join('\n')).toMatch(/b.*input/);
    expect(errors.join('\n')).toMatch(/mcq/);
    const noItems = skill('math.g1.u1.s1', {
      generators: [{ type: 'bank', params: {}, formats: ['tf'] }],
    });
    expect(
      checkUnit(
        unit('math.g1.u1', [noItems, skill('math.g1.u1.s2'), skill('math.g1.u1.s3')]),
        P,
      ).join(),
    ).toMatch(/items/);
  });
});

describe('explore block (D-015)', () => {
  const steps = [t('a'), t('b')];
  const check = (explore: unknown, extra: Partial<Skill> = {}) =>
    checkUnit(
      unit('math.g1.u1', [
        skill('math.g1.u1.s1', { explore, ...extra } as Partial<Skill>),
        skill('math.g1.u1.s2'),
        skill('math.g1.u1.s3'),
      ]),
      P,
    );

  const thing = (n: number) => ({ icon: '🧴', label: t(`thing ${n}`), result: t(`result ${n}`) });
  const things = [1, 2, 3, 4, 5, 6].map(thing);
  const items = (p: Record<string, unknown>) => ({
    tool: 'items',
    params: { target: { icon: '♻️', label: t('bin') }, things, ...p },
    steps: [t('a')],
  });

  it('accepts every tool block, and skills without one', () => {
    expect(check({ tool: 'counters', params: { op: 'sub', max: 10 }, steps })).toEqual([]);
    expect(check({ tool: 'array', params: { op: 'div', max: 6 }, steps })).toEqual([]);
    expect(check({ tool: 'pattern', params: { maxPeriod: 4 }, steps })).toEqual([]);
    expect(check(items({}))).toEqual([]);
    expect(check(items({ things: [{ ...thing(0), resultIcon: '🟠' }, ...things] }))).toEqual([]);
    expect(check(undefined)).toEqual([]);
  });

  it('items: target, 6–24 things with icon + bilingual label/result, unique labels (D-018 b)', () => {
    expect(check(items({ target: { icon: '', label: t('bin') } })).join()).toMatch(/target/);
    expect(check(items({ target: undefined })).join()).toMatch(/target/);
    expect(check(items({ things: things.slice(0, 5) })).join()).toMatch(/6–24 things/);
    expect(check(items({ things: undefined })).join()).toMatch(/6–24 things/);
    const many = Array.from({ length: 25 }, (_, n) => thing(n));
    expect(check(items({ things: many })).join()).toMatch(/6–24 things/);
    const noResult = [{ icon: '🍌', label: t('x'), result: { id: 'y', en: '' } }, ...things];
    expect(check(items({ things: noResult })).join()).toMatch(/thing 1: result/);
    const noIcon = [{ ...thing(0), icon: ' ' }, ...things];
    expect(check(items({ things: noIcon })).join()).toMatch(/thing 1: icon/);
    const badResultIcon = [{ ...thing(0), resultIcon: '' }, ...things];
    expect(check(items({ things: badResultIcon })).join()).toMatch(/thing 1: resultIcon/);
    expect(check(items({ things: [thing(1), ...things] })).join()).toMatch(
      /duplicate thing "thing 1"/,
    );
  });

  it('rejects unknown tools (generic is gone, D-018) and bad tool params', () => {
    expect(check({ tool: 'abacus', steps }).join()).toMatch(/unknown explore tool "abacus"/);
    expect(check({ tool: 'generic', steps }).join()).toMatch(/unknown explore tool "generic"/);
    expect(check({ tool: 'counters', params: { op: 'mul', max: 20 }, steps }).join()).toMatch(
      /counters params/,
    );
    expect(check({ tool: 'counters', params: { op: 'add', max: 15 }, steps }).join()).toMatch(
      /counters params/,
    );
    expect(check({ tool: 'array', params: { op: 'mul', max: 11 }, steps }).join()).toMatch(
      /array params/,
    );
    expect(check({ tool: 'array', steps }).join()).toMatch(/array params/);
    expect(check({ tool: 'pattern', params: { maxPeriod: 5 }, steps }).join()).toMatch(
      /pattern params/,
    );
    expect(check({ tool: 'pattern', params: { maxPeriod: 1 }, steps }).join()).toMatch(
      /pattern params/,
    );
  });

  it('needs 1–4 bilingual steps (instruction sentences, D-018 e)', () => {
    const pattern = (s: unknown[]) =>
      check({ tool: 'pattern', params: { maxPeriod: 2 }, steps: s });
    expect(pattern([t('a')])).toEqual([]);
    expect(pattern([]).join()).toMatch(/1–4 steps/);
    expect(pattern([1, 2, 3, 4, 5].map(() => t('a'))).join()).toMatch(/1–4 steps/);
    expect(pattern([t('a'), { id: 'b', en: '' }]).join()).toMatch(/explore step 2/);
  });
});

describe('checkIndex', () => {
  it('accepts a valid index and rejects bad ids, duplicates and texts', () => {
    expect(checkIndex(index, IP)).toEqual([]);
    expect(checkIndex({ ...index, id: 'math.g2' }, IP).join()).toMatch(/math\.g1/);
    const dup = {
      id: 'math.g1',
      units: [
        index.units[0],
        { id: 'math.g1.u1', title: t('') },
        { id: 'art.g1.u2', title: t('x') },
      ],
    } as GradeIndex;
    expect(checkIndex(dup, IP)).toHaveLength(3);
    expect(checkIndex(index, 'x.json').join()).toMatch(/path/);
  });
});

describe('checkContentSet', () => {
  it('passes for demo units listed in their index', () => {
    expect(checkContentSet({ [P]: unit() }, { [IP]: index }, demo)).toEqual([]);
  });

  it('only demo subjects with n ≤ unitLimit may ship (FR-10)', () => {
    const errors = checkContentSet(
      {
        '../content/math/g1/u3.json': unit('math.g1.u3'),
        '../content/art/g1/u1.json': unit('art.g1.u1'),
      },
      {},
      demo,
    );
    expect(errors.join('\n')).toMatch(/u3.*unitLimit/);
    expect(errors.join('\n')).toMatch(/art.*demo/);
    expect(errors.join('\n')).toMatch(/index/);
  });

  it('every skill of a shipped unit has an explore block (CR-013)', () => {
    const bare = unit(
      'math.g1.u1',
      [1, 2, 3].map((n) => ({ ...skill(`math.g1.u1.s${n}`), explore: undefined })),
    );
    const errors = checkContentSet({ [P]: bare }, { [IP]: index }, demo);
    expect(errors).toHaveLength(3);
    expect(errors.join('\n')).toMatch(/math\.g1\.u1\.s2.*explore/);
  });

  it('skill ids are unique across all content', () => {
    const a = unit();
    const b = unit('math.g1.u2', a.skills);
    const errors = checkContentSet(
      { [P]: a, '../content/math/g1/u2.json': b },
      { [IP]: index },
      demo,
    );
    expect(errors.join('\n')).toMatch(/duplicate skill/);
    expect(errors.join('\n')).toMatch(/math\.g1\.u2.*not listed/);
  });
});

describe('toy block (D-021 e, h)', () => {
  const steps = [t('a')];
  const check = (explore: unknown) =>
    checkUnit(
      unit('math.g1.u1', [
        skill('math.g1.u1.s1', { explore } as Partial<Skill>),
        skill('math.g1.u1.s2'),
        skill('math.g1.u1.s3'),
      ]),
      P,
    );

  it('accepts a toy with or without text', () => {
    expect(check({ toy: 'apple-baskets', steps })).toEqual([]);
    expect(check({ toy: 'apple-baskets', text: { basket: t('Keranjang') }, steps })).toEqual([]);
  });

  it('rejects bad toyId, mixed tool + toy, bad text keys/values, bad step count', () => {
    expect(check({ toy: 'Apple_Baskets', steps }).join()).toMatch(/toyId/);
    expect(check({ toy: 'ab', steps }).join()).toMatch(/toyId/);
    expect(check({ toy: 'apple-baskets', tool: 'counters', steps }).join()).toMatch(/toy.*tool/);
    expect(check({ toy: 'apple-baskets', text: { '1x': t('a') }, steps }).join()).toMatch(
      /text key/,
    );
    expect(
      check({ toy: 'apple-baskets', text: { basket: { id: 'x', en: '' } }, steps }).join(),
    ).toMatch(/explore text basket/);
    expect(check({ toy: 'apple-baskets', steps: [] }).join()).toMatch(/1–4 steps/);
  });
});
