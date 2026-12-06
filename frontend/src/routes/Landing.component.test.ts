// @vitest-environment jsdom
import { render, screen } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import { setLocale } from '../i18n';
import Landing from './Landing.svelte';

test('Landing: CTA ke pilih kelas, harga dari config lokal, ubin mapel', async () => {
  setLocale('id');
  render(Landing);
  expect(screen.getByRole('link', { name: 'Coba Gratis' }).getAttribute('href')).toBe('#/start');
  expect(await screen.findByText(/Harga early bird Rp50\.000\/bulan/)).toBeTruthy();
  expect(screen.queryByText(/Sisa .* slot/)).toBeNull(); // mode lokal: penghitung tersembunyi
  expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(8);
  expect(screen.queryByText('Coba satu soal!')).toBeNull(); // tidak ada di mockup landing-v2
  expect(screen.queryByText('Gratis')).toBeNull(); // CR-015: label dihapus
  // CR-016: 8 mapel = etalase statis, tanpa gembok/grayout (berlaku di Beranda/Peta saja).
  expect(screen.queryByText('Terkunci')).toBeNull();
  expect(document.querySelectorAll('.subjects .lockmark, .subjects .locked')).toHaveLength(0);
  expect(document.querySelectorAll('.subjects button')).toHaveLength(0);
});

test('Landing: teks mengikuti bahasa', () => {
  setLocale('en');
  render(Landing);
  expect(screen.getByRole('link', { name: 'Try for Free' })).toBeTruthy();
  setLocale('id');
});
