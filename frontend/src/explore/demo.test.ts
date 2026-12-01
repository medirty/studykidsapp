import { describe, expect, it } from 'vitest';
import { demoFor } from './demo';

const q = (generator: string, core: Record<string, string | number | boolean>) => ({
  generator,
  core,
});

describe('demoFor (D-017 c)', () => {
  it('maps add/sub to counters within 20', () => {
    expect(demoFor(q('arith.add', { a: 3, b: 4 }))).toEqual({
      tool: 'counters',
      params: { op: 'add', max: 10 },
      demonstrate: { a: 3, b: 4 },
    });
    expect(demoFor(q('arith.add', { a: 9, b: 8, shown: 16 }))).toEqual({
      tool: 'counters',
      params: { op: 'add', max: 20 },
      demonstrate: { a: 9, b: 8 },
    });
    expect(demoFor(q('arith.sub', { a: 15, b: 7 }))?.params).toEqual({ op: 'sub', max: 20 });
    expect(demoFor(q('arith.add', { a: 12, b: 9 }))).toBeNull();
    expect(demoFor(q('arith.sub', { a: 21, b: 1 }))).toBeNull();
  });

  it('maps mul/div to an array of at most 10 × 10', () => {
    expect(demoFor(q('arith.mul', { a: 3, b: 4 }))).toEqual({
      tool: 'array',
      params: { op: 'mul', max: 4 },
      demonstrate: { a: 3, b: 4 },
    });
    expect(demoFor(q('arith.mul', { a: 1, b: 1 }))?.params).toEqual({ op: 'mul', max: 2 });
    expect(demoFor(q('arith.div', { a: 24, b: 6 }))?.params).toEqual({ op: 'div', max: 6 });
    expect(demoFor(q('arith.mul', { a: 11, b: 3 }))).toBeNull();
    expect(demoFor(q('arith.div', { a: 60, b: 5 }))).toBeNull(); // quotient 12
  });

  it('maps art.pattern to the pattern tool', () => {
    expect(demoFor(q('art.pattern', { period: '4,0,2', shown: 7 }))).toEqual({
      tool: 'pattern',
      params: { maxPeriod: 3 },
      demonstrate: { period: '4,0,2', shown: 7 },
    });
  });

  it('has no demo for bank items, unknown generators or odd cores', () => {
    expect(demoFor(q('bank', { item: 'i01' }))).toBeNull();
    expect(demoFor(q('arith.add', { a: -1, b: 2 }))).toBeNull();
    expect(demoFor(q('arith.add', { a: 1.5, b: 2 }))).toBeNull();
  });
});
