# CR-016 — Explore & Challenge seru per skill: Implementation Plan

> **Untuk pelaksana:** kerjakan di sesi utama dengan `superpowers:executing-plans` (CLAUDE.md melarang subagent-driven). Satu sesi = satu task. Langkah memakai kotak centang.

**Goal:** Setiap skill demo (114: Math 36, Global Perspectives 36, Art & Design 42) punya Explore berupa mainan khusus yang seru, dan Challenge yang visual dan hidup, setara atau lebih menarik dari mainan Science di versi lama.

**Architecture:** Registri `skillId → komponen mainan` (lazy, satu chunk per mapel-kelas), dibangun di atas satu "toy kit" bersama (seret/ketuk, adegan, bunyi, confetti, reduced-motion, autoRead). Teks ID/EN tetap di JSON konten per skill. Alat `items` data-driven (D-018 b) dipensiunkan setelah semua skill pindah. Tidak ada perubahan DB/API/engine/mastery (D-015 e: Explore tidak menulis progres).

**Tech Stack:** Svelte 5, TypeScript strict, CSS variables/tokens, Vitest, Playwright (360/820×1180/1180×820), axe-core.

**Spec:** `docs/CHANGE_REQUESTS.md` CR-016 (+ jawaban Bimo 6 Des 2026), PRD v1.23 §9.1 poin 9, §9.3, §6.4; acuan visual: mainan Science versi lama `medirty/StudyKids` → `src/toys/science/*` (magnets, aliveOrNot, materials, pushPull, shadows, growPlant).

## Global Constraints

- JS awal ≤ 120 KB gzip (sekarang 48,28 KB); tiap mainan lazy, chunk per mapel-kelas; satu mainan ≤ ~10 KB gzip.
- Semua teks lewat i18n/JSON `id` + `en`; warna dari `styles/tokens.css`; target sentuh ≥ 48 px; ukuran rem.
- Seret **selalu** punya alternatif ketuk; animasi patuh `prefers-reduced-motion`; hasil tidak hanya lewat warna (ikon/teks juga).
- Explore tidak mengubah bintang, XP, mastery, streak, `skillHistory` (D-015 e).
- Bunyi/gambar buatan sendiri (Web Audio sintesis, emoji/SVG), tanpa aset berlisensi/Cambridge (PRD §9.4). Catat di `ASSET_LICENSES.md` bila ada aset baru.
- Tiap task: TDD untuk logika; `impeccable` wajib untuk UI; dicek di 3 viewport; `npm run check` + `test:e2e` hijau; `PROGRESS.md` di-update.
- Satu mainan per skill, **berbeda dari mainan skill lain** (tes pencegah duplikat jenis adegan identik tanpa variasi: tiap skill punya `toyId` unik).

## Review Focus

1. Anak menyeret lalu melepas di tempat salah/di luar area → benda kembali, tanpa error, tanpa hasil palsu.
2. Perangkat sentuh tanpa mouse / pembaca layar → semua mainan bisa diselesaikan hanya dengan ketuk + label.
3. `prefers-reduced-motion` → hasil akhir tampil langsung, tidak ada konten yang hanya muncul lewat animasi.
4. Pindah EN ↔ ID di tengah mainan → teks ikut berganti, state mainan tidak hilang.
5. Chunk mainan gagal dimuat (offline) → pesan ramah + tombol langsung ke Challenge, bukan layar kosong.

---

## Task T3.33a: Landing, 8 mapel statis `[sonnet]`

**Files:** Modify `frontend/src/components/ui/SubjectCard.svelte`, `frontend/src/routes/Landing.svelte`, tes `ui.component.test.ts`, `Landing` test/e2e.
**Interfaces:** `SubjectCard` prop `plain` = tampilan etalase murni (tanpa cursor pointer, bayangan 3D, efek tekan, tanpa `locked`); Landing tidak mengirim `locked`.

- [ ] Tes gagal: kartu `plain` tidak punya `cursor: pointer`, tidak ada gembok, tidak `grayscale`; Landing 8 kartu tanpa `.lockmark`.
- [ ] Jalankan, pastikan gagal.
- [ ] Implementasi: `plain` menonaktifkan gaya interaktif; hapus `locked={!free(s)}` di Landing. Catatan "Demo gratis … unit 1–2" **tetap**.
- [ ] Jalankan vitest + e2e Landing, pastikan lolos; potret 360/820×1180/1180×820.
- [ ] Commit `feat: etalase 8 mapel Landing statis (T3.33a)`.

## Task T3.33b: Kotak sama tinggi: Landing (ulang), Explore, Challenge `[sonnet]`

**Files:** `tests/e2e/equal-boxes.spec.ts`, CSS `Landing.svelte`, `components/question/*` (Mcq/ChoiceList, Match, Order, Tap, Tile, DragDrop, Tf, Listen, Input), `explore/*/Tool.svelte`.
**Interfaces:** Produces: helper tes `expectEqualRowHeights(page, selector)`.

- [ ] Reproduksi dulu di browser sungguhan (`impeccable shot`/Playwright) **kotak Landing yang masih tidak rata** di 360, 768, 820×1180, 1180×820 (bagian "Kenapa", harga, FAQ, langkah, kartu mapel). Catat ukuran nyata; tes T3.32d hanya mengukur selektor umum. Gunakan `systematic-debugging`.
- [ ] Tes gagal: ukur tinggi semua kotak sebaris di Landing, di Explore (4 alat) dan 8 format Challenge dengan teks pendek + panjang (ID dan EN).
- [ ] Perbaiki akar masalah: `height: 100%`/grid stretch pada tombol/kartu di dalam `li`, bukan tambal per layar.
- [ ] Jalankan: vitest, `test:e2e` (tes ukur lolos di 4 viewport), potret manual.
- [ ] Commit `fix: kotak sama tinggi di Landing, Explore, Challenge (T3.33b)`.

