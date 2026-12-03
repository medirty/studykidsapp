// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { openDb } from '../services/db';
import { profile } from '../stores/profile.svelte';
import Session from './Session.svelte';

vi.mock('../lib/confetti', () => ({ celebrate: vi.fn() }));
// Semua jawaban salah, tanpa coba lagi, dan setiap soal punya peragaan counters 3 + 4.
vi.mock('../engine/generators/registry', async (orig) => ({
  ...(await orig<typeof import('../engine/generators/registry')>()),
  checkAnswer: () => false,
}));
vi.mock('../components/question/retry', () => ({ canRetry: () => false }));
vi.mock('../explore/demo', () => ({
  demoFor: () => ({
    tool: 'counters',
    params: { op: 'add', max: 10 },
    demonstrate: { a: 3, b: 4 },
  }),
}));

beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});
afterEach(cleanup);

test('ringkasan: Tunjukkan memperagakan jawaban, tidak menulis progres, Mengerti! kembali ke ringkasan', async () => {
  render(Session, { params: { skillId: 'math.g1.u1.s1' } });
  for (let i = 0; i < 8; i++) {
    const check = await screen.findByRole('button', { name: 'Periksa' });
    await fireEvent.click(screen.getAllByRole('button').find((b) => b !== check)!);
    await fireEvent.click(check);
    await fireEvent.click(await screen.findByRole('button', { name: 'Lanjut' }));
  }
  const db = await openDb();
  await waitFor(async () => expect(await db.progressEvents.count()).toBe(8));
  const queue = await db.syncQueue.count();
  const show = (await screen.findAllByRole('button', { name: 'Tunjukkan' }))[0]!;
  await fireEvent.click(show);
  expect(await screen.findByRole('heading', { name: 'Kiko menunjukkan' })).toBeTruthy();
  expect((await screen.findAllByText('Taruh 3 benda.')).length).toBeGreaterThan(0);
  await fireEvent.click(screen.getByRole('button', { name: 'Mengerti!' }));
  expect(await screen.findByText('Yuk lihat lagi yang tadi')).toBeTruthy();
  expect(await db.progressEvents.count()).toBe(8);
  expect(await db.syncQueue.count()).toBe(queue);
});
