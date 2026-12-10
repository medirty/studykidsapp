# CHANGE REQUESTS

Permintaan perubahan PRD atau fitur baru. Proses lengkap: PRD §18. Fitur baru tidak boleh menyela fase aktif kecuali bug kritis.

Alur: catat → analisis dampak (Opus) → keputusan Bimo → naikkan versi PRD → tambah task di `PROGRESS.md` → kerjakan dengan DoD → jalankan seluruh test suite.

## Template

```
## CR-NNN — Judul
- **Tanggal / Pengaju:**
- **Deskripsi:**
- **Alasan:**
- **Prioritas:** wajib | bagus-jika-ada
- **Analisis dampak:** fitur/file/tabel terpengaruh, perkiraan jumlah task, risiko, mengganggu fase aktif atau tidak
- **Keputusan Bimo:** diterima sekarang | dijadwalkan di fase X | ditolak
- **Status:**
```

## Daftar

| ID | Judul | Status | PRD |
|---|---|---|---|
| CR-001 | Aturan subagent & auto-merge PR | Diterapkan (21 Nov 2026) | v1.7 |
| CR-002 | Bantuan langsung saat task terblokir tindakan manual | Diterapkan (22 Nov 2026) | v1.8 |
| CR-003 | Skill tambahan: ponytail, security-review, graphify (ditunda) | Diterapkan dokumen (23 Nov 2026); instalasi menunggu verifikasi | v1.9 |
| CR-005 | Ganti skill frontend-design dengan impeccable | Diterapkan (24 Nov 2026) | v1.11 |
| CR-006 | Model bisnis: sekali bayar → langganan | Diterapkan dokumen (25 Nov 2026); kode di Fase 4–6 | v1.12 |
| CR-007 | Warna English #8B5CF6 → #7C3AED | Diterapkan (25 Nov 2026) | v1.13 |
| CR-008 | Arah visual "ceria penuh warna" untuk anak SD | Diterima, semua pertanyaan terjawab (26 Nov 2026); kode di awal Fase 3 | v1.14 |
| CR-009 | Auto-posting media sosial (FB/IG/TikTok) | Diterima, dijadwalkan Fase 5 (27 Nov 2026) | v1.15 |
| CR-010 | Latar titik-titik krem jadi latar global (termasuk layar soal) | Diterima, dijadwalkan Fase 3 bersama T3.8 (28 Nov 2026) | v1.16 |
| CR-014 | Suara on-device: Kokoro (EN) + kandidat arboTTS (ID), Web Speech fallback | Diterima, dijadwalkan Fase 5; spike arboTTS lebih awal (2 Des 2026) | v1.21 |
| CR-016 | Landing mapel statis, kotak rata di Landing/Explore/Challenge, mainan khusus per skill (semua mapel) | Diterima, Fase 3 sebelum T3.32 (6 Des 2026) | v1.23 |
| CR-019 | Petunjuk Explore tanpa audio | Diterima, Fase 3 sebelum T3.35b (7 Des 2026) | v1.26 |
| CR-021 | Penulis AI pemanis untuk marketing (OmniRoute); templat tetap dasar | Diterima, dijadwalkan Fase 5 (10 Des 2026) | v1.27 |

## CR-001 — Aturan subagent & auto-merge PR
- **Tanggal / Pengaju:** 21 Nov 2026 / Bimo
- **Deskripsi:** Subagent hanya 4 milik project (`architect`, `reviewer`, `implementer`, `tester`), maksimal 1 berjalan bersamaan. Rencana dieksekusi di sesi utama, tanpa worktree. PR di-merge otomatis jika syarat objektif terpenuhi; Bimo hanya ditanya untuk kategori berisiko.
- **Alasan:** Skill plugin superpowers bisa membuat subagent paralel dan worktree sendiri sehingga kuota Pro cepat habis dan routing model tidak terkontrol. Merge juga terlalu sering ditanyakan.
- **Prioritas:** wajib
- **Keputusan Bimo:** diterima sekarang (21 Nov 2026)
- **Status:** diterapkan di PRD v1.7 (§16.2, §17.5), `CLAUDE.md`, `docs/PANDUAN_VIBE_CODING.md`. Arsip rinci: [plans/CR-001-subagent-dan-auto-merge.md](plans/CR-001-subagent-dan-auto-merge.md).

## CR-002 — Bantuan langsung saat task terblokir tindakan manual
- **Tanggal / Pengaju:** 22 Nov 2026 / Bimo
- **Deskripsi:** Jika task berikutnya terblokir tindakan manual (item `B*` di `PROGRESS.md`, mis. B9 upgrade Node), Claude tidak berhenti di "Bimo harus melakukan X". Urutannya:
  1. Jelaskan dengan bahasa sederhana untuk non-programmer: apa yang kurang dan kenapa dibutuhkan.
  2. Coba jalankan sendiri (instalasi/upgrade/konfigurasi), dengan izin Bimo per instalasi seperti BOOTSTRAP.
  3. Sebelum memberi perintah ke Bimo, cek dulu kondisi nyata di laptop (mis. `winget list`, lokasi program) supaya perintahnya pasti cocok. Contoh kasus: Node terdaftar sebagai `OpenJS.NodeJS.22`, bukan `OpenJS.NodeJS.LTS`, sehingga `winget upgrade` gagal.
  4. Jika ditolak sistem izin Claude Code atau butuh hak admin/UAC: jangan mengakali izin. Beri langkah klik-demi-klik bernomor (apa yang dibuka, apa yang diketik/disalin, tampilan yang diharapkan), satu perintah per langkah.
  5. Setelah Bimo selesai: verifikasi sendiri (mis. `node --version`, `node scripts/doctor.mjs`), centang item `B*` di `PROGRESS.md`, lalu lanjut ke task.
- **Alasan:** Bimo tidak berlatar teknis. Pada `/next` 22 Nov 2026, T0.5 berhenti karena B9 tanpa bantuan yang bisa diikuti.
- **Prioritas:** wajib
- **Analisis dampak:**
  - **File:** PRD §16.5 (protokol sesi: langkah "jika terblokir tindakan manual"), riwayat versi → v1.8; `CLAUDE.md` (bagian "Mulai setiap sesi"); `.claude/commands/next.md`; `docs/PANDUAN_VIBE_CODING.md` (jika membahas tindakan manual).
  - **FR/tabel/kode aplikasi:** tidak ada. Hanya aturan kerja.
  - **Jumlah task:** 1 task docs `[sonnet]`.
  - **Risiko:** (a) Claude memasang software tanpa persetujuan → mitigasi: tetap minta izin per instalasi, tidak pernah mengakali penolakan izin. (b) Perubahan `.claude/` & `CLAUDE.md` masuk kategori wajib review → PR tidak di-merge otomatis, harus disetujui Bimo.
  - **Fase aktif:** tidak mengganggu. Justru membuka blokir T0.5 (B9).
- **Rekomendasi:** diterima sekarang. Kecil, tanpa kode aplikasi, langsung berguna untuk B9 dan tindakan manual berikutnya (B3, B8, B1).
- **Keputusan Bimo:** diterima sekarang (22 Nov 2026)
- **Status:** diterapkan di PRD v1.8 (§16.5), `CLAUDE.md`, `.claude/commands/next.md`.

## CR-003 — Skill tambahan: ponytail, security-review (selektif), graphify (ditunda)
- **Tanggal / Pengaju:** 23 Nov 2026 / Bimo
- **Deskripsi:** Pasang plugin **ponytail** (kode minimal) dan skill **security-review** dari ECC (hanya folder skill itu). **graphify** dijadwalkan evaluasi di awal Fase 4 (mode code-only lokal). ECC paket penuh tidak dipakai. Tambah tabel "kapan memakai skill apa" + batas ponytail (PRD §16.4.1–16.4.2) dan field `skills:` di subagent.
- **Alasan:** Hemat token/kuota Pro dan kode lebih ringkas (budget bundle 120 KB); security-review berguna untuk auth (Fase 4) dan pembayaran (Fase 6). ECC penuh bertabrakan dengan CR-001 (4 subagent), keputusan tanpa plugin memori, dan duplikat superpowers.
- **Prioritas:** disarankan
- **Analisis dampak:** PRD §16.4 (+§16.4.1, §16.4.2), riwayat → v1.9; `CLAUDE.md`; `.claude/agents/*.md`; `docs/setup/BOOTSTRAP.md`; `scripts/doctor.mjs`; `docs/PANDUAN_VIBE_CODING.md`. Tanpa kode aplikasi. Risiko: skill pihak ketiga menjalankan perintah tak terduga → mitigasi: baca SKILL.md & script sebelum pasang, izin Bimo per instalasi.
- **Keputusan Bimo:** diterima sekarang (23 Nov 2026)
- **Status:** diterapkan di PRD v1.9. Arsip rinci: [plans/CR-003-skills-ponytail-graphify-ecc.md](plans/CR-003-skills-ponytail-graphify-ecc.md).

## CR-004 — Database lokal: XAMPP (MariaDB 10.4) → MariaDB 11.8 standalone
- **Tanggal / Pengaju:** 23 Nov 2026 / Bimo
- **Deskripsi:** Ganti database lokal ke MariaDB 11.8 (service Windows), CI ke `mariadb:11.8`, koneksi DB mengatur sql_mode/UTC/collation sendiri, `scripts/db-setup.ps1`, HeidiSQL pengganti phpMyAdmin.
- **Alasan:** Laptop (10.4), CI (MySQL 8.0), dan Hostinger (11.8) memakai tiga database berbeda; XAMPP 10.4 sudah tidak didukung.
- **Prioritas:** wajib
- **Analisis dampak:** PRD K9, §10.1, §17.1, §17.2, riwayat → v1.10; `CLAUDE.md`; `ci.yml`; `Database.php`; `doctor.mjs`; `SETUP_LOCAL.md`; BOOTSTRAP; PANDUAN. Skema DB tidak berubah. Alur deploy tidak berubah.
- **Keputusan Bimo:** diterima (23 Nov 2026), syarat: deploy tidak boleh lebih susah.
- **Status:** diterapkan di PRD v1.10. Arsip rinci: [plans/CR-004-mariadb-tanpa-xampp.md](plans/CR-004-mariadb-tanpa-xampp.md).

## CR-005 — Ganti skill frontend-design dengan impeccable
- **Tanggal / Pengaju:** 24 Nov 2026 / Bimo
- **Deskripsi:** Plugin `frontend-design` dilepas; skill **impeccable** (`github.com/pbakaus/impeccable`, Apache-2.0) dipasang di `.claude/skills/impeccable/` sebagai skill desain UI (perintah `critique`, `audit`, `polish`, dst. + detektor "AI slop").
- **Alasan:** Fase 1 (Mockup & Brand) menuntut kualitas desain; impeccable punya perintah review terukur dan detektor aturan deterministik.
- **Prioritas:** disarankan
- **Analisis dampak:** PRD §16.4, §16.4.1, riwayat → v1.11; `CLAUDE.md`; `docs/setup/BOOTSTRAP.md`; `scripts/doctor.mjs` + `doctor-utils.mjs`; `docs/PANDUAN_VIBE_CODING.md`; `docs/SETUP_LOCAL.md`; `docs/plans/phase-1.md`; `.claude/settings.json`. Tanpa kode aplikasi. Risiko dan mitigasi: lihat D-010.
- **Keputusan Bimo:** diterima (24 Nov 2026)
- **Status:** diterapkan di PRD v1.11. Instalasi: D-010.

