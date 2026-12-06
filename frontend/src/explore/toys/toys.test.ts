// Cross-layer rules for toys (D-021 h): content ↔ registry. Engine does not import explore/, so the tie lives here.
import { describe, expect, it } from 'vitest';
import type { ToyBlock, Unit } from '../../engine/types';
import { toys } from './index';

const units = import.meta.glob<Unit>('../../content/*/g*/u*.json', {
  eager: true,
  import: 'default',
});
const indexes = import.meta.glob<string>('./*/g*/index.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const withToy = Object.values(units).flatMap((u) =>
  u.skills
    .filter((s) => s.explore && 'toy' in s.explore)
    .map((s) => ({ id: s.id, block: s.explore as ToyBlock })),
);

describe('toys', () => {
  it('guard: at least one skill already has a toy', () => {
    expect(withToy.length).toBeGreaterThan(0);
  });

  it('1: every explore.toy exists in the registry', () => {
    expect(withToy.filter((s) => !(s.block.toy in toys)).map((s) => s.id)).toEqual([]);
  });

  it('2: every toyId is used by exactly one skill', () => {
    const used = withToy.map((s) => s.block.toy);
    expect(used.filter((id, i) => used.indexOf(id) !== i)).toEqual([]);
  });

  it('3: every registry entry is used (no dead chunk)', () => {
    const used = new Set(withToy.map((s) => s.block.toy));
    expect(Object.keys(toys).filter((id) => !used.has(id))).toEqual([]);
  });

  it('4: skill text keys = ToyInfo.text, no more, no less', () => {
    for (const { id, block } of withToy) {
      const want = [...(toys[block.toy]?.text ?? [])].sort();
      expect({ id, keys: Object.keys(block.text ?? {}).sort() }).toEqual({ id, keys: want });
    }
  });

  it('5+6: toyIds and import() paths are unique across index.ts files', () => {
    const ids: string[] = [];
    const paths: string[] = [];
    for (const src of Object.values(indexes)) {
      ids.push(...[...src.matchAll(/^ {2}'([a-z][a-z0-9-]+)': \{/gm)].map((m) => m[1]!));
      paths.push(...[...src.matchAll(/import\('([^']+)'\)/g)].map((m) => m[1]!));
    }
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
    expect(paths.length).toBeGreaterThanOrEqual(ids.length);
  });

  it('7: registry folder = subject + grade of the skill', () => {
    const where = new Map<string, string>();
    for (const [path, src] of Object.entries(indexes)) {
      const [, subject, grade] = path.split('/');
      for (const m of src.matchAll(/^ {2}'([a-z][a-z0-9-]+)': \{/gm))
        where.set(m[1]!, `${subject}.${grade}`);
    }
    for (const { id, block } of withToy)
      expect(id.startsWith(`${where.get(block.toy)}.`), id).toBe(true);
  });
});
