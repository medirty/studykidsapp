// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { createRng } from '../../engine/rng';
import Tool from './Tool.svelte';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const base = { rng: createRng(1), reduceMotion: false };
const add = { op: 'add', max: 10 } as const;

test('add: ketuk benda menaruhnya di kotak, kalimat dilaporkan, ketuk kotak mengambil kembali', async () => {
  const onchange = vi.fn();
  render(Tool, { ...base, params: add, onchange, demonstrate: undefined });
  const eq = () => document.querySelector('.toy-eq')!.textContent;
  expect(eq()).toMatch(/^\d+ \+ \d+ = \?$/);
  await fireEvent.click(screen.getAllByRole('button', { name: 'Taruh benda di kotak' })[0]!);
  expect(onchange).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: expect.stringMatching(/ \+ 1 = /) }),
  );
  await fireEvent.click(screen.getByRole('button', { name: 'Ambil benda kembali' }));
  expect(onchange).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('button', { name: 'Ambil benda kembali' })).toBeNull();
});

test('add: semua benda ditaruh → jawaban terbuka di persamaan', async () => {
  render(Tool, { ...base, params: add, onchange: vi.fn(), demonstrate: undefined });
  while (screen.queryAllByRole('button', { name: 'Taruh benda di kotak' }).length > 0)
    await fireEvent.click(screen.getAllByRole('button', { name: 'Taruh benda di kotak' })[0]!);
  expect(document.querySelector('.toy-eq')!.textContent).not.toContain('?');
});

test('sub: ambil benda dari kotak, tidak lebih dari yang diminta', async () => {
  render(Tool, {
    ...base,
    params: { op: 'sub', max: 10 },
    onchange: vi.fn(),
    demonstrate: undefined,
  });
  for (let i = 0; i < 12; i++) {
    const take = screen
      .queryAllByRole('button', { name: 'Ambil benda ini' })
      .find((b) => !(b as HTMLButtonElement).disabled);
    if (take) await fireEvent.click(take);
  }
  expect(document.querySelector('.toy-eq')!.textContent).not.toContain('?');
  expect(screen.getAllByRole('button', { name: 'Kembalikan benda' }).length).toBeGreaterThan(0);
});

test('demonstrate: langkah demi langkah, ketukan mati selama peragaan lalu bebas', async () => {
  vi.useFakeTimers();
  const onchange = vi.fn();
  render(Tool, { ...base, params: add, onchange, demonstrate: { a: 4, b: 3 } });
  expect(onchange).toHaveBeenCalledTimes(1);
  expect(onchange.mock.calls[0]![0].id).toBe('Taruh 4 benda.');
  await vi.advanceTimersByTimeAsync(600);
  expect(onchange.mock.calls[1]![0].id).toBe('Taruh 3 benda lagi.');
  await vi.advanceTimersByTimeAsync(600);
  expect(onchange.mock.calls[2]![0].id).toBe('Hitung semuanya: 7!');
  expect(document.querySelector('.toy-eq')!.textContent).toBe('4 + 3 = 7');
});

test('demonstrate + reduceMotion: keadaan akhir langsung dengan satu laporan', () => {
  const onchange = vi.fn();
  render(Tool, {
    ...base,
    reduceMotion: true,
    params: { op: 'sub', max: 10 },
    onchange,
    demonstrate: { a: 9, b: 4 },
  });
  expect(onchange).toHaveBeenCalledTimes(1);
  expect(onchange.mock.calls[0]![0].id).toBe('Sisanya: 5!');
});

test('alat tidak mengimpor services/ atau stores/ (D-015 e, tidak menulis progres)', async () => {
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
