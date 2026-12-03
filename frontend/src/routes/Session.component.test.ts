// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { beforeAll, expect, test, vi } from 'vitest';
import { openDb } from '../services/db';
import { profile } from '../stores/profile.svelte';
import Session from './Session.svelte';

// jsdom tidak punya canvas; confetti hanya dekorasi akhir sesi (dites di lib/confetti.test.ts)
vi.mock('../lib/confetti', () => ({ celebrate: vi.fn() }));

// Nilai jawaban dikendalikan test: antrian `verdicts` dulu, habis → benar. Semua soal boleh coba lagi.
const verdicts: boolean[] = [];
vi.mock('../engine/generators/registry', async (orig) => ({
  ...(await orig<typeof import('../engine/generators/registry')>()),
  checkAnswer: () => verdicts.shift() ?? true,
}));
vi.mock('../components/question/retry', () => ({ canRetry: () => true }));

beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});

/** Answers with the first choice / key: any format of math.g1.u1.s1 (mcq, input, tf) accepts it. */
async function answerOne() {
  const check = await screen.findByRole('button', { name: 'Periksa' });
  const first = screen.getAllByRole('button').find((b) => b !== check)!;
  await fireEvent.click(first);
  await fireEvent.click(check);
  await fireEvent.click(await screen.findByRole('button', { name: 'Lanjut' }));
}

test('Session: 8 soal kelas 1 → ringkasan; progres + antrian sinkron tersimpan', async () => {
  render(Session, { params: { skillId: 'math.g1.u1.s1' } });
  expect(await screen.findByText('Soal 1 dari 8')).toBeTruthy();
  for (let i = 0; i < 8; i++) await answerOne();
  expect(await screen.findByRole('heading', { name: 'Kerja bagus, Dina!' })).toBeTruthy();
  const db = await openDb();
  await waitFor(async () => expect(await db.progressEvents.count()).toBe(8));
  expect(await db.syncQueue.count()).toBe(8);
  expect((await db.skillHistory.toArray()).length).toBeGreaterThan(0);
});

test('Session D-016: salah → coba lagi benar = 1 event salah, tanpa XP tambahan; ringkasan memuat penjelasan', async () => {
  const db = await openDb();
  await db.progressEvents.clear();
  await db.syncQueue.clear();
  verdicts.splice(0, verdicts.length, false, true); // jawaban pertama salah, kedua benar
  render(Session, { params: { skillId: 'math.g1.u1.s1' } });
  const check = await screen.findByRole('button', { name: 'Periksa' });
  await fireEvent.click(screen.getAllByRole('button').find((b) => b !== check)!);
  await fireEvent.click(check);
  expect(await screen.findByRole('note')).toBeTruthy(); // banner petunjuk kuning
  expect(screen.queryByText(/Jawaban yang benar/)).toBeNull(); // jawaban belum dibuka
  const again = await screen.findByRole('button', { name: 'Periksa' });
  await fireEvent.click(screen.getAllByRole('button').find((b) => b !== again)!);
  await fireEvent.click(again);
  expect(await screen.findByText('Hebat, benar!')).toBeTruthy();
  expect(screen.queryByText(/\+10 XP/)).toBeNull(); // benar di percobaan kedua: tanpa XP
  await fireEvent.click(await screen.findByRole('button', { name: 'Lanjut' }));
  for (let i = 1; i < 8; i++) await answerOne();
  expect(await screen.findByText('Yuk lihat lagi yang tadi')).toBeTruthy();
  const events = await db.progressEvents.toArray();
  expect(events.length).toBe(8);
  expect(events.filter((e) => !e.correct).length).toBe(1);
  expect(await db.syncQueue.count()).toBe(8);
});

test('Session T3.30: salah dua kali → Jawabanmu, jawaban benar, kartu Penjelasan; topik + tautan ke peta', async () => {
  verdicts.splice(0, verdicts.length, false, false);
  render(Session, { params: { skillId: 'math.g1.u1.s1' } });
  expect(await screen.findByText('Menjumlah dua bilangan satu angka')).toBeTruthy(); // topik
  expect(screen.getByRole('link', { name: 'Keluar dari sesi' }).getAttribute('href')).toBe(
    '#/map/math/island/math.g1.u1',
  );
  for (let i = 0; i < 2; i++) {
    const check = await screen.findByRole('button', { name: 'Periksa' });
    await fireEvent.click(screen.getAllByRole('button').find((b) => b !== check)!);
    await fireEvent.click(check);
  }
  expect(await screen.findByText(/^Jawabanmu: /)).toBeTruthy();
  expect(screen.getByText(/Jawaban yang benar: /)).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Penjelasan' })).toBeTruthy();
});

test('Session: skill yang tidak ada / terkunci = pesan ramah, bukan error', async () => {
  render(Session, { params: { skillId: 'math.g1.u9.s1' } });
  expect(await screen.findByText('Pelajaran ini belum bisa dibuka.')).toBeTruthy();
});

test('Session: Periksa nonaktif sampai ada jawaban', async () => {
  render(Session, { params: { skillId: 'math.g1.u1.s1' } });
  const check = await screen.findByRole('button', { name: 'Periksa' });
  expect((check as HTMLButtonElement).disabled).toBe(true);
});
