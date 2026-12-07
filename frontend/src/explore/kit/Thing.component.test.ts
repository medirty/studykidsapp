// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test, vi } from 'vitest';
import Holder from './ThingHolder.fixture.svelte';
import { isEarlyGrade } from './thingVoice';

afterEach(cleanup);

const props = (hideLabel: boolean, say = vi.fn()) => ({
  voice: { hideLabel, say },
  thing: { icon: '🐥', label: 'anak ayam', onpick: vi.fn(), ondrop: vi.fn() },
});

test('kelas 1–2: label teks tersembunyi, nama tetap lewat aria-label + title', () => {
  render(Holder, props(true));
  const btn = screen.getByRole('button', { name: 'anak ayam' });
  expect(btn.getAttribute('title')).toBe('anak ayam');
  expect(btn.querySelector('.name')).toBeNull();
});

test('kelas 3+ (atau tanpa penyedia): label tetap tampil', () => {
  render(Holder, props(false));
  expect(screen.getByText('anak ayam').className).toContain('name');
});

test('ketuk = baca nama sekali + onpick; papan ketik (detail 0) juga membaca', async () => {
  const p = props(true);
  render(Holder, p);
  const btn = screen.getByRole('button');
  await fireEvent.pointerDown(btn);
  await fireEvent.click(btn, { detail: 1 }); // klik dari ketukan: tidak membaca lagi
  expect(p.voice.say).toHaveBeenCalledTimes(1);
  expect(p.voice.say).toHaveBeenCalledWith('anak ayam');
  await fireEvent.click(btn, { detail: 0 });
  expect(p.voice.say).toHaveBeenCalledTimes(2);
  expect(p.thing.onpick).toHaveBeenCalledTimes(2);
});

test('isEarlyGrade: hanya kelas 1 dan 2', () => {
  expect(isEarlyGrade('math.g1.u1.s1')).toBe(true);
  expect(isEarlyGrade('art.g2.u2.s3')).toBe(true);
  expect(isEarlyGrade('math.g3.u1.s1')).toBe(false);
  expect(isEarlyGrade('')).toBe(false);
});