## CR-006 — Model bisnis: dari sekali bayar menjadi langganan
- **Tanggal / Pengaju:** 25 Nov 2026 / Bimo
- **Deskripsi:** Demo gratis tetap. Akses Full berubah dari **sekali bayar seumur hidup** menjadi **berlangganan**. Kuota tetap: 100 pelanggan pertama Rp50.000, setelah itu Rp100.000. Harga dan kuota bisa diubah kapan saja (lewat tabel `settings`/admin).
- **Alasan:** Pendapatan berulang untuk menutup biaya hosting & produksi konten berkelanjutan (konten baru 2 minggu sekali, PRD §15).
- **Prioritas:** wajib (harus diputuskan sebelum skema DB Fase 4 dan pembayaran Fase 6)
- **Analisis dampak:**
  - **PRD:** §1 (model bisnis), §4.1 (keputusan baru), §4.2 (harga + kebijakan "seumur hidup/tanpa refund" ditulis ulang), §5.1 (kolom "Full (sekali bayar)"), §5.2 (hapus "Langganan bulanan" dari Out of Scope), FR-10, FR-11, FR-13 (template urgensi), FR-14 (admin: pendapatan berulang), §12 (tabel `entitlements`, `orders`, `settings`), §13 (API), Fase 4 & 6 + Exit Criteria, risiko, riwayat → v1.12.
  - **Skema DB (migrasi Phinx baru, belum ada):** `entitlements` + `expires_at`; tabel `subscriptions` (status `active/past_due/canceled/expired`, `period`, `current_period_end`, `locked_price`, `is_early_bird`); `orders` + `type` (`initial/renewal`) & `period`; `settings` + `subscription_period_days`/jatuh tempo/masa tenggang.
  - **Kode (belum ada, baru dibuat di Fase 4–6):** `EntitlementService` (cek masa aktif), `SubscriptionService`, cron perpanjangan + pengingat email, endpoint `/subscription` (status, batal), kuota early bird, token konten Full dengan masa berlaku.
  - **Mockup Fase 1:** `landing.html` (T1.5, selesai: teks harga "Rp50.000" harus jadi "Rp50.000/periode"); T1.13 (paywall & kode aktivasi → pilih paket, status langganan, batal) dan T1.14 (admin: pelanggan aktif, MRR, churn) belum dikerjakan, cukup diubah isi task-nya. `phase-1.md` ikut diperbarui.
  - **Jumlah task:** ± 1 docs (PRD+riwayat) + 2 mockup (edit landing, ubah T1.13/T1.14) + Fase 4: 2 (skema, EntitlementService) + Fase 6: 4–5 (SubscriptionService, perpanjangan/cron, pengingat email, batal, tes konkurensi & webhook perpanjangan) + admin 1 → ±10 task, mayoritas `[opus]` (skema, pembayaran, entitlement).
  - **Risiko:**
    1. Pembayaran berulang otomatis di Indonesia terbatas: QRIS/VA/e-wallet umumnya bukan auto-debit (Midtrans: hanya kartu/GoPay tertentu). Pilihan realistis = **perpanjangan manual** dengan pengingat email, bukan auto-debit.
    2. Churn: pelanggan lapsed harus tetap punya data (progres anak jangan dihapus), hanya konten Full terkunci.
    3. Hukum perlindungan konsumen untuk perpanjangan otomatis & aplikasi anak → konsultasi ahli (PRD §4.2).
    4. Perubahan harga "kapan saja" tanpa aturan jelas bisa membingungkan pelanggan lama.
    5. Kuota early bird: definisi "100 pertama" harus tegas (lihat pertanyaan).
    6. Kategori wajib tanya Bimo: menyentuh harga/pembayaran/auth → `security-review` di Fase 6.
  - **Fase aktif (1):** hampir tidak mengganggu. Hanya teks mockup yang diubah; tidak ada kode/skema yang sudah jadi.
- **Pertanyaan untuk Bimo (jawaban menentukan isi PRD v1.12):**
  1. **Periode langganan:** bulanan, tahunan, atau keduanya? Rp50.000/Rp100.000 itu per periode apa?
  2. **Harga pelanggan awal:** apakah 100 pelanggan pertama **terkunci Rp50.000 selama tetap berlangganan** (rekomendasi, adil & jadi daya tarik), atau hanya periode pertama lalu ikut harga normal?
  3. **Perubahan harga kapan saja:** berlaku untuk pelanggan **baru** saja (rekomendasi); pelanggan lama tetap di harga saat mendaftar (`locked_price`).
  4. **Perpanjangan:** manual + pengingat email (rekomendasi, sesuai gateway QRIS/VA) atau auto-debit kartu?
  5. **Lewat masa aktif:** masa tenggang (mis. 3 hari), lalu konten Full terkunci, progres tetap tersimpan; jika berlangganan lagi, progres lanjut. Setuju?
  6. **Pelanggan early bird yang berhenti lalu kembali:** tetap Rp50.000 atau ikut harga normal? (rekomendasi: ikut harga normal)
  7. **Refund & kode aktivasi:** kode aktivasi memberi masa berapa lama (mis. 1 periode)? Kebijakan refund per periode?
- **Rekomendasi:** **diterima sekarang**, dijadwalkan dikerjakan: dokumen/mockup di Fase 1 (murah, tanpa kode), skema di Fase 4, logika langganan di Fase 6. Alasan: belum ada skema/kode pembayaran yang harus dibongkar; menunda sampai Fase 4+ akan membuat migrasi `entitlements` dan mockup harus diulang. Syarat: Bimo menjawab 7 pertanyaan di atas dulu. Saran isi tersingkat: bulanan + tahunan (diskon ±2 bulan), early bird terkunci selama aktif, perpanjangan manual dengan pengingat.
- **Keputusan Bimo:** diterima sekarang (25 Nov 2026). Jawaban: bulanan + tahunan (tahunan = 10× bulanan, early bird Rp50.000/bln & Rp500.000/thn, normal Rp100.000/bln & Rp1.000.000/thn); early bird terkunci selama langganan tidak terputus; perpanjangan manual; sisanya sesuai rekomendasi (harga baru hanya untuk order pertama berikutnya, masa tenggang 3 hari lalu terkunci dengan progres aman, early bird yang kembali → harga normal, kode aktivasi 1 periode, tanpa refund kecuali kegagalan teknis).
- **Status:** diterapkan di PRD v1.12, `phase-1.md`, `PROGRESS.md`, `landing.html`. Kode/skema menyusul di Fase 4 & 6.

## CR-007 — Warna English #8B5CF6 → #7C3AED
- **Alasan:** `#8B5CF6` hanya 4,23:1 dengan putih (gagal AA teks biasa). `#7C3AED` = 5,70:1.
- **Dampak:** PRD §9.2, `tokens.css`, `docs/brand/tokens.md`, test kontras (pengecualian English dihapus). Tidak ada skema/kode lain.
- **Keputusan Bimo:** disetujui 25 Nov 2026 ("ya #7C3AED").
- **Status:** diterapkan di PRD v1.13.

## CR-008 — Arah visual "ceria penuh warna" untuk anak SD
- **Tanggal / Pengaju:** 26 Nov 2026 / Bimo ("front end masih kurang menarik buat anak kecil")
- **Deskripsi:** Ubah bahasa visual app dari "kartu putih di latar krem + garis warna tipis" menjadi **ceria penuh warna**: (1) ubin mapel berwarna penuh dengan ilustrasi/ikon besar per mapel, bukan garis 12 px di kiri; (2) warna `sunny`/`teal`/`bubblegum` dipakai sebagai latar bagian, bukan hanya aksen; (3) Kiko hadir di Beranda dan bereaksi saat disentuh, bukan hanya di hero Landing; (4) mini game punya "dunia" (langit, awan, balon berkilau); (5) peta belajar jadi jalur nyata dengan simpul, bukan daftar kartu. Hasil `/impeccable critique` (26 Nov 2026): skor 26/40, arsip `.impeccable/critique/2026-11-26T07-12-20Z__frontend.md`.
- **Alasan:** Mapel hanya dibedakan teks, padahal anak kelas 1–2 (6–7 tahun) belum lancar membaca (PRD §9.1 poin 2: "minim teks, ikon + suara"). Token warna sudah ada tetapi nyaris tidak dipakai. Layar feedback benar sudah sesuai standar yang diinginkan; layar lain belum.
- **Prioritas:** bagus-jika-ada, tetapi sebaiknya sebelum layar Fase 3 dibangun (supaya tidak dibangun dua kali).
- **Analisis dampak:** *(draf oleh sesi Sonnet; belum ditinjau Opus — PRD §18 langkah 2. Minta `architect` meninjau sebelum keputusan jika perlu.)*
  - **PRD:** §9.1 poin 2 (tegaskan perbedaan per band kelas), §9.2 (tambah token turunan, mis. tint per mapel; token yang ada **tidak diubah**), §9.3 (daftar layar tetap), riwayat → v1.14. Palet dan font tidak berganti.
  - **Kode (sudah ada, Fase 2):** `frontend/src/styles/tokens.css` (token tint + token teks per mapel), `components/ui/SubjectCard.svelte` (ubin + ilustrasi; teks "Terkunci" di sana masih memakai `--color-ink-soft`), `Card`, `Button`, `Kiko`, `routes/Landing.svelte`, `routes/Home.svelte`, `contrast.test.ts`, test komponen terkait (`ui.component.test.ts`, `Landing.component.test.ts`).
  - **Test, dokumen, dan temuan gate yang ikut terpengaruh:** `tests/e2e/mockups.spec.ts` (mockup baru masuk uji 360/1280 px + axe), `routing.spec.ts`, `local-data.spec.ts`, `docs/mockups/README.md`, `docs/brand/tokens.md`, PRD §8.5 dan §14 (lingkup Fase 3 bertambah). Temuan gate Fase 2 **L-5** (badge "Gratis" di luar kartu) dan **L-3** (belum ada E2E 360 px) digabung ke task ubin.
  - **Kode (belum ada, Fase 3):** peta belajar, layar soal, feedback, game balon dibangun langsung dengan arah baru, bukan diubah belakangan.
  - **Aset baru:** ± 8 ilustrasi/ikon mapel (SVG buatan sendiri, gaya selaras Kiko) + latar game. Catat di `docs/ASSET_LICENSES.md`. Tanpa dependency baru.
  - **Mockup (Fase 1, sudah disetujui):** `beranda`, `beranda-besar`, `peta-belajar`, `landing`, `game-balon*` perlu versi baru dan **persetujuan visual ulang** Bimo sebelum dikodekan (mockup/perubahan besar tampilan = wajib tanya Bimo, CLAUDE.md).
  - **Budget performa (§8.1):** JS awal sekarang **34,38 KB** gzip dari 120 KB (PROGRESS T2.12), CSS awal 2,32 KB dari 25 KB. Ilustrasi **tidak boleh ditulis inline di komponen** (menambah JS awal): pakai pola Kiko (`?url` + `<img>`, `Kiko.svelte`) atau sprite, supaya masuk batas gambar ≤ 50 KB dan bisa lazy. Game dan ilustrasi besar tetap chunk lazy.
  - **Aksesibilitas:** teks di atas warna mapel penuh harus dicek ulang kontrasnya (AA 4,5:1); `prefers-reduced-motion` tetap dihormati; tidak ada info hanya lewat warna.
  - **Jumlah task:** ± 6–8. `/impeccable init` (PRODUCT.md) 1 · mockup baru 2–3 untuk disetujui · token tint + `SubjectCard` 1 · Landing + Home 1 · ilustrasi mapel 1 · Kiko interaktif + animasi 1 · layar Fase 3 mengikuti. Mayoritas `[sonnet]`. Tidak ada skema DB, API, auth, atau pembayaran.
  - **Risiko:**
    1. Kelas 5–6 harus tetap "tidak kekanak-kanakan" (§9.1). Mitigasi: aturan `[data-grade-band]` ada di `tokens.css:70-81`, tetapi **atribut itu belum dipasang di komponen mana pun** (`Home.svelte` memakai `class:big` untuk kelas ≤ 2). Perlu task: pasang `data-grade-band` dari `profile.active.grade` + test, lalu turunkan keceriaan (ilustrasi lebih kecil, warna lebih kalem) di kelas 5–6.
    1a. **Kontras warna mapel penuh (hasil tinjauan architect, rumus WCAG sama dengan `contrast.test.ts`):** tidak ada satu warna teks yang lolos 4,5:1 untuk semua mapel. Putih lolos hanya di Math (6,04) dan English (5,70); Ink gagal di keduanya (2,86 / 3,04) tetapi lolos di 6 mapel lain (Science 5,44, GP 6,24, Wellbeing 4,90, Art 7,34, Music 4,71, Computing 6,95). Perlu **token teks per mapel** (putih untuk Math/English, Ink untuk sisanya). `--color-ink-soft` gagal di atas Math (1,19), Teal (3,33), dan Bubblegum (3,76). Ilustrasi sebagai penanda utama anak yang belum membaca wajib ≥ 3:1 terhadap warna ubin (WCAG 1.4.11): Kiko oranye gagal di Art 1,20, Wellbeing 1,25, Music 1,30. Latar Sunny/Teal/Bubblegum aman dengan Ink (11,26 / 7,98 / 9,01), putih gagal. `contrast.test.ts` harus diperluas ke token teks per mapel, ink-soft, dan ilustrasi.
    1b. **Larangan §9.4** (buku, pensil, ABC, bola lampu, apel) tertulis hanya untuk logo, tetapi ikon mapel (English, Science) sangat mungkin memakai motif itu. Perlu keputusan Bimo (pertanyaan 5).
    2. Terlalu ramai membebani anak sensitif gerakan/visual. Mitigasi: animasi kecil dan mengikuti `prefers-reduced-motion`.
    3. Kontras gagal di warna terang (sunny, teal). Mitigasi: test kontras otomatis yang sudah ada diperluas ke token baru.
    4. Menyentuh Fase 2 yang sudah disetujui. Mitigasi: dikerjakan sebagai task awal Fase 3 (Fase 3 belum dimulai), bukan membuka kembali Fase 2.
  - **Fase aktif:** Fase 3 belum berjalan (`/plan-phase` belum dijalankan), sehingga tidak ada yang disela.
- **Pertanyaan untuk Bimo:**
  1. **Waktu:** kerjakan sebagai task awal Fase 3 (rekomendasi), atau tunda sampai demo selesai?
  2. **Kelas 5–6:** setuju keceriaan diturunkan per band kelas (rekomendasi), atau satu tampilan untuk semua kelas?
  3. **Ilustrasi:** dibuat Claude sebagai SVG selaras Kiko (rekomendasi, tanpa biaya lisensi), atau Bimo menyediakan ilustrator?
  4. **Landing:** halaman ini dibaca orang tua (pembeli). Ikut diubah penuh jadi ceria, atau hanya hero dan ubin mapel yang ceria sementara teks harga/FAQ tetap tenang (rekomendasi)?
  5. **Ikon mapel:** apakah larangan visual §9.4 (buku, pensil, ABC, bola lampu, apel) juga berlaku untuk ikon mapel? Jika ya, English dan Science perlu motif lain.
  6. **Suara:** di kelas 1–2, apakah mengetuk ubin mapel membacakan namanya (Web Speech, sesuai §9.1 "ikon + suara"; rekomendasi: ya)?
  - *Persetujuan mockup baru (Beranda + peta) oleh Bimo sebelum kode diubah tidak ditanyakan: sudah wajib menurut CLAUDE.md.*
