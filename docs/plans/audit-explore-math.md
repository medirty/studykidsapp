# Audit Explore Math kelas 1–6 (T3.38c)

> 11 Des 2026 · sumber: masukan B13 no. 3 ("Explore harus membantu paham, bukan sekadar main, misal cara hitung cepat") dan no. 9 ("Explore Math membingungkan anak") di `docs/b13-masukan.md`.
> Cakupan: 36 skill Math demo (g1–g6, unit 1–2), kode `frontend/src/explore/toys/math/*`, konten `frontend/src/content/math/g*/u*.json`, host `frontend/src/routes/Explore.svelte`.
> Di luar cakupan: CR-022 (aktivitas berbeda jenis per kelas, mis. jam/pecahan/garis bilangan).

## Rencana (dibuat sebelum kode)

1. Audit per kelas: apa yang anak lakukan, konsep/trik yang seharusnya, sudah diajarkan atau tidak, apa yang membingungkan.
2. Perbaiki yang kecil & jelas (TDD untuk logika kalimat; teks lewat i18n/konten JSON).
3. Sisanya jadi sub-task T3.38d+ di `PROGRESS.md`.

## Temuan lintas kelas (paling penting)

1. **Konsep/trik skill (`explain`) tidak pernah tampil di Explore.** Setiap skill sudah punya kalimat konsep (mis. "Mulai dari bilangan pertama, lalu hitung maju"), tetapi hanya muncul di Challenge setelah anak salah. Di Explore anak hanya melihat langkah cara memakai mainan ("Ketuk atau seret ...") → terasa "sekadar main". **Diperbaiki.**
2. **Kalimat hasil lenyap tepat saat selesai.** Begitu semua benda dicoba, kotak hasil diganti "Kamu sudah mencoba semua!", sehingga kalimat penuh (`a + b = total`) yang diwajibkan PRD FR-5 hilang di momen paling penting. **Diperbaiki** (kalimat tetap, pujian di bawahnya).
3. **Kalimat hasil hanya menunjukkan jawaban, bukan caranya.** Mis. Tabel kali: "3 × 4 = 12", padahal konsepnya tambah berulang; Kali bersusun: "3 × 23 = 69", padahal triknya puluhan & satuan dikali terpisah. **Diperbaiki** untuk perkalian dan pengurangan lewat 10.
4. **Satu mekanik dipakai ulang lintas kelas, angka dibuat kecil agar bisa diketuk.** Akibatnya mainan kelas 5–6 tidak cocok dengan judul skill (lihat tabel). **Sub-task** (butuh desain).

## Tabel per skill

Status: ✅ mengajarkan konsep · 🟡 sebagian · ❌ cuma main / tidak cocok. "Sesudah" = setelah perbaikan T3.38c.

