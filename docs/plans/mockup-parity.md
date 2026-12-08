# Audit kesetiaan mockup (T3.26, 2 Des 2026)

Metode: Playwright (profil kelas 1 "Dina" dibuat lewat UI) memotret live (`vite` dev :5173) vs `docs/mockups/*.html` di 360×740 / 820×1180 / 1180×820 (60 gambar). Dibandingkan secara visual di 360 px; 820/1180 dipotret tapi **belum dibandingkan satu per satu**; itu dikerjakan di task perbaikan masing-masing (T3.27–T3.31) dan T3.32.
Tidak ada kode diubah. "Disengaja?" = ada CR/ADR; selain itu perlu perbaikan (atau tanya Bimo).

| Layar | Mockup | Selisih (live) | Disengaja? | Task |
|---|---|---|---|---|
| Header semua layar | `studykids` (kids oranye), tombol "ID / EN" | (sudah) logo horizontal + "ID / EN" | — | ✅ T3.27 |
| Landing | `landing-v2` | Urutan hero, Kiko, ubin mapel, seksi "Coba satu soal!" (lihat T3.27) | (sudah) seksi dihapus atas keputusan Bimo | — | ✅ T3.27 |
| Beranda kelas 1–2 | `beranda-v2` | Tanpa kartu kuning "Hai, {nama}!" + Kiko + gelembung; tanpa kartu toska "Perjalananmu"; "Laporanku" tautan/tombol di dalam kartu, bukan bar "Ganti profil / Laporan"; ubin mapel sudah penuh warna + lencana (sesuai). **Disengaja (CR-015):** lencana teks "Gratis"/"Terkunci" di mockup diganti grayout + ikon gembok tanpa tulisan (teks hanya untuk pembaca layar); ikon emoji → Font Awesome | Sebagian: label & ikon disengaja (CR-015); sisanya tidak | T3.28 |
| Beranda besar / tablet | `beranda-besar-v2` | Sama dengan di atas; layout tablet belum dibandingkan | Tidak | T3.28 |
| Peta belajar | `peta-belajar-v2` | Pada 2,5 dtk live masih "Memuat peta…" (dev server, chunk lazy); isi peta belum terpotret. Mockup punya legenda bintang/siap/terkunci, kartu pulau, bar bawah "Beranda / Laporan". **Disengaja (CR-015):** label "Terkunci" → grayout + gembok tanpa tulisan; ubin 3 skill di grid Peta ditata ulang (tanpa ubin yatim); ikon FA | Sebagian: label, ikon, grid disengaja (CR-015) | T3.29 (ulang potret, tunggu elemen) |
| Sesi: soal MCQ | `soal-mcq` | Pertanyaan kecil & tidak tebal (mockup: judul besar + ilustrasi/emoji); bar progres toska (mockup biru); tombol "Periksa" kecil, putus-putus, kiri (mockup: oranye penuh lebar di bar bawah); header live tanpa "ID / EN" | Toggle Explore/Challenge disengaja (CR-013); sisanya tidak | T3.30 |
| Sesi: 7 format lain, feedback benar/salah, coba lagi, ringkasan v3, Pilih kelas | `soal-*`, `feedback-*`, `sesi-coba-lagi`, `ringkasan-v3`, `pilih-kelas` | **Belum dipotret** (butuh menjawab soal; perlu skrip E2E) | — | T3.30 |
| Explore counters | `explore-counters` | Mockup: header ada tombol "Kelas", baris judul ← + emoji; toggle berbingkai kuning; tombol "＋ 1 benda / − 1 benda / Angka baru" tepat di bawah alat. Live: judul besar tanpa panah ←, toggle bingkai Ink, tombol di bawah lipatan layar. Alat (kotak sepuluh, benda) sudah mirip | Toggle disengaja; selisih lain tidak | T3.31 ✅ (judul + emoji, tombol "Benda baru" naik; 6 Des) |
| Explore array / pola / benda, Tunjukkan | `explore-array/-pola/-benda`, `tunjukkan` | Belum dipotret (butuh skill lain / Tunjukkan dari ringkasan) | — | T3.31 |
| Laporan (belum cukup) | `laporan-belum` | Mockup: kartu bergaris putus, bar progres biru (live: garis penuh, bar abu tanpa isi), bar bawah "Beranda / Mulai latihan" (live: tautan ← Beranda + 1 tombol di dalam kartu). Catatan desain di mockup memang tidak dipasang (benar) | Tidak | T3.31 |
| Game Balon / Batik | `game-balon-v2`, `game-batik` | Live masih "Menyiapkan game…" saat dipotret (rute `#/game/balloon` mungkin butuh id lain atau chunk lazy lambat). Belum dinilai | Belum diketahui | T3.31 (ulang potret) |
| Laporan (cukup data), game hasil/pause, ringkasan lengkap | `laporan`, `game-*-hasil/pause` | Belum dipotret | — | T3.31 |

## Disengaja (CR-015, diputuskan Bimo 6 Des 2026)
Mockup HTML **tidak diubah** (keputusan Bimo no. 4); selisih berikut bukan cacat:
- Teks "Gratis"/"Terkunci" dihapus → grayout + ikon gembok kecil tanpa tulisan (sr-only untuk pembaca layar).
- Ikon emoji UI & topik skill → Font Awesome (tiap skill ikon berbeda).
- Kotak berisi teks sama tinggi dalam satu baris grid; grid Peta untuk 3–4 skill ditata ulang.
- Landing: 8 mapel statis tanpa grayout/gembok (CR-016 poin 1).

## Catatan untuk task berikutnya
- Skrip potret: `shots.mjs` (di scratchpad sesi, bukan di repo); T3.32 sebaiknya menjadikannya skrip repo (`frontend/scripts/`) memakai `waitForSelector` bukan `waitForTimeout`.
- Sebelum memotret peta/game: tunggu elemen khas (mis. `h2` pulau), jangan waktu tetap.
- Jangan ubah selisih yang ternyata keputusan CR/ADR tanpa bertanya Bimo.

## Verifikasi akhir T3.32 (8 Des 2026)
- Otomatis: `npm run check` hijau (JS awal 48,95 KB gzip, budget OK); `playwright test` penuh 399 lulus / 0 gagal (424 dilewati per-project; mencakup axe + overflow di 3 viewport). Satu flake vitest (`Map.component.test.ts`, `findByRole` 1 dtk saat 91 worker berjalan) lolos 8/8 bila dijalankan sendiri.
- Visual: 7 layar (landing, beranda, peta, soal, explore, laporan, game) dipotret live vs mockup di 360×740, 820×1180, 1180×820 (42 gambar, di scratchpad, tidak di-commit). Dibandingkan mata hanya Beranda dan Soal di 360 px: ubin mapel penuh warna sesuai; Soal kini memakai bar progres biru, judul besar, tombol "Periksa" penuh lebar (selisih lama T3.30 sudah tertutup); selisih sisanya = disengaja CR-013/CR-015 (toggle Explore/Challenge, grayout+gembok, FA). Beranda live **belum** punya kartu kuning "Hai, {nama}" + kartu toska "Perjalananmu" seperti `beranda-v2` (dicatat di baris T3.28 di atas, belum ditutup).
- **Belum dibandingkan satu per satu:** 820/1180 dan layar lain (7 format soal, feedback, ringkasan, laporan lengkap, game hasil/pause). Penilaian visual akhir = B15 (Bimo).
