// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import CleanHabits from './CleanHabits.svelte';
import HealthyPlate from './HealthyPlate.svelte';
import RecycleSort from './RecycleSort.svelte';
import RestAndPlay from './RestAndPlay.svelte';
import RiverRescue from './RiverRescue.svelte';
import WaterSaver from './WaterSaver.svelte';
import info from './index';

afterEach(cleanup);
const basket = (k: 'a' | 'b') => screen.getByRole('button', { name: new RegExp(`^${k}-id`) });
const cards = () => screen.queryAllByRole('button', { name: /^(?!a-id|b-id).+-id$/ });

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['river-rescue', RiverRescue],
  ['water-saver', WaterSaver],
  ['recycle-sort', RecycleSort],
  ['healthy-plate', HealthyPlate],
  ['clean-habits', CleanHabits],
  ['rest-and-play', RestAndPlay],
])('%s: salah tempat kembali + petunjuk lembut; semua benar = confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  const total = cards().length;
  expect(total).toBe(6);
  let wrong = 0;
  for (let i = 0; i < total; i++) {
    await fireEvent.click(cards()[0]!);
    await fireEvent.click(basket('a'));
    if (cards().length === total - i) {
      wrong++; // it came back: the other basket is right
      await fireEvent.click(cards()[0]!);
      await fireEvent.click(basket('b'));
    }
  }
  expect(cards()).toHaveLength(0);
  expect(wrong).toBeGreaterThan(0); // both baskets are used
  expect(h.sfx.soft).toHaveBeenCalledTimes(wrong);
  expect(h.sfx.chime).toHaveBeenCalledTimes(total);
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});
