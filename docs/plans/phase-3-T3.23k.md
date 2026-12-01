# Rencana T3.23k `[opus]` — ADR perluasan D-015 (CR-012)

Acuan: CR-012 (tinjauan architect no. 4–7), PRD v1.19 §6.4, FR-5, FR-8, §8.1; ADR D-005, D-015, D-016.

## Langkah
1. ADR **D-017** (diusulkan) di `docs/DECISIONS.md`, memperluas D-015 tanpa mengedit isinya: kontrak `demonstrate`, alat `pattern` (ganti pemetaan `art.pattern → generic` di D-015 b), pemetaan generator → alat + batas angka (`explore/demo.ts`), aturan coba lagi di UI (D-016), sfx Web Audio + confetti lazy, default `prefs.autoRead` kelas 1–2 + sorot kata, dampak ke T3.23l–w, pertanyaan terbuka + default.
2. TDD tipe: contoh `pattern` + props `demonstrate` + `@ts-expect-error` (core alat salah) di `engine/types.test.ts` → typecheck merah → tipe di `engine/types.ts` → hijau.
3. TDD `content-check`: blok `pattern` valid lolos, `maxPeriod` di luar 2–4 ditolak → merah → `TOOL_PARAMS.pattern` → hijau.
4. TDD `explore/demo.ts` (`demoFor(q)` murni): pemetaan 5 generator, batas angka (> 20 / > 10 × 10 → `null`), bank → `null` → merah → implementasi → hijau.
5. `npm run check` → bukti; update `PROGRESS.md`; commit; PR (tanpa merge).

## Di luar scope
Komponen alat, route, sfx/confetti, `canRetry`, baca otomatis/sorot kata, install `canvas-confetti` (T3.23m–w). Mockup/UI tidak disentuh.
