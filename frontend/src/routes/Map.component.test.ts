// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { beforeAll, expect, test } from 'vitest';
import { profile } from '../stores/profile.svelte';
import Map from './Map.svelte';

beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});

test('Map math: skill pertama menuju Explore (punya blok), berikutnya terkunci (ikon + teks), status bukan warna saja', async () => {
  render(Map, { params: { subject: 'math' } });
  const first = await screen.findByRole('link', { name: /Menjumlah dua bilangan satu angka/ });
  expect(first.getAttribute('href')).toBe('#/explore/math.g1.u1.s1');
  // Status ada di tiap materi (teks, bukan warna saja); legenda terpisah sudah tidak ada.
  expect(first.textContent).toContain('Siap dimainkan');
  expect(screen.getAllByText('Terkunci').length).toBeGreaterThan(0);
  expect(screen.queryByLabelText('Arti tanda')).toBeNull();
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
