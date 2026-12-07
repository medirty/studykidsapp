# Changelog

## Unreleased

- fix: mainan Math kelas 2 (tambah) tidak lagi menampilkan sisa yang belum diseret sebagai angka kedua ("20 + 68 = 88"); kalimat = yang sudah ditaruh, kalimat penuh `a + b = total` setelah semua blok masuk (temuan B17, CR-018).
- fix: layout tablet portrait/landscape — konten tidak lagi dikunci 32rem di tengah, ukuran dasar rem naik di ≥768/≥1024 px, teks soal lebih besar di tablet, Beranda 4 kolom di landscape, keypad soal input terpusat, kanvas Draw dibatasi tinggi layar, arena Balon Angka mengikuti tinggi layar, petak & pilihan Pola Batik pakai rem. Aturan responsif + `impeccable` otomatis ditambahkan ke CLAUDE.md.

- fix: pilihan bahasa di header kini tersimpan ke profil/perangkat dan bertahan setelah reload (temuan B-1, gate Fase 2).
- fix(ci): Lighthouse CI memakai 3 run dan build mode lokal agar tidak flaky (temuan B-2, gate Fase 2).
