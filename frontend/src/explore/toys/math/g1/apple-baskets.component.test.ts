// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test } from 'vitest';
import { fakeHost, words } from '../../host.fixture';
import Toy from './AppleBaskets.svelte';
import info from './index';

afterEach(cleanup);
const host = () => fakeHost(words(info['apple-baskets']!.text));
const apples = () => screen.getAllByRole('button', { name: /red-id|green-id/ });

test('ketuk apel = masuk keranjang, kalimat jumlah tiap langkah, confetti setelah semua masuk', async () => {
  const h = host();
  render(Toy, h);
  const total = apples().length;
  await fireEvent.click(apples()[0]!);
  expect(h.onchange).toHaveBeenCalledTimes(1);
  expect(h.onchange.mock.lastCall![0].id).toMatch(/^\d+ 🍎 \+ \d+ 🍏 = 1$/);
  expect(h.celebrate).not.toHaveBeenCalled();
  for (let i = 1; i < total; i++) await fireEvent.click(apples()[0]!);
  expect(h.onchange).toHaveBeenCalledTimes(total);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
  expect(h.sfx.tick).toHaveBeenCalledTimes(total);
});

test('ketuk keranjang tanpa memilih apa pun tidak melakukan apa-apa', async () => {
  const h = host();
  render(Toy, h);
  await fireEvent.click(screen.getByRole('button', { name: /basket-id/ }));
  expect(h.onchange).not.toHaveBeenCalled();
});
