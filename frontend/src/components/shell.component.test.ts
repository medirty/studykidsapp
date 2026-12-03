// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { expect, test, vi } from 'vitest';
import App from '../App.svelte';
import { getLocale, setLocale } from '../i18n';
import { settings } from '../stores/settings.svelte';

test('header: toggle ID/EN mengganti locale; Landing tampil', async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  setLocale('id');
  render(App);
  expect((await screen.findByRole('heading', { level: 1 })).textContent).toContain('Kiko');
  await fireEvent.click(screen.getByRole('button', { name: /Ganti bahasa/ }));
  await waitFor(() => expect(getLocale()).toBe('en'));
  setLocale('id');
  // App.load() berjalan tanpa di-await; tunggu selesai agar tidak menyentuh document setelah jsdom dibongkar.
  await settings.load();
});
