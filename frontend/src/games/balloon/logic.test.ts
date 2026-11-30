import { expect, it } from 'vitest';
import { DURATION_S, POINTS, balloonTone, formatTime, scoreOf } from './logic';

it('formatTime: m:ss, never negative', () => {
  expect(formatTime(90)).toBe('1:30');
  expect(formatTime(5)).toBe('0:05');
  expect(formatTime(0)).toBe('0:00');
  expect(formatTime(-3)).toBe('0:00');
});

it('scoreOf: 10 points per correct answer, wrong answers never subtract', () => {
  expect(scoreOf(0)).toBe(0);
  expect(scoreOf(4)).toBe(4 * POINTS);
});

it('balloonTone cycles through 3 colors; round length is 60–120 s (FR-6)', () => {
  expect([0, 1, 2, 3].map(balloonTone)).toEqual(['b1', 'b2', 'b3', 'b1']);
  expect(DURATION_S).toBeGreaterThanOrEqual(60);
  expect(DURATION_S).toBeLessThanOrEqual(120);
});
