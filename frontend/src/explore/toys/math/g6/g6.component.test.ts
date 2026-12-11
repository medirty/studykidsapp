// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import CrateShips from './CrateShips.svelte';
import RiceSacks from './RiceSacks.svelte';
import BusSeats from './BusSeats.svelte';
import ClassTrip from './ClassTrip.svelte';
import WarehouseRows from './WarehouseRows.svelte';
import TileBoxes from './TileBoxes.svelte';
import info from './index';

afterEach(cleanup);
const things = () => screen.queryAllByRole('button', { name: 'group-id' });

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['tile-boxes', TileBoxes],
  ['crate-ships', CrateShips],
  ['warehouse-rows', WarehouseRows],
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
  ['rice-sacks', RiceSacks],
  ['bus-seats', BusSeats],
  ['class-trip', ClassTrip],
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
