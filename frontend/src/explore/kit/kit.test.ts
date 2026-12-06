import { expect, test } from 'vitest';
import { dropTarget } from './drag';
import { createTried } from './tried';

const rects = [
  { id: 'a', rect: { left: 0, top: 0, right: 100, bottom: 100 } },
  { id: 'b', rect: { left: 120, top: 0, right: 220, bottom: 100 } },
];

test('dropTarget: titik di dalam target = id-nya', () => {
  expect(dropTarget({ x: 50, y: 50 }, rects)).toBe('a');
  expect(dropTarget({ x: 200, y: 10 }, rects)).toBe('b');
});

test('dropTarget: di luar semua target (atau di sela) = null → benda kembali', () => {
  expect(dropTarget({ x: 110, y: 50 }, rects)).toBeNull();
  expect(dropTarget({ x: 500, y: 500 }, rects)).toBeNull();
  expect(dropTarget({ x: 5, y: 5 }, [])).toBeNull();
});

test('tried: true tepat sekali, saat benda terakhir dicoba; ulangan tidak dihitung', () => {
  const tried = createTried(['x', 'y', 'z']);
  expect(tried.mark('x')).toBe(false);
  expect(tried.mark('x')).toBe(false);
  expect(tried.mark('y')).toBe(false);
  expect(tried.mark('z')).toBe(true);
  expect(tried.mark('z')).toBe(false);
  expect(tried.has('y')).toBe(true);
});

test('tried: benda di luar daftar diabaikan', () => {
  const tried = createTried(['x']);
  expect(tried.mark('q')).toBe(false);
  expect(tried.mark('x')).toBe(true);
});
