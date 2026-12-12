// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { createRng } from '../../../../engine/rng';
import { fakeHost, words } from '../../host.fixture';
import BrickCastle from './BrickCastle.svelte';
import CookiePlates from './CookiePlates.svelte';
import EggCrates from './EggCrates.svelte';
import FruitTruck from './FruitTruck.svelte';
import StickerSheets from './StickerSheets.svelte';
import TicketBooth from './TicketBooth.svelte';
import info from './index';

afterEach(cleanup);
const blocks = () => screen.queryAllByRole('button', { name: /^(hundred|ten|one)-id$/ });
const plates = () => screen.queryAllByRole('button', { name: 'group-id' });

test.each<[keyof typeof info, Component<ToyHost>]>([['brick-castle', BrickCastle]])(
  '%s: ketuk semua balok → jumlah ratusan benar; confetti sekali',
  async (id, Toy) => {
    const h = fakeHost(words(info[id].text));
    render(Toy, h);
    const count = blocks().length;
    for (let i = 0; i < count; i++) await fireEvent.click(blocks()[0]!);
    const [, a, b, sum] = h.onchange.mock.lastCall![0].id.match(/^(\d+) \+ (\d+) = (\d+)$/)!;
    expect(Number(a) + Number(b)).toBe(Number(sum));
    expect(Number(sum)).toBeGreaterThan(200);
    expect(Number(sum)).toBeLessThan(1000);
    expect(h.celebrate).toHaveBeenCalledTimes(1);
  },
);

test('ticket-booth: cerita kadang tambah, kadang kurang; kalimat selalu benar', async () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 12; seed++) {
    const h = { ...fakeHost(words(info['ticket-booth'].text)), rng: createRng(seed) };
    render(TicketBooth, h);
    const count = blocks().length;
    for (let i = 0; i < count; i++) await fireEvent.click(blocks()[0]!);
    const [, a, op, b, r] = h.onchange.mock.lastCall![0].id.match(/^(\d+) ([+−]) (\d+) = (\d+)$/)!;
    expect(op === '+' ? Number(a) + Number(b) : Number(a) - Number(b)).toBe(Number(r));
    seen.add(op!);
    cleanup();
  }
  expect(seen.size).toBe(2);
});

test('fruit-truck: ketuk yang dijual → sisa benar; confetti sekali', async () => {
  const h = fakeHost(words(info['fruit-truck'].text));
  render(FruitTruck, h);
  const count = blocks().length;
  for (let i = 0; i < count; i++) await fireEvent.click(blocks()[0]!);
  const [, start, taken, left] = h.onchange.mock.lastCall![0].id.match(/^(\d+) − (\d+) = (\d+)$/)!;
  expect(Number(start) - Number(taken)).toBe(Number(left));
  expect(Number(left)).toBeGreaterThanOrEqual(1);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['cookie-plates', CookiePlates],
  ['egg-crates', EggCrates],
  ['sticker-sheets', StickerSheets],
])('%s: ketuk piring → kalimat hanya yang sudah ditaruh; confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  const count = plates().length;
  for (let i = 0; i < count; i++) {
    await fireEvent.click(plates()[0]!);
    const [, k, a, p] = h.onchange.mock.lastCall![0].id.match(/^(\d+) × (\d+) = (?:.+ = )?(\d+)$/)!;
    expect(Number(k)).toBe(i + 1);
    expect(Number(k) * Number(a)).toBe(Number(p));
    // kali = tambah berulang (T3.38c)
    if (i > 0) expect(h.onchange.mock.lastCall![0].id).toContain(` = ${a} + ${a}`);
  }
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});
