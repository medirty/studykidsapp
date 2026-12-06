// Test helper: a ToyHost with spies (not imported by app code).
import { vi } from 'vitest';
import { createRng } from '../../engine/rng';
import type { LocalizedText, ToyHost } from '../../engine/types';

export function fakeHost(text: Record<string, LocalizedText>) {
  return {
    text,
    locale: 'id' as ToyHost['locale'],
    rng: createRng(7),
    reduceMotion: true,
    onchange: vi.fn(),
    speak: vi.fn(),
    sfx: { tick: vi.fn(), chime: vi.fn(), soft: vi.fn() },
    celebrate: vi.fn(),
  };
}

export const words = (keys: readonly string[]): Record<string, LocalizedText> =>
  Object.fromEntries(keys.map((k) => [k, { id: `${k}-id`, en: `${k}-en` }]));
