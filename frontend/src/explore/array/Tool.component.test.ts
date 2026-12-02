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
const eq = () => document.querySelector('.toy-eq')!.textContent;
const boxes = () => document.querySelectorAll('.gc').length;
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

test('mul: tambah baris/kolom, kalimat dilaporkan, jawaban terbuka di target', async () => {
  const onchange = vi.fn();
  render(Tool, { ...base, params: { op: 'mul', max: 5 }, onchange, demonstrate: undefined });
  const [, a, b] = /^(\d+) × (\d+) = \?$/.exec(eq()!)!.map(Number) as [number, number, number];
  expect(boxes()).toBe(1);
  for (let i = 1; i < a; i++) await click('＋ baris');
  for (let i = 1; i < b; i++) await click('＋ kolom');
  expect(boxes()).toBe(a * b);
  expect(eq()).toBe(`${a} × ${b} = ${a * b}`);
  expect(onchange).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: `${a} × ${b} = ${a * b}` }),
  );
  expect(screen.getByRole('button', { name: '＋ baris' })).toHaveProperty('disabled', true);
});

test('div: baris tetap = pembagi, hanya kolom yang bertambah', async () => {
  render(Tool, {
    ...base,
    params: { op: 'div', max: 5 },
    onchange: vi.fn(),
    demonstrate: undefined,
  });
  expect(screen.queryByRole('button', { name: '＋ baris' })).toBeNull();
  const [, a, b] = /^(\d+) ÷ (\d+) = \?$/.exec(eq()!)!.map(Number) as [number, number, number];
  for (let i = 1; i < a / b; i++) await click('＋ kolom');
  expect(boxes()).toBe(a);
  expect(eq()).toBe(`${a} ÷ ${b} = ${a / b}`);
});

test('demonstrate: langkah demi langkah, tombol mati selama peragaan lalu bebas', async () => {
  vi.useFakeTimers();
  const onchange = vi.fn();
  render(Tool, {
    ...base,
    params: { op: 'mul', max: 5 },
    onchange,
    demonstrate: { a: 3, b: 4 },
  });
  expect(onchange.mock.calls[0]![0].id).toBe('Buat 3 baris.');
  expect(screen.getByRole('button', { name: '＋ kolom' })).toHaveProperty('disabled', true);
  await vi.advanceTimersByTimeAsync(1200);
  expect(onchange.mock.calls[2]![0].id).toBe('Hitung semua kotaknya: 12!');
  expect(eq()).toBe('3 × 4 = 12');
  expect(boxes()).toBe(12);
});

test('demonstrate + reduceMotion: keadaan akhir langsung dengan satu laporan', () => {
  const onchange = vi.fn();
  render(Tool, {
    ...base,
    reduceMotion: true,
    params: { op: 'div', max: 5 },
    onchange,
    demonstrate: { a: 12, b: 3 },
  });
  expect(onchange).toHaveBeenCalledTimes(1);
  expect(eq()).toBe('12 ÷ 3 = 4');
});

test('alat tidak mengimpor services/ atau stores/ (D-015 e, tidak menulis progres)', () => {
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
