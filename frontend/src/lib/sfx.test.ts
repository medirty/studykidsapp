// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chime, soft } from './sfx';

afterEach(() => vi.unstubAllGlobals());

function fakeAudio() {
  const osc = {
    type: '',
    frequency: { value: 0 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  };
  const ctx = {
    currentTime: 0,
    destination: {},
    state: 'running',
    resume: vi.fn(),
    createOscillator: vi.fn(() => ({ ...osc })),
    createGain: vi.fn(() => gain),
  };
  return {
    ctx,
    ctor: vi.fn(function () {
      return ctx;
    }),
  };
}

describe('sfx', () => {
  it('diam (tanpa error) bila Web Audio tidak ada', () => {
    vi.stubGlobal('AudioContext', undefined);
    expect(() => chime()).not.toThrow();
    expect(() => soft()).not.toThrow();
  });

  it('chime = dua nada naik, soft = satu nada, konteks dibuat sekali', async () => {
    const { ctx, ctor } = fakeAudio();
    vi.stubGlobal('AudioContext', ctor);
    vi.resetModules();
    const sfx = await import('./sfx');
    sfx.chime();
    expect(ctx.createOscillator).toHaveBeenCalledTimes(2);
    sfx.soft();
    expect(ctx.createOscillator).toHaveBeenCalledTimes(3);
    expect(ctor).toHaveBeenCalledTimes(1);
  });
});
