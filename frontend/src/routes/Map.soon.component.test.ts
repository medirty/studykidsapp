// @vitest-environment jsdom
import { render, screen } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { beforeAll, expect, test, vi } from 'vitest';
import { profile } from '../stores/profile.svelte';
import Map from './Map.svelte';

// Semua mapel demo kini punya konten kelas 1–6, jadi "belum ada indeks" disimulasikan.
vi.mock('../engine/content', async (orig) => ({
  ...(await orig<typeof import('../engine/content')>()),
  loadGradeIndex: async () => null,
}));

beforeAll(async () => {
  await profile.create({ nickname: 'Beni', grade: 4, avatarId: 'pipo', locale: 'id' });
});

test('Map: mapel demo tanpa konten kelas ini = "segera hadir"', async () => {
  render(Map, { params: { subject: 'art' } });
  expect(await screen.findByText(/segera hadir/)).toBeTruthy();
});