- **Tinjauan architect (Opus), 26 Nov 2026:** **terima dengan perubahan isi**. Arah sesuai §9.1 poin 2 dan menaruhnya di awal Fase 3 tidak membuka kembali Fase 2 (§14 diperbarui lewat CR ini). Koreksi dari draf awal: angka budget JS (34,38 KB, bukan 21,14 KB), `data-grade-band` belum terpasang, kontras warna mapel penuh butuh token teks per mapel, ikon tidak boleh inline, file/test yang terlewat, dan 3 pertanyaan baru (4–6). Semuanya sudah dimasukkan di atas.
- **Rekomendasi (setelah tinjauan):** diterima, dijadwalkan sebagai task awal Fase 3, ± 5 task terpisah: (1) mockup Beranda + ubin mapel → persetujuan Bimo (gabung dengan B11); (2) token teks/tint per mapel + perluasan `contrast.test.ts`; (3) pasang `data-grade-band` dari grade profil + test; (4) `SubjectCard` + ikon via `?url`/sprite (sekaligus L-5, L-3); (5) Kiko di Beranda. **Dunia game dan peta jalur tidak jadi task sendiri**: masuk sebagai AC di task Fase 3 yang membangun layar itu, dengan mockup barunya disetujui lebih dulu. `/impeccable init` (PRODUCT.md) bersifat opsional, bukan task, karena tidak ada di struktur PRD §11. Alasan penjadwalan: sekarang hanya 3 layar live yang perlu diubah; menunda berarti peta, soal, dan game dibangun dengan gaya lama lalu diulang.
- **Keputusan Bimo:** diterima (26 Nov 2026, "setuju semua rekomendasi"). Jawaban:
  1. Waktu: task awal Fase 3.
  2. Kelas 5–6: keceriaan diturunkan per band kelas (`data-grade-band`).
  3. Ilustrasi: dibuat Claude sebagai SVG selaras Kiko.
  4. Landing: hanya hero dan ubin mapel yang ceria; harga/FAQ tetap tenang.
  5. Ikon mapel: larangan §9.4 (buku, toga, pensil, papan tulis, apel, huruf ABC, bola lampu) **berlaku juga untuk ikon mapel** (opsi B, 26 Nov 2026). English dan Science memakai motif lain, mis. balon bicara dan tabung reaksi/planet.
  6. Suara: di kelas 1–2, mengetuk ubin mapel membacakan namanya (Web Speech, progressive enhancement).
  Persetujuan mockup baru oleh Bimo tetap wajib sebelum kode (CLAUDE.md).
- **Status:** diterapkan di dokumen: PRD v1.14 (§9.1, §9.2, §14, riwayat) dan `PROGRESS.md` (backlog Fase 3). Kode menyusul sebagai task awal Fase 3 setelah `/plan-phase`.

## CR-009 — Auto-posting media sosial (Facebook, Instagram, TikTok)
- **Tanggal / Pengaju:** 27 Nov 2026 / Bimo
- **Deskripsi:** Perluas FR-14: selain menyiapkan konten, sistem otomatis memposting story, post, dan reel ke platform yang dipilih. Prioritas Instagram + Facebook (Meta Graph API), lalu TikTok (boleh lebih lama karena audit). Satu antarmuka adapter per platform agar platform baru mudah ditambah. **Aturan persetujuan:** brand awareness, tips, fakta, soal seru terbit otomatis; voucher, promo, angka kuota, testimoni, dan apa pun yang memuat harga wajib disetujui Bimo dulu. Item promo/kuota yang sudah disetujui **dibatalkan otomatis** jika kuota habis saat jadwal tiba. Desain lengkap: [superpowers/specs/2026-11-27-auto-posting-design.md](superpowers/specs/2026-11-27-auto-posting-design.md).
- **Alasan:** Konsistensi posting dan hemat waktu Bimo; unduh-upload manual dihilangkan.
- **Prioritas:** bagus-jika-ada
- **Analisis dampak:** *(draf sesi Sonnet; belum ditinjau Opus, PRD §18 langkah 2)*
  - **PRD:** §5.2 (hapus "Posting otomatis ke media sosial via API" dari Out of Scope), FR-14 (poin 5 "bukan auto-post" diubah; tambah FR auto-posting), §11/§12 (tabel `social_posts`, `social_accounts`), §13 (API admin), Fase 5 (task + Exit Criteria), riwayat versi.
  - **Skema DB (migrasi Phinx baru):** `social_posts`, `social_accounts` (token terenkripsi).
  - **Kode (belum ada):** `SocialPublisher` + adapter FB/IG/TikTok, cron `publish-due`, enkripsi token, OAuth, UI admin (lazy chunk), render video slideshow di browser admin.
  - **Jumlah task:** perkiraan kasar ±10–14, campuran `[opus]` (skema, token, adapter, keamanan) dan `[sonnet]` (UI admin, video).
  - **Risiko:** (1) token bocor, repo PUBLIC → `security-review` wajib; (2) promo/kuota basi terbit → hitung ulang di server sebelum kirim; (3) review app Meta dan audit TikTok lama dan di luar kendali kita; (4) video reel dari browser belum terbukti diterima platform; (5) generator FR-14 sekarang hanya gambar, video pekerjaan tambahan; (6) tindakan manual Bimo (B*): akun Meta Business, app developer Meta/TikTok.
  - **Fase aktif (3):** tidak mengganggu. Dibangun di Fase 5.
- **Tinjauan architect (Opus), 27 Nov 2026:** terima dengan perubahan isi. Koreksi: tidak ada HTTP client di `composer.json` (pakai `ext-curl`, +`ext-sodium`, `ext-fileinfo`, ADR); angka kuota/harga hanya di caption (bukan gambar); item promo/kuota baru aktif setelah penghitung kuota Fase 6; token pakai XChaCha20-Poly1305 + AAD + `key_id`; anti dobel posting lewat `GET_LOCK` + klaim atomik + status `needs_check`; media publik aman + dibersihkan + dikecualikan dari rsync `--delete`. Bagian PRD tambahan: §8.3, §8.4, §11–§13, §15.3, §17.2, §19. Perkiraan task: 12–13 + 2–3 B*. Detail di bagian 11 dokumen desain.
- **Keputusan Bimo:** diterima, dijadwalkan di Fase 5 (27 Nov 2026). Desain disetujui (opsi C, pendekatan adapter, IG/FB dulu, batalkan otomatis jika kuota habis).
- **Status:** diterapkan di dokumen: PRD v1.15 (§5.2, FR-14, §14, riwayat) dan backlog Fase 5 di `PROGRESS.md`. Kode menyusul di Fase 5; rincian §8.3/§11–§13/§17.2 dikerjakan di task pertama.

## CR-010 — Latar titik-titik krem jadi latar global di semua layar
- **Tanggal / Pengaju:** 28 Nov 2026 / Bimo
- **Deskripsi:** Jadikan latar titik-titik krem sebagai latar resmi **seluruh app**, termasuk layar soal dan feedback, mengikuti referensi Bimo (`medirty.github.io/StudyKids`, termasuk `#/k/1/math/count20/explore`). Nilai terukur di referensi (`body`): dasar `#fffdf7`, titik `radial-gradient(#e8dec8 1.5px, transparent 1.5px)`, ukuran `24px 24px`. Tambah token `--color-bg-dot` (dan token dasar bila berbeda) di `tokens.css`; pasang di `base.css` (app) dan CSS mockup; seragamkan semua mockup v1 ke latar yang sama. Kartu/panel soal tetap solid (putih/tint) di atas titik-titik.
- **Alasan:** Referensi Bimo memakai titik-titik di semua layar, tetapi hari ini hanya 7 mockup v2 yang bertitik (dari `mockup-v2.css`, tanpa token); sisanya solid, sehingga galeri terlihat tidak konsisten. Aplikasi sungguhan (`base.css:14`) juga masih solid, jadi tanpa CR ini layar soal Fase 3 dibangun dengan gaya lama lalu diulang.
- **Prioritas:** bagus-jika-ada
- **Analisis dampak:** *(draf sesi Sonnet; belum ditinjau Opus, PRD §18 langkah 2)*
  - **PRD:** §9.2 (daftar token: tambah `--color-bg-dot`; catat latar bertitik sebagai gaya dasar), §9.1 (prinsip "ceria penuh warna" CR-008), riwayat versi (v1.16). Tidak ada FR, tabel DB, atau API yang berubah.
  - **File:** `frontend/src/styles/tokens.css`, `base.css`; `UpdatePrompt.svelte` (memakai `--color-bg` sendiri, periksa); `frontend/tests/unit/contrast.test.ts` (pasangan teks/`--color-bg` dan `--color-bg-dot`); `docs/mockups/assets/mockup.css` + `mockup-v2.css` (satukan; ±36 halaman v1 ikut otomatis karena memuat `mockup.css`); `docs/mockups/README.md`; `frontend/tests/e2e/mockups.spec.ts` (axe).
  - **Jumlah task:** ± 2, keduanya `[sonnet]`: (1) token + `base.css` + perluasan `contrast.test.ts` + `UpdatePrompt`, bisa digabung dengan T3.8 (yang memang sudah menyiapkan token ini); (2) satukan CSS mockup + README + E2E axe 360/1280 + cek visual 360 px. Tidak ada skema DB, API, auth, atau pembayaran.
  - **Risiko:**
    1. Kontras: titik adalah dekoratif (bukan teks), tetapi axe bisa menandai "incomplete" untuk teks di atas `background-image`. Mockup v2 sudah lolos axe (156 test), jadi risiko kecil; tetap diuji di layar soal.
    2. Layar soal yang padat (keypad, drag-drop, draw): titik-titik di sela elemen bisa dibaca sebagai target. Mitigasi: panel soal solid, titik hanya di sela; uji dengan anak (E3).
    3. Warna dasar referensi `#fffdf7` beda dari `--color-bg` `#fff8f2`. Mengganti `--color-bg` mengubah seluruh app dan semua pasangan kontras; titik `#e8dec8` ≈ `--color-line` `#e6dccf` (praktis sama). Perlu keputusan (pertanyaan 1).
    4. Kelas 5–6 mungkin terasa terlalu "bermain" dengan titik. Mitigasi: `[data-grade-band]` (T3.9) boleh menghilangkan/melembutkan titik di band 5–6 (pertanyaan 2).
    5. Performa: gradient CSS murni, tanpa aset, tanpa dampak budget JS. Layar sangat panjang bisa repaint lebih mahal di HP lemah; ukur di T3.15.
    6. `prefers-reduced-motion` tidak relevan (statis). Pastikan tidak dipakai di `Modal` overlay agar tidak bocor di bawah dialog.
  - **Fase aktif (3):** tidak mengganggu bila digabung dengan T3.8 (sebelum T3.12 komponen soal). Tidak membuka kembali fase yang sudah disetujui.
- **Pertanyaan untuk Bimo:**
  1. **Warna dasar:** pakai `#fffdf7` dari referensi (rekomendasi, krem lebih netral) atau tetap `#fff8f2` (lebih hangat)?
  2. **Kelas 5–6:** titik tetap sama di semua kelas (rekomendasi, satu identitas) atau dilembutkan/dihilangkan di band 5–6?
  3. **Layar soal:** titik-titik juga di belakang area menjawab (rekomendasi: ya, panel jawaban tetap solid) atau layar soal dan feedback tetap solid demi fokus?
  4. **Mockup v1:** seragamkan semua halaman ke latar baru (rekomendasi), atau cukup halaman v2 dan v1 ditandai usang?
- **Rekomendasi:** **terima, jadwalkan di Fase 3, digabung dengan T3.8** (token sudah dijadwalkan di sana; ± 2 task `[sonnet]`, risiko rendah). Ditunda ke Fase 4+ berarti layar soal T3.12–T3.13 dibangun solid lalu diulang. Mockup tampilan berubah, jadi persetujuan visual Bimo tetap wajib sebelum kode.
- **Keputusan Bimo:** diterima, dijadwalkan di Fase 3 (28 Nov 2026, "setuju semua rekomendasi"). Jawaban: (1) dasar `#fffdf7`; (2) titik sama di semua kelas; (3) titik juga di layar soal, panel jawaban solid; (4) semua mockup v1 diseragamkan.
- **Status:** diterapkan di dokumen: PRD v1.16 (§9.2, riwayat) dan `PROGRESS.md` (T3.8 diperluas + T3.8b). Kode menyusul di Fase 3. Persetujuan visual Bimo atas mockup yang diseragamkan tetap wajib sebelum kode app diubah.

