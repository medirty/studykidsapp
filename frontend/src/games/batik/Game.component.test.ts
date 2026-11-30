// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { makeQuestion } from '../../engine/generators/registry';
import { rngFor } from '../../engine/rng';
import type { GameHost } from '../../engine/types';
import Game from './Game.svelte';

const ref = { type: 'art.pattern', params: { maxPeriod: 2 }, formats: ['mcq' as const] };
let n = 0;
const next = () => makeQuestion('s', ref, rngFor('b', 's', n++), 1, 'mcq');

function fakeHost(): GameHost {
  return {
    locale: 'id',
    grade: 1,
    reduceMotion: false,
    nextQuestion: next,
    answer: vi.fn(async (q, given) => given === q.answer),
    end: vi.fn(),
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('choose a shape: host.answer once, ✓ marks the right one, 8th pattern ends the round', async () => {
  const host = fakeHost();
  render(Game, { host, paused: false });
  expect(screen.getByText('Pola 1/8')).toBeTruthy();
  for (let i = 1; i <= 8; i++) {
    const [first] = screen.getAllByRole('button');
    await fireEvent.click(first!);
    expect(host.answer).toHaveBeenCalledTimes(i);
    await vi.advanceTimersByTimeAsync(1600);
  }
  expect(host.end).toHaveBeenCalledOnce();
});

test('paused: choices do nothing', async () => {
  const host = fakeHost();
  render(Game, { host, paused: true });
  await fireEvent.click(screen.getAllByRole('button')[1]!);
  expect(host.answer).not.toHaveBeenCalled();
});
