// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { GameHost, Question } from '../../engine/types';
import Game from './Game.svelte';

const text = (s: string) => ({ id: s, en: s });
const question = (answer: string): Question => ({
  skillId: 's',
  generator: 'g',
  level: 1,
  format: 'mcq',
  prompt: text('7 + 5 = ?'),
  core: {},
  fingerprint: answer,
  answer,
  choices: [
    { id: 'a', text: text('10') },
    { id: 'b', text: text('12') },
    { id: 'c', text: text('14') },
  ],
});

function fakeHost(over: Partial<GameHost> = {}): GameHost {
  return {
    locale: 'id',
    grade: 1,
    reduceMotion: false,
    nextQuestion: () => question('b'),
    answer: vi.fn(async (_q, given) => given === 'b'),
    end: vi.fn(),
    ...over,
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('pop the right balloon: host.answer called once, score +10, then next question', async () => {
  const host = fakeHost();
  render(Game, { host, paused: false });
  await fireEvent.click(screen.getByRole('button', { name: '12' }));
  expect(host.answer).toHaveBeenCalledTimes(1);
  expect(await screen.findByText('Skor 10')).toBeTruthy();
  await fireEvent.click(screen.getByRole('button', { name: /^10/ }));
  expect(host.answer).toHaveBeenCalledTimes(1); // a second tap on the same question is ignored
});

test('wrong balloon: no score loss, right answer marked with ✓ + text (not color only)', async () => {
  render(Game, { host: fakeHost(), paused: false });
  await fireEvent.click(screen.getByRole('button', { name: '10' }));
  expect(await screen.findByText('Skor 0')).toBeTruthy();
  expect(screen.getByRole('button', { name: '12, Benar!' })).toBeTruthy();
});

test('the clock stops while paused and ends the round at 0:00', async () => {
  const host = fakeHost();
  const view = render(Game, { host, paused: true });
  await vi.advanceTimersByTimeAsync(5000);
  expect(screen.getByRole('timer').textContent).toContain('1:30');
  await view.rerender({ host, paused: false });
  await vi.advanceTimersByTimeAsync(90_000);
  expect(host.end).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('timer').textContent).toContain('0:00');
});

test('reduced motion: world gets the "still" class', () => {
  render(Game, { host: fakeHost({ reduceMotion: true }), paused: false });
  expect(document.querySelector('.world')!.classList.contains('still')).toBe(true);
});