## CR-011 — Mode Explore (coba dulu sambil dijelaskan) sebelum Challenge
- **Tanggal / Pengaju:** 30 Nov 2026 / Bimo
- **Deskripsi:** Tambah mode **Explore** sebelum sesi soal (**Challenge**). Alur: peta → skill → Explore → tombol "⭐ Tantang aku!" → sesi 8 soal yang sudah ada (FR-5). Explore = anak bebas mencoba **tanpa benar/salah, tanpa skor**, sambil konsep **dijelaskan** (teks pendek + 🔊 + Kiko bereaksi). Pendekatan **B+A**:
  - **B (Math, generator `arith.*`):** alat manipulatif yang dipakai ulang: (1) benda + kotak sepuluh untuk tambah/kurang, (2) kisi susun (array) untuk kali/bagi. Angka berubah langsung saat anak menaruh/mengambil benda.
  - **A (bank GP & Art, juga skill lain tanpa alat):** mode coba-coba generik: anak menjawab soal bank, langsung dapat umpan balik + penjelasan (`explain`), boleh ganti soal sesukanya, tanpa tombol Periksa/skor.
  - Explore **tidak** mengubah bintang, XP, mastery, streak, maupun `skillHistory`. Dapat dilewati (anak boleh langsung Tantang). Referensi UX: versi lama `medirty.github.io/StudyKids/#/k/1/math/count20/explore` (repo `medirty/StudyKids`).
- **Alasan:** Sesi sekarang terasa "harus belajar" (ujian terus). Anak butuh ruang mencoba tanpa takut salah, lalu Challenge, supaya lebih seru dan konsep dipahami sebelum dinilai (masukan Bimo setelah melihat versi lama).
- **Prioritas:** penting (memengaruhi rasa produk di uji anak E3)
- **Analisis dampak:** *(draf sesi Sonnet; belum ditinjau Opus, PRD §18 langkah 2)*
  - **PRD:** FR-5 (tambah alur Explore → Challenge, aturan "tidak memengaruhi mastery/XP"), FR-4 (ketuk skill → Explore), §6.4 (format konten: blok `explore` per skill), §9.3 (layar baru), §14 (Fase 3 + Exit Criteria E2/E3), riwayat versi (v1.17). FR-6/FR-7 tidak berubah.
  - **File/area:** route baru lazy `#/explore/:skillId`; komponen alat (`Counters`, `Array`) + `ExploreGeneric` sebagai chunk lazy; `routes/Map.svelte` (tautan), `routes/Session.svelte` (CTA balik ke Explore); `engine/content-check.ts` + skema JSON (blok `explore`); i18n ID/EN; judul tab. **Tabel DB / API: tidak ada** (tidak ada data progres baru).
  - **Konten:** setiap skill butuh blok `explore` (id alat atau mode generik + 2–4 langkah penjelasan ID/EN). Cakupan usulan: hanya skill **demo** (unit 1–2 × 3 mapel × kelas 1–6, ±108 skill = 36 unit) sekarang; sisanya di Fase 5. Aturan ≤ 15 KB gzip/unit tetap berlaku.
  - **Jumlah task (perkiraan 8–9):** `[opus]` ADR kontrak Explore + skema konten (1); `[sonnet]` mockup Explore + persetujuan Bimo (1), route + alur peta/Challenge + i18n (1), alat benda/kotak sepuluh (1), alat kisi susun (1), mode generik (1), konten penjelasan Math demo (1), konten GP + Art demo (1), E2E 360 px + cek akhir (1).
  - **Risiko:**
    1. Tambahan konten besar dan perlu dibaca guru/Bimo untuk kewajaran penjelasan.
    2. Bundle: tiap alat harus lazy ≤ ~10 KB gzip; JS awal tidak boleh naik (budget §8.1).
    3. Aksesibilitas: alat berbasis ketuk (bukan seret), label per kotak, target ≥ 48 px, reduced-motion.
    4. Anak terjebak di Explore dan tidak pernah Challenge → CTA "Tantang aku!" jelas, tanpa memaksa.
    5. Mockup baru → persetujuan visual Bimo wajib sebelum kode. Benda manipulatif: larangan §9.4 (apel dll.) mengacu logo/ikon mapel; versi lama memakai apel, perlu keputusan.
    6. Mengganggu jadwal: menggeser T3.24–T3.25 (±8 task); Exit Criteria E3 (uji anak) sebaiknya setelah Explore ada.
  - **Fase aktif (3):** mengganggu ringan (menambah ±8 task); tidak membuka fase yang sudah disetujui.
- **Pertanyaan untuk Bimo:**
  1. **Benda alat Math:** apel seperti versi lama (rekomendasi: boleh, larangan §9.4 hanya untuk logo/ikon mapel) atau benda lain (bintang, balon)?
  2. **XP Explore:** tidak ada sama sekali (rekomendasi, sesuai CR) atau XP kecil hanya untuk motivasi?
  3. **Urutan:** Explore boleh dilewati (rekomendasi) atau wajib sekali per skill?
  4. **Cakupan Fase 3:** hanya skill demo unit 1–2 (rekomendasi) atau semua skill yang sudah ada?
- **Rekomendasi:** **terima, jadwalkan di Fase 3** setelah T3.23 dan sebelum T3.24, supaya uji anak E3 menilai pengalaman lengkap. Ditunda ke Fase 5 berarti demo diuji dengan rasa "ujian". Mockup dulu, kode menunggu persetujuan visual Bimo.
- **Keputusan Bimo:** diterima, dijadwalkan di Fase 3 setelah T3.23 (30 Nov 2026, "setuju semua rekomendasi"). Jawaban: (1) benda apel; (2) tanpa XP; (3) Explore boleh dilewati; (4) hanya skill demo unit 1–2.
- **Status:** diterapkan di dokumen: PRD v1.17 (FR-4, FR-5, §6.4, §9.3, §14, riwayat) dan `PROGRESS.md` (T3.23b–T3.23j). Kode menyusul di Fase 3 setelah T3.23. Mockup Explore wajib disetujui Bimo sebelum kode.

## CR-012 — "Mainan dulu, soal kemudian": jiwa versi lama (rasa, alat, nada) di app StudyKids
- **Tanggal / Pengaju:** 1 Des 2026 / Bimo
- **Deskripsi:** App terasa terlalu serius dibanding versi lama (`medirty.github.io/StudyKids`, repo `medirty/StudyKids`) yang sangat disukai Bimo. Bimo menilai **UI dan UX** versi lama sama-sama bagus dan ingin app sekarang **dikembangkan dengan jiwa versi lama**, bukan diganti fondasinya (opsi 1 dari diskusi 1 Des 2026; opsi "pakai repo lama sebagai fondasi" dan "CR-011 saja" ditolak). Perubahan, memperluas CR-011:
  1. **Pola "mainan":** setiap skill dibuka lewat alat yang bisa dipegang anak (Explore, tanpa benar/salah/skor), lalu "⭐ Tantang aku!" (Challenge). CR-011 menetapkan alurnya; CR ini menambah **katalog alat** dengan memindahkan "toys" versi lama ke Svelte sebagai chunk lazy (logika dan desain sudah ada di `src/toys/*` repo lama: hitung benda, garis bilangan, kotak sepuluh/array, jam, pecahan, nilai tempat, bentuk, dst.). Cakupan awal tetap skill demo unit 1–2 (Math, GP, Art & Design); sisanya Fase 5.
  2. **Nada & umpan balik "lembut":** tidak ada "Wrong!"/silang merah; jawaban salah = petunjuk + boleh coba sekali lagi (jawaban pertama yang dicatat); setelah sesi, tiap soal salah dijelaskan *kenapa* dan *bagaimana* (dibacakan, dan alat memperagakan jawaban benar bila ada, tombol "Tunjukkan"). Bunyi benar = chime, salah = nada lembut, confetti saat benar/akhir sesi (Web Audio sintesis, tanpa aset berlisensi).
  3. **Rasa visual:** mengikuti versi lama: kartu bulat, tombol 3D yang tertekan, font Fredoka + Nunito, warna per mapel, tulisan seminimal mungkin dengan ikon besar + 🔊 (anak kelas 1 belum lancar membaca), Kiko bereaksi. Latar titik krem sudah ada (CR-010). Header/landing sekarang **tidak diubah** (keputusan Bimo no. 4).
  4. **Anti-sasaran resmi** (diambil dari desain versi lama): terasa seperti lembar kerja/kuis pilihan ganda membosankan; anak kecil tidak bisa pakai sendiri karena terlalu banyak tulisan; umpan balik yang membuat kecil hati.
- **Alasan:** Rasa produk memengaruhi uji anak (E3) dan keputusan beli orang tua. Versi lama terbukti disukai anak Bimo; fondasi app sekarang (engine seeded, mastery, akun, kuota, pembayaran, i18n ID/EN, kelas 1–6) tetap dibutuhkan dan tidak ada di versi lama.
- **Prioritas:** penting
- **Analisis dampak:** *(draf sesi Sonnet; belum ditinjau Opus, PRD §18 langkah 2; angka perkiraan)*
  - **PRD:** §9.1 (prinsip: mainan dulu, umpan balik lembut), §9.3 (layar Explore/hasil sesi), FR-5 (aturan salah = petunjuk + coba sekali lagi; penjelasan di akhir; tombol Tunjukkan), §6.4 (kontrak alat: tambah `demonstrate`), CR-011 (cakupan alat diperluas), §14 (Fase 3 + E3), riwayat v1.18. FR-6/FR-7, harga, auth tidak berubah.
  - **File/area:** `frontend/src/` komponen alat baru (lazy), `routes/Explore*`, `routes/Session.svelte` + komponen umpan balik/hasil, `styles/` (komponen tombol/kartu; token tetap), `i18n` ID/EN, `engine/content-check.ts` (kontrak alat). Landing/header tidak disentuh (keputusan no. 4). **Tabel DB / API: tidak ada.**
  - **Perkiraan task:** ± 12–14, hampir semua `[sonnet]`: (1) `[opus]` perluas ADR D-015 (kontrak `demonstrate`, aturan coba-lagi-sekali tanpa mengubah rumus mastery: skor memakai jawaban pertama); (2) mockup v3 "rasa lama" (Explore, sesi, hasil, home/landing, 360/1280, axe) → **persetujuan visual Bimo**; (3) komponen dasar gaya (tombol 3D, kartu, Kiko bereaksi, sfx/confetti); (4) umpan balik lembut + hasil sesi dengan penjelasan; (5–9) porting alat (benda+kotak sepuluh, kisi susun, garis bilangan, jam bila ada skill, pola/simetri Art); (10) mode coba-coba generik GP; (11) konten penjelasan ID/EN demo; (12) E2E 360 px + cek akhir. *(Simplifikasi header/landing dihapus, keputusan no. 4.)* Menggantikan sebagian T3.23c–T3.23j (tidak dikerjakan dua kali; urutan dirapikan saat `/plan-phase`).
  - **Risiko:**
    1. **Lisensi/aset:** kode & desain toys lama milik Bimo (boleh dipakai ulang); suara & gambar harus sintesis/buatan sendiri, catat di `docs/ASSET_LICENSES.md`; tidak ada soal/teks Cambridge (§9.4).
    2. **Bundle:** tiap alat lazy ≤ ~10 KB gzip; JS awal tetap ≤ 120 KB gzip (§8.1). Font tambahan: cek ukuran dan self-host.
    3. **Mastery:** "coba lagi sekali" tidak boleh membuat skor naik palsu; hanya jawaban pertama masuk mastery (perlu ADR, `[opus]`).
    4. **Kelas 5–6** bisa terasa terlalu kekanak-kanakan; gaya per `data-grade-band` (T3.9) boleh lebih tenang, tetap satu identitas (konsisten dengan CR-010 jawaban 2).
    5. **Pekerjaan konten & mockup besar**; persetujuan visual Bimo wajib sebelum kode. Risiko jadwal: Fase 3 lebih panjang, uji anak E3 digeser setelah alat selesai.
    6. Aksesibilitas: alat berbasis ketuk (bukan seret) sebagai default, target ≥ 48 px, label per kotak, `prefers-reduced-motion` untuk confetti/animasi.
  - **Fase aktif (3):** mengganggu sedang (menambah ± 12–14 task, menggeser T3.24–T3.25). Tidak membuka kembali fase yang sudah disetujui.
- **Pertanyaan untuk Bimo:**
  1. **Cakupan alat awal:** hanya alat untuk skill demo unit 1–2 (rekomendasi) atau semua alat yang ada di versi lama (jam, pecahan, nilai tempat, bentuk, dll.) sekarang?
  2. **Coba lagi sekali:** salah → petunjuk → boleh coba sekali lagi, hanya jawaban pertama dihitung (rekomendasi, seperti versi lama), atau tetap tanpa kesempatan kedua?
  3. **Suara otomatis:** kelas 1–2 membacakan soal otomatis dan menyorot kata (rekomendasi, mengikuti "profil Adik" lama), kelas 3+ hanya saat tombol 🔊 ditekan?
  4. **Header/landing:** sederhanakan sekarang di CR ini (rekomendasi) atau tunggu mockup v3 dulu?
  5. **Urutan:** mockup v3 dulu sebelum alat apa pun (rekomendasi) atau alat kisi/benda (CR-011) jalan dulu selagi mockup dibuat?
