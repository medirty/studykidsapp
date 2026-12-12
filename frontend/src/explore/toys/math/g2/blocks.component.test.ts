// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import BrickTower from './BrickTower.svelte';
import CoinJar from './CoinJar.svelte';
import EggTrays from './EggTrays.svelte';
import MarketBasket from './MarketBasket.svelte';
import ShopShelf from './ShopShelf.svelte';
import StickerBook from './StickerBook.svelte';
import info from './index';

afterEach(cleanup);
const blocks = () => screen.queryAllByRole('button', { name: /^(ten|one)-id$/ });

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['brick-tower', BrickTower],
  ['egg-trays', EggTrays],
  ['shop-shelf', ShopShelf],
])('%s: ketuk semua balok → jumlah di kalimat angka; confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  const count = blocks().length;
  expect(count).toBeGreaterThan(2);
  for (let i = 0; i < count; i++) await fireEvent.click(blocks()[0]!);
  const [, a, b, sum] = h.onchange.mock.lastCall![0].id.match(/^(\d+) \+ (\d+) = (\d+)$/)!;
  expect(Number(a) + Number(b)).toBe(Number(sum));
  expect(Number(sum)).toBeLessThanOrEqual(100);
  expect(h.onchange).toHaveBeenCalledTimes(count);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});

test('brick-tower: sebelum semua balok masuk, kalimat hanya yang sudah ditaruh (tanpa sisa)', async () => {
  const h = fakeHost(words(info['brick-tower'].text));
  render(BrickTower, h);
  const count = blocks().length;
  await fireEvent.click(blocks()[0]!);
  expect(h.onchange.mock.lastCall![0].id).toMatch(/^\d+( \+ \d+)*$/);
  for (let i = 1; i < count - 1; i++) await fireEvent.click(blocks()[0]!);
  expect(h.onchange.mock.lastCall![0].id).not.toContain('=');
});

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['coin-jar', CoinJar],
  ['sticker-book', StickerBook],
  ['market-basket', MarketBasket],
])('%s: ketuk balok yang diambil → sisa benar; confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  const count = blocks().length;
  for (let i = 0; i < count; i++) await fireEvent.click(blocks()[0]!);
  const [, start, taken, left] = h.onchange.mock.lastCall![0].id.match(/^(\d+) − (\d+) = (\d+)$/)!;
  expect(Number(start) - Number(taken)).toBe(Number(left));
  expect(Number(left)).toBeGreaterThanOrEqual(1);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});
