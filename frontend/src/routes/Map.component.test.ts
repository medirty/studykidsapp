// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { beforeAll, expect, test } from 'vitest';
import { api } from '../services/api';
import { profile } from '../stores/profile.svelte';
import Map from './Map.svelte';

beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});

test('Map math: pulau tertutup dulu; diketuk menampilkan kotak skill (status ada di tiap kotak, bukan warna saja)', async () => {
  render(Map, { params: { subject: 'math' } });
  const island = await screen.findByRole('button', { name: /Pulau 1/ });
  expect(island.getAttribute('aria-expanded')).toBe('false');
  expect(screen.queryByRole('link', { name: /Menjumlah dua bilangan satu angka/ })).toBeNull();
  expect(island.textContent).toContain('0/3 skill');
  await fireEvent.click(island);
  expect(island.getAttribute('aria-expanded')).toBe('true');
  const first = screen.getByRole('link', { name: /Menjumlah dua bilangan satu angka/ });
  expect(first.getAttribute('href')).toBe('#/explore/math.g1.u1.s1');
  expect(first.textContent).toContain('Siap dimainkan');
  expect(screen.getAllByText('Terkunci').length).toBeGreaterThan(0);
  expect(screen.queryByLabelText('Arti tanda')).toBeNull();
});

test('Map math: kotak mini game terpisah dan terkunci sampai Pulau 1 tuntas', async () => {
  render(Map, { params: { subject: 'math' } });
  expect(await screen.findByRole('heading', { name: 'Mini game' })).toBeTruthy();
  expect(screen.getByText('Tuntaskan Pulau 1 untuk membuka')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /Balon Angka/ })).toBeNull();
  expect(screen.queryByText('Baru!')).toBeNull();
});

test('BackButton: Map memakai tombol kembali ke Beranda (tautan berperan tombol)', async () => {
  render(Map, { params: { subject: 'math' } });
  const back = (await screen.findAllByRole('link', { name: 'Beranda' }))[0]!;
  expect(back.getAttribute('href')).toBe('#/home');
  expect(back.className).toContain('back');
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

test('Map math: Pulau 1 tuntas membuka kotak mini game dengan penanda "Baru!" sampai dibuka', async () => {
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
  render(Map, { params: { subject: 'math' } });
  const game = await screen.findByRole('link', { name: /Balon Angka/ });
  expect(game.getAttribute('href')).toBe('#/game/balloon');
  expect(screen.getByText('Baru!')).toBeTruthy();
  await fireEvent.click(game);
  await waitFor(() => expect(screen.queryByText('Baru!')).toBeNull());
  expect(await api.getSetting('seenGames')).toEqual([`${profileId}:balloon`]);
});
