# Rencana T3.23x `[opus]` — ADR D-018 alat `items` + toggle + "Benda baru" (CR-013)

Acuan: CR-013 (diterima Bimo 1 Des 2026), PRD v1.20 §6.4, §9.3, FR-5; ADR D-015, D-016, D-017. Mockup: `docs/mockups/explore-benda.html`, `explore-counters.html`, `sesi-coba-lagi.html`.

## Langkah
1. ADR **D-018** di `docs/DECISIONS.md` (memperluas D-015/D-017; penunjuk satu baris di status D-015 dan D-017, isi lama tidak diedit): skema blok `items` (target, benda, hasil ID/EN, `resultIcon` opsional), aturan "Benda baru" (prop `rng` seeded per putaran, 6 benda per putaran, utamakan yang belum tampil), ketuk wajib + seret opsional, toggle Explore/Challenge (menggantikan "Tantang aku!"), `steps` 1–4 sebagai kalimat petunjuk, `generic` dihapus (skill tanpa blok → langsung Challenge), dampak task, pertanyaan terbuka + default.
2. TDD tipe (`engine/types.test.ts`): contoh blok `items`, `rng` di props, `items` di registry, `@ts-expect-error` untuk blok `generic` → typecheck merah → `engine/types.ts` → hijau.
3. TDD `content-check` (`checkExplore`): `items` valid lolos; target/benda/hasil tidak lengkap, jumlah benda di luar 6–24, label ganda ditolak; `generic` = alat tak dikenal; langkah 1–4 → merah → implementasi (hapus `EXPLORE_GENERIC_FORMATS`) → hijau.
4. `npm run check` → bukti; update `PROGRESS.md`; branch `docs/f3-adr-items`; commit; PR; merge otomatis bila CI hijau.

## Di luar scope
Komponen `explore/items/`, logika pemilih benda (`explore/items/logic.ts`, T3.23s), route/toggle (T3.23n), tombol Check (T3.23o), "Benda baru" di alat Math (T3.23p/q/r), konten JSON (T3.23u/v). Tidak ada dependency, DB, API.
