// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test } from 'vitest';
import { fakeHost, words } from '../../host.fixture';
import BalloonSky from './BalloonSky.svelte';
import BirdBranch from './BirdBranch.svelte';
import CakePlate from './CakePlate.svelte';
import ChickYard from './ChickYard.svelte';
import DuckPond from './DuckPond.svelte';
import type { Component } from 'svelte';
import type { ToyHost } from '../../../../engine/types';
import info from './index';

afterEach(cleanup);
const host = (id: keyof typeof info) => fakeHost(words(info[id].text));
const things = () => screen.queryAllByRole('button', { name: /^(a|b)-id$/ });

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['chick-yard', ChickYard],
  ['duck-pond', DuckPond],
])('%s: tiap ketukan menambah jumlah; selesai = confetti sekali', async (id, Toy) => {
  const h = host(id);
  render(Toy, h);
  const total = things().length;
  expect(total).toBeGreaterThan(1);
  for (let i = 0; i < total; i++) await fireEvent.click(things()[0]!);
  expect(h.onchange).toHaveBeenCalledTimes(total);
  expect(h.onchange.mock.lastCall![0].id).toMatch(new RegExp(`= ${total}$`));
  expect(h.celebrate).toHaveBeenCalledTimes(1);
  expect(h.sfx.tick).toHaveBeenCalledTimes(total);
});

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['balloon-sky', BalloonSky],
  ['bird-branch', BirdBranch],
  ['cake-plate', CakePlate],
])('%s: ketuk benda yang pergi mengurangi; sisa di kalimat angka', async (id, Toy) => {
  const h = host(id);
  render(Toy, h);
  const leaving = things().length;
  await fireEvent.click(things()[0]!);
  expect(h.onchange.mock.lastCall![0].id).toMatch(/^(\d+) − 1 = (\d+)$/);
  expect(h.celebrate).toHaveBeenCalledTimes(leaving === 1 ? 1 : 0);
  for (let i = 1; i < leaving; i++) await fireEvent.click(things()[0]!);
  const last = h.onchange.mock.lastCall![0].id;
  const [, start, left] = last.match(/^(\d+)(?: − \d+)+ = (\d+)$/)!;
  expect(Number(start) - leaving).toBe(Number(left));
  // melewati 10: trik "kurangi sampai 10 dulu" terlihat di kalimat (T3.38c)
  if (id === 'bird-branch') expect(last).toContain(`${start} − ${Number(start) - 10} − `);
  expect(Number(left)).toBeGreaterThanOrEqual(1);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});