## Task T3.33c: ADR mainan khusus per skill `[opus]`

**Files:** `docs/DECISIONS.md` (D-021), penunjuk di status D-015/D-018, `docs/ASSET_LICENSES.md` bila perlu.
**Memutuskan (tanpa kode):** kontrak registri `skillId → toy` + `toyId` unik; API toy kit (`ToyHost` props: `rng`, `locale`, `autoRead`, `onchange`, `speak`, `sfx`, `celebrate`); pemetaan chunk (mapel-kelas); nasib `tool: items/counters/array/pattern` (dipakai sebagai komponen dasar atau dipensiunkan; `demonstrate`/"Tunjukkan" tetap); fallback gagal-muat; format `explore` di JSON (`toy: "<id>"` + teks ID/EN + `steps`); keunikan ikon/`toyId`; budget; skema validator `content-check`; **kerangka Challenge visual** (panel gambar soal, jawaban bergambar, umpan balik animasi) dan batas campur tangan ke engine soal (tidak ada); aturan "satu batch = satu mockup + persetujuan Bimo".
- [ ] Tulis ADR, daftar pertanyaan terbuka + default. Bukti: ADR ada, `npm run check` tidak relevan (docs).
- [ ] Commit `docs: ADR D-021 mainan khusus per skill (T3.33c)`.

## Task T3.33d: Toy kit + 3 mainan contoh + mockup arah → B16 `[sonnet]`

**Files:** Create `frontend/src/explore/kit/*` (drag/tap, `Scene`, `Basket`, feedback badge, tes), 3 mainan contoh (1 Math, 1 GP, 1 Art) di registri; mockup HTML di `mockups/`; update `content-check`.
**Interfaces:** sesuai D-021 (Produces: `ToyHost`, komponen kit, `registerToy(skillId, loader)`).

- [ ] Tes gagal untuk logika kit (seret→lepas di target/di luar → hasil benar/kembali; ketuk setara seret; reduced-motion).
- [ ] Implementasi kit + 3 mainan contoh (rasa setara magnet lama: bergerak, tanda hasil, bunyi, confetti saat semua dicoba).
- [ ] Mockup + potret 3 viewport; ukur chunk (≤ 10 KB gzip) dan JS awal.
- [ ] **B16:** Bimo menilai arah "seru" sebelum dua gelombang konten dikerjakan.
- [ ] Commit `feat: toy kit + 3 mainan contoh (T3.33d)`.

## Task T3.33e: Challenge visual & hidup (kerangka bersama) `[sonnet]`

**Files:** `components/question/*`, `routes/Session.svelte`, `styles/`, tes.
- [ ] Tes gagal: soal punya panel gambar/ikon besar (bila ada `art` di core), jawaban bergambar, umpan balik benar/salah beranimasi lembut (reduced-motion aman), nada CR-012 tetap.
- [ ] Implementasi, mockup dulu bila tampilan berubah besar → ikut B16.
- [ ] Verifikasi 3 viewport + axe + `npm run check`; commit `feat: Challenge visual (T3.33e)`.

## Gelombang konten (satu batch = satu mapel × satu kelas, unit 1–2, ± 6–7 skill)

Setiap batch: **mainan khusus per skill** (registri), Challenge visual per skill (aset gambar/ikon soal), teks ID/EN, tes (toyId unik, validator, tes komponen mainan, 1 e2e asap 360 px), potret 3 viewport, budget. Satu batch = satu sesi = satu PR.

- [ ] **Gelombang 1 (kelas 1–2):** T3.34a Math g1 · T3.34b GP g1 · T3.34c Art g1 · T3.34d Math g2 · T3.34e GP g2 · T3.34f Art g2 → **B17** Bimo menilai.
- [ ] **Gelombang 2 (kelas 3–4):** T3.35a–f (urutan sama) → **B18**.
- [ ] **Gelombang 3 (kelas 5–6):** T3.36a–f (urutan sama) → **B19**. Kelas 5–6 lebih tenang gayanya (data-grade-band), tetap satu identitas.

## Task T3.37: Pensiunkan alat lama + verifikasi akhir `[sonnet]`

- [ ] Hapus `tool: items` (+ konten lama) bila tidak lagi dipakai; `content-check` mewajibkan setiap skill demo punya `toyId`.
- [ ] `test:e2e` semua mainan di 3 viewport + axe; `npm run check` + budget; `PROGRESS.md`.
- [ ] Commit `refactor: pensiunkan items, semua skill punya mainan (T3.37)`.

## Self-review

- **Cakupan spec:** poin 1 → T3.33a; poin 2 → T3.33b (+ Landing diperiksa ulang); poin 3 → T3.33c–T3.37; Challenge menarik → T3.33e + batch; semua mapel (Math, GP, Art) → 3 gelombang.
- **Skala:** 114 mainan khusus = ± 25 sesi + 4 titik persetujuan Bimo (B16–B19). Ini jauh lebih besar dari usulan data-driven (± 7 task) dan menggeser gate Fase 3.
- **Risiko utama:** kualitas/variasi 114 mainan, topik GP abstrak (mis. aturan kelas) sulit dibuat gerak fisik → tiap skill tetap dapat adegan (memilah, menyusun, menyambung, memilih), tetap beda; teks perlu dibaca Bimo/guru.
