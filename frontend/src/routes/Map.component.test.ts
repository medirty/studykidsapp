// @vitest-environment jsdom
import { faPlus, faSquarePlus } from '@fortawesome/free-solid-svg-icons';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { beforeAll, expect, test } from 'vitest';
import { api } from '../services/api';
import { profile } from '../stores/profile.svelte';
import Map from './Map.svelte';
import MapGames from './MapGames.svelte';
import MapIsland from './MapIsland.svelte';

beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});

test('Map math: daftar pulau = kartu tautan ke halaman pulau (progres terlihat), tanpa legenda', async () => {
  render(Map, { params: { subject: 'math' } });
  const island = await screen.findByRole('link', { name: /^Pulau 1 ·/ });
  expect(island.getAttribute('href')).toBe('#/map/math/island/math.g1.u1');
  expect(island.textContent).toContain('0/3 skill');
  expect(screen.queryByRole('link', { name: /Menjumlah dua bilangan satu angka/ })).toBeNull();
  expect(screen.queryByLabelText('Arti tanda')).toBeNull();
});

test('Map math: kartu Mini game menuju halaman mini game dan terkunci sampai Pulau 1 tuntas', async () => {
  render(Map, { params: { subject: 'math' } });
  const games = await screen.findByRole('link', { name: /Mini game/ });
  expect(games.getAttribute('href')).toBe('#/map/math/games');
  expect(games.textContent).toContain('Tuntaskan Pulau 1 untuk membuka');
  expect(screen.queryByText('Baru!')).toBeNull();
});

test('Halaman pulau: kotak skill terbuka & terkunci, status berupa teks, tombol kembali ke peta', async () => {
  render(MapIsland, { params: { subject: 'math', unit: 'math.g1.u1' } });
  const first = await screen.findByRole('link', { name: /Menjumlah dua bilangan satu angka/ });
  expect(first.getAttribute('href')).toBe('#/explore/math.g1.u1.s1');
  expect(first.textContent).toContain('Siap dimainkan');
  // Ikon sesuai topik skill (s1 = plus), unik per skill, bukan ▶ yang sama untuk semua.
  const path = (el: Element) => el.querySelector('.emoji path')?.getAttribute('d');
  expect(path(first)).toBe(faPlus.icon[4]);
  const second = screen.getByText('Menjumlah tanpa melewati 10').closest('.tile')!;
  expect(path(second)).toBe(faSquarePlus.icon[4]);
  expect(second.querySelector('.mark')).not.toBeNull(); // lencana kunci
  expect(screen.getAllByText('Terkunci').length).toBe(2); // sr-only; tak terlihat (CR-015)
  expect(second.querySelector('.tag')).toBeNull();
  const back = screen.getByRole('link', { name: 'Peta belajar' });
  expect(back.getAttribute('href')).toBe('#/map/math');
  expect(back.className).toContain('back');
});

test('Halaman pulau: unit yang tak ada tidak menampilkan kotak skill', async () => {
  render(MapIsland, { params: { subject: 'math', unit: 'math.g1.u99' } });
  await screen.findByRole('status');
  expect(screen.queryByRole('link', { name: /Menjumlah/ })).toBeNull();
});

test('Halaman mini game: kotak terkunci dengan petunjuk cara membukanya', async () => {
  render(MapGames, { params: { subject: 'math' } });
  expect(await screen.findByText('Tuntaskan Pulau 1 untuk membuka')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /Balon Angka/ })).toBeNull();
});

test('Map: tombol "Buka semua materi" membuka modal info', async () => {
  render(Map, { params: { subject: 'english' } });
  await fireEvent.click(await screen.findByRole('button', { name: 'Buka semua materi' }));
  expect(screen.getByRole('dialog')).toBeTruthy();
});

test('Map: mapel di luar demo terkunci; mapel tak dikenal = 404 ramah', async () => {
  const locked = render(Map, { params: { subject: 'english' } });
  expect(await screen.findByText('Pelajaran ini ada di paket lengkap.')).toBeTruthy();
  locked.unmount();
  render(Map, { params: { subject: 'nope' } });
  expect(screen.getByRole('heading', { name: /halaman tidak ketemu/ })).toBeTruthy();
});

test('Pulau 1 tuntas: kartu Mini game ber-"Baru!", halaman mini game membuka game, penanda hilang setelah dibuka', async () => {
  const profileId = profile.active!.id;
  for (const s of ['s1', 's2', 's3']) {
    for (let n = 0; n < 12; n++) {
      await api.recordProgress({
        clientEventId: `${s}-${n}`,
        profileId,
        skillId: `math.g1.u1.${s}`,
        correct: true,
        format: 'mcq',
        difficulty: 1,
        durationMs: 1000,
        createdAt: new Date().toISOString(),
      });
    }
  }
  const list = render(Map, { params: { subject: 'math' } });
  expect((await screen.findByRole('link', { name: /^Pulau 1 ·/ })).textContent).toContain(
    '3/3 skill',
  );
  expect(screen.getByText('Baru!')).toBeTruthy();
  list.unmount();

  render(MapGames, { params: { subject: 'math' } });
  const game = await screen.findByRole('link', { name: /Balon Angka/ });
  expect(game.getAttribute('href')).toBe('#/game/balloon');
  expect(screen.getByText('Baru!')).toBeTruthy();
  await fireEvent.click(game);
  await waitFor(() => expect(screen.queryByText('Baru!')).toBeNull());
  expect(await api.getSetting('seenGames')).toEqual([`${profileId}:balloon`]);
});
