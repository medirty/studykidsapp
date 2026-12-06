# Audit kesetiaan mockup (T3.26, 2 Des 2026)

Metode: Playwright (profil kelas 1 "Dina" dibuat lewat UI) memotret live (`vite` dev :5173) vs `docs/mockups/*.html` di 360×740 / 820×1180 / 1180×820 (60 gambar). Dibandingkan secara visual di 360 px; 820/1180 dipotret tapi **belum dibandingkan satu per satu**; itu dikerjakan di task perbaikan masing-masing (T3.27–T3.31) dan T3.32.
Tidak ada kode diubah. "Disengaja?" = ada CR/ADR; selain itu perlu perbaikan (atau tanya Bimo).

| Layar | Mockup | Selisih (live) | Disengaja? | Task |
|---|---|---|---|---|
| Header semua layar | `studykids` (kids oranye), tombol "ID / EN" | (sudah) logo horizontal + "ID / EN" | — | ✅ T3.27 |
| Landing | `landing-v2` | Urutan hero, Kiko, ubin mapel, seksi "Coba satu soal!" (lihat T3.27) | (sudah) seksi dihapus atas keputusan Bimo | — | ✅ T3.27 |
| Beranda kelas 1–2 | `beranda-v2` | Tanpa kartu kuning "Hai, {nama}!" + Kiko + gelembung; tanpa kartu toska "Perjalananmu"; "Laporanku" tautan/tombol di dalam kartu, bukan bar "Ganti profil / Laporan"; ubin mapel sudah penuh warna + lencana (sesuai) | Tidak | T3.28 |
| Beranda besar / tablet | `beranda-besar-v2` | Sama dengan di atas; layout tablet belum dibandingkan | Tidak | T3.28 |
| Peta belajar | `peta-belajar-v2` | Pada 2,5 dtk live masih "Memuat peta…" (dev server, chunk lazy); isi peta belum terpotret. Mockup punya legenda bintang/siap/terkunci, kartu pulau, bar bawah "Beranda / Laporan" | Belum diketahui | T3.29 (ulang potret, tunggu elemen) |
| Sesi: soal MCQ | `soal-mcq` | Pertanyaan kecil & tidak tebal (mockup: judul besar + ilustrasi/emoji); bar progres toska (mockup biru); tombol "Periksa" kecil, putus-putus, kiri (mockup: oranye penuh lebar di bar bawah); header live tanpa "ID / EN" | Toggle Explore/Challenge disengaja (CR-013); sisanya tidak | T3.30 |
| Sesi: 7 format lain, feedback benar/salah, coba lagi, ringkasan v3, Pilih kelas | `soal-*`, `feedback-*`, `sesi-coba-lagi`, `ringkasan-v3`, `pilih-kelas` | **Belum dipotret** (butuh menjawab soal; perlu skrip E2E) | — | T3.30 |
| Explore counters | `explore-counters` | Mockup: header ada tombol "Kelas", baris judul ← + emoji; toggle berbingkai kuning; tombol "＋ 1 benda / − 1 benda / Angka baru" tepat di bawah alat. Live: judul besar tanpa panah ←, toggle bingkai Ink, tombol di bawah lipatan layar. Alat (kotak sepuluh, benda) sudah mirip | Toggle disengaja; selisih lain tidak | T3.31 ✅ (judul + emoji, tombol "Benda baru" naik; 6 Des) |
| Explore array / pola / benda, Tunjukkan | `explore-array/-pola/-benda`, `tunjukkan` | Belum dipotret (butuh skill lain / Tunjukkan dari ringkasan) | — | T3.31 |
| Laporan (belum cukup) | `laporan-belum` | Mockup: kartu bergaris putus, bar progres biru (live: garis penuh, bar abu tanpa isi), bar bawah "Beranda / Mulai latihan" (live: tautan ← Beranda + 1 tombol di dalam kartu). Catatan desain di mockup memang tidak dipasang (benar) | Tidak | T3.31 |
| Game Balon / Batik | `game-balon-v2`, `game-batik` | Live masih "Menyiapkan game…" saat dipotret (rute `#/game/balloon` mungkin butuh id lain atau chunk lazy lambat). Belum dinilai | Belum diketahui | T3.31 (ulang potret) |
| Laporan (cukup data), game hasil/pause, ringkasan lengkap | `laporan`, `game-*-hasil/pause` | Belum dipotret | — | T3.31 |

## Catatan untuk task berikutnya
- Skrip potret: `shots.mjs` (di scratchpad sesi, bukan di repo); T3.32 sebaiknya menjadikannya skrip repo (`frontend/scripts/`) memakai `waitForSelector` bukan `waitForTimeout`.
- Sebelum memotret peta/game: tunggu elemen khas (mis. `h2` pulau), jangan waktu tetap.
- Jangan ubah selisih yang ternyata keputusan CR/ADR tanpa bertanya Bimo.
