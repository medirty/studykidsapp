// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import SeedTrays from './SeedTrays.svelte';
import PencilShare from './PencilShare.svelte';
import SavingsShare from './SavingsShare.svelte';
import HarvestShare from './HarvestShare.svelte';
import MarketStalls from './MarketStalls.svelte';
import BookCartons from './BookCartons.svelte';
import info from './index';

afterEach(cleanup);
const things = () => screen.queryAllByRole('button', { name: 'group-id' });

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['book-cartons', BookCartons],
  ['seed-trays', SeedTrays],
  ['market-stalls', MarketStalls],
])('%s: ketuk kantong → kalimat hanya yang sudah ditaruh; confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  const count = things().length;
  for (let i = 0; i < count; i++) {
    await fireEvent.click(things()[0]!);
    const [, k, a, p] = h.onchange.mock.lastCall![0].id.match(/^(\d+) × (\d+) = (?:.+ = )?(\d+)$/)!;
    expect(Number(k)).toBe(i + 1);
    expect(Number(k) * Number(a)).toBe(Number(p));
    expect(Number(a)).toBeGreaterThan(10);
  }
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['pencil-share', PencilShare],
  ['savings-share', SavingsShare],
  ['harvest-share', HarvestShare],
])('%s: ketuk putaran → bagian tiap keranjang benar; confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  const count = things().length;
  let last = 0;
  for (let i = 0; i < count; i++) {
    await fireEvent.click(things()[0]!);
    const [, total, d, each] = h.onchange.mock.lastCall![0].id.match(/^(\d+) ÷ (\d+) = (\d+)$/)!;
    expect(Number(total)).toBe(Number(d) * Number(each));
    expect(Number(each)).toBeGreaterThan(last);
    last = Number(each);
  }
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});
