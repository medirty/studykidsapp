// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

const confetti = vi.fn();
vi.mock('canvas-confetti', () => ({ default: confetti }));

afterEach(() => {
  vi.unstubAllGlobals();
  confetti.mockClear();
});

const media = (matches: boolean) => vi.stubGlobal('matchMedia', () => ({ matches }));

describe('celebrate', () => {
  it('tidak memuat confetti bila pref reduceMotion', async () => {
    media(false);
    const { celebrate } = await import('./confetti');
    await celebrate(true);
    expect(confetti).not.toHaveBeenCalled();
  });

  it('tidak memuat confetti bila prefers-reduced-motion', async () => {
    media(true);
    const { celebrate } = await import('./confetti');
    await celebrate(false);
    expect(confetti).not.toHaveBeenCalled();
  });

  it('menembakkan confetti bila gerak diizinkan', async () => {
    media(false);
    const { celebrate } = await import('./confetti');
    await celebrate(false);
    expect(confetti).toHaveBeenCalledOnce();
  });
});
