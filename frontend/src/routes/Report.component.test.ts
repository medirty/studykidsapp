// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { afterEach, beforeAll, expect, test } from 'vitest';
import { openDb } from '../services/db';
import { profile } from '../stores/profile.svelte';
import Report from './Report.svelte';

let pid = '';
beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
  pid = profile.active!.id;
});
afterEach(cleanup);

const put = async (skillId: string, mastery: number, attempts: number) =>
  (await openDb()).skillMastery.put({
    profileId: pid,
    skillId,
    mastery,
    attempts,
    stars: 1,
    lastPracticedAt: new Date().toISOString(),
  });

test('data belum cukup: ajakan + progres, tanpa angka mastery', async () => {
  await put('math.g1.u1.s1', 90, 4);
  render(Report);
  expect(await screen.findByRole('heading', { name: 'Data belum cukup' })).toBeTruthy();
  expect(screen.getAllByText('4 / 10 soal').length).toBeGreaterThan(0);
  expect(screen.queryByText('Kamu jago di…')).toBeNull();
});

test('cukup data: jago di + ayo latih dengan tautan Latih sekarang', async () => {
  await put('math.g1.u1.s1', 90, 12);
  await put('math.g1.u1.s2', 30, 12);
  render(Report);
  expect(await screen.findByRole('heading', { name: 'Kamu jago di…' })).toBeTruthy();
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Ayo latih…' })).toBeTruthy());
  expect(screen.queryByRole('heading', { name: 'Data belum cukup' })).toBeNull();
});
