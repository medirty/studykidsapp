// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { createRng } from '../../engine/rng';
import Tool from './Tool.svelte';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const base = { rng: createRng(1), reduceMotion: false, params: { maxPeriod: 3 } };
const slot = () => document.querySelector('.slot')!;
const choice = (name: string) => screen.getByRole('button', { name: new RegExp(name) });

test('salah = pesan lembut tanpa menandai benar; benar = kalimat motif', async () => {
  const onchange = vi.fn();
  render(Tool, { ...base, onchange, demonstrate: undefined });
  const ids: string[] = [];
  for (const b of screen.getAllByRole('button')) {
    await fireEvent.click(b);
    ids.push(onchange.mock.lastCall![0].id);
    expect(slot().classList.contains('right')).toBe(ids.at(-1) !== 'Coba lihat polanya lagi.');
  }
  expect(ids).toContain('Coba lihat polanya lagi.');
  expect(ids.filter((i) => i !== 'Coba lihat polanya lagi.')).toHaveLength(1);
});

test('demonstrate: langkah, tombol mati selama peragaan lalu bebas', async () => {
  vi.useFakeTimers();
  const onchange = vi.fn();
  render(Tool, { ...base, onchange, demonstrate: { period: '0,1', shown: 4 } });
  expect(onchange.mock.calls[0]![0].id).toBe('Lihat, 2 gambar ini berulang terus.');
  expect(choice('Lingkaran')).toHaveProperty('disabled', true);
  await vi.advanceTimersByTimeAsync(700);
  expect(onchange.mock.calls[1]![0].id).toBe('● Lingkaran');
  expect(slot().classList.contains('right')).toBe(true);
  expect(choice('Lingkaran')).toHaveProperty('disabled', false);
});

test('demonstrate + reduceMotion: keadaan akhir langsung, satu laporan', () => {
  const onchange = vi.fn();
  render(Tool, { ...base, reduceMotion: true, onchange, demonstrate: { period: '0,1', shown: 4 } });
  expect(onchange).toHaveBeenCalledTimes(1);
  expect(slot().classList.contains('right')).toBe(true);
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