- **Rekomendasi:** **terima, jadwalkan di Fase 3**, tepat setelah T3.23b dan menggantikan T3.23c (mockup jadi mockup v3 gabungan CR-011 + CR-012). Ditunda ke Fase 5 berarti demo dan uji anak E3 menilai rasa "ujian". Mockup dulu, kode menunggu persetujuan visual Bimo.
- **Tinjauan architect (Opus), 1 Des 2026:** **terima dengan perubahan isi**. Koreksi dari draf:
  1. **Coba lagi vs mastery/anti-repeat:** tidak perlu mengubah rumus. `session.answer()` dipanggil sekali dengan jawaban pertama (1 event, fingerprint dicatat, adaptif jalan); coba lagi hanya state UI yang dinilai `checkAnswer` tanpa event/XP/penyimpanan. Engine, Dexie, server Fase 4 tidak berubah. Tanpa coba lagi untuk `tf`, `mcq`/`listen` 2 pilihan (kesempatan kedua pasti benar), `draw`, dan mini game. Dicatat sebagai **D-016** (bukan bagian ADR perluasan D-015).
  2. **Explore tidak menulis progres** sudah diatur D-015 e dan tetap berlaku; tombol "Tunjukkan" di hasil sesi memakai komponen alat yang sama (tanpa akses `services/`/`stores/`), jadi juga tidak menulis.
  3. **Font:** draf menulis "Fredoka + Nunito" seolah sama dengan sekarang. Faktanya app memakai **Baloo 2** (judul, 33 KB woff2) + Nunito (`fonts.css`, `tokens.css`, PRD §9.2), dan wordmark logo (disetujui B10) adalah outline Baloo 2. Fredoka belum ada. Mengganti font = perubahan brand §9.2 → PRD v1.18 **tetap Baloo 2**; mockup v3 menampilkan contoh judul Baloo 2 vs Fredoka dan Bimo memilih di B14. Bila Fredoka: ganti (bukan tambah) font judul, OFL, self-host, logo tetap.
  4. **Budget §8.1:** JS awal sekarang 39,42 KB gzip. Alat = chunk lazy ≤ 10 KB (D-015 f); "Tunjukkan" memuat chunk alat hanya saat diketuk; sfx = Web Audio sintesis kecil di chunk Sesi; confetti = `canvas-confetti` (sudah disetujui D-005, ISC, ±5 KB) di-import dinamis saat dipakai. JS awal tetap +0 KB. Font tidak masuk budget JS/CSS, tetapi satu font judul saja.
  5. **Cakupan alat** (keputusan no. 1): skill demo unit 1–2 hanya memakai `arith.add/sub/mul/div`, bank, dan `art.pattern`. Jadi alat awal = benda + kotak sepuluh, kisi susun, dan **pola** (Art, menggantikan "generik" untuk `art.pattern` di D-015 b). Jam, pecahan, nilai tempat, bentuk, garis bilangan = Fase 5 (tidak ada skill demo yang memakainya).
  6. **"Tunjukkan" hanya bila cocok:** soal dengan angka di luar batas alat (> 20 / > 10 × 10) dan soal bank tidak punya peragaan → tombol disembunyikan, cukup penjelasan teks + 🔊.
  7. **Suara otomatis** sudah ada sebagai `prefs.autoRead` (FR-8, T3.12); yang baru = default aktif untuk kelas 1–2 dan sorot kata. Sorot kata memakai event `boundary` Web Speech yang tidak muncul di semua suara/perangkat → progressive enhancement; iOS butuh ketukan pertama sebelum suara otomatis.
  8. Bunyi benar/salah sudah termasuk FR-8/FR-5 ("animasi + suara singkat"); tanpa aset berlisensi.
  9. Jumlah task: 13 + B14 (bukan 12–14 + header). Header/landing dihapus dari lingkup (keputusan no. 4).
- **Keputusan Bimo:** diterima, dijadwalkan di Fase 3 setelah T3.23b (1 Des 2026). Jawaban: (1) alat awal hanya skill demo unit 1–2; (2) salah → petunjuk → boleh coba sekali lagi, hanya jawaban pertama dihitung; (3) kelas 1–2 soal dibacakan otomatis + sorot kata, kelas 3+ hanya saat 🔊; (4) header/landing sekarang **tidak diubah** (poin simplifikasi dihapus dari Deskripsi dan task); (5) mockup v3 dulu sebelum alat apa pun.
- **Status:** diterapkan di dokumen: PRD v1.18 (§6.4, FR-4, FR-5, FR-8, §9.1, §9.3, §14, riwayat), ADR **D-016** (coba lagi sekali), dan `PROGRESS.md` (T3.23k–T3.23w + B14; T3.23c–T3.23j digantikan/digabung). Kode menyusul setelah ADR perluasan D-015 (T3.23k) dan persetujuan mockup v3 (B14). Font judul: **Fredoka** (keputusan Bimo 1 Des 2026, menggantikan Baloo 2; wordmark logo tetap Baloo 2) → PRD v1.19, diterapkan di T3.23m.

## CR-013 — Samakan UX Explore/Challenge dengan versi lama untuk semua skill (kerangka tunggal + alat "coba benda")
- **Tanggal / Pengaju:** 1 Des 2026 / Bimo
- **Deskripsi:** Bimo meninjau halaman versi lama (`medirty.github.io/StudyKids/#/k/3/science/magnets/explore`) dan menilai "UX yang lama cukup bagus": ingin **persis sama untuk setiap belajar dan soal**. Pengamatan layar lama (HP 390 px): (a) di atas halaman ada 🏠, ←, judul dengan ikon, dan **pilihan dua tombol 🧭 Explore / ⭐ Challenge** yang bisa dipindah kapan saja; (b) Explore = panel benda utama, kalimat petunjuk + 🔊, deretan benda bergambar besar yang diketuk/diseret ke benda utama sehingga hasilnya langsung terlihat, tombol **"New things 🔄"** (benda baru acak); (c) Challenge = "Question n of 10" di tengah, kartu soal + 🔊, panel gambar, jawaban bergambar (ikon besar), satu tombol hijau besar **Check**; (d) salah = banner kuning lembut dengan petunjuk ("Almost! …") dan boleh menjawab lagi. Perubahan:
  1. **Kerangka tunggal** untuk semua skill: toggle Explore/Challenge di atas (menggantikan tombol "⭐ Tantang aku!" di bar bawah dan "Coba lagi" buatan mockup v3), tombol "Benda baru 🔄", tombol Check hijau, nomor soal di tengah, petunjuk lewat banner kuning.
  2. **Alat "coba benda" berbasis data** (ketuk/seret benda ke satu target, hasilnya langsung terlihat, benda diacak lewat "Benda baru") untuk skill non-Math (GP, Art, dan mapel Full nanti). Menggantikan "mode coba-coba generik" (T3.23s). Isinya JSON per skill (target + daftar benda + hasil ID/EN), jadi **tidak butuh komponen baru per skill**.
  3. Math tetap memakai alat benda/kotak sepuluh, kisi, pola (CR-011/012); kerangka (1) berlaku juga untuk mereka. Panduan langkah Kiko dipertahankan hanya di "Tunjukkan" (hasil sesi); di Explore dipakai kalimat petunjuk singkat seperti versi lama.
- **Alasan:** Konsistensi satu pola untuk semua skill; UX itu sudah terbukti disukai anak Bimo; alat berbasis data membuat "setiap skill punya mainan" realistis (demo ≈ 100 skill; mainan khusus per skill tidak mungkin).
- **Prioritas:** penting
- **Analisis dampak:** *(draf sesi Sonnet; belum ditinjau Opus, PRD §18 langkah 2)*
  - **PRD:** §9.3 (layar Explore/Sesi), FR-4/FR-5 (alur toggle), §6.4 (blok `explore` tipe `items` = data "coba benda"), riwayat. Harga, auth, DB, API tidak berubah.
  - **File/area:** D-015 b (union `tool` + `items`), `engine/types.ts`, `content-check.ts` (skema `items`), route Explore/Sesi (header toggle, tombol Check), komponen `explore/items/`, konten JSON demo GP + Art, i18n. Engine/mastery/Dexie tidak berubah (D-016 tetap).
  - **Task:** T3.23l (mockup v3 diperbarui, di PR ini) → ADR singkat perluasan D-015/D-017 `[opus]` (skema `items`) → T3.23s diganti "alat coba benda" → T3.23n/o menyesuaikan toggle + Check.
  - **Risiko:** (1) konten `items` per skill GP/Art demo ± 36 skill perlu ditulis (teks perlu dibaca guru/Bimo); (2) tombol Check hijau: teks putih di #22A55B hanya 3,2:1 → pakai teks Ink (5,4:1) agar lolos WCAG; (3) seret butuh alternatif ketuk (wajib, sudah begitu di versi lama).
- **Pertanyaan untuk Bimo:** (1) Setuju toggle Explore/Challenge menggantikan "⭐ Tantang aku!"? (2) Teks tombol Check: Ink (kontras aman, rekomendasi) atau putih seperti versi lama? (3) "Benda baru 🔄" juga untuk Math (angka acak baru)?
- **Rekomendasi:** **terima**, dikerjakan sebagai bagian mockup v3 (B14). Mockup diperbarui dulu; PRD dinaikkan versi setelah Bimo menjawab dan menyetujui.
- **Keputusan Bimo:** diterima, "mockup v3 oke, setuju semua rekomendasi CR-013" (1 Des 2026). Jawaban: (1) toggle Explore/Challenge menggantikan "Tantang aku!"; (2) teks Check Ink; (3) "Benda baru 🔄" juga untuk Math.
- **Status:** diterapkan di dokumen: PRD v1.20 (§6.4, §9.3, riwayat) dan `PROGRESS.md` (B14 selesai; T3.23x ADR `[opus]`; T3.23n/o/s disesuaikan). Kode menyusul.

## CR-014 — Suara on-device: Kokoro (Inggris) + kandidat arboTTS (Indonesia), Web Speech tetap fallback
- **Tanggal / Pengaju:** 2 Des 2026 / Bimo
- **Deskripsi:** Suara 🔊 saat ini Web Speech API (PRD K5, FR-8, CLAUDE.md "Speech hanya Web Speech API"). Kualitasnya tidak seragam antar-HP (risiko PRD §Risiko). Usulan:
  1. **Inggris:** Kokoro-82M (Apache-2.0) via `kokoro-js` (ONNX, WASM/WebGPU) di browser, **lazy-load** dan di-cache PWA. Keputusan Bimo: dipakai.
  2. **Indonesia:** kandidat `ARBO-TEAM/arboTTS` (kode MIT, ONNX CPU, ID+EN). **Syarat lolos (gate):** (a) lisensi **bobot** model tertulis dan boleh komersial, (b) kualitas suara Indonesia lolos dengar oleh Bimo, (c) latensi/ukuran wajar di HP kelas bawah. Gagal salah satu → Indonesia tetap Web Speech. Rekomendasi ini diikuti Bimo.
  3. **Web Speech tetap fallback** (model belum terunduh, gagal, offline pertama kali, atau perangkat lemah). Progressive enhancement dipertahankan.
  4. **Ditolak:** VoxCPM (berat, GPU, ID tidak terverifikasi), LEMAS-TTS (PyTorch, tanpa ONNX/browser, lisensi bobot tidak jelas), MMS-TTS (CC-BY-NC, tidak boleh komersial), sherpa-onnx (hanya runtime; tidak perlu jika arboTTS/kokoro-js dipakai langsung).
- **Alasan:** Suara anak kelas 1–2 adalah inti UX (CR-012: tulisan seminimal mungkin + 🔊). Suara seragam dan lebih natural di semua HP, tanpa API berbayar, tanpa server (Hostinger shared tidak bisa jalankan TTS).
- **Prioritas:** bagus-jika-ada (Web Speech sudah memenuhi AC FR-8). Bukan penghalang Fase 3.
- **Analisis dampak:**
  - **PRD:** K5 (§Keputusan), FR-8 (TTS: tambah mesin on-device + fallback; event `boundary` untuk sorot kata belum tentu tersedia → sorot kata hanya bila mesin mengirim timing), §8.1 (budget: model BUKAN JS awal, diunduh lazy; tetapkan batas unduhan + izin pengguna/Wi-Fi), §11 (`services/speech.ts` jadi pemilih mesin), §Risiko (baris Web Speech), §17/§19 (lisensi). Tidak ada FR lain, tabel DB, API, auth, harga yang berubah.
  - **CLAUDE.md:** baris "Speech hanya Web Speech API…" diubah jadi "Web Speech API = baseline/fallback; mesin on-device (Kokoro EN, arboTTS ID bila lolos gate) = peningkatan lazy". Butuh izin Bimo (kategori wajib tanya).
  - **Dokumen:** `DECISIONS.md` (ADR dependency `kokoro-js`/onnxruntime-web: lisensi, ukuran, alasan), `ASSET_LICENSES.md` (bobot Kokoro, arboTTS), PWA cache (runtime caching model, kuota storage), i18n/setting ("Suara natural" + status unduh).
  - **Kode:** `speech.ts`, worker TTS (Web Worker, agar UI tidak macet), pengaturan, komponen 🔊. Engine/mastery/Dexie tidak berubah.
  - **Task (perkiraan 5–6):** (1) spike `[opus]` evaluasi arboTTS: lisensi bobot + dengar kualitas + ukur latensi → laporan; (2) ADR `[opus]`; (3) `speech.ts` pemilih mesin + fallback `[sonnet]`; (4) Kokoro EN di Web Worker + cache PWA `[sonnet]`; (5) arboTTS ID (hanya jika gate lolos) `[sonnet]`; (6) setting + UI unduh + e2e/budget check `[sonnet]`.
  - **Risiko:** (1) lisensi bobot arboTTS tidak jelas (repo baru: 7 bintang) → blok; (2) unduhan 80–90 MB di data seluler → wajib persetujuan, ukuran tier kecil dipilih; (3) HP kelas bawah lambat/RAM kecil → fallback Web Speech otomatis; (4) kualitas Indonesia belum teruji; (5) `kokoro-js` dependency baru (cek ukuran & lisensi di ADR); (6) bobot/ lisensi phonemizer (mis. espeak-ng GPL) harus diperiksa.
  - **Mengganggu fase aktif?** Tidak jika dijadwalkan setelah Fase 3 (aktif: T3.29–T3.32, gate). Mesin suara tidak mengubah mockup.
