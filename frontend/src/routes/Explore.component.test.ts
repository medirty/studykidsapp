// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import 'fake-indexeddb/auto';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import FakeTool from '../explore/FakeTool.fixture.svelte';
import FakeToy from '../explore/FakeToy.fixture.svelte';
import { openDb } from '../services/db';
import { profile } from '../stores/profile.svelte';
import { settings } from '../stores/settings.svelte';
import Explore from './Explore.svelte';
import Session from './Session.svelte';

vi.mock('../lib/confetti', () => ({ celebrate: vi.fn() }));
vi.mock('../explore/registry', () => ({
  tools: { counters: async () => ({ default: FakeTool }) },
}));
vi.mock('../explore/toys', () => ({
  toys: { 'fake-toy': { text: [], load: async () => ({ default: FakeToy }) } },
}));
// Konten Math asli sudah punya blok explore (T3.23u): tes memakai langkah sendiri di u1.s1
// dan menghapus blok u1.s2 (jalur "skill tanpa blok").
vi.mock('../engine/content', async (original) => {
  const real = await original<typeof import('../engine/content')>();
  return {
    ...real,
    loadUnit: async (id: string) => {
      const unit = await real.loadUnit(id);
      if (id === 'math.g1.u1' && unit) {
        unit.skills[0]!.explore = {
          tool: 'counters',
          params: { op: 'add', max: 10 },
          steps: [
            { id: 'Ketuk alatnya.', en: 'Tap the tool.' },
            { id: 'Lihat hasilnya.', en: 'See the result.' },
          ],
        };
        delete unit.skills[1]!.explore;
        unit.skills[2]!.explore = { toy: 'fake-toy', steps: [{ id: 'Main.', en: 'Play.' }] };
      }
      return unit;
    },
  };
});

const S1 = 'math.g1.u1.s1';
beforeAll(async () => {
  await profile.create({ nickname: 'Dina', grade: 1, avatarId: 'pipo', locale: 'id' });
});
afterEach(cleanup);

test('Explore: toggle (Explore aktif), petunjuk pertama, lalu kalimat hasil + petunjuk berikutnya', async () => {
  render(Explore, { params: { skillId: S1 } });
  expect(await screen.findByText('Ketuk alatnya.')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Explore' }).getAttribute('aria-current')).toBe('page');
  const challenge = screen.getByRole('link', { name: 'Challenge' });
  expect(challenge.getAttribute('href')).toBe(`#/session/${S1}`);
  expect(challenge.getAttribute('aria-current')).toBeNull();

  await fireEvent.click(screen.getByRole('button', { name: 'Ketuk alat' }));
  expect(screen.getByRole('status', { name: 'Hasil' }).textContent).toContain('tiga');
  expect(screen.getByText('Lihat hasilnya.')).toBeTruthy();
});

test('Explore: petunjuk teks saja, tanpa baca otomatis dan tanpa tombol suara; hasil tetap bisa didengar (CR-019)', async () => {
  const spoken: string[] = [];
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(public text: string) {}
    },
  );
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speaking: false,
      getVoices: () => [],
      cancel: () => {},
      speak: (u: { text: string }) => spoken.push(u.text),
    },
  });
  settings.prefs.autoRead = true;
  try {
    render(Explore, { params: { skillId: S1 } });
    await fireEvent.click(await screen.findByRole('button', { name: 'Ketuk alat' }));
    expect(screen.getByText('Lihat hasilnya.')).toBeTruthy();
    expect(spoken).toEqual([]);
    // satu-satunya 🔊 = milik kalimat hasil, bukan petunjuk
    const listen = screen.getAllByRole('button', { name: 'Dengarkan' });
    expect(listen).toHaveLength(1);
    expect(screen.getByRole('status', { name: 'Hasil' }).contains(listen[0]!)).toBe(true);
  } finally {
    settings.prefs.autoRead = false;
    cleanup();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(window, 'speechSynthesis');
  }
});

test('Explore: kunci konsep/trik skill (explain) tampil di petunjuk sejak awal (T3.38c)', async () => {
  render(Explore, { params: { skillId: S1 } });
  await screen.findByText('Ketuk alatnya.');
  const tip = screen.getByText(/hitung maju sebanyak bilangan kedua/);
  expect(tip.textContent).toContain('Kuncinya');
  await fireEvent.click(screen.getByRole('button', { name: 'Ketuk alat' }));
  expect(screen.getByText(/hitung maju sebanyak bilangan kedua/)).toBeTruthy();
});

test('Explore: setelah semua dicoba, kalimat hasil (dengan triknya) tetap terlihat (T3.38c)', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true })); // perayaan membaca reduced-motion
  try {
    render(Explore, { params: { skillId: 'math.g1.u1.s3' } });
    await fireEvent.click(await screen.findByRole('button', { name: 'Ketuk mainan' }));
    const result = screen.getByRole('status', { name: 'Hasil' });
    expect(result.textContent).toContain('Kamu sudah mencoba semua!');
    expect(result.textContent).toContain('2 × 3 = 3 + 3 = 6');
  } finally {
    cleanup();
    vi.unstubAllGlobals();
  }
});

test('Explore: "Benda baru" memasang ulang alat dengan rng baru, hasil & petunjuk kembali ke awal', async () => {
  render(Explore, { params: { skillId: S1 } });
  const seed = async () => (await screen.findByTestId('seed')).textContent;
  const first = await seed();
  await fireEvent.click(screen.getByRole('button', { name: 'Ketuk alat' }));
  await fireEvent.click(screen.getByRole('button', { name: /Benda baru/ }));
  await waitFor(async () => expect(await seed()).not.toBe(first));
  expect(screen.getByText('Ketuk alatnya.')).toBeTruthy();
  expect(screen.getByRole('status', { name: 'Hasil' }).textContent).not.toContain('tiga');
});

test('Explore: skill tanpa blok explore langsung ke Challenge', async () => {
  render(Explore, { params: { skillId: 'math.g1.u1.s2' } });
  await waitFor(() => expect(window.location.hash).toBe('#/session/math.g1.u1.s2'));
});

test('Explore: skill yang tidak ada / terkunci = pesan ramah', async () => {
  render(Explore, { params: { skillId: 'math.g1.u9.s1' } });
  expect(await screen.findByText('Pelajaran ini belum bisa dibuka.')).toBeTruthy();
});

test('Explore tidak menulis apa pun ke Dexie (progres, mastery, XP, antrian sinkron)', async () => {
  const db = await openDb();
  const snapshot = async () =>
    JSON.stringify(await Promise.all(db.tables.map(async (t) => [t.name, await t.toArray()])));
  const before = await snapshot();
  render(Explore, { params: { skillId: S1 } });
  await fireEvent.click(await screen.findByRole('button', { name: 'Ketuk alat' }));
  await fireEvent.click(screen.getByRole('button', { name: /Benda baru/ }));
  await screen.findByRole('button', { name: 'Ketuk alat' });
  expect(await snapshot()).toBe(before);
});

test('Sesi: toggle muncul bila skill punya explore (Challenge aktif), tidak bila tidak punya', async () => {
  render(Session, { params: { skillId: S1 } });
  const challenge = await screen.findByRole('link', { name: 'Challenge' });
  expect(challenge.getAttribute('aria-current')).toBe('page');
  expect(screen.getByRole('link', { name: 'Explore' }).getAttribute('href')).toBe(
    `#/explore/${S1}`,
  );
  cleanup();
  render(Session, { params: { skillId: 'math.g1.u1.s2' } });
  await screen.findByText(/Soal 1 dari/);
  expect(screen.queryByRole('link', { name: 'Challenge' })).toBeNull();
});
