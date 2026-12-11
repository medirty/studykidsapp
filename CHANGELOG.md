# Changelog

## Unreleased

- fix: Explore tidak lagi menyembunyikan kalimat hasil penuh saat "Kamu sudah mencoba semua!" muncul; kalimat terakhir (dengan triknya) tetap terlihat di bawahnya (PRD FR-5, T3.38c).
- feat: Explore menampilkan "Kuncinya:" (konsep/trik skill) di petunjuk; kalimat Math kini memperlihatkan trik: kali = tambah berulang (kelas 3), kali per nilai tempat (kelas 4–6), kurang lewat 10 dulu (kelas 1) (masukan B13 no. 3 & 9, T3.38c).
- fix: mainan Math kelas 2 (tambah) tidak lagi menampilkan sisa yang belum diseret sebagai angka kedua ("20 + 68 = 88"); kalimat = yang sudah ditaruh, kalimat penuh `a + b = total` setelah semua blok masuk (temuan B17, CR-018).
- fix: layout tablet portrait/landscape — konten tidak lagi dikunci 32rem di tengah, ukuran dasar rem naik di ≥768/≥1024 px, teks soal lebih besar di tablet, Beranda 4 kolom di landscape, keypad soal input terpusat, kanvas Draw dibatasi tinggi layar, arena Balon Angka mengikuti tinggi layar, petak & pilihan Pola Batik pakai rem. Aturan responsif + `impeccable` otomatis ditambahkan ke CLAUDE.md.

- fix: pilihan bahasa di header kini tersimpan ke profil/perangkat dan bertahan setelah reload (temuan B-1, gate Fase 2).
- fix(ci): Lighthouse CI memakai 3 run dan build mode lokal agar tidak flaky (temuan B-2, gate Fase 2).