| Skill | Anak melakukan | Konsep/trik yang seharusnya | Sebelum | Sesudah | Membingungkan |
|---|---|---|---|---|---|
| g1.u1.s1 Tambah 1 angka (`chick-yard`) | ketuk anak ayam ke kandang | hitung maju | 🟡 | ✅ | dua ikon nyaris sama (🐥 vs 🐤), label tersembunyi di kelas 1–2 → **diganti 🐥 anak ayam + 🐔 induk ayam** |
| g1.u1.s2 Tambah ≤ 10 (`apple-baskets`) | apel merah/hijau ke keranjang | hitung maju dengan jari | 🟡 | ✅ (kunci tampil) | – |
| g1.u1.s3 Cerita tambah (`duck-pond`) | bebek/katak ke kolam | cari dua bilangan di cerita | 🟡 | ✅ (kunci tampil) | tidak ada cerita tertulis; mainan = tambah biasa |
| g1.u2.s1 Kurang ≤ 10 (`balloon-sky`) | layang-layang "terbang pergi" | hitung mundur | 🟡 | ✅ (kunci tampil) | – |
| g1.u2.s2 Kurang lewat 10 (`bird-branch`) | kupu-kupu terbang | kurangi sampai 10 dulu | ❌ kalimat "14 − 6 = 8" | ✅ "14 − 4 − 2 = 8" | – |
| g1.u2.s3 Cerita kurang (`cake-plate`) | kue dimakan | cari awal & yang diambil | 🟡 | ✅ (kunci tampil) | – |
| g2.u1.s1 Tambah tanpa simpan (`brick-tower`) | balok puluhan/satuan ke menara | satuan + satuan, puluhan + puluhan | 🟡 | ✅ (kunci tampil) | kalimat antara hanya angka total ("34") |
| g2.u1.s2 Tambah menyimpan (`egg-trays`) | 10 satuan → 1 puluhan terlihat | menyimpan | ✅ | ✅ | ikon satuan = 🐣 anak ayam, puluhan = 🥚 nampan telur (logika "10 anak ayam = 1 nampan telur" janggal) → sub-task teks/ikon |
| g2.u1.s3 Cerita (`shop-shelf`) | kardus/permen ke rak | cari dua bilangan | 🟡 | ✅ (kunci tampil) | – |
| g2.u2.s1 Kurang tanpa pinjam (`coin-jar`) | koin ke "Dibelanjakan" | satuan − satuan, puluhan − puluhan | 🟡 | ✅ (kunci tampil) | – |
| g2.u2.s2 Kurang meminjam (`sticker-book`) | puluhan pecah jadi 10 satuan | meminjam | ✅ | ✅ | – |
| g2.u2.s3 Cerita (`market-basket`) | wortel/tomat dibeli | cari awal & diambil | 🟡 | ✅ (kunci tampil) | – |
| g3.u1.s1 Tambah ≤ 1000 (`brick-castle`) | ratusan/puluhan/satuan ke kastil | per nilai tempat, simpan | 🟡 | ✅ (kunci tampil) | – |
| g3.u1.s2 Kurang ≤ 1000 (`fruit-truck`) | peti/keranjang/apel terjual | per nilai tempat, pinjam | 🟡 | ✅ (kunci tampil) | – |
| g3.u1.s3 Cerita (`ticket-booth`) | tiket ke loket | tambah atau kurang? | 🟡 | 🟡 | mainan selalu "tambah"; konsep memilih operasi tidak dilatih → sub-task |
| g3.u2.s1–s3 Tabel kali / cerita (`cookie-plates`, `egg-crates`, `sticker-sheets`) | piring/peti berisi sama ke meja | kali = tambah berulang | 🟡 "3 × 4 = 12" | ✅ "3 × 4 = 4 + 4 + 4 = 12" | – |
| g4.u1.s1–s3 Kali bersusun (`marble-bags`, `brick-pallets`, `lunch-boxes`) | kantong (balok puluhan/satuan) ke meja | kali tiap nilai tempat, jumlahkan | 🟡 "3 × 23 = 69" | ✅ "3 × 23 = 60 + 9 = 69" | `explain` g4 bilang "satuan dulu" (cara bersusun), kalimat menulis puluhan dulu: hasil sama, perlu dibaca guru |
| g4.u2.s1–s3 Bagi (`candy-share`, `coin-share`, `fair-share`) | ketuk satu putaran → tiap bagian dapat sama | bagi rata = kebalikan kali | 🟡 | 🟡 | **(a)** langkah bilang "seret ke keranjang" padahal tempatnya Dompet/Kotak hadiah → **teks diperbaiki** (dan arti garis "|" dijelaskan); **(b)** bilangan yang dibagi ikut membesar tiap putaran ("6 ÷ 3", lalu "9 ÷ 3"): total tidak pernah terlihat di awal → sub-task |
| g5.u1.s1 2d × 1d (`book-cartons`) | sama dengan g4 | per nilai tempat | 🟡 | ✅ | – |
| g5.u1.s2 2d × 2d (`seed-trays`) | **3 digit × 2–3** (`pick3`) | 2d × 2d | ❌ | ❌ | mainan tidak cocok judul → sub-task |
| g5.u1.s3 Cerita (`market-stalls`) | 2d × 1d | kotak × isi | 🟡 | ✅ | – |
| g5.u2.s1–s3 Bagi (`pencil-share`, `savings-share`, `harvest-share`) | bagi ke 2–4 bagian | bagi puluhan dulu, lalu satuan | 🟡 | 🟡 | s2 "Bagi dengan 11–25" tapi pembagi 2–4 → sub-task; teks keranjang diperbaiki |
| g6.u1.s1 Ratusan × 1d (`crate-ships`) | peti ratusan/puluhan/satuan | per nilai tempat | 🟡 | ✅ "2 × 211 = 400 + 20 + 2 = 422" | `explain` lupa ratusan → **diperbaiki** |
| g6.u1.s2 2d × 2d (`tile-boxes`) | **2d × 2–4** | 2d × 2d | ❌ | ❌ | tidak cocok judul → sub-task |
| g6.u1.s3 Cerita (`warehouse-rows`) | 3d × 2–3 | kotak × isi | 🟡 | ✅ | – |
| g6.u2.s1 Bagi ratusan (`rice-sacks`) | hasil bagi 11–23 | hasil bagi ratusan | ❌ | ❌ | tidak cocok judul → sub-task |
| g6.u2.s2 Bagi 12–30 (`bus-seats`) | pembagi 2–4 | pembagi 12–30 | ❌ | ❌ | tidak cocok judul → sub-task |
| g6.u2.s3 Cerita (`class-trip`) | bagi rata | total ÷ kelompok | 🟡 | 🟡 | – |

## Diperbaiki di T3.38c

- `Explore.svelte`: baris **"Kuncinya: <explain>"** di bawah petunjuk (teks saja, CR-019; semua mapel ikut karena semua skill punya `explain`). Kalimat hasil tetap tampil setelah "Kamu sudah mencoba semua!".
- `g3.logic.ts` `mulSentence`: tambah berulang (g3) / per nilai tempat (g4–g6, bila mainan memakai balok puluhan). `play.logic.ts` `subSentence`: jembatan 10 untuk `bird-branch`.
- Konten: ikon/label `chick-yard`; langkah Share (9 skill) tidak lagi menyebut "keranjang" dan menjelaskan garis "|"; langkah Groups (12 skill) menyebut triknya; `explain` g6.u1.s1 (ratusan); `explain` Art g1 garis (mendatar/tegak, sejalan T3.38a).

## Sub-task (tidak dikerjakan di sini)

Lihat `PROGRESS.md` T3.38d–T3.38g.

## Perlu dibaca Bimo/guru

- Semua kalimat "Kuncinya" = `explain` lama, kini terlihat anak di Explore: periksa kewajaran bahasa.
- Format kalimat trik ("3 × 23 = 60 + 9 = 69", "14 − 4 − 2 = 8"): apakah cocok dengan cara mengajar di kelas.
