// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { createRng } from '../../engine/rng';
import type { ExploreItem } from '../../engine/types';
import Tool from './Tool.svelte';

afterEach(cleanup);

const makeThings = (): ExploreItem[] =>
  Array.from({ length: 8 }, (_, i) => ({
    icon: '🧴',
    label: { id: `benda${i}`, en: `thing${i}` },
    result: { id: `hasil${i}`, en: `result${i}` },
    ...(i === 0 ? { resultIcon: '🟠' } : {}),
  }));
const target = { icon: '♻️', label: { id: 'tong', en: 'bin' } };
// daftar baru per test: state "sudah tampil" melekat pada daftarnya
const props = (things: ExploreItem[], onchange = vi.fn()) => ({
  params: { target, things },
  rng: createRng(7),
  reduceMotion: false,
  onchange,
  demonstrate: undefined,
});

test('menampilkan 6 benda; ketuk = hasil di target, onchange, ✓ penanda', async () => {
  const onchange = vi.fn();
  const things = makeThings();
  render(Tool, props(things, onchange));
  const buttons = screen.getAllByRole('button');
  expect(buttons).toHaveLength(6);
  await fireEvent.click(buttons[0]!);
  const text = buttons[0]!.textContent!;
  const idx = /benda(\d)/.exec(text)![1];
  expect(onchange).toHaveBeenCalledWith(things[Number(idx)]!.result);
  expect(screen.getByRole('status').textContent).toBe(things[Number(idx)]!.result.id);
  expect(buttons[0]!.textContent).toContain('✓');
});

test('"Benda baru" (remount, rng lain) mengutamakan benda yang belum tampil', () => {
  const things = makeThings();
  const first = render(Tool, props(things));
  const seen = new Set(
    screen.getAllByRole('button').map((b) => b.textContent!.match(/benda\d/)![0]),
  );
  first.unmount();
  render(Tool, { ...props(things), rng: createRng(8) });
  const next = screen.getAllByRole('button').map((b) => b.textContent!.match(/benda\d/)![0]);
  expect(next.filter((n) => seen.has(n)).length).toBe(4); // 8 benda: 2 baru + 4 dilengkapi dari yang lama
});

test('alat tidak mengimpor services/ atau stores/ (D-015 e)', () => {
  const files = import.meta.glob('./*.{ts,svelte}', {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  for (const [path, src] of Object.entries(files)) {
    if (path.endsWith('.test.ts')) continue;
    expect(src as string, path).not.toMatch(/from '[./]+\/(services|stores)\//);
    expect(src as string, path).not.toMatch(/engine\/session/);
  }
});