- **Rekomendasi:** **terima, jadwalkan di Fase 5** (konten penuh, saat suara mulai banyak dipakai), diawali **spike evaluasi arboTTS** (task 1) yang boleh dikerjakan kapan saja karena tidak menyentuh kode app. Jangan masuk Fase 3 agar gate tidak mundur.
- **Pertanyaan untuk Bimo:** (1) Setuju dijadwalkan Fase 5, spike arboTTS lebih awal? (2) Unduh model hanya lewat Wi-Fi atau izinkan data seluler dengan konfirmasi? (3) Bila arboTTS gagal gate, Indonesia tetap Web Speech (tanpa mesin Indonesia lain)?
- **Keputusan Bimo:** dijadwalkan di Fase 5 (2 Des 2026). Jawaban: (1) setuju, spike arboTTS lebih awal; (2) unduh via data seluler boleh dengan konfirmasi; (3) arboTTS gagal gate → Indonesia tetap Web Speech.
- **Status:** diterapkan di dokumen: PRD v1.21 (K5, FR-8, §11, §19, riwayat), `CLAUDE.md` (aturan Speech), `PROGRESS.md` (backlog Fase 5). Kode menyusul.

## CR-015 — Kotak teks sama tinggi, hapus label "Gratis/Terkunci", ikon Font Awesome, tata letak 3 skill, (harness2)
- **Tanggal / Pengaju:** 6 Des 2026 / Bimo
- **Deskripsi:**
  1. **Kotak sama tinggi:** semua kotak berisi teks dalam satu baris grid harus sama tinggi, tidak mengikuti panjang teks. Contoh: Landing "Kenapa StudyKids" di tablet 768 px (3 kolom, kotak pendek/panjang beda tinggi). Audit semua layar yang memakai kotak (Landing, Beranda, Peta, Laporan, ringkasan, FAQ/harga).
  2. **Hapus tulisan "Gratis" dan "Terkunci"** (`ui.free`, `ui.locked`): yang terkunci cukup tampil keabu-abuan (grayout). Dipakai di `SubjectCard`, `StopTile`, `MapIsland`.
  3. **Ikon dari Font Awesome** (`FortAwesome/Font-Awesome`) menggantikan ikon emoji UI.
  4. **Install `google-research/harness2`.**
  5. **"Setiap mapel ada 3 skill?"** Benar: konten demo saat ini 3 skill per unit (Art g1 u2 = 4). Dengan 3 ubin, grid Peta (`MapIsland`, `auto-fit minmax(9rem…)` / `minmax(12rem, 15rem)` di ≥ 768 px) menyisakan ubin yatim di baris kedua (360 px) atau ruang kosong di samping (tablet) → tampak aneh.
- **Alasan:** tampilan rapi & konsisten di tablet; label teks berlebih untuk anak (sejalan CR-012 "tulisan seminimal mungkin"); ikon seragam di semua perangkat (emoji beda tampilan per HP).
- **Prioritas:** tinggi untuk 1, 2, 5 (cacat visual sebelum B15); sedang untuk 3; 4 lihat rekomendasi.
- **Analisis dampak:**
  - **PRD:** §9.1 poin 7 (ikon besar, tulisan minim: tidak berubah, hanya ditegaskan), §9.2/§9.3 bila ada aturan ikon; FR Peta/Landing tidak berubah fungsinya. Tambah catatan "status terkunci = grayout + teks tersembunyi untuk pembaca layar". Tidak menyentuh DB, API, auth, harga, engine.
  - **Kode (1, 2, 5):** CSS grid/`Card` (stretch tinggi, `height: 100%`) di `Landing.svelte`, `Home.svelte`, `Map*.svelte`, `Report.svelte`; `SubjectCard.svelte`, `StopTile.svelte`, `MapIsland.svelte` (hapus teks, tambah gaya grayout + `aria-label`/teks sr-only "terkunci"); i18n `ui.free` mungkin dihapus, `ui.locked` tetap untuk pembaca layar; test komponen & e2e yang mencari teks "Gratis/Terkunci" diperbarui.
  - **Kode (3):** `components/ui/Icon.svelte` + `icons.ts` (11 ikon UI) diganti SVG Font Awesome Free (paket `@fortawesome/free-solid-svg-icons`, tree-shake per ikon, cukup path SVG; tanpa webfont agar budget §8.1 aman). Lisensi: ikon **CC BY 4.0 (wajib atribusi)**, kode MIT → `DECISIONS.md` (ADR dependency) + `ASSET_LICENSES.md` + atribusi di halaman Tentang/footer. Ikon topik skill di JSON konten (emoji) dan ikon mapel (ilustrasi CR-008) **tidak** ikut diganti kecuali Bimo minta.
  - **harness2 (4):** ini framework riset Python (Apache-2.0) untuk mengoptimalkan *harness agen AI* lewat benchmark, bukan pustaka web/ikon. Tidak bisa dipakai di app (Svelte/PHP, Hostinger shared) dan tidak menambah fitur untuk anak. Sebagai alat Claude Code ia butuh Python/uv + API model sendiri (biaya), dan bertentangan dengan PRD §16.2/§16.4 (routing & subagent dibatasi, tanpa plugin agen/memori tambahan).
  - **Mockup:** label & ikon berubah → `mockup-parity.md` menandai baris terkait "disengaja (CR-015)"; mockup HTML boleh diperbarui atau tidak (tanya Bimo).
  - **Task (perkiraan 5):** (a) `[sonnet]` audit + samakan tinggi kotak semua layar, 3 viewport; (b) `[sonnet]` hapus label Gratis/Terkunci → grayout + sr-only, update test; (c) `[sonnet]` grid Peta untuk 3–4 skill (mis. 3 kolom tetap di tablet, ubin ke-3 melebar penuh di 360 px); (d) `[opus]` ADR Font Awesome (lisensi, ukuran, cara impor); (e) `[sonnet]` ganti `Icon.svelte` ke SVG FA + atribusi + cek budget.
  - **Risiko:** (1) grayout saja = informasi hanya lewat warna (WCAG 1.4.1) → wajib teks tersembunyi untuk pembaca layar, dan anak kelas 1–2 mungkin bingung kenapa tidak bisa diketuk → usul tetap ada ikon gembok kecil tanpa tulisan; (2) Font Awesome monokrom bisa terasa kurang "ceria" dibanding emoji (CR-008) → beri warna lewat token; (3) atribusi CC BY wajib; (4) ukuran bundle naik sedikit (±1 KB per ikon SVG); (5) T3.32/B15 tertunda ±1–2 sesi.
  - **Mengganggu fase aktif?** Sedikit: dikerjakan sebelum T3.32 (verifikasi akhir kesetiaan) supaya Bimo menilai visual sekali saja di B15. Gate Fase 3 mundur ±1–2 sesi.
- **Rekomendasi:**
  - **Poin 1, 2, 5: terima sekarang (Fase 3, sebelum T3.32).** Cacat visual nyata, kecil, tanpa risiko arsitektur.
  - **Poin 3 (Font Awesome): terima, Fase 3 sebelum T3.32, hanya 11 ikon UI** (setelah ADR). Jika ingin semua ikon (topik skill/mapel) ikut diganti → jadwalkan Fase 5 bersama konten penuh.
  - **Poin 4 (harness2): tolak** — tidak relevan untuk app maupun alur kerja proyek ini. Jika maksud Bimo hal lain (mis. pustaka ikon/komponen tertentu), mohon jelaskan tujuannya.
- **Pertanyaan untuk Bimo:** (1) Yang terkunci: grayout saja, atau grayout + ikon gembok kecil tanpa tulisan (disarankan, lebih jelas untuk anak)? (2) Font Awesome hanya untuk ikon UI (tombol, gembok, bintang, speaker), atau juga ganti emoji topik skill? (3) harness2: setuju ditolak, atau ada tujuan khusus? (4) Mockup HTML ikut diperbarui, atau cukup ditandai "disengaja" di `mockup-parity.md`?
- **Keputusan Bimo:** diterima (6 Des 2026), setuju semua rekomendasi. Jawaban: (1) grayout + **ikon gembok kecil tanpa tulisan** (teks hanya untuk pembaca layar); (2) Font Awesome untuk ikon UI **dan emoji topik skill diganti juga; setiap skill wajib punya ikon berbeda**; (3) harness2 **ditolak**; (4) mockup HTML tidak diubah, cukup ditandai "disengaja (CR-015)" di `mockup-parity.md`.
- **Status:** diterapkan di dokumen: PRD v1.22 (§9.1 poin 8, riwayat), `PROGRESS.md` (T3.32a–e sebelum T3.32). Kode menyusul.

## CR-016 — Landing 8 mapel statis, kotak sama tinggi di Explore/Challenge, Explore GP & Art semenarik versi lama
- **Tanggal / Pengaju:** 6 Des 2026 / Bimo
- **Deskripsi:**
  1. **Landing, 8 mapel:** hanya etalase mapel yang ada di StudyKids. Tidak bisa diketuk, **tanpa grayout dan tanpa gembok** (CR-015 poin 2 tidak berlaku di Landing; tetap berlaku di Beranda/Peta).
  2. **Kotak sama tinggi juga di Explore dan Challenge** ("aku bilang semuanya"). T3.32d hanya mengaudit Landing/Beranda/Peta/Laporan/ringkasan/FAQ; layar Explore dan soal terlewat.
  3. **Explore GP dan Art & Design kurang menarik** dibanding versi lama (`medirty.github.io/StudyKids`). Harus semenarik versi lama.
- **Alasan:** Landing = informasi, bukan navigasi; gembok di Landing memberi kesan "barang terkunci" ke calon pembeli. Kotak tidak rata tampak tidak rapi. Explore GP/Art adalah ⅔ demo gratis, jadi kesan pertama anak dan orang tua.
- **Prioritas:** tinggi (1, 2 = cacat visual sebelum B15; 3 = rasa produk untuk uji anak E3).
- **Temuan saat analisis:**
  - (1) `SubjectCard` dengan `plain` sudah berupa `div`, tetapi tetap `cursor: pointer`, bayangan 3D, dan efek tekan `:active` → tampak bisa diklik. `Landing.svelte` mengirim `locked={!free(s)}`.
  - (2) Akar masalah: di grid, `<li>` sudah sama tinggi tetapi tombol di dalamnya tidak (`height: 100%` tidak ada). Contoh: `components/question/ChoiceList.svelte` (`.choice`), `explore/items/Tool.svelte` (`.thing`). Kemungkinan sama di Match/Order/Tap/Tile/DragDrop dan alat Explore lain.
  - (3) **Versi lama tidak punya Explore GP maupun Art** (mainan hanya Math, English, Science; GP/Art hanya ada di daftar mapel). Jadi acuan "semenarik" = mainan **Science** lama, mis. `toys/science/magnets`: benda terbang ke magnet lalu menempel atau jatuh (animasi CSS), bisa **diseret atau diketuk**, ubin berubah warna + lencana hasil (🧲/💨), bunyi "tik", **confetti saat semua benda sudah dicoba** ("You tested them all!"), suara otomatis; juga `aliveOrNot`/`materials` (memilah ke keranjang). Alat `items` sekarang (dipakai **72 skill** GP/Art demo) hanya: ketuk → ikon target berganti + satu kalimat. Tanpa gerak, seret, warna hasil, bunyi, atau perayaan.
