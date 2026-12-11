// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import BrickPallets from './BrickPallets.svelte';
import CandyShare from './CandyShare.svelte';
import CoinShare from './CoinShare.svelte';
import FairShare from './FairShare.svelte';
import LunchBoxes from './LunchBoxes.svelte';
import MarbleBags from './MarbleBags.svelte';
import info from './index';

afterEach(cleanup);
const things = () => screen.queryAllByRole('button', { name: 'group-id' });

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['marble-bags', MarbleBags],
  ['brick-pallets', BrickPallets],
  ['lunch-boxes', LunchBoxes],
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
  ['candy-share', CandyShare],
  ['coin-share', CoinShare],
  ['fair-share', FairShare],
])(
  '%s: total terlihat dulu, tumpukan berkurang, bagian terpisah; confetti sekali',
  async (id, Toy) => {
    const h = fakeHost(words(info[id].text));
    const { container } = render(Toy, h);
    const left = () => Number(container.querySelector('.left')!.textContent);
    const shares = () => [...container.querySelectorAll('.share')];
    const total = left();
    const d = shares().length;
    expect(d).toBeGreaterThanOrEqual(2);
    const count = things().length;
    for (let i = 0; i < count - 1; i++) {
      const before = left();
      await fireEvent.click(things()[0]!);
      const [, a, b, c] = h.onchange.mock.lastCall![0].id.match(/^(\d+) − (\d+) = (\d+)$/)!;
      expect([Number(a), Number(c)]).toEqual([before, left()]);
      expect(Number(b) % d).toBe(0);
      expect(shares()).toHaveLength(d);
    }
    await fireEvent.click(things()[0]!);
    const [, t, dd, each] = h.onchange.mock.lastCall![0].id.match(
      /^(\d+) ÷ (\d+) = (?:.+ = )?(\d+)$/,
    )!;
    expect([Number(t), Number(dd), Number(each) * d]).toEqual([total, d, total]);
    expect(left()).toBe(0);
    expect(shares().map((s) => s.textContent)).toEqual(Array(d).fill(shares()[0]!.textContent));
    expect(h.celebrate).toHaveBeenCalledTimes(1);
  },
);
