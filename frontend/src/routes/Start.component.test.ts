// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { expect, test, vi } from 'vitest';
import { profile } from '../stores/profile.svelte';
import Start from './Start.svelte';

test('Start: tanpa nama/kelas → pesan error; 12 avatar tersedia', async () => {
  render(Start);
  expect(document.querySelectorAll('input[name="avatar"]')).toHaveLength(12);
  expect(document.querySelectorAll('input[name="grade"]')).toHaveLength(6);
  await fireEvent.click(screen.getByRole('button', { name: 'Mulai belajar' }));
  expect(screen.getByRole('alert')).toBeTruthy();
});

test('Start: avatar terpilih bertanda ✓ dan pindah saat memilih avatar lain', async () => {
  render(Start);
  const on = () => document.querySelectorAll('.avatars label.on');
  expect(on()).toHaveLength(1);
  expect(on()[0]?.querySelector('input')?.value).toBe('pipo');
  await fireEvent.click(document.querySelector('input[name="avatar"][value="luna"]')!);
  expect(on()).toHaveLength(1);
  expect(on()[0]?.querySelector('input')?.value).toBe('luna');
});

test('Start: hapus profil minta konfirmasi, batal tidak menghapus, konfirmasi menghapus', async () => {
  profile.list = [
    { id: 'p1', nickname: 'Dina', grade: 1, avatarId: 'pipo' },
  ] as typeof profile.list;
  const remove = vi.spyOn(profile, 'remove').mockResolvedValue();
  render(Start);
  await fireEvent.click(screen.getByRole('button', { name: 'Hapus profil Dina' }));
  const dialog = screen.getByRole('dialog');
  expect(dialog.textContent).toContain('Dina');
  await fireEvent.click(screen.getByRole('button', { name: 'Tutup' }));
  expect(remove).not.toHaveBeenCalled();
  expect(screen.queryByRole('dialog')).toBeNull();
  await fireEvent.click(screen.getByRole('button', { name: 'Hapus profil Dina' }));
  await fireEvent.click(screen.getByRole('button', { name: 'Ya, hapus' }));
  expect(remove).toHaveBeenCalledWith('p1');
  profile.list = [];
});
