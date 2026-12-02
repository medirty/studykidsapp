import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('PWA service worker', () => {
  it('tidak mengganti halaman /mockups/ dengan shell app', () => {
    // Opsi workbox tersimpan di closure plugin, jadi diperiksa dari sumber konfigurasi.
    const source = readFileSync(new URL('../../vite.config.ts', import.meta.url), 'utf8');
    expect(source).toMatch(/navigateFallbackDenylist:\s*\[[^\]]*\\\/mockups\\\/[^\]]*\]/);
  });
});