- **Analisis dampak:**
  - **PRD:** §9.3 (Landing: mapel = etalase statis; Explore `items` v2), §9.1 poin 8 (pengecualian Landing), §6.4 (blok `explore` tipe `items`: jenis adegan), riwayat v1.23. DB, API, auth, harga, engine, mastery: **tidak berubah** (Explore tetap tidak menulis progres, D-015 e).
  - **Kode (1):** `SubjectCard.svelte` (`plain` = tanpa cursor/tekan/bayangan tombol), `Landing.svelte` (tanpa `locked`), test komponen/e2e Landing.
  - **Kode (2):** CSS tombol di semua format soal + 4 alat Explore (`height: 100%` / grid stretch); perluas tes ukur T3.32d ke layar Explore dan 8 format soal di 3 viewport.
  - **Kode (3):** ADR perluasan **D-018** (alat `items` v2, tetap berbasis data, tanpa komponen per skill): jenis adegan, mis. `try` (benda bergerak ke target + reaksi), `sort` (seret/ketuk ke 2–3 keranjang, seperti `aliveOrNot`/`materials` lama), `mix` (Art: campur warna/bahan, target berubah). Tambahan: seret + ketuk, warna/lencana hasil per ubin, bunyi `chime`/`soft` yang sudah ada (`lib/`), `celebrate` saat semua dicoba, `autoRead`. `engine/types.ts`, `content-check.ts`, `explore/items/*` (chunk lazy ≤ 10 KB gzip), i18n, **konten 72 skill** (pilih jenis adegan + data keranjang/hasil ID/EN).
  - **Task (perkiraan 7 + B16):**
    - T3.33a `[sonnet]` Landing: 8 mapel statis tanpa grayout/gembok/efek tekan; update test.
    - T3.33b `[sonnet]` Kotak sama tinggi di Explore (4 alat) dan Challenge (8 format) di 360/820×1180/1180×820 + tes ukur.
    - T3.33c `[opus]` ADR perluasan D-018: `items` v2 (jenis adegan `try`/`sort`/`mix`, skema, validator, budget, a11y seret+ketuk).
    - T3.33d `[sonnet]` Mockup Explore GP & Art v2 (2–3 skill contoh, 3 viewport) → **B16** persetujuan visual Bimo.
    - T3.33e `[sonnet]` Bangun `items` v2 (TDD logika, chunk lazy, reduced-motion).
    - T3.33f `[sonnet]` Konten 72 skill GP/Art demo → jenis adegan + data ID/EN; validator lolos.
    - T3.33g `[sonnet]` E2E Explore GP/Art 3 viewport + axe + `npm run check`.
  - **Risiko:**
    1. **Konten besar:** 72 skill harus dipetakan ulang; tidak semua topik GP (mis. "keluarga", "aturan kelas") cocok dengan adegan fisik → `sort` (memilah) jadi andalan; teks perlu dibaca Bimo.
    2. **Selera visual:** "menarik" subjektif → mockup + B16 wajib sebelum kode, supaya tidak bolak-balik.
    3. Seret harus punya alternatif ketuk (sudah begitu di versi lama); animasi patuh `prefers-reduced-motion`; hasil tidak hanya lewat warna (lencana + teks).
    4. Bundle: chunk alat ≤ 10 KB gzip; JS awal tetap (confetti & suara sudah lazy).
    5. Poin 1 bertentangan sebagian dengan CR-015 (gembok di semua kartu) → dicatat sebagai pengecualian Landing.
  - **Mengganggu fase aktif (3)?** Ya, sedang: poin 1–2 ±1 sesi; poin 3 ±5 sesi + B16. Semuanya sebelum T3.32 (verifikasi akhir) agar Bimo menilai visual sekali di B15. Gate Fase 3 mundur.
- **Rekomendasi:**
  - **Poin 1 & 2: terima sekarang** (Fase 3, sebelum T3.32). Kecil, tanpa risiko arsitektur; poin 2 sebenarnya kekurangan cakupan T3.32d (CR-015), bukan fitur baru.
  - **Poin 3: terima di Fase 3** dengan pendekatan **alat berbasis data v2** (bukan mainan khusus per skill; 72 mainan khusus tidak realistis dan menunggu Fase 5). Mockup dulu (B16), kode setelah disetujui. Alasan tidak ditunda: GP & Art = ⅔ demo, dan uji anak E3 menilai rasa Explore.
- **Pertanyaan untuk Bimo:**
  1. Landing: catatan di bawah 8 mapel ("Demo gratis: … unit 1–2") **tetap ada** (rekomendasi, supaya orang tua tahu apa yang gratis) atau dihapus juga?
  2. Versi lama tidak punya Explore GP/Art. Setuju acuannya **mainan Science lama** (magnet: benda bergerak + menempel/jatuh, seret/ketuk, lencana hasil, bunyi, confetti saat semua dicoba)?
  3. Pendekatan: **alat berbasis data dengan 3 jenis adegan** (`try`, `sort`, `mix`; rekomendasi) atau mainan khusus per skill (jauh lebih lama, Fase 5)?
  4. Mockup Explore v2 dulu lalu Bimo setujui (B16) sebelum kode (rekomendasi)?
- **Keputusan Bimo:** diterima di Fase 3, sebelum T3.32 (6 Des 2026). Jawaban:
  1. Poin 1 setuju; catatan "Demo gratis … unit 1–2" **tetap ada**.
  2. Poin 2: kotak **di Landing juga masih tidak sama** → diperiksa ulang di browser sungguhan (T3.33b), bukan hanya selektor tes lama.
  3. Poin 3: acuan = mainan Science lama, **disesuaikan untuk semua mapel**; Explore dan Challenge sekarang "sangat garing dan hambar". Pastikan **semua mapel** punya Explore dan Challenge yang menarik.
  4. **Pendekatan alat data-driven ditolak. Dipilih: mainan khusus per skill** (jauh lebih besar dari usulan; menggantikan rekomendasi D-018 b "tanpa komponen per skill").
  5. Mockup dulu, kode setelah Bimo menyetujui (B16).
- **Dampak keputusan 4 (perhitungan ulang):** 114 skill demo (Math 36, GP 36, Art 42) masing-masing satu mainan berbeda ≈ 18 batch (mapel × kelas) + 5 task fondasi + 4 titik persetujuan (B16–B19) ≈ 25 sesi. Gate Fase 3 mundur jauh. Rencana: `docs/plans/cr-016-explore-challenge-seru.md`.
- **Pertanyaan terbuka (default dipakai sampai dijawab):** apakah gelombang 2–3 (kelas 3–6) tetap sebelum gate Fase 3 (default: ya, mengikuti kata "semua mapel"), atau gate Fase 3 setelah gelombang 1 (kelas 1–2 = sasaran uji anak E3) dan gelombang 2–3 dibuka sebagai awal Fase 5.
- **Status:** diterapkan di dokumen: PRD v1.23 (§9.1 poin 9, catatan §6.4, riwayat; §9.3 menyusul lewat ADR D-021), `PROGRESS.md` (T3.33a–e, T3.34a–T3.36f, T3.37, B16–B19), rencana `docs/plans/cr-016-explore-challenge-seru.md`. Kode menyusul.

## CR-017 — Selaraskan PRD dengan D-021: mainan khusus per skill (§6.4, FR-4 baris alat, §9.3)
- **Tanggal / Pengaju:** 6 Des 2026 / Bimo (lewat Claude; tindak lanjut ADR D-021 yang disetujui Bimo 6 Des 2026)
- **Deskripsi:** Setelah CR-016 (PRD v1.23, §9.1 poin 9) dan ADR D-021, tiga bagian PRD masih memakai model lama (alat `items` data-driven, "tanpa komponen baru per skill", "berbasis ketuk (bukan seret)") sehingga bertentangan:
  1. **§6.4 baris 203** (kontrak alat Explore): alat `items` "menggantikan `generic`" → ganti: setiap skill menunjuk mainan lewat `explore.toy` (`toyId` unik, registri per mapel-kelas); `counters`/`array`/`pattern` tetap sebagai komponen dasar untuk "Tunjukkan"; `items` dipensiunkan (T3.37).
  2. **FR-5, baris alat manipulatif (baris 248):** hapus "memakai alat `items` ... tanpa komponen baru per skill" dan "Berbasis ketuk (bukan seret)" → "mainan khusus per skill; seret **selalu** punya alternatif ketuk; label per kotak, target ≥ 48 px, `prefers-reduced-motion`; satu chunk per mainan ≤ ~10 KB gzip".
  3. **§9.3 butir 5 (baris 485):** "alat 'coba benda' berbasis data" → "mainan khusus per skill (toy kit bersama) + Challenge visual (CR-016)".
- **Alasan:** PRD adalah sumber kebenaran; implementator (T3.33d dst.) bisa salah arah bila PRD masih melarang seret/komponen per skill. Tidak ada keputusan baru: hanya menyalin D-021 (disetujui Bimo, semua default) ke PRD.
- **Prioritas:** sedang (harus selesai sebelum T3.33d dikodekan).
- **Analisis dampak:**
  - **PRD:** 3 baris di atas + riwayat v1.24. Tidak ada FR baru, tabel DB, API, auth, harga, engine, mastery (Explore tetap tidak menulis progres, D-015 e).
  - **File lain:** `docs/PROGRESS.md` (catatan), `docs/mockups/README.md` bila menyebut `items` (cek saat T3.33d). Kode: tidak ada.
  - **Task:** 1 `[sonnet]` (edit dokumen, ± 15 menit) — T3.33c2 "Selaraskan PRD v1.24 dengan D-021", dikerjakan sebelum T3.33d.
  - **Risiko:** rendah. Hanya risiko salah salin; mitigasi: tiap kalimat PRD merujuk butir D-021. Tidak mengganggu fase aktif (Fase 3).
- **Rekomendasi:** **terima sekarang** (jadwalkan di Fase 3, sebelum T3.33d). Alasan: murni sinkronisasi dokumen, biaya kecil, mencegah salah implementasi.
- **Status:** diterima Bimo 6 Des 2026 ("terima CR-017, lanjutkan"); diterapkan: PRD v1.24 (§6.4, FR-5, §9.3 butir 5, riwayat).

## CR-018 — Mainan "less text": suara ketuk alih-alih label, instruksi di atas, kalimat hasil yang jelas, urutan suara (umpan balik B17)
- **Tanggal / Pengaju:** 7 Des 2026 / Bimo (menilai gelombang 1, T3.34a–f)
- **Deskripsi:** Empat masukan: (1) label teks di bawah benda (mis. "little chick/little chicken") terlalu banyak → kurangi teks; usul ketuk benda = suara nama benda. (2) Di Explore, instruksi ada di bawah mainan; seharusnya instruksi di atas sebelum bermain, penjelasan hasil di bawah. (3) Math g2: seret 2 puluhan, penjelasan "20 + 68 = 88" membingungkan. (4) Suara instruksi, penjelasan, dan suara benda kacau.
- **Alasan:** Sasaran kelas 1–2 (pembaca awal): ikon + suara lebih cocok daripada teks. Instruksi-dulu = pola umum game anak.
- **Prioritas:** tinggi (menentukan bentuk semua 114 mainan; gelombang 2–3 belum dimulai, jadi sekarang waktu termurah).
- **Analisis akar masalah (dari kode, belum diubah):**
  - **(3) = bug penjelasan, bukan salah hitung.** `explore/toys/math/g2/Blocks.svelte` `put()` (mode tambah) membuat kalimat `${amount} + ${total - amount} = ${total}`: 20 = yang sudah diseret, **68 = sisa yang belum diseret**. Anak benar: 2 puluhan = 20, tetapi kalimat menampilkan sisa seolah angka ketiga. Perbaikan: tampilkan yang sudah ditaruh saja ("20"), dan kalimat penuh `a + b = total` hanya setelah semua blok masuk (atau tiap grup: "20 + 8 = 28"). Mode kurang (`n1 − amount = …`) punya masalah serupa (hasil sementara sebelum selesai). Kemungkinan pola yang sama di mainan lain yang memakai `sentence` sebagian (perlu audit).
  - **(4) Suara:** `speak()` selalu `cancel()` lalu bicara (`services/speech.ts:55`), jadi tidak bertumpuk, tetapi **saling memotong**: auto-baca instruksi/langkah (`Explore.svelte:114`), auto-baca kalimat hasil di tiap ketukan (`:98`, `:86`), dan baca prompt soal (`QuestionPrompt`) memakai satu kanal tanpa prioritas; ketukan cepat memotong kalimat di tengah. Benda belum punya suara sendiri.
  - **(1) & (2):** `Thing.svelte` merender `<span class="name">{label}</span>` untuk semua benda (kit bersama, 114 mainan); posisi instruksi diatur `Explore.svelte`/`Scene`.
