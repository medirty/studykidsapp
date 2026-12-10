// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, test } from 'vitest';
import { fakeHost, words } from '../../host.fixture';
import Toy from './LineStudio.svelte';
import info from './index';

afterEach(cleanup);
const host = () => fakeHost(words(info['line-studio']!.text));
const pen = (k: string) => screen.getByRole('button', { name: new RegExp(`^.?\\s*${k}-id`) });

test('ketuk pena = garis tergambar di kertas + kalimat nama garis', async () => {
  const h = host();
  render(Toy, h);
  expect(document.querySelectorAll('svg.stripe')).toHaveLength(0);
  await fireEvent.click(pen('zigzag'));
  expect(document.querySelectorAll('svg.stripe')).toHaveLength(1);
  expect(h.onchange.mock.lastCall![0].id).toBe('zigzagSay-id');
  expect(h.celebrate).not.toHaveBeenCalled();
});

test('confetti sekali setelah kelima jenis garis dicoba; pengulangan tidak menambah', async () => {
  const h = host();
  render(Toy, h);
  for (const k of ['horizontal', 'vertical', 'wavy', 'zigzag', 'horizontal', 'curly'])
    await fireEvent.click(pen(k));
  expect(h.celebrate).toHaveBeenCalledTimes(1);
  await fireEvent.click(pen('wavy'));
  expect(h.celebrate).toHaveBeenCalledTimes(1);
});

test('kertas penuh: garis tertua diganti, tidak melebihi 6', async () => {
  const h = host();
  render(Toy, h);
  for (let i = 0; i < 9; i++) await fireEvent.click(pen('wavy'));
  expect(document.querySelectorAll('svg.stripe')).toHaveLength(6);
});
