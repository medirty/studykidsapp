import { expect, it } from 'vitest';
import type { Unit } from '../engine/types';
import { iconDefs } from '../components/ui/icons';

const files = import.meta.glob<Unit>('./*/g*/u*.json', { eager: true, import: 'default' });
const regs = import.meta.glob<Record<string, unknown>>('./*/icons.ts', {
  eager: true,
  import: 'default',
});
const entries = Object.entries(files).flatMap(([path, u]) =>
  u.skills.map((s) => ({ id: s.id, icon: s.icon, subject: path.split('/')[1] })),
);
const registry = (subject: string) => regs[`./${subject}/icons.ts`] ?? {};
// Ikon set UI (status ✓/▶/🔒 dll.) tidak boleh dipakai topik skill agar tidak tertukar (D-020 d4).
const uiNames = new Set(Object.values(iconDefs).map((d) => d.iconName));

it('konten ditemukan (guard supaya tes ini tidak lolos kosong)', () => {
  expect(entries.length).toBeGreaterThan(100);
});

it('d1+d2: setiap skill punya icon yang ada di registri mapelnya', () => {
  const bad = entries
    .filter((e) => !e.icon || !(e.icon in registry(e.subject ?? '')))
    .map((e) => e.id);
  expect(bad).toEqual([]);
});

it('d3: icon unik secara global (satu ikon per skill)', () => {
  const seen = new Map<string, string>();
  const dup = entries.flatMap((e) => {
    const other = seen.get(e.icon!);
    seen.set(e.icon!, e.id);
    return other ? [`${e.icon}: ${other} & ${e.id}`] : [];
  });
  expect(dup).toEqual([]);
});

it('d4: tidak memakai ikon set UI', () => {
  expect(entries.filter((e) => uiNames.has(e.icon as never)).map((e) => e.id)).toEqual([]);
});

it('d5: setiap entri registri dipakai minimal satu skill', () => {
  const used = new Set(entries.map((e) => e.icon));
  const dead = Object.values(regs).flatMap((r) => Object.keys(r).filter((k) => !used.has(k)));
  expect(dead).toEqual([]);
});