- **Usulan (butuh keputusan Bimo):**
  - **A. Bug, tanpa CR, `/fix` sekarang `[sonnet]`:** kalimat hasil Math g2 (butir 3) + audit mainan lain yang menulis kalimat sebagian. Tes merah dulu.
  - **B. Perubahan desain (CR ini):**
    1. **Kit `Thing`:** label teks disembunyikan untuk kelas 1–2 (tetap ada sebagai `aria-label` + `title`; kelas 3+ tetap tampil); ketuk benda = `speak(nama)` + efek ketuk. Satu perubahan di kit memengaruhi semua mainan.
    2. **Tata letak Explore:** urutan atas→bawah = instruksi (🔊) → mainan → penjelasan hasil. 1 perubahan di `Explore.svelte`.
    3. **Antrian suara** `[opus]` (menyentuh `speech.ts`, dipakai di mana-mana): prioritas instruksi > hasil > nama benda; nama benda tidak memotong instruksi/hasil yang sedang dibaca, ketukan beruntun tidak memotong kalimat hasil; instruksi dibaca sekali saat masuk. Cek juga auto-baca vs `SpeakButton`.
    4. Mockup Explore diperbarui (instruksi di atas, tanpa label) → persetujuan Bimo (B20) sebelum kode, sesuai pola B16 dan aturan "perubahan besar tampilan".
  - **Dampak PRD:** §9.3/§6.4 (kata "label per kotak" di FR-5 baris alat → "label nama via suara + `aria-label` pada kelas 1–2"), FR-8 (prioritas suara); riwayat v1.25. Tidak menyentuh DB/API/auth/harga/engine/mastery.
  - **Task (±):** 1 fix (A) + 1 mockup (B20) + 3 implementasi (kit label/suara benda, tata letak, antrian suara `[opus]`) + 1 E2E/axe/360–1180 = ± 6 sesi, sebelum T3.35a.
  - **Risiko:** (i) Tanpa label, aksesibilitas bergantung `aria-label` dan suara: wajib tes axe; perangkat tanpa Web Speech = benda tanpa suara (ikon harus tetap jelas; baseline FR-8). (ii) Nama benda yang dibaca di kelas 1–2 pada ID/EN harus dipastikan benar di dua bahasa. (iii) Gelombang 2–3 menunggu ± 6 sesi. (iv) Hindari mengubah mekanik 114 mainan: perubahan hanya di kit dan host.
- **Pertanyaan untuk Bimo:**
  1. Label disembunyikan **hanya kelas 1–2** (rekomendasi) atau semua kelas?
  2. Suara benda: ketuk/seret-ambil = baca nama (rekomendasi), atau hanya saat ketuk?
  3. Kalimat hasil Math g2: tampil per grup ("20 + 8 = 28") atau hanya sesudah semua blok masuk? (rekomendasi: tiap langkah tampil yang sudah ditaruh, kalimat penuh di akhir)
  4. Setuju mockup dulu (B20) sebelum kode?
- **Rekomendasi:** **terima sekarang di Fase 3, sebelum T3.35a**; butir (3) dikerjakan lewat `/fix` segera (tanpa menunggu).
- **Keputusan Bimo (7 Des 2026):** "terima CR-018, setuju semua": label hanya kelas 1–2; suara nama benda saat ketuk/ambil; kalimat Math g2 = yang sudah ditaruh, kalimat penuh di akhir; mockup dulu (B20). Fix butir 3 dikerjakan lebih dulu (branch `fix/math-g2-sentence`).
- **Status:** diterima; PRD v1.25 + task (mockup B20, kit label/suara, tata letak, antrian suara `[opus]`, E2E) menyusul.

## CR-019 — Petunjuk Explore tanpa audio
- **Tanggal / Pengaju:** 7 Des 2026 / Bimo
- **Deskripsi:** Petunjuk (instruksi langkah) di atas mainan pada setiap Explore tidak perlu ada audionya.
- **Alasan:** (dari Bimo, belum dirinci) kemungkinan suara instruksi mengganggu/bertabrakan dengan suara nama benda & kalimat hasil yang justru menjadi inti mainan "less text" (CR-018).
- **Prioritas:** bagus-jika-ada (perubahan kecil, tanpa risiko data).
- **Analisis dampak:**
  - **Kode (1 file):** `frontend/src/routes/Explore.svelte` — hapus auto-baca instruksi saat layar siap (`$effect` baris ±123–129), tombol 🔊 petunjuk (`SpeakButton`, baris ±166) dan sorot kata (`Spoken` + `range`/`onword`, baris ±58–59, 165) → petunjuk jadi teks biasa. Suara nama benda (`'name'`) dan kalimat hasil (`'result'`) **tetap**. `speech.ts` tidak perlu diubah (prioritas `instruction` tetap dipakai soal Challenge).
  - **Tidak terpengaruh:** Challenge (`QuestionPrompt`, `Session`), `Demonstrate.svelte` (demo di Session), Home, mini game. Tidak ada DB/API/auth/harga/engine/mastery.
  - **PRD:** FR-8 ("Tombol 🔊 pada setiap instruksi … langkah Explore dibacakan"; "instruksi dibaca sekali saat layar masuk") dan FR-5 baris tata letak ("instruksi (🔊)") → dikecualikan untuk petunjuk Explore; riwayat v1.26.
  - **Tes:** sesuaikan/ tambah tes komponen Explore (petunjuk tidak memanggil `speak`, tanpa tombol 🔊) + cek E2E/axe yang mencari tombol 🔊 di Explore; viewport 360/820/1180.
  - **Task:** 1 task `[sonnet]` (± 1 sesi). Tidak mengganggu Fase 3; bisa disisipkan sebelum T3.35b.
- **Risiko:** kelas 1–2 (pembaca awal) kehilangan cara mendengar petunjuk — padahal FR-8 mewajibkan 🔊 untuk kelas 1–2. Mitigasi: petunjuk dibuat sangat pendek/ikonik, Kiko/demonstrasi mainan menjelaskan lewat gerak, kalimat hasil tetap bersuara. Alternatif lebih lunak: hanya matikan **auto-baca** (tombol 🔊 tetap ada bila anak mau).
- **Pertanyaan untuk Bimo:**
  1. Hapus **semua** audio petunjuk (auto-baca + tombol 🔊), atau hanya **auto-baca** dan tombol 🔊 tetap ada?
  2. Berlaku untuk semua kelas (1–6), termasuk kelas 1–2?
- **Rekomendasi:** **terima sekarang di Fase 3** (1 task `[sonnet]`, sebelum T3.35b). Saran saya: hapus auto-baca untuk semua kelas, tombol 🔊 tetap untuk kelas 1–2 (memenuhi aksesibilitas pembaca awal tanpa suara tabrakan); bila Bimo ingin tanpa audio sama sekali, juga bisa — risikonya di atas.
- **Keputusan Bimo (7 Des 2026):** "terima CR-019, hapus semua audio petunjuk untuk semua kelas, cukup text": tanpa auto-baca, tanpa tombol 🔊, semua kelas 1–6 (rekomendasi lunak untuk kelas 1–2 tidak dipakai).
- **Status:** diterima; PRD v1.26; task T3.34l `[sonnet]` sebelum T3.35b.

## CR-021 — AI untuk marketing (menulis draf posting) lewat gateway OmniRoute
- **Tanggal / Pengaju:** 10 Des 2026 / Bimo
- **Deskripsi:** "AI agent" marketing yang membuat jadwal posting, membuat posting, dan memposting ke media sosial. API AI memakai [OmniRoute](https://github.com/cheaper-inference/OmniRoute) (gateway AI open source, MIT, satu endpoint kompatibel OpenAI yang menggabungkan kuota gratis banyak penyedia AI, dengan fallback otomatis).
- **Alasan:** Isi posting lebih bervariasi dan terasa ditulis manusia dibanding templat, tanpa biaya API (kuota gratis).
- **Prioritas:** bagus-jika-ada
- **Yang sudah ada di PRD (tidak perlu CR):** jadwal posting (kalender konten 30 hari, FR-14 poin 1), membuat posting (caption per platform + gambar Canvas, poin 1), dan memposting otomatis ke IG/FB/TikTok lewat cron + adapter (poin 6, CR-009). Semuanya sudah terjadwal di Fase 5.
- **Yang baru:** teks posting ditulis oleh **AI (LLM)**, bukan hanya templat. Ini bertentangan dengan dua aturan yang ada: FR-14 poin 1 "template-based, tanpa API berbayar" dan poin 6 "item otomatis hanya dari template dan generator".
- **Analisis dampak:**
  - **PRD:** FR-14 poin 1 dan 6 (sumber teks AI + aturan persetujuan + AC baru), §8.3 (data yang boleh dikirim ke AI), §17.2 (env `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`), §14 Fase 5 (task + Exit Criteria), riwayat versi.
  - **Skema DB:** tidak ada tabel baru. Cukup kolom asal teks (`source = template|ai`) di `social_posts` (tabel ini memang baru dibuat di Fase 5, jadi masuk migrasi yang sama) + key `settings` `marketing.ai_enabled`.
  - **Kode (Fase 5):** `AiCaptionClient` PHP (`ext-curl` ke endpoint kompatibel OpenAI, tanpa dependency baru), prompt per tema/platform, **validator keluaran** (panjang per platform, kata terlarang seperti klaim afiliasi Cambridge, tanpa angka harga/kuota karena angka tetap diisi server lewat placeholder), **fallback ke templat** bila AI mati/kuota habis, tombol "Buat variasi AI" di kalender admin (chunk lazy), tes PHPUnit dengan AI tiruan.
  - **Jumlah task:** ± 5 + 1 B*: spike/ADR OmniRoute `[opus]` · klien AI + validator + fallback `[opus]` (menyentuh alur yang terhubung ke pembayaran/harga) · prompt + kualitas bahasa ID/EN `[sonnet]` · UI admin `[sonnet]` · `security-review` (endpoint & key) `[opus]` · **B\***: Bimo memasang OmniRoute + menghubungkan akun penyedia AI gratis.
  - **Fase aktif (3):** tidak mengganggu. Tidak menyentuh area anak.
- **Risiko:**
  1. **Tempat menjalankan OmniRoute.** OmniRoute adalah server Node.js yang harus menyala terus. Hostinger shared (PHP) tidak bisa menjalankannya. Pilihan: VPS kecil (berbayar), paket Hostinger yang mendukung Node (perlu dicek), atau laptop Bimo (AI hanya jalan saat laptop menyala, dan server produksi tidak bisa menghubunginya tanpa tunnel). Diputuskan di spike.
  2. **Kuota gratis tidak stabil.** Penyedia bisa menghentikan kuota gratis kapan saja, dan sebagian melarang penggabungan akun gratis di syarat layanannya (risiko akun diblokir). Mitigasi: templat tetap jadi dasar & fallback, jadi posting tidak pernah berhenti.
  3. **Data dikirim ke pihak ketiga.** Kuota gratis biasanya boleh dipakai untuk melatih model. Mitigasi: yang dikirim ke AI hanya tema, gaya brand, dan contoh soal generator. **Tidak pernah** data anak, data orang tua, atau teks feedback/testimoni.
  4. **AI bisa mengarang.** Contohnya klaim palsu ("disetujui Cambridge"), fakta sains salah, atau harga yang keliru. Mitigasi: validator + **semua teks AI wajib disetujui Bimo** (`pending_approval`), minimal di awal. Ini berarti posting AI tidak berjalan 100% otomatis.
  5. **Endpoint terbuka.** Jika OmniRoute di VPS, endpoint wajib memakai API key + HTTPS, dan key hanya disimpan di `.env`/GitHub Secrets (repo PUBLIC).
- **Usulan bentuk (sederhana):** bukan "agent" otonom yang bebas memilih dan memposting sendiri. Polanya **asisten penulis**: kalender & cron tetap berbasis aturan (sudah ada), AI hanya menulis variasi caption/ide untuk item kalender. Hasilnya masuk antrean persetujuan yang sama, lalu dikirim oleh adapter CR-009. Gambar tetap templat Canvas dengan Kiko (konsisten brand, lisensi jelas). AI pembuat gambar tidak dipakai.
- **Pertanyaan untuk Bimo:**
  1. Setuju AI hanya **menulis draf** (rekomendasi), bukan agent yang memutuskan & memposting sendiri?
  2. Setuju **semua teks AI wajib disetujui** dulu (rekomendasi), atau tema aman (tips/fakta) boleh langsung terbit setelah beberapa minggu?
  3. OmniRoute dijalankan di mana: **VPS kecil** (paling andal), paket Hostinger dengan Node (jika ada), atau laptop?
  4. Gambar tetap templat Canvas (rekomendasi)?
- **Rekomendasi:** **jadwalkan di Fase 5**, dikerjakan **setelah** auto-posting CR-009 jalan dengan templat. Alasan: fase aktif adalah Fase 3. AI hanya tambahan di atas pipa posting yang belum dibangun. Templat tetap wajib ada sebagai fallback. Spike OmniRoute (tempat jalan + mutu bahasa Indonesia model gratis) dikerjakan di awal Fase 5, sebelum task kode AI.
- **Keputusan sebagian Bimo (10 Des 2026):** setuju **templat sebagai dasar, AI sebagai pemanis** (AI hanya menulis ulang kalimat di dalam kerangka templat; bila AI gagal atau keluarannya tidak lolos validator, pakai templat). Setuju AI **hanya menulis draf**, sedangkan cron + adapter CR-009 yang mengirim. Belum dijawab: pertanyaan 3 (tempat menjalankan OmniRoute), 4 (gambar tetap templat), dan masa percobaan persetujuan teks AI (pertanyaan 2).
- **Keputusan Bimo (10 Des 2026):** diterima, dijadwalkan di Fase 5. Setuju semua rekomendasi: templat dasar + AI pemanis, AI hanya menulis draf, semua teks AI wajib disetujui dulu (pelonggaran tema aman nanti lewat keputusan Bimo), gambar tetap templat Canvas. Tempat menjalankan OmniRoute diputuskan di spike awal Fase 5.
- **Status:** diterapkan di dokumen: PRD v1.27 (FR-14 poin 1 + poin 7 + AC, §14 Fase 5, riwayat) dan backlog Fase 5 di `PROGRESS.md`. Kode menyusul di Fase 5.
