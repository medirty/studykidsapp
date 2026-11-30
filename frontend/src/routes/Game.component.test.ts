// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { beforeAll, expect, test } from 'vitest';
import { openDb } from '../services/db';
import { profile } from '../stores/profile.svelte';
import Game from './Game.svelte';

beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});

test('Game: main → jeda (waktu berhenti) → selesai → hasil; event tersimpan lewat jalur sesi', async () => {
  render(Game, { params: { gameId: 'balloon' } });
  const balloons = await screen.findAllByRole('button', { name: /^\d+$/ });
  await fireEvent.click(balloons[0]!);
  const db = await openDb();
  await waitFor(async () => expect(await db.progressEvents.count()).toBe(1));
  expect(await db.syncQueue.count()).toBe(1);

  await fireEvent.click(screen.getByRole('button', { name: /Jeda/ }));
  expect(await screen.findByRole('heading', { name: 'Game dijeda' })).toBeTruthy();
  await fireEvent.click(screen.getByRole('button', { name: 'Selesai sekarang' }));
  expect(await screen.findByRole('heading', { name: 'Seru sekali, Dina!' })).toBeTruthy();
});

test('Game: id tidak dikenal = halaman 404 ramah', async () => {
  render(Game, { params: { gameId: 'nope' } });
  expect(await screen.findByRole('heading')).toBeTruthy();
});

test('Game batik: profil kelas 1 mendapat pola dari skill art.pattern', async () => {
  render(Game, { params: { gameId: 'batik' } });
  expect(await screen.findByRole('heading', { name: 'Lanjutkan pola batiknya!' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Pola Batik' })).toBeTruthy();
  await fireEvent.click(
    screen.getAllByRole('button', { name: /Lingkaran|Belah|Segitiga|Persegi|Bintang|Hati/ })[0]!,
  );
  const db = await openDb();
  await waitFor(async () => expect(await db.progressEvents.count()).toBeGreaterThanOrEqual(1));
});
