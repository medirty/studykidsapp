// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test } from 'vitest';
import { fakeHost, words } from '../../host.fixture';
import Toy from './SaveOrWaste.svelte';
import info from './index';

afterEach(cleanup);
const host = () => fakeHost(words(info['save-or-waste']!.text));
const basket = (k: string) => screen.getByRole('button', { name: new RegExp(`${k}-id`) });
const thing = (k: string) => screen.getByRole('button', { name: new RegExp(`${k}-id`) });

test('salah tempat: benda kembali, penjelasan lembut, tanpa hasil benar, tanpa confetti', async () => {
  const h = host();
  render(Toy, h);
  await fireEvent.click(thing('tapOn')); // keran dibiarkan = boros
  await fireEvent.click(basket('save'));
  expect(h.sfx.soft).toHaveBeenCalledTimes(1);
  expect(h.sfx.chime).not.toHaveBeenCalled();
  expect(screen.getByRole('status').textContent).toContain('tapOnWhy-id');
  expect(thing('tapOn')).toBeTruthy(); // masih di nampan
  expect(h.celebrate).not.toHaveBeenCalled();
});

test('semua benar: benda keluar dari nampan, chime tiap benar, confetti sekali', async () => {
  const h = host();
  render(Toy, h);
  const good = ['tapOff', 'lampOff', 'rainBucket'];
  const bad = ['tapOn', 'tvOn', 'longBath'];
  for (const k of good) {
    await fireEvent.click(thing(k));
    await fireEvent.click(basket('save'));
  }
  for (const k of bad) {
    await fireEvent.click(thing(k));
    await fireEvent.click(basket('waste'));
  }
  expect(h.sfx.chime).toHaveBeenCalledTimes(6);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});

test('ketuk benda lagi = batal pilih; ganti bahasa memakai teks locale', async () => {
  const h = host();
  render(Toy, { ...h, locale: 'en' });
  const t = screen.getByRole('button', { name: /tapOff-en/ });
  await fireEvent.click(t);
  expect(t.getAttribute('aria-pressed')).toBe('true');
  await fireEvent.click(t);
  expect(t.getAttribute('aria-pressed')).toBe('false');
});
