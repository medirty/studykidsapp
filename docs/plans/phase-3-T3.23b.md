# Rencana T3.23b `[opus]` — ADR Explore (CR-011)

Acuan: CR-011, PRD v1.17 FR-4, FR-5 (Explore), §6.4, §8.1, §14; ADR D-011 a, D-014 a/b/h/i.

## Langkah
1. ADR **D-015** (diusulkan) di `docs/DECISIONS.md`: route, skema blok `explore`, kontrak alat, aturan tanpa tulis progres, alur, budget chunk, aturan `content-check`, dampak ke T3.23c–j, pertanyaan terbuka + default.
2. TDD tipe: tambah contoh `explore` (alat `counters`, `array`, `generic`) + `@ts-expect-error` (params salah alat) di `engine/types.test.ts` → typecheck merah → tambah tipe di `engine/types.ts` → hijau.
3. TDD `content-check`: test blok valid lolos; alat tak dikenal, params salah, langkah < 2 / > 4 / tidak dwibahasa, `generic` tanpa format instan → error. Merah → `checkExplore` di `content-check.ts` → hijau.
4. `npm run check` → bukti; update `PROGRESS.md`; commit (tanpa `.impeccable/review/`).

## Di luar scope
Route, komponen alat, mode generik, konten, E2E, cek bundle `src/explore/` (T3.23d–j). Mockup/UI tidak disentuh.
