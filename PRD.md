# PRD — StudyKids Web App

> **Versi:** 1.27 · **Tanggal:** 10 Des 2026 · **Owner:** Bimo (Stairway Games)
> **Status:** Disetujui untuk Fase 0 · Perubahan dari v1.0 ada di "Riwayat Versi" (paling bawah)
> **Pembaca utama:** Claude Code (implementer) dan Bimo (product owner)

Dokumen ini adalah **satu-satunya sumber kebenaran (single source of truth)**. Jika ada konflik antara PRD dan asumsi Claude Code, **PRD yang menang**. Jika ada yang tidak tercakup di PRD, Claude Code **wajib bertanya**, bukan menebak (lihat §18).

Istilah wajib: **HARUS** = wajib, **TIDAK BOLEH** = dilarang, **SEBAIKNYA** = rekomendasi kuat, **BOLEH** = opsional.

---

## Daftar Isi

1. Ringkasan Produk
2. Tujuan & Metrik Sukses
3. Target Pengguna
4. Keputusan Kunci & Pendapat Harga
5. Scope: Demo vs Full, dan Out of Scope
6. Kurikulum & Konten
7. Kebutuhan Fungsional (FR)
8. Kebutuhan Non-Fungsional (NFR)
9. UI/UX, Brand & Logo
10. Tech Stack & Arsitektur
11. Struktur Folder
12. Data Model & Pengolahan Data
13. Spesifikasi API
14. Roadmap & Phase Gates
15. Testing, QA & Definition of Done
16. Workflow Claude Code (Model Routing, Hemat Limit Pro, Skills/Plugin/MCP)
17. Environment, Deployment & Update Berkala
18. Change Management (Update PRD / Fitur Baru)
19. Risiko & Mitigasi
20. Pertanyaan Terbuka
21. Lampiran: Repo & Library Rujukan

---

## 1. Ringkasan Produk

**StudyKids** adalah web app belajar interaktif untuk anak **SD kelas 1–6**, dengan kurikulum **terinspirasi oleh Cambridge Primary** (bukan afiliasi resmi). Belajar dibuat seperti bermain: soal yang selalu berbeda, mini games, bintang & lencana, serta laporan untuk orang tua tentang **keunggulan anak** dan **apa yang perlu ditingkatkan**.

- **Model bisnis:** Demo gratis selamanya (3 mapel) + **langganan** (bulanan atau tahunan) untuk membuka semua mapel kelas 1–6 (CR-006). Perpanjangan **manual** dengan pengingat email, bukan auto-debit.
- **Bahasa:** Indonesia & Inggris (bisa diganti kapan saja).
- **Platform:** Web app, mobile-first, ringan, bisa di-install (PWA), sebagian bisa offline.
- **Hosting target:** **Hostinger Indonesia** (rekomendasi final, lihat §17.2). Kode tetap hosting-agnostic sehingga pindah ke IDwebhost tidak mengubah kode.
- **Nama & domain:** **StudyKids** — domain **`studykids.id`** (tersedia per 21 Nov 2026; SEBAIKNYA segera dibeli di Fase 0). Semua teks nama/brand HARUS diambil dari satu file config (`brand.config.ts`) agar ganti nama = ganti satu file, untuk berjaga-jaga.
- **Maskot:** **Kiko**, blob jelly oranye yang ceria (lihat §9.4). Dipakai di app, feedback, dan marketing.
- **Repository:** [`github.com/medirty/studykidsapp`](https://github.com/medirty/studykidsapp) — satu repo (monorepo) untuk frontend, backend, dan dokumen. Preview demo: `https://medirty.github.io/studykidsapp/`. Aturan Git di §17.5.

---

## 2. Tujuan & Metrik Sukses

| Tujuan | Metrik | Target 3 bulan setelah launch |
|---|---|---|
| Anak suka belajar | Rata-rata sesi per anak per minggu | ≥ 3 sesi |
| Demo mengonversi | Konversi demo → beli | ≥ 3% dari akun ortu terdaftar |
| App terasa cepat | LCP di HP low-end (4G lambat) | < 2,5 detik |
| Kualitas | Bug kritis di produksi | 0 |
| Ortu merasa terbantu | Rating di form kritik & saran | ≥ 4/5 |

---

## 3. Target Pengguna

| Persona | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Anak (6–12 th)** | Pengguna harian. Kelas 1–2 belum lancar membaca. | Tombol besar, ikon jelas, suara (TTS), feedback instan, seru. |
| **Orang tua** | Pembeli & pengawas. Pakai HP Android kelas menengah. | Daftar cepat, bayar mudah (QRIS/VA/e-wallet), laporan jelas. |
| **Admin (Bimo)** | Pemilik bisnis. | Lihat penjualan, analytics, kritik & saran, bantuan marketing. |

**Asumsi perangkat:** Android 3–4 GB RAM, Chrome, layar 360×800, koneksi tidak stabil. Desktop/tablet tetap didukung.

---

## 4. Keputusan Kunci & Pendapat Harga

### 4.1 Keputusan kunci (sudah final kecuali disebut lain)

| # | Keputusan | Alasan |
|---|---|---|
| K1 | **Akun orang tua + profil anak** (maks. 4 profil per akun). Anak masuk dengan memilih avatar (+ PIN 4 digit opsional). | Anak SD tidak perlu email/password. Satu langganan berlaku untuk semua anak di keluarga. |
| K2 | **Demo bisa dicoba tanpa login** (progress disimpan di perangkat). Daftar akun diminta saat ingin menyimpan progress lintas perangkat atau membeli. | Mengurangi hambatan awal. |
| K3 | Frontend **SPA statis** (Svelte + Vite) + backend **PHP 8.4** (kode tetap kompatibel 8.2+) + **MySQL/MariaDB** bawaan hosting. | Jalan di semua shared hosting Indonesia, tanpa biaya database tambahan. |
| K4 | **Soal dibuat oleh generator** (template + angka/kata acak ber-seed), bukan bank soal statis saja. | Soal tidak monoton dan hampir tak terbatas. |
| K5 | **Speech: Web Speech API bawaan perangkat = baseline & fallback** (CR-014). Peningkatan opsional on-device: **Kokoro-82M** (Inggris) dan, bila lolos gate, **arboTTS** (Indonesia), diunduh lazy sekali lalu di-cache. Tanpa API berbayar, teks tidak dikirim ke server mana pun. | Gratis, privat, suara lebih seragam; fallback menjaga HP lemah tetap jalan. |
| K6 | **Pembayaran dikerjakan paling akhir** (Fase 6). Sebelum itu, unlock memakai **kode aktivasi manual** dari admin. | Owner belum pernah daftar payment gateway; bisnis bisa jalan dulu. |
| K7 | Tidak ada iklan, tidak ada chat antar pengguna. | Keamanan anak. |
| K8 | **Hosting: Hostinger** (paket Business Web Hosting; minimal Premium), data center Indonesia. Keputusan harus final **sebelum Fase 4**; Fase 0–3 tidak butuh hosting (pakai lokal + GitHub Pages). | SSH, Git deploy, cron, PHP 8.2+, MySQL, SSL gratis; opsi Node.js di masa depan. Detail §17.2. |
| K9 | **Dev lokal: MariaDB 11.8 standalone** (service Windows, versi sama dengan Hostinger) + PHP 8.4 di `C:\php-8.4`; server dijalankan dari terminal (`npm run dev`). XAMPP tidak dipakai (CR-004). Tanpa MCP database. | Laptop = CI = produksi (MariaDB 11.8), tidak perlu start manual, Claude Code akses DB lewat CLI. Detail §17.1. |
| K10 | **Routing model Opus/Sonnet otomatis** lewat konfigurasi `.claude/` (opusplan + subagent + slash command ber-model). Bimo tidak perlu mengganti model manual. | Detail §16.2. |
| K11 | **Langganan, bukan sekali bayar** (CR-006): paket bulanan & tahunan; 100 pelanggan pertama mendapat harga early bird yang **terkunci selama langganan tidak terputus**; perpanjangan manual + pengingat email; setelah masa tenggang konten Full terkunci tetapi progres tetap tersimpan. | Pendapatan berulang untuk hosting & konten baru. QRIS/VA/e-wallet umumnya tidak mendukung auto-debit. Detail §4.2, FR-10, FR-11. |

### 4.2 Harga & langganan (FINAL, CR-006)

Harga **per paket langganan**. Tahunan = **10 × harga bulanan** (diskon 2 bulan).

| Tahap | Bulanan | Tahunan | Syarat |
|---|---|---|---|
| **Early bird** | **Rp50.000** | **Rp500.000** | **100 pelanggan pertama** (pembayaran pertama berstatus `paid`) |
| **Normal** | **Rp100.000** | **Rp1.000.000** | Setelah kuota early bird habis |

Hitungan kasar: biaya gateway QRIS ±0,7% (≈ Rp350–700) atau VA ≈ Rp4.000–4.500 per transaksi; hosting + domain tertutup oleh sebagian kecil pelanggan. Biaya server per user hampir nol karena soal dibuat di browser.

**Aturan teknis early bird & langganan (WAJIB):**

1. Harga dikunci **saat order pertama dibuat**: jika `early_used + pending_early_aktif < early_quota` → harga early bird, selain itu harga normal. Order `pending` kedaluwarsa setelah **60 menit** dan slotnya kembali tersedia. Slot terpakai = langganan early bird yang pembayaran pertamanya `paid`; **perpanjangan tidak memakai slot baru**.
2. Pengecekan kuota dilakukan **di server dalam transaksi DB** (row lock pada counter di tabel `settings`) agar tidak terjual > 100 saat banyak orang bayar bersamaan.
3. Landing page & paywall menampilkan **"Sisa X slot harga early bird"** (dari `/api/settings/public`), lalu otomatis berganti ke harga normal saat habis.
4. Pengguna **kode aktivasi manual** (sebelum Fase 6) TIDAK mengurangi kuota early bird kecuali admin menandainya sebagai penjualan. Kode memberi akses **1 periode** (default 30 hari; `duration_days` diatur admin saat membuat kode).
5. Voucher/referral dihitung dari harga yang berlaku saat itu; harga akhir paket bulanan tidak boleh < `min_price` (tahunan: `min_price × yearly_multiplier`).
6. **Harga terkunci** (`locked_price`) selama langganan **tidak terputus**: perpanjangan sebelum `current_period_end + grace_days` memakai harga terkunci. Jika terputus melewati masa tenggang lalu berlangganan lagi → **harga normal yang berlaku saat itu** (slot early bird tidak kembali).
7. **Perubahan harga di admin** hanya berlaku untuk **order pertama berikutnya** (pelanggan baru atau yang kembali setelah terputus). Pelanggan aktif tetap memakai `locked_price` saat mendaftar.
8. **Perpanjangan manual:** tanpa auto-debit. Sistem mengirim email pengingat `renewal_reminder_days` hari (default 7 dan 1) sebelum `current_period_end`, dan menyediakan tombol "Perpanjang" (order bertipe `renewal`). Perpanjangan menambah periode dari `current_period_end` jika masih aktif.
9. **Setelah masa aktif habis:** masa tenggang `grace_days` (default 3 hari) masih akses penuh. Lewat itu status `expired`: konten Full terkunci, kembali ke Demo; **progres, profil, dan laporan tetap tersimpan** dan langsung berlanjut saat berlangganan lagi. Profil anak melebihi batas Demo (1 profil) hanya disembunyikan, tidak dihapus.
10. **Berhenti berlangganan:** tombol "Batalkan" di menu ortu menghentikan pengingat perpanjangan; akses tetap sampai akhir periode berjalan.
11. Semua angka di tabel `settings`, bisa diubah dari admin: `price_early_monthly = 50000`, `price_normal_monthly = 100000`, `yearly_multiplier = 10`, `early_quota = 100`, `pending_ttl_minutes = 60`, `min_price = 25000`, `grace_days = 3`, `renewal_reminder_days = 7,1`, `activation_default_days = 30`.

**Kebijakan:** Langganan = akses penuh selama periode berbayar aktif, termasuk update konten, maks. 4 profil anak. Refund: **tanpa refund per periode** dengan pengecualian **kegagalan teknis** (sudah bayar tapi akses tidak bisa dibuka). Karena perpanjangan manual, tidak ada penagihan otomatis tanpa persetujuan ortu. Untuk aspek hukum perlindungan konsumen dan aplikasi anak, konsultasikan dengan ahli sebelum Fase 6 selesai.

---

## 5. Scope

### 5.1 Demo vs Full

| Fitur | Demo (gratis selamanya) | Full (langganan) |
|---|---|---|
| Mapel | Math, Global Perspectives, Art & Design | Semua 8 mapel |
| Kelas | 1–6 | 1–6 |
| Isi per mapel | **Hanya Unit 1–2 tiap kelas** (FINAL), unit lain terkunci dan terlihat dengan gembok | Semua unit |
| Mini games | 2 game | Semua game |
| Laporan ortu | Ringkas (3 kekuatan, 3 yang perlu ditingkatkan) | Lengkap per mapel & per skill + riwayat |
| Profil anak | 1 | Maks. 4 |
| Sinkron antar perangkat | Ya (jika login) | Ya |

> Batas demo disimpan di config: `demo.subjects = ["math","gp","art"]`, `demo.unit_limit = 2`. Mini game di demo hanya yang terkait mapel demo (mis. Balon Angka & Pola Batik).

### 5.2 Out of Scope (versi 1)

- Aplikasi native Android/iOS (PWA sudah cukup).
- Live class, chat, forum, atau konten buatan pengguna.
- AI generatif berbayar di runtime.
- Multi-bahasa selain ID/EN.
- Posting otomatis ke platform media sosial di luar Facebook, Instagram, dan TikTok (ketiganya masuk lingkup lewat FR-14 poin 6; platform lain = CR baru).

---

## 6. Kurikulum & Konten

### 6.1 Aturan legal (WAJIB)

- Kurikulum **terinspirasi oleh** struktur Cambridge Primary. **TIDAK BOLEH** memakai logo Cambridge, menyalin teks/soal/buku Cambridge, atau mengklaim "resmi/terakreditasi Cambridge".
- Kalimat yang boleh dipakai di marketing: *"Kurikulum terinspirasi standar internasional (Cambridge Primary)"*. Disclaimer di footer: *"StudyKids tidak berafiliasi dengan Cambridge University Press & Assessment."*
- Semua soal, cerita, gambar adalah **karya orisinal** StudyKids atau aset berlisensi bebas (CC0 / lisensi komersial jelas), dicatat di `docs/ASSET_LICENSES.md`.

### 6.2 Struktur konten

```
Mapel (subject) → Kelas (grade 1–6) → Unit (4–6 per kelas) → Skill (3–6 per unit) → Soal (dari generator)
```

Setiap **skill** punya ID unik, mis. `math.g3.u2.s1` ("Penjumlahan 3 digit dengan menyimpan"). Skill adalah satuan untuk menghitung **mastery** (FR-9).

### 6.3 Strand per mapel (kerangka; isi detail dibuat di Fase 3)

| Mapel | Strand |
|---|---|
| **Math** | Number; Geometry & Measure; Statistics & Probability |
| **English** | Reading; Writing; Speaking & Listening; Vocabulary & Grammar |
| **Science** | Biology; Chemistry; Physics; Earth & Space; Thinking & Working Scientifically |
| **Global Perspectives** | Research; Analysis; Evaluation; Reflection; Collaboration; Communication (tema: lingkungan, budaya, kesehatan, teknologi) |
| **Wellbeing** | Emosi & diri sendiri; Hubungan dengan orang lain; Hidup sehat; Keamanan diri (termasuk aman di internet) |
| **Art & Design** | Warna & bentuk; Menggambar & mewarnai digital; Pola; Apresiasi seni (termasuk seni Indonesia: batik, wayang, dll.) |
| **Music** | Ritme & ketukan; Nada & melodi; Mengenal alat musik; Mendengarkan & apresiasi (termasuk musik daerah) |
| **Computing & Technology** | Computational thinking; Algoritma & urutan (coding blok sederhana); Data; Literasi digital & keamanan online |

**Konteks lokal:** contoh soal SEBAIKNYA memakai konteks Indonesia (Rupiah, nama lokal, makanan, kota) agar relevan, tanpa mengubah kerangka keterampilan.

### 6.4 Format konten (data, bukan kode)

Konten disimpan sebagai **JSON** di `src/content/{subject}/g{grade}/u{unit}.json`, berisi metadata unit, skill, dan **referensi generator + parameter**. Teks dua bahasa selalu disimpan sebagai objek `{ "id": "...", "en": "..." }`.

```json
{
  "id": "math.g3.u2",
  "title": { "id": "Penjumlahan & Pengurangan", "en": "Addition & Subtraction" },
  "skills": [
    {
      "id": "math.g3.u2.s1",
      "title": { "id": "Menjumlah 3 digit (menyimpan)", "en": "3-digit addition with regrouping" },
      "generators": [
        { "type": "arith.add", "params": { "digits": 3, "regroup": true }, "formats": ["mcq", "input", "dragdrop"] }
      ],
      "explain": { "id": "Jumlahkan dari satuan dulu...", "en": "Add the ones first..." },
      "explore": { "tool": "counters", "steps": [{ "id": "Taruh benda...", "en": "Put the objects..." }] }
    }
  ]
}
```

**Kontrak alat Explore (CR-011, CR-012; ADR D-015, perluasan T3.23k):** `tool` ∈ `counters` (benda + kotak sepuluh), `array` (kisi susun), `pattern` (pola Art), **`items`** (alat "coba benda" berbasis data, CR-013; **dipensiunkan di T3.37**, digantikan mainan khusus per skill). Setiap alat = komponen lazy tanpa akses data progres, menerima `params` dan, opsional, **`demonstrate`** = parameter inti satu soal Challenge (`core`) agar alat memperagakan jawaban benar langkah demi langkah (instan bila reduced-motion). Pemetaan generator → alat ditentukan kode (`arith.add/sub` → `counters`, `arith.mul/div` → `array`, `art.pattern` → `pattern`); soal di luar batas alat atau soal bank tidak punya peragaan. **CR-016/CR-017 (v1.24, ADR D-021):** tiap skill menunjuk mainan lewat `explore.toy` (`toyId` unik, registri per mapel-kelas, satu chunk per mainan ≤ ~10 KB gzip, teks ID/EN di JSON); `counters`/`array`/`pattern` tetap sebagai komponen dasar untuk "Tunjukkan"; gagal muat = pesan ramah + tombol ke Challenge.

### 6.5 Jumlah konten minimum untuk launch

- Setiap mapel × kelas: **≥ 4 unit**, setiap unit **≥ 3 skill**, setiap skill **≥ 1 generator** yang mampu menghasilkan **≥ 50 soal unik**.
- Mapel non-eksak (Wellbeing, GP, Art, Music) memakai **bank soal + randomisasi** (acak urutan, acak pilihan, acak gambar/konteks) dengan minimum **20 item dasar per skill**.

---

## 7. Kebutuhan Fungsional (FR)

Format: setiap FR punya **Acceptance Criteria (AC)**. Fitur dianggap selesai hanya jika semua AC lolos dan ada test-nya.

### FR-1 Landing page

- Halaman publik: hero dengan maskot Kiko, keunggulan, daftar mapel, contoh soal yang bisa langsung dicoba, harga (early bird + penghitung sisa slot), FAQ, tombol "Coba Gratis".
- AC: Lighthouse mobile Performance ≥ 90, SEO ≥ 95; teks ID/EN; tombol "Coba Gratis" membawa ke pemilihan kelas dalam ≤ 2 klik; penghitung slot sesuai data server (di mode lokal tampilkan harga dari config).

### FR-2 Akun orang tua & profil anak

- Daftar: nama, email, password (min. 8 karakter). Verifikasi email via link (pakai fungsi `mail()`/SMTP hosting).
- Login, logout, lupa password (link reset berlaku 60 menit).
- Profil anak: nama panggilan, kelas (1–6), avatar (pilih dari 12 avatar orisinal), PIN 4 digit opsional.
- **Parent Gate:** area ortu (laporan, pembelian, pengaturan) dilindungi soal hitungan sederhana untuk dewasa (mis. "ketik hasil 7 × 8") atau password ortu.
- Progress demo tanpa login di-merge ke akun saat daftar.
- AC: anak bisa mulai belajar dalam ≤ 3 tap setelah buka app; data anak tidak berisi email/nomor HP anak; merge progress tidak menduplikasi data.

### FR-3 Pemilihan bahasa

- Toggle ID/EN di header & pengaturan; tersimpan per profil.
- Mode khusus **English subject**: instruksi BOLEH tetap bahasa Indonesia untuk kelas 1–2 (setting ortu).
- AC: tidak ada teks hardcode di komponen; semua lewat `i18n`; test otomatis memastikan setiap key ada di kedua bahasa.

### FR-4 Peta belajar (Learning Map)

- Tampilan peta/jalur per mapel per kelas: unit sebagai "pulau", skill sebagai titik. Status: terkunci / tersedia / bintang 1–3.
- Unit terkunci pada demo menampilkan gembok + CTA "Buka semua materi".
- Mengetuk skill yang terbuka membuka **Explore** skill itu (CR-011, FR-5); **Explore dan Challenge dipindah lewat toggle 🧭 Explore / ⭐ Challenge di bagian atas halaman skill** (CR-013, meniru versi lama; menggantikan tombol "Tantang aku!"). Layar Explore punya kalimat petunjuk + 🔊 dan tombol **"Benda baru 🔄"** (benda/angka acak baru, juga di Math). Tombol periksa di Challenge = **✅ Check hijau besar dengan teks Ink** (kontras ≥ 4,5:1, bukan putih). Pola "mainan dulu, soal kemudian" (CR-012).
- AC: peta tampil < 1 detik setelah navigasi (data lokal); bisa di-scroll lancar 60fps di HP target.

### FR-5 Sesi belajar & engine soal (inti produk)

**Alur sesi:** pilih skill → **Explore** (opsional) → **Challenge** = 8–10 soal → feedback tiap soal → ringkasan (bintang, XP, skill yang naik/turun).

**Explore (CR-011):** mode coba-dulu sebelum Challenge. Anak bebas mencoba **tanpa benar/salah dan tanpa skor**, sambil konsep dijelaskan (teks pendek ID/EN + 🔊, Kiko bereaksi). Dua bentuk:
- **Alat manipulatif (Math `arith.*`, Art `art.pattern`):** benda + kotak sepuluh (tambah/kurang), kisi susun (kali/bagi), dan pola (lanjutkan pola, CR-012). Logika & desain boleh dipindahkan dari "toys" versi lama milik Bimo (`medirty/StudyKids`). Setiap skill (semua mapel) punya **mainan khusus** sendiri (CR-016, ADR D-021) di atas toy kit bersama; alat `items` dipensiunkan. Alat lain versi lama (jam, pecahan, nilai tempat, bentuk, garis bilangan) = Fase 5. Seret **selalu** punya alternatif ketuk (CR-017). **CR-018 (kurangi teks, kelas 1–2):** label nama benda **tidak ditampilkan** (tetap `aria-label` + `title`); ketuk/ambil benda = suara nama benda + efek ketuk; kelas 3+ tetap berlabel. Tata letak Explore atas → bawah: **petunjuk (teks saja, tanpa audio, CR-019) → mainan → penjelasan hasil**. Kalimat hasil hanya memuat yang sudah ditaruh (tidak pernah sisa); kalimat penuh `a + b = total` setelah semua masuk. Target ≥ 48 px, hormati `prefers-reduced-motion`. Benda boleh apel (larangan §9.4 hanya untuk logo & ikon mapel).
- **Coba-coba generik (bank GP & Art, skill tanpa alat):** anak menjawab soal bank, langsung dapat umpan balik + `explain`, boleh ganti soal sesukanya, tanpa tombol Periksa/skor.
- Explore **tidak** mengubah bintang, XP, mastery, streak, `skillHistory`, dan tidak diantrekan ke sinkron. Boleh dilewati (tombol "⭐ Tantang aku!" selalu terlihat). Dari Challenge anak bisa kembali ke Explore.
- Konten: blok `explore` opsional per skill (§6.4). Fase 3 hanya skill demo (unit 1–2); sisanya Fase 5. Setiap alat = chunk lazy terpisah (JS awal tidak naik, §8.1).
- AC: Explore tidak menulis ke Dexie progres; E2E 360 px: peta → Explore → Challenge; axe bersih.

**Format soal (minimal):**

| Kode | Format | Contoh |
|---|---|---|
| `mcq` | Pilihan ganda (teks/gambar) | 3 + 4 = ? |
| `input` | Isian angka/kata (keyboard angka khusus) | Ketik hasilnya |
| `tf` | Benar/Salah | |
| `dragdrop` | Seret ke tempat yang benar | Kelompokkan hewan |
| `match` | Pasangkan | Kata ↔ gambar |
| `order` | Urutkan | Urutkan angka/tahap |
| `tap` | Ketuk gambar yang benar | Ketuk segitiga |
| `listen` | Dengar lalu jawab (TTS) | English listening |
| `draw` | Kanvas mewarnai/menggambar (Art) | Tidak dinilai benar/salah, hanya diselesaikan |

**Aturan variasi (soal tidak monoton):**

1. Setiap soal dibuat oleh **generator** dengan **seeded RNG** (`seed = profileId + skillId + sessionCounter`) sehingga bisa direproduksi untuk debugging.
2. **Anti-repeat:** soal dengan *fingerprint* sama tidak boleh muncul lagi dalam 5 sesi terakhir skill itu (fingerprint = hash dari parameter inti).
3. Dalam satu sesi, format soal dirotasi (maks. 3 soal berurutan dengan format sama).
4. Pilihan jawaban MCQ diacak; distraktor dibuat dari **kesalahan umum** (mis. lupa menyimpan), bukan angka acak.
5. **Adaptif:** 2 benar berturut-turut → tingkat naik; 2 salah berturut-turut → tingkat turun + tampilkan petunjuk.
6. **Spaced repetition ringan:** 20% soal tiap sesi diambil dari skill lama yang mastery-nya menurun.

**Feedback:**

- Benar: animasi + suara singkat (chime) + XP; confetti di akhir sesi.
- Salah (nada lembut, CR-012): tanpa kata "Salah!" atau silang merah besar. Jawaban pertama salah → **petunjuk** (`hint ?? explain`) + boleh **coba sekali lagi**. **Hanya jawaban pertama yang dihitung** untuk mastery, bintang, XP, adaptif, dan anti-repeat (ADR D-016); jawaban kedua tidak disimpan. Tanpa coba lagi untuk `tf`, pilihan ganda 2 opsi, `draw`, dan mini game. Setelah coba lagi masih salah: tunjukkan jawaban benar + **penjelasan singkat** + tombol "dengarkan".
- **Ringkasan sesi:** tiap soal yang salah di jawaban pertama dijelaskan *kenapa* dan *bagaimana* (bisa dibacakan); bila soal punya peragaan alat (§6.4), tombol **"Tunjukkan"** membuat alat memperagakan jawaban benar.
- Suara efek & confetti: Web Audio sintesis / kode sendiri, tanpa aset berlisensi; mengikuti `prefers-reduced-motion` (confetti).
- Tidak ada hukuman/nyawa habis yang membuat anak frustrasi.

AC:
- Unit test: setiap generator menghasilkan ≥ 50 soal unik dari 1.000 percobaan, semua jawaban terverifikasi benar oleh fungsi validator.
- Seed sama → soal sama (deterministik).
- Sesi tetap berjalan saat offline; hasil disinkronkan saat online.
- Coba lagi tidak menambah event: 1 soal = tepat 1 `ProgressEvent` (unit test + E2E Dexie).

### FR-6 Mini games

- Mini game = cara lain berlatih skill (bukan game kosong). Durasi 60–120 detik.
- Minimal 6 game untuk launch, contoh:
  1. **Balon Angka** (Math) — pecahkan balon dengan jawaban benar.
  2. **Kereta Kata** (English) — susun huruf/kata.
  3. **Lab Mini** (Science) — kelompokkan benda (padat/cair/gas).
  4. **Keliling Dunia** (GP) — cocokkan budaya/tempat.
  5. **Pola Batik** (Art) — lanjutkan pola.
  6. **Tepuk Ritme** (Music) — ulangi pola ketukan.
  7. **Robot Jalan** (Computing) — susun perintah panah untuk menggerakkan robot.
- Dibangun dengan **DOM/CSS + Canvas ringan**, tanpa game engine berat. Setiap game di-*lazy load* (chunk terpisah, ≤ 60 KB gzip per game).
- AC: 60fps di HP target; bisa di-pause; skor masuk ke XP & mastery skill terkait.

### FR-7 Gamifikasi

- XP, level profil, bintang per skill, **streak harian** (dengan 1 "hari libur" gratis per minggu agar tidak menekan), lencana (mis. "10 hari berturut-turut", "Master Pecahan").
- Avatar bisa dihias dengan item yang dibuka dari XP (item kosmetik saja).
- AC: tidak ada mekanik yang membuat anak merasa gagal (tidak ada "streak hilang" dengan pesan negatif).

### FR-8 Speech (suara perangkat)

- **Text-to-Speech:** `window.speechSynthesis`. Tombol 🔊 pada setiap soal dan instruksi di luar Explore; **petunjuk Explore = teks saja, tanpa tombol 🔊 dan tanpa baca otomatis (CR-019)** (wajib untuk kelas 1–2, otomatis dibacakan jika setting aktif). **Default setting baca otomatis (CR-012): aktif untuk kelas 1–2** (soal & langkah Explore dibacakan sambil kata yang sedang dibaca disorot bila perangkat mengirim event `boundary`; bila tidak, tanpa sorot), **nonaktif untuk kelas 3+** (hanya saat 🔊 diketuk). Pilih suara `id-ID` atau `en-US/en-GB` sesuai bahasa. **Antrian & prioritas (CR-018):** satu kanal suara dengan prioritas instruksi > kalimat hasil > nama benda; instruksi soal dibaca sekali saat layar masuk (bukan petunjuk Explore, CR-019); nama benda tidak memotong instruksi/hasil yang sedang dibaca; ketukan beruntun tidak memotong kalimat hasil.
- **Speech Recognition (opsional, progressive enhancement):** untuk latihan pengucapan English jika browser mendukung `SpeechRecognition`. Jika tidak didukung, fitur disembunyikan—bukan error.
- **Mesin on-device (CR-014, Fase 5):** `speech.ts` memilih mesin: Kokoro-82M untuk English; arboTTS untuk Indonesia **hanya jika lolos gate** (lisensi bobot tertulis & boleh komersial, kualitas didengar Bimo, latensi wajar di HP kelas bawah) — gagal → Indonesia tetap Web Speech. Model berjalan di Web Worker, **bukan bagian JS awal** (§8.1), diunduh lazy dan di-cache PWA. **Unduhan lewat Wi-Fi otomatis; di data seluler wajib konfirmasi orang tua/pengguna** (tampilkan ukuran). Selama model belum siap, gagal, atau perangkat lemah → Web Speech. Sorot kata hanya bila mesin memberi timing.
- AC: jika suara bahasa tertentu tidak tersedia di perangkat, tampilkan pesan ramah & fallback ke suara default; **teks soal tidak pernah dikirim ke jaringan**; satu-satunya request jaringan terkait suara adalah unduhan berkas model (sekali, lalu cache).

### FR-9 Laporan keunggulan & area perbaikan

- **Mastery per skill** (0–100) dihitung dengan rata-rata tertimbang hasil terbaru (jawaban baru bobot lebih besar; decay jika lama tidak latihan).
- **Keunggulan:** 3 skill/strand dengan mastery tertinggi (min. 10 soal dikerjakan).
- **Perlu ditingkatkan:** 3 skill dengan mastery terendah + **rekomendasi aksi** (tombol "Latih sekarang" langsung ke skill itu).
- Laporan untuk anak: bahasa positif ("Kamu jago di… Ayo latih…").
- Laporan untuk ortu (di balik Parent Gate): grafik mingguan, waktu belajar, mapel terkuat/terlemah, riwayat 30 hari. Full: per mapel & per skill.
- AC: rumus mastery terdokumentasi & di-unit-test; laporan tidak menampilkan kesimpulan jika data < 10 soal ("Data belum cukup").

### FR-10 Paywall & unlock

- Konten Full terkunci untuk akun tanpa `entitlement` **yang masih aktif** (`expires_at` belum lewat + masa tenggang, §4.2).
- Sebelum Fase 6: ortu memasukkan **kode aktivasi** (format `SK-XXXX-XXXX`, sekali pakai, memberi `duration_days`) yang dibuat admin; untuk memperpanjang, ortu memasukkan kode baru.
- Menu ortu menampilkan status langganan (paket, tanggal berakhir, tombol Perpanjang/Batalkan).
- Setelah Fase 6: tombol "Langganan" (pilih bulanan/tahunan) → payment gateway → webhook → entitlement aktif sampai `current_period_end`.
- AC: pengecekan entitlement dilakukan **di server** untuk data yang disinkronkan; konten Full di frontend di-*bundle* terpisah dan hanya diunduh setelah entitlement terverifikasi (token bertanda tangan **dengan masa berlaku**; konten Full di cache perangkat dikunci lagi saat online setelah masa aktif + masa tenggang lewat).

### FR-11 Pembayaran (Fase 6 — terakhir)

- **Rekomendasi gateway:** **Midtrans Snap** (bisa daftar sebagai **individu dengan KTP**; mendukung QRIS, GoPay, ShopeePay, VA bank). Alternatif: **Mayar.id** atau **Tripay** jika verifikasi Midtrans lama.
- Kode integrasi dibuat di balik interface `PaymentProvider` agar gateway bisa diganti tanpa ubah logika lain.
- Alur: buat order (`type` = `initial`/`renewal`, status `pending`, harga sesuai §4.2) → Snap token → bayar → **webhook** (verifikasi signature) → status `paid` → langganan dibuat/diperpanjang & entitlement aktif → email kuitansi.
- **Cron harian:** tandai langganan `past_due`/`expired`, kirim email pengingat perpanjangan (§4.2 no. 8); berjalan bersama cron kedaluwarsa order.
- Order `pending` > 60 menit otomatis `expired` (cron tiap 5 menit + pengecekan saat order baru dibuat).
- Idempotensi: webhook yang sama datang 2× tidak membuat entitlement/penjualan ganda.
- Panduan daftar gateway ditulis di `docs/PAYMENT_SETUP.md` (langkah demi langkah untuk Bimo) pada awal Fase 6.
- AC: diuji penuh di **sandbox**; skenario sukses, gagal, kedaluwarsa, webhook ganda, webhook palsu (signature salah), **perpanjangan tepat waktu, perpanjangan saat masa tenggang, perpanjangan setelah terputus (harga normal), pembatalan** semuanya ter-test.

### FR-12 Kritik & saran

- Form sederhana (rating 1–5 bintang + teks + kategori: bug / konten / ide / lainnya). Bisa dari menu ortu & setelah 5 sesi pertama (sekali, bisa ditutup).
- Rate limit: maks. 5 kiriman per akun per hari.
- AC: masuk ke admin dengan status `baru / dibaca / ditindaklanjuti`.

### FR-13 Admin panel (`/admin`)

Login admin terpisah (password kuat + 2FA TOTP). Halaman:

1. **Dashboard:** total pengguna (ortu & profil anak), DAU/WAU, sesi hari ini, konversi demo→full, total langganan baru & perpanjangan, **total penjualan (Rp)** hari ini/bulan ini/semua, grafik 30 hari.
2. **Penjualan/Finance:** daftar order (filter status/tanggal/tipe), total kotor, perkiraan fee gateway, total bersih, export CSV; **pelanggan aktif, MRR, churn bulanan, langganan yang berakhir 7 hari ke depan**.
3. **Pengguna:** cari akun, lihat status langganan/entitlement, buat/cabut kode aktivasi (+ durasi), reset akses (untuk support).
4. **Konten analytics:** skill dengan tingkat salah tertinggi (indikasi soal sulit/bug), mapel terpopuler.
5. **Kritik & saran:** list, filter, ubah status.
6. **Pengaturan:** harga bulanan early bird & normal (tahunan dihitung dari pengali), kuota early bird (tampilkan "terjual X/100"), masa tenggang, jadwal pengingat, teks banner pengumuman.
7. **Marketing tools** (FR-14).

AC: semua angka finance dihitung dari tabel `orders` berstatus `paid` (bukan disimpan manual); halaman admin tidak ikut di bundle aplikasi anak.

### FR-14 Automatic Marketing Tools (sederhana, tepat sasaran)

Target audiens: **orang tua 28–45 th** di Instagram, TikTok, Facebook, WhatsApp.

1. **Generator konten otomatis (templat sebagai dasar, AI sebagai pemanis opsional — CR-021; tanpa API berbayar):**
   - Kalender konten 30 hari otomatis dengan tema bergilir: tips belajar, contoh soal seru ("Anak kelas 3 bisa jawab ini?"), fakta sains, testimoni (hanya dari feedback asli yang disetujui), promo. Maskot **Kiko** jadi "wajah" setiap post.
   - **Template urgensi early bird** otomatis memakai angka asli ("Tinggal 23 slot harga early bird Rp50.000/bulan!"); otomatis berhenti dipakai saat kuota habis.
   - Caption otomatis per platform (panjang & hashtag berbeda untuk IG/TikTok/FB/WA) dalam ID/EN.
   - **Gambar post otomatis** (1080×1080 & 1080×1920) dirender dengan Canvas dari template brand + **soal acak dari generator** atau **statistik nyata** ("12.000 soal dikerjakan minggu ini"). Tombol unduh PNG.
2. **Link tracking (UTM builder):** buat link dengan `utm_source/medium/campaign`; dashboard menampilkan kunjungan, daftar, dan langganan per kampanye.
3. **Kode referral & voucher:** setiap ortu pelanggan dapat kode referral (mis. diskon Rp10.000 untuk teman); admin bisa buat voucher dengan kuota & tanggal kedaluwarsa.
4. **Share card anak:** setelah dapat lencana, ortu bisa share kartu pencapaian (tanpa nama lengkap/foto anak) yang berisi link referral.
5. **Pengingat jadwal posting:** daftar "hari ini posting apa" di dashboard admin (untuk item yang tidak diposting otomatis, mis. WhatsApp atau item menunggu persetujuan).
6. **Auto-posting (CR-009, desain: `docs/superpowers/specs/2026-11-27-auto-posting-design.md`):**
   - Admin menghubungkan akun Instagram, Facebook, lalu TikTok; tiap item kalender dipilihkan jenis (story/post/reel) dan platform tujuan. Cron memposting saat jadwal tiba; hasil sukses/gagal tampil di dashboard.
   - Satu adapter per platform dengan antarmuka sama (`SocialPublisher`); platform baru = adapter baru. Prioritas: Instagram + Facebook (Meta Graph API), TikTok menyusul (audit TikTok boleh lama; sebelum lolos, post TikTok private).
   - **Persetujuan:** brand awareness, tips, fakta, soal seru terbit otomatis (tag template `auto`). Voucher, promo, angka kuota, harga, dan testimoni wajib disetujui admin dulu (tag `required`, status `pending_approval`).
   - **Angka kuota/harga hanya di caption** (placeholder diisi server saat kirim), tidak dicetak di gambar. Jika slot early bird sudah 0 saat jadwal tiba, item promo/kuota dibatalkan otomatis; jika harga berubah sejak disetujui, item kembali ke `pending_approval`. Item promo/kuota baru aktif setelah penghitung kuota ada (Fase 6).
   - Item otomatis hanya dari template dan generator (tanpa teks pengguna); share card anak (poin 4) tidak pernah masuk antrean. Token akun disimpan terenkripsi, kunci di `.env` luar folder publik.
7. **Penulis AI sebagai pemanis (CR-021):**
   - Templat tetap kerangka dan fallback. AI (endpoint kompatibel OpenAI, direncanakan gateway OmniRoute; `ext-curl`, tanpa dependency baru) hanya menulis ulang kalimat di dalam kerangka templat untuk tema tips, fakta, dan soal seru. AI **hanya menulis draf**; keputusan jadwal/tema dari kalender berbasis aturan, pengiriman oleh cron + adapter (poin 6). Bukan agent otonom.
   - Yang dikirim ke AI hanya tema, gaya brand, dan contoh soal generator. **Tidak pernah** data anak/orang tua, feedback, testimoni, harga, atau angka kuota (angka tetap placeholder yang diisi server). Gambar tetap templat Canvas + Kiko; AI pembuat gambar tidak dipakai.
   - Keluaran AI divalidasi (panjang per platform, kata terlarang termasuk klaim afiliasi Cambridge, tanpa angka harga/kuota). Gagal/AI mati/kuota habis → pakai teks templat. Kolom `social_posts.source` = `template|ai`; saklar `settings` `marketing.ai_enabled`.
   - **Semua teks AI wajib disetujui admin** (`pending_approval`) selama masa percobaan. Pelonggaran tema aman (tips/fakta) boleh terbit otomatis hanya lewat keputusan Bimo setelah beberapa minggu hasil konsisten; voucher, promo, harga, kuota, dan testimoni tetap selalu `required`.
   - Alamat/key AI hanya di `.env`/GitHub Secrets. Tempat menjalankan OmniRoute (VPS, paket Node, atau laptop) diputuskan di spike awal Fase 5 beserta uji mutu bahasa Indonesia.

AC: konten yang dihasilkan tidak memuat data pribadi anak; teks AI tidak lolos ke antrean tanpa validator dan persetujuan, dan kegagalan AI selalu jatuh ke templat; setiap link UTM tercatat dan bisa diatribusikan ke order; item `required` tidak pernah terkirim tanpa persetujuan; dua proses cron tidak pernah memposting baris yang sama; token tidak pernah muncul di respons API atau log.

---

## 8. Kebutuhan Non-Fungsional (NFR)

### 8.1 Performance budget (HARUS dipenuhi, dicek di CI)

| Metrik | Batas |
|---|---|
| JS awal (gzip) | ≤ 120 KB |
| CSS awal (gzip) | ≤ 25 KB |
| Per mini game chunk (gzip) | ≤ 60 KB |
| Per file konten JSON unit (gzip) | ≤ 15 KB |
| Gambar | WebP/SVG, ≤ 50 KB per gambar, lazy load |
| LCP (Moto G Power, Slow 4G) | < 2,5 s |
| INP | < 200 ms |
| CLS | < 0,1 |
| Lighthouse mobile Performance | ≥ 90 |
| Respons API (p95) | < 300 ms |

Font: maksimal 2 keluarga font, self-hosted, `font-display: swap`, subset Latin.

### 8.2 Offline & PWA

- Installable (manifest + ikon). Service worker meng-cache shell app + konten yang sudah dibuka.
- Progress disimpan di IndexedDB lalu disinkronkan (antrian event) saat online.
- Update app: service worker menampilkan "Versi baru tersedia — muat ulang" (tidak memaksa di tengah sesi).

### 8.3 Keamanan

- Password: `password_hash()` (bcrypt/argon2). Session via cookie `HttpOnly; Secure; SameSite=Lax`.
- Semua query pakai **prepared statements (PDO)**. Tidak ada SQL string concatenation.
- CSRF token untuk request yang mengubah data. Rate limiting login (5 gagal → tunggu 15 menit).
- Validasi input di server untuk semua endpoint. Output di-escape.
- Secret (DB, gateway key) hanya di `.env` di luar `public_html`; **TIDAK BOLEH** di-commit.
- Header keamanan: CSP, HSTS, X-Content-Type-Options, Referrer-Policy.

### 8.4 Privasi anak (penting)

- Data anak minimal: nama panggilan, kelas, avatar, progress. **Tanpa** foto, email, nomor HP, lokasi anak.
- Tidak ada pelacak pihak ketiga (tanpa Google Analytics/Facebook Pixel di area anak). Analytics dibuat sendiri (first-party, anonim).
- Kebijakan privasi & syarat layanan (ID/EN) tersedia sebelum launch, mengacu pada UU PDP Indonesia (UU 27/2022). Ortu bisa **hapus akun & semua data** dari pengaturan.

### 8.5 Aksesibilitas

- Target WCAG 2.1 AA: kontras ≥ 4.5:1, target sentuh ≥ 48×48 px, fokus keyboard terlihat, `alt` pada gambar, tidak mengandalkan warna saja (✓/✗ + warna).
- Opsi "kurangi animasi" mengikuti `prefers-reduced-motion`.

### 8.6 Kompatibilitas

- Chrome Android 100+, Safari iOS 15+, Chrome/Edge/Firefox desktop versi terbaru − 2.

---

## 9. UI/UX, Brand & Logo

### 9.1 Prinsip UX

1. **Satu layar = satu tugas.** Tombol aksi utama besar di bawah (jangkauan jempol).
2. **Kelas 1–2:** minim teks, ikon + suara. **Kelas 5–6:** tampilan lebih "dewasa" (jangan kekanak-kanakan).
3. Feedback < 100 ms untuk setiap tap.
4. Bahasa positif & menyemangati; tidak ada kata "salah besar/gagal".
5. Maks. 3 level navigasi: Beranda → Mapel/Peta → Sesi.
6. **Ceria penuh warna (CR-008).** Mapel dikenali dari ilustrasi/ikon besar dan warna penuh, bukan hanya teks atau garis tipis. Kiko hadir di Beranda dan bereaksi saat disentuh. Keceriaan diturunkan per band kelas lewat `data-grade-band` (kelas 5–6: ilustrasi lebih kecil, warna lebih kalem). Ikon mapel mengikuti larangan visual §9.4 (tanpa buku, pensil, huruf ABC, bola lampu, apel, dst.). Di kelas 1–2, mengetuk ubin mapel membacakan namanya (Web Speech, progressive enhancement). Animasi mengikuti `prefers-reduced-motion`. Landing: hanya hero dan ubin mapel yang ceria; harga/FAQ tetap tenang.
7. **Mainan dulu, soal kemudian (CR-012).** Rasa mengikuti versi lama (`medirty/StudyKids`): setiap skill dibuka lewat alat yang bisa dipegang (Explore), lalu Challenge; kartu bulat, tombol 3D yang tertekan, tulisan seminimal mungkin dengan ikon besar + 🔊, Kiko bereaksi, umpan balik lembut. Header dan Landing yang sekarang tidak diubah. **Anti-sasaran:** terasa seperti lembar kerja/kuis pilihan ganda yang membosankan; anak kecil tidak bisa memakai sendiri karena terlalu banyak tulisan; umpan balik yang membuat kecil hati.
8. **Kotak rapi & ikon seragam (CR-015).** Kotak berisi teks dalam satu baris grid selalu sama tinggi (tidak mengikuti panjang teks) di semua viewport. Status terkunci = tampilan keabu-abuan + gembok kecil, **tanpa tulisan** "Gratis/Terkunci" (teks hanya untuk pembaca layar); label "Gratis" dihapus. Ikon UI **dan ikon topik skill** memakai SVG Font Awesome Free (CC BY 4.0, atribusi wajib; per-ikon, tanpa webfont); **setiap skill punya ikon berbeda**. Ilustrasi mapel (CR-008) dan benda di alat Explore tetap. Grid Peta untuk 3–4 skill tidak boleh menyisakan ubin yatim. harness2 ditolak (bukan bagian produk).
9. **Etalase Landing & mainan seru (CR-016).** Di Landing, 8 mapel hanyalah etalase: tidak bisa diketuk, **tanpa grayout dan tanpa gembok** (catatan "Demo gratis … unit 1–2" tetap); aturan grayout + gembok (poin 8) hanya untuk Beranda/Peta. Kotak sama tinggi berlaku juga di Landing, Explore, dan Challenge. **Setiap skill punya Explore berupa mainan khusus yang berbeda** (bergerak, bisa diseret atau diketuk, tanda hasil, bunyi lembut, confetti saat semua dicoba), mengacu mainan Science versi lama, untuk **semua mapel**; Challenge juga visual dan hidup (gambar soal, jawaban bergambar, umpan balik beranimasi). Alat `items` data-driven (D-018 b) digantikan. Ilustrasi dan bunyi buatan sendiri; tetap tanpa teks/soal/aset Cambridge.

### 9.2 Design system (token)

| Token | Nilai |
|---|---|
| Brand / Primary ("Kiko Orange") | `#FF6B3D` — teks di atasnya pakai Ink (bukan putih) agar kontras AA |
| Ink (teks & elemen gelap) | `#1B1340` |
| Sunny (bintang, highlight) | `#FFC93C` |
| Teal (aksen) | `#2EC4B6` |
| Bubblegum (aksen lembut) | `#FF9EC4` |
| Success | `#22A55B` |
| Error (lembut, selalu disertai ikon) | `#D93A4A` |
| Background | `#FFFDF7` (krem netral; CR-010, sebelumnya `#FFF8F2`) |
| Titik latar (`--color-bg-dot`) | `#E8DEC8` — dekoratif, bukan teks |
| Warna per mapel | Math `#2459D6`, English `#7C3AED`, Science `#22A55B`, GP `#0EA5E9`, Wellbeing `#EC4899`, Art `#FF8A1F`, Music `#F43F5E`, Computing `#14B8A6` |
| Radius | 12 / 20 / 999 px |
| Font | **Fredoka** (judul, keputusan Bimo 1 Des 2026, CR-012; OFL, self-hosted, ganti Baloo 2), **Nunito** (teks). Wordmark logo tetap outline Baloo 2 (B10, tidak berubah). Satu font judul saja di app |
| Spacing | skala 4 px (4, 8, 12, 16, 24, 32, 48) |

Token disimpan di `src/styles/tokens.css` sebagai CSS variables. **TIDAK BOLEH** ada warna/hex hardcode di komponen.

**Latar bertitik (CR-010):** seluruh layar, termasuk soal dan feedback, memakai `background-image: radial-gradient(var(--color-bg-dot) 1.5px, transparent 1.5px)` ukuran `24px 24px` di atas `--color-bg` (referensi Bimo). Sama di semua kelas (tanpa pengecualian band 5–6). Kartu/panel (soal, jawaban, keypad) tetap solid di atas titik-titik; tidak dipakai di bawah overlay `Modal`. Titik bukan pembawa informasi dan tidak masuk hitungan kontras teks, tetapi pasangan teks/`--color-bg` baru tetap dicek di `contrast.test.ts`.

**Token turunan (CR-008):** tint per mapel dan **warna teks per mapel** di atas ubin penuh (putih untuk Math/English; Ink untuk mapel lain, sesuai hasil hitung kontras AA 4,5:1). Teks sekunder di atas ubin/latar berwarna tidak memakai `--color-ink-soft` bila kontrasnya < 4,5:1. Ilustrasi sebagai penanda utama wajib ≥ 3:1 terhadap warna ubin (WCAG 1.4.11). `contrast.test.ts` diperluas ke token ini. Token yang sudah ada tidak diubah. Ilustrasi dimuat via `?url`/sprite (bukan inline) agar JS awal tetap ≤ 120 KB.

### 9.3 Layar utama (wajib di-mockup di Fase 1)

1. Landing page (mobile & desktop)
2. Pilih kelas / pilih profil anak
3. Beranda anak (mapel, streak, lanjutkan belajar)
4. Peta belajar mapel
5. Layar soal (tiap format soal) + **layar Explore** (CR-011: alat manipulatif Math, alat pola Art, mainan khusus per skill (CR-016/CR-017, toy kit bersama) + Challenge visual; CR-012/CR-013: mockup v3, toggle Explore/Challenge, kerangka sama dengan versi lama)
6. Feedback benar / salah (CR-012: petunjuk + coba sekali lagi)
7. Ringkasan sesi (CR-012: penjelasan tiap soal salah + "Tunjukkan")
8. Mini game (1 contoh)
9. Laporan anak & laporan ortu
10. Parent Gate, paywall/unlock, form kritik & saran
11. Admin: dashboard, penjualan, marketing tools

### 9.4 Logo

**Brief (v1.1):** sederhana, kuat, mudah diingat, **tidak kaku, tidak terlihat "sekolah/edukasi", lebih ke fun** (rasa mainan/game, bukan buku pelajaran). Terbaca di 32 px (favicon), bekerja satu warna.

**Larangan visual logo:** buku, toga, pensil, papan tulis, apel, huruf ABC, bola lampu. Ikon-ikon itu terlalu "sekolah".

**Konsep terpilih:** maskot **Kiko**, blob jelly oranye yang sedikit miring (terasa memantul), mata besar mengilap, dan senyum lebar, ditambah percikan bintang kuning & titik teal. Wordmark "study" (Ink) + "kids" (oranye) dengan "kids" sedikit miring ke atas, seolah melompat.

- File konsep: `docs/brand/logo-concept-v2.svg` (konsep v1 dengan buku tidak dipakai lagi).
- Kiko punya 4 ekspresi untuk app: senang (benar), semangat (salah/coba lagi), kaget (lencana baru), tidur (lama tidak belajar). Dibuat di Fase 1 sebagai SVG.
- Di Fase 1, Claude Code membuat versi final: ikon Kiko saja (favicon, PWA 192/512, maskable), horizontal, versi satu warna/putih, dan **wordmark diubah ke path** (tidak bergantung font).
- AC: ikon tetap dikenali di 32×32 px; Bimo menyetujui sebelum Fase 2.

---

## 10. Tech Stack & Arsitektur

### 10.1 Stack (final)

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | **Svelte 5 + Vite + TypeScript** (SPA) | Bundle sangat kecil & cepat, cocok HP low-end. |
| Routing | `svelte-spa-router` (hash/history) | Ringan, jalan di hosting statis & GitHub Pages. |
| Styling | CSS biasa + CSS variables (tanpa framework CSS berat) | Kontrol penuh atas ukuran CSS. |
| Penyimpanan lokal | **IndexedDB via Dexie.js** | Progress offline & antrian sinkron. |
| PWA | `vite-plugin-pwa` (Workbox) | Offline + installable. |
| Grafik (admin & laporan ortu) | **uPlot** (lazy load) | Sangat ringan. |
| Efek | `canvas-confetti` | Ringan. |
| Backend | **PHP 8.4 + Slim 4** (micro-framework); kode tidak boleh memakai fitur khusus 8.3/8.4 agar tetap jalan di 8.2 | Didukung semua shared hosting Indonesia. PHP 8.2 berhenti mendapat patch keamanan akhir Des 2026, sebelum launch, jadi dev & produksi memakai 8.4. |
| Database | **MariaDB 11.8** (bawaan Hostinger; lokal & CI memakai versi yang sama) | Gratis termasuk paket hosting. Koneksi mengatur charset/collation/sql_mode/zona waktu sendiri agar perilaku sama di semua server. |
| Migrasi DB | **Phinx** | Skema versi-terkontrol. |
| Email | PHPMailer + SMTP email hosting | Gratis dari hosting. |
| Testing FE | **Vitest** (unit) + **Playwright** (E2E, mobile viewport) | |
| Testing BE | **PHPUnit** | |
| Lint/format | ESLint + Prettier + svelte-check; PHP-CS-Fixer + PHPStan level 6 | Kode rapi & konsisten. |
| CI/CD | **GitHub Actions** | Test otomatis + deploy. |

> **Kenapa bukan Node.js backend?** Node.js di Hostinger hanya tersedia di paket tertentu (Business/Cloud) dan belum tentu di IDwebhost. PHP + MySQL dijamin jalan di paket termurah sekalipun, sehingga tidak perlu biaya tambahan.

### 10.2 Arsitektur

```
[Browser / PWA]
  ├─ App anak (Svelte SPA)  ──┐
  │    ├─ Engine soal & generator (jalan 100% di browser)
  │    ├─ Mini games (lazy chunks)
  │    └─ IndexedDB (progress + antrian event)
  ├─ Area ortu (di balik Parent Gate)
  └─ Admin (bundle terpisah, /admin)
             │  HTTPS JSON (REST)
             ▼
[Shared hosting: public_html]
  ├─ /            → file statis hasil build (index.html, assets)
  ├─ /api/*       → PHP Slim (index.php)  ──► MySQL/MariaDB
  └─ webhook pembayaran → /api/payments/webhook
```

**Prinsip:**

- **Logika soal di klien**, server hanya menyimpan hasil (event) → server ringan & murah.
- **Server adalah sumber kebenaran** untuk akun, entitlement, order, dan agregat analytics.
- **Mode lokal (`VITE_API_MODE=local`)**: app demo bisa jalan tanpa backend (data di IndexedDB) → bisa di-deploy ke **GitHub Pages** untuk testing.

---

## 11. Struktur Folder

```
studykidsapp/                   # root repo github.com/medirty/studykidsapp
├─ CLAUDE.md                    # aturan untuk Claude Code (ringkas, rujuk PRD)
├─ PRD.md                       # dokumen ini
├─ .claude/
│  ├─ settings.json             # model: opusplan, permissions.deny
│  ├─ agents/                   # architect (opus), reviewer (opus), implementer (sonnet), tester (sonnet)
│  └─ commands/                 # next, plan-phase, fix, gate, cr
├─ README.md
├─ .env.example
├─ .github/workflows/
│  ├─ ci.yml                    # lint, typecheck, test, bundle-size, lighthouse
│  ├─ deploy-pages.yml          # demo ke GitHub Pages (mode lokal)
│  └─ deploy-hosting.yml        # deploy ke hosting (manual trigger / tag)
├─ docs/
│  ├─ PROGRESS.md               # status fase & task (WAJIB di-update tiap akhir sesi)
│  ├─ DECISIONS.md              # log keputusan (ADR singkat)
│  ├─ CHANGELOG.md
│  ├─ CHANGE_REQUESTS.md        # permintaan perubahan PRD (lihat §18)
│  ├─ ASSET_LICENSES.md
│  ├─ PAYMENT_SETUP.md          # dibuat di Fase 6
│  ├─ DEPLOY.md
│  ├─ brand/                    # logo, ikon
│  └─ mockups/                  # mockup HTML Fase 1
├─ frontend/
│  ├─ index.html
│  ├─ vite.config.ts
│  ├─ src/
│  │  ├─ main.ts
│  │  ├─ App.svelte
│  │  ├─ brand.config.ts        # nama, tagline, warna brand (ganti nama = ganti file ini)
│  │  ├─ routes/                # halaman: landing, home, map, session, report, parent, ...
│  │  ├─ components/
│  │  │  ├─ ui/                 # Button, Card, Modal, ProgressBar, Avatar, ...
│  │  │  └─ question/           # Mcq, Input, DragDrop, Match, Order, Tap, Listen, Draw
│  │  ├─ engine/
│  │  │  ├─ rng.ts              # seeded RNG
│  │  │  ├─ session.ts          # alur sesi, adaptif, anti-repeat
│  │  │  ├─ mastery.ts          # rumus mastery
│  │  │  └─ generators/         # math/, english/, science/, ... (1 file per tipe generator)
│  │  ├─ games/                 # 1 folder per mini game (lazy loaded)
│  │  ├─ content/               # JSON konten per mapel/kelas/unit
│  │  ├─ i18n/                  # id.json, en.json, index.ts
│  │  ├─ stores/                # Svelte stores (profile, settings, entitlement)
│  │  ├─ services/
│  │  │  ├─ api.ts              # client API (+ adapter mode lokal)
│  │  │  ├─ db.ts               # Dexie
│  │  │  ├─ sync.ts             # antrian event & sinkron
│  │  │  └─ speech.ts           # pemilih mesin suara: Web Speech (baseline) + Kokoro/arboTTS lazy (CR-014)
│  │  ├─ styles/                # tokens.css, base.css
│  │  └─ lib/                   # util murni (tanpa side effect)
│  ├─ admin/                    # entry terpisah untuk /admin
│  ├─ public/                   # ikon PWA, font, gambar
│  └─ tests/
│     ├─ unit/
│     └─ e2e/
├─ backend/
│  ├─ public/index.php          # entry Slim (di-deploy ke public_html/api)
│  ├─ src/
│  │  ├─ Routes/
│  │  ├─ Controllers/
│  │  ├─ Services/              # AuthService, EntitlementService, AnalyticsService, ...
│  │  ├─ Payments/              # PaymentProvider interface + MidtransProvider
│  │  ├─ Repositories/          # akses DB (PDO)
│  │  ├─ Middleware/            # auth, csrf, rate-limit, admin
│  │  └─ Support/
│  ├─ db/migrations/            # Phinx
│  ├─ db/seeds/
│  ├─ tests/
│  └─ composer.json
└─ scripts/                     # build-deploy, check-bundle-size, generate-content-report
```

---

## 12. Data Model & Pengolahan Data

### 12.1 Tabel MySQL (inti)

| Tabel | Kolom penting |
|---|---|
| `parents` | id, name, email (unique), password_hash, email_verified_at, locale, referral_code, created_at |
| `children` | id, parent_id (FK), nickname, grade (1–6), avatar_id, pin_hash (nullable), locale, xp, level, created_at |
| `entitlements` | id, parent_id, plan (`full`), source (`payment`/`code`/`admin`), order_id (nullable), granted_at, **expires_at**, revoked_at |
| `subscriptions` | id, parent_id (unique), period (`monthly`/`yearly`), status (`active`/`past_due`/`expired`/`canceled`), locked_price, is_early_bird, current_period_end, canceled_at, created_at |
| `activation_codes` | id, code (unique), **duration_days**, created_by, used_by_parent_id, used_at, expires_at |
| `orders` | id, parent_id, order_code (unique), **type** (`initial`/`renewal`), **period** (`monthly`/`yearly`), amount, voucher_id, status (`pending/paid/failed/expired`), provider, provider_ref, fee_estimate, utm_campaign, paid_at, created_at |
| `payment_events` | id, order_id, provider_event_id (unique, untuk idempotensi), payload_json, received_at |
| `progress_events` | id, child_id, skill_id, correct (bool), format, difficulty, duration_ms, client_event_id (unique), created_at |
| `skill_mastery` | child_id, skill_id, mastery (0–100), attempts, last_practiced_at (PK: child_id+skill_id) |
| `badges` | child_id, badge_id, earned_at |
| `feedback` | id, parent_id, rating, category, message, status, created_at |
| `vouchers` | id, code, discount_amount, quota, used_count, starts_at, ends_at |
| `referrals` | id, referrer_parent_id, referred_parent_id, order_id, created_at |
| `marketing_links` | id, campaign, source, medium, url, created_at |
| `analytics_daily` | date, metric, value (agregat harian, diisi cron) |
| `page_events` | id, anon_id, event, path, utm_*, created_at (dihapus/diringkas setelah 90 hari) |
| `settings` | key, value_json |
| `admins` | id, email, password_hash, totp_secret, last_login_at |

### 12.2 Alur data

1. **Saat belajar:** setiap jawaban → event ke IndexedDB (`client_event_id` = UUID) → mastery lokal di-update langsung (UI instan).
2. **Sinkron:** tiap 30 detik / akhir sesi / saat online kembali, batch event dikirim ke `POST /api/sync`. Server menyimpan (abaikan duplikat via `client_event_id`), menghitung ulang `skill_mastery`, dan mengembalikan state terbaru.
3. **Konflik:** server menang untuk mastery (dihitung dari event), klien menang untuk setting UI lokal.
4. **Agregasi analytics:** cron harian (cron job cPanel/hPanel) mengisi `analytics_daily` → dashboard admin cepat tanpa query berat.
5. **Retensi:** `page_events` mentah dihapus setelah 90 hari (agregat tetap). Akun dihapus → semua data anak terhapus (hard delete) kecuali `orders` (disimpan untuk keperluan pembukuan, dianonimkan).

---

## 13. Spesifikasi API

Base: `/api`. Format JSON. Error: `{ "error": { "code": "STRING", "message": "..." } }`. Auth via cookie session.

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Daftar ortu |
| POST | `/auth/login` · `/auth/logout` | |
| POST | `/auth/forgot` · `/auth/reset` | |
| GET | `/auth/verify?token=` | Verifikasi email |
| GET | `/me` | Data ortu + anak + entitlement |
| POST/PATCH/DELETE | `/children` · `/children/{id}` | CRUD profil anak |
| POST | `/sync` | Kirim batch event, terima state |
| GET | `/children/{id}/report?range=30d` | Laporan |
| POST | `/activation/redeem` | Tukar kode aktivasi |
| GET | `/entitlement/token` | Token bertanda tangan untuk unduh konten Full |
| POST | `/orders` | Buat order `initial`/`renewal` + pilih periode (Fase 6) |
| GET | `/subscription` | Status langganan (paket, berakhir, harga terkunci) |
| POST | `/subscription/cancel` | Hentikan perpanjangan (akses sampai akhir periode) |
| POST | `/payments/webhook` | Webhook gateway (Fase 6) |
| POST | `/vouchers/check` | Cek voucher |
| POST | `/feedback` | Kirim kritik & saran |
| POST | `/events` | Analytics anonim (landing/UTM) |
| GET | `/settings/public` | Harga, promo, banner |
| `*` | `/admin/*` | Semua endpoint admin (auth admin + 2FA) |

Detail request/response tiap endpoint HARUS ditulis di `backend/API.md` sebelum endpoint diimplementasikan.

---

## 14. Roadmap & Phase Gates

**Aturan emas:** **TIDAK BOLEH lanjut ke fase berikutnya** sebelum *Exit Criteria* fase saat ini terpenuhi **dan** Bimo memberi persetujuan ("Fase X disetujui"). Claude Code mencatat bukti (hasil test, screenshot, skor Lighthouse) di `docs/PROGRESS.md`.

| Fase | Nama | Isi | Exit Criteria |
|---|---|---|---|
| **0** | Setup | Beli domain `studykids.id`; clone repo `medirty/studykidsapp` & pindahkan PRD/CLAUDE.md/`claude-setup` ke dalamnya; setup Git & GitHub (§17.5); struktur folder; setup dev lokal XAMPP (§17.1); tooling (lint, format, test); CI dasar; `CLAUDE.md`, `PROGRESS.md`; **konfigurasi routing model `.claude/` (§16.2)**; install skills/plugin/MCP (§16.4) | `npm run check` & `composer test` hijau di CI; `npm run dev` menjalankan frontend + API + koneksi DB lokal; hello-world tampil di GitHub Pages; `/next` berjalan dan mendelegasikan task bertanda `[opus]` ke subagent architect |
| **1** | Mockup & Brand | Logo final, design tokens, mockup HTML statis semua layar §9.3 (mobile & desktop) di `docs/mockups/` | Bimo menyetujui mockup & logo secara tertulis |
| **2** | Fondasi Frontend | Komponen UI, i18n, routing, Dexie, PWA, speech wrapper, mode lokal | Unit test komponen; Lighthouse ≥ 90; i18n test lolos; install PWA berfungsi |
| **3** | Engine Soal + Demo | **Awal fase: penyegaran visual CR-008** (mockup baru disetujui Bimo, token teks/tint per mapel, `data-grade-band`, ubin mapel + ilustrasi, Kiko di Beranda). Seeded RNG, session engine, adaptif, anti-repeat, mastery, semua format soal, konten **3 mapel demo** kelas 1–6, 2 mini game (dengan "dunia"), peta belajar berupa jalur, **mode Explore (CR-011: alat Math + coba-coba generik untuk skill demo)**, **"mainan dulu, soal kemudian" (CR-012: mockup v3 disetujui Bimo dulu, alat pola Art, umpan balik lembut + coba sekali lagi, penjelasan di ringkasan + "Tunjukkan", baca otomatis kelas 1–2)**, laporan ringkas | Generator test (≥ 50 unik, 100% jawaban valid); E2E: anak menyelesaikan sesi offline (juga alur peta → Explore → Challenge; coba lagi tidak menambah event); **demo dirilis ke GitHub Pages** untuk diuji Bimo & 3–5 anak |
| **4** | Backend & Akun | **Beli hosting (keputusan K8 final)**; DB + migrasi, auth ortu, profil anak, Parent Gate, sinkron, laporan ortu, kode aktivasi (+ durasi), **skema `subscriptions`/`entitlements.expires_at` & `EntitlementService` yang mengecek masa aktif**, kritik & saran | PHPUnit & E2E lolos; uji keamanan dasar (§15.3) lolos; deploy staging di hosting berhasil |
| **5** | Konten Full + Admin + Marketing | 5 mapel sisanya, semua mini game, gamifikasi lengkap, admin panel, marketing tools, auto-posting IG/FB (+ TikTok; CR-009), penulis AI pemanis (CR-021) | Konten minimum §6.5 terpenuhi (laporan otomatis); admin dashboard angka cocok dengan data uji; auto-posting: item `required` tidak terkirim tanpa persetujuan, tanpa dobel posting, token tidak bocor, `security-review` bersih |
| **6** | Pembayaran | `PAYMENT_SETUP.md`, integrasi gateway (sandbox → production), **logika early bird 100 slot**, **langganan bulanan/tahunan (perpanjangan manual, harga terkunci, masa tenggang, batal)**, cron pengingat email, voucher, referral, email kuitansi | Semua skenario FR-11 lolos di sandbox; **test konkurensi: 20 order bersamaan saat sisa 3 slot → tepat 3 dapat harga early bird**; perpanjangan memakai harga terkunci & tidak memakai slot; langganan terputus > masa tenggang → harga normal; 1 transaksi nyata nominal kecil berhasil end-to-end |
| **7** | Hardening & Launch | Audit performa/aksesibilitas/keamanan, kebijakan privasi & S&K, backup, monitoring, deploy produksi | Checklist launch (§17.4) 100%; 0 bug kritis/tinggi terbuka |
| **8** | Pasca-launch | Update konten berkala, perbaikan dari feedback | Siklus rilis berjalan (§17.3) |

Setiap fase dipecah menjadi **task kecil** (masing-masing ≤ ~1–2 jam kerja / 1 sesi Claude Code) di `docs/PROGRESS.md` dengan checklist.

---

## 15. Testing, QA & Definition of Done

### 15.1 Strategi test

| Jenis | Alat | Cakupan wajib |
|---|---|---|
| Unit | Vitest / PHPUnit | Semua generator, engine, mastery, service backend. Coverage `engine/` & `Services/` ≥ 80% |
| Komponen | Vitest + Testing Library | Semua komponen soal |
| E2E | Playwright (viewport Pixel 5 & iPhone 12, + desktop) | Alur: coba demo → sesi → ringkasan; daftar → tambah anak → sinkron; redeem kode; beli (sandbox) |
| Performa | Lighthouse CI + script cek ukuran bundle | Budget §8.1 — CI gagal jika terlampaui |
| Aksesibilitas | axe-core di Playwright | 0 pelanggaran serius |
| Manual | Bimo + anak penguji | Setiap akhir fase 3, 5, 7 |

### 15.2 Definition of Done (per task)

Sebuah task **selesai** hanya jika:

1. Kode memenuhi AC di PRD.
2. Test ditulis **sebelum/bersama** kode (TDD untuk engine & backend) dan **semua test lolos**.
3. `lint`, `typecheck`, `format` bersih; tidak ada `console.log`/`var_dump` tertinggal.
4. Tidak ada teks hardcode (semua via i18n), tidak ada warna hardcode.
5. Dicek di viewport mobile (360 px).
6. `docs/PROGRESS.md` di-update; commit dengan pesan konvensional (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`).

### 15.3 Checklist keamanan (Fase 4 & 7)

SQL injection, XSS, CSRF, brute force login, IDOR (ortu A tidak bisa akses anak ortu B — WAJIB ada test), webhook palsu, secret tidak bocor di bundle/repo, akses admin tanpa 2FA ditolak.

### 15.4 Proses debugging

Jika ada bug: (1) reproduksi dengan test yang gagal, (2) cari akar masalah (bukan tambal gejala), (3) perbaiki, (4) test lolos, (5) catat di `CHANGELOG.md`. Gunakan skill `systematic-debugging` (superpowers).

---

## 16. Workflow Claude Code

### 16.1 Apakah Claude Pro cukup?

**Cukup, dengan disiplin.** Pro memiliki akses Opus dan Sonnet di Claude Code, tetapi kuotanya berbagi dengan chat Claude dan dibatasi per 5 jam + mingguan; Opus menghabiskan kuota jauh lebih cepat daripada Sonnet. Proyek ini (frontend + PHP sederhana) bisa diselesaikan dengan Pro jika mengikuti aturan di bawah. Jika sering mentok limit di Fase 3 & 5 (fase paling berat), pertimbangkan **upgrade Max sementara 1 bulan** lalu turun lagi.

### 16.2 Kapan Opus, kapan Sonnet — OTOMATIS (PENTING)

**Tujuan:** Bimo **tidak pernah perlu mengetik `/model`**. Pemilihan model diatur oleh konfigurasi di folder `.claude/` (dibuat di Fase 0, file siap pakai sudah disediakan bersama PRD ini).

**Default: Sonnet.** Opus hanya untuk pekerjaan berpikir berat, berdurasi pendek.

> **Fase 0, langkah pertama:** file konfigurasi disediakan di folder `claude-setup/`. Ganti nama folder itu menjadi **`.claude`** (atau minta Claude Code: "rename claude-setup menjadi .claude"), lalu restart Claude Code.

#### Mekanisme otomatis (3 lapis)

| Lapis | Konfigurasi | Efek otomatis |
|---|---|---|
| 1. Mode sesi | `.claude/settings.json` → `"model": "opusplan"` | Saat Claude masuk **plan mode** → Opus. Saat **mengeksekusi** → Sonnet. |
| 2. Subagent ber-model | `.claude/agents/architect.md` & `reviewer.md` (`model: opus`); `implementer.md` & `tester.md` (`model: sonnet`) | Sesi utama (Sonnet) **mendelegasikan** pekerjaan berat ke `architect`/`reviewer` (Opus) dan pekerjaan rutin ke `implementer`/`tester` (Sonnet). |
| 3. Slash command ber-model | `.claude/commands/*.md` dengan field `model:` | Setiap command sudah menentukan modelnya sendiri (tabel di bawah). |

**Tag model di setiap task:** saat `/plan-phase` (Opus) memecah fase menjadi task di `PROGRESS.md`, setiap task diberi tag `[opus]` atau `[sonnet]` berdasarkan tabel pembagian di bawah. `/next` membaca tag itu dan merutekan otomatis.

#### Slash command yang dipakai Bimo

| Command | Model | Fungsi |
|---|---|---|
| `/next` | Sonnet | Ambil task berikutnya dari `PROGRESS.md`. Tag `[opus]` → delegasi ke subagent `architect`; tag `[sonnet]` → dikerjakan langsung. Jalankan test, update progress, commit. |
| `/plan-phase` | Opus | Baca § PRD yang relevan, pecah fase aktif menjadi task kecil bertag model, simpan ke `docs/plans/` & `PROGRESS.md`. |
| `/fix` | Sonnet | Debug sebuah bug (systematic-debugging). **Jika gagal 2×, otomatis eskalasi ke `architect` (Opus).** |
| `/gate` | Opus | Review akhir fase: jalankan semua test, Lighthouse, cek Exit Criteria, tulis laporan untuk persetujuan Bimo. |
| `/cr` | Opus | Analisis Change Request (§18). |

**Aturan eskalasi otomatis (ditulis di `CLAUDE.md`):** sesi utama HARUS memanggil subagent `architect` tanpa diminta jika: (a) task menyentuh skema DB, API, auth, pembayaran, atau engine soal/mastery; (b) perbaikan bug gagal 2×; (c) perlu keputusan arsitektur baru. Semua di luar itu dikerjakan Sonnet.

> **Jangan set** environment variable `CLAUDE_CODE_SUBAGENT_MODEL` — variabel itu menimpa field `model:` di subagent sehingga routing otomatis tidak bekerja.
> Delegasi ke subagent memakai konteks baru (ada sedikit biaya token tambahan), tetapi jauh lebih hemat daripada menjalankan seluruh sesi dengan Opus.

#### Pembagian pekerjaan

| Pakai **Opus 5.5** untuk | Pakai **Sonnet 5.5** untuk |
|---|---|
| Membaca PRD & menyusun rencana fase (writing-plans) | Mengerjakan task yang sudah ada rencananya |
| Desain arsitektur, skema database, desain API | Membuat komponen UI sesuai mockup |
| Desain engine soal: RNG, adaptif, anti-repeat, rumus mastery | Menulis generator soal berdasarkan pola yang sudah ada |
| Debugging bug sulit yang gagal diperbaiki Sonnet 2× | Menulis test, memperbaiki lint/type error |
| Review keamanan (auth, pembayaran, webhook) | Mengisi konten JSON, terjemahan i18n |
| Review akhir fase sebelum phase gate | Refactor kecil, update dokumentasi, CSS |
| Menganalisis Change Request PRD (§18) | Setup tooling, script, CI |

#### Aturan subagent (WAJIB)

| Aturan | Isi |
|---|---|
| Subagent yang boleh dipakai | **Hanya 4 milik project:** `architect`, `reviewer` (Opus); `implementer`, `tester` (Sonnet). Tidak boleh memakai subagent umum (general-purpose, Explore, Plan) atau subagent bawaan plugin. |
| Jumlah | **Maksimal 1 subagent berjalan pada satu waktu.** Tidak ada eksekusi paralel. |
| Eksekusi rencana | Langsung di sesi utama memakai skill `superpowers:executing-plans`. **Tidak memakai** `superpowers:subagent-driven-development` dan `superpowers:dispatching-parallel-agents`. |
| Worktree | **Tidak memakai** `superpowers:using-git-worktrees`. Satu task = satu branch di folder utama (worktree membingungkan di Windows + XAMPP). |
| Kapan delegasi | Sesuai tag task (`[opus]` → `architect`) dan aturan eskalasi di atas. Task `[sonnet]` sebaiknya dikerjakan sesi utama; `implementer`/`tester` dipakai hanya bila task besar dan bisa dipisah dengan jelas. |
| Konflik dengan skill | Jika sebuah skill (superpowers atau lainnya) menyarankan membuat subagent, worktree, atau menjalankan agen paralel, **aturan di tabel ini yang berlaku**. |

### 16.3 Aturan hemat limit (WAJIB)

1. **Satu sesi = satu task** dari `PROGRESS.md`. Setelah task selesai & di-commit → `/clear`.
2. **Mulai sesi cukup dengan mengetik `/next`.** Jangan minta membaca seluruh PRD tiap sesi—cukup bagian yang relevan (sebut nomor §).
3. Gunakan `/compact` jika percakapan panjang; `/cost` atau `/usage` untuk memantau.
4. Rencana disimpan di file (`docs/plans/fase-X.md`) agar tidak perlu dibuat ulang.
5. Jangan biarkan Claude membaca `node_modules`, `vendor`, `dist`, file build/lock besar (sudah diatur di `permissions.deny` pada `.claude/settings.json`).
6. Jalankan `/plan-phase` & `/gate` (Opus) di awal jendela 5 jam; `/next` untuk task `[sonnet]` saat kuota menipis.
7. Hindari menjalankan banyak subagent paralel di Pro (boros kuota); gunakan hanya untuk review akhir fase.
8. Jika limit tercapai: tulis status ke `PROGRESS.md` ("sedang di task X, langkah Y") sebelum berhenti.
9. **Memori project = file di repo, bukan plugin.** Claude mengingat project lewat `CLAUDE.md` (aturan), `docs/PROGRESS.md` (posisi & task), `docs/DECISIONS.md` (keputusan), `docs/plans/` (rencana), dan riwayat Git. File-file ini WAJIB selalu up to date di akhir setiap task/sesi. Tidak memakai claude-mem atau plugin memori lain.

### 16.4 Skills, plugin & MCP — dipasang OTOMATIS oleh Claude Code

Semua tooling dipasang **otomatis oleh Claude Code** mengikuti prosedur **`docs/setup/BOOTSTRAP.md`**. Prosedur ini berjalan sendiri di sesi pertama (status `BELUM`), atau kapan saja hook `doctor` di awal sesi menemukan item yang kurang. Bimo hanya perlu menyetujui setiap instalasi.

| Jenis | Item | Cara dipasang | Tersimpan di |
|---|---|---|---|
| Plugin | **superpowers** (brainstorming, writing-plans, TDD, systematic-debugging, code review, verification) | `claude plugin install superpowers@claude-plugins-official --scope project` | `.claude/settings.json` → `enabledPlugins` |
| Skill | **impeccable** (desain UI, `/impeccable critique|polish|audit`, detektor "AI slop") | `npx impeccable install --providers=claude --scope=project -y` (tanpa subagent bawaannya, lihat D-010) | `.claude/skills/impeccable/` |
| Skill | **find-skills** | `npx -y skills add https://github.com/vercel-labs/skills --skill find-skills -a claude-code -y` | `.claude/skills/` |
| Skill | **refactor** | dicari via `npx skills find refactor`; Bimo memilih dari 3 kandidat teratas | `.claude/skills/` |
| MCP | **Playwright**, **Context7**, **Chrome DevTools** | disalin dari `docs/setup/mcp.json` ke `.mcp.json` (root), pakai `cmd /c npx` untuk Windows | `.mcp.json` |
| Hook | `SessionStart` → `node scripts/doctor.mjs --quiet` | ditambahkan ke `.claude/settings.json` | `.claude/settings.json` |
| Plugin | **ponytail** (kode minimal, `/ponytail-review`, `/ponytail-audit`) | `claude plugin marketplace add DietrichGebert/ponytail` lalu `claude plugin install ponytail@ponytail --scope project` | `.claude/settings.json` → `enabledPlugins` + `extraKnownMarketplaces` |
| Skill | **security-review** (dari ECC, selektif) | Salin hanya folder skill `security-review` dari `github.com/affaan-m/ECC` ke `.claude/skills/security-review/` (tanpa hooks/rules/agents/memory). Catat commit sumber di `docs/DECISIONS.md`. | `.claude/skills/` |
| Skill | **graphify** (knowledge graph codebase) | **Dijadwalkan awal Fase 4** (task evaluasi, lihat §16.4.2). Belum dipasang. | — |
| Plugin | ~~ECC paket penuh~~ | **Tidak dipakai.** Bertabrakan dengan aturan subagent (§16.2), keputusan tanpa plugin memori, duplikat superpowers, hooks & rules boros kuota. Hanya skill `security-review` yang diambil. | — |
| Plugin | ~~claude-mem~~ | **Tidak dipakai (keputusan final v1.6).** Alasan: menambah kuota tiap sesi, butuh Bun, lisensi AGPL-3.0 + PolyForm Noncommercial tidak cocok untuk produk komersial. Plugin memori lain juga tidak dipasang. | — |
| MCP | ~~GitHub MCP~~ | Tidak dipakai — `gh` CLI cukup (§17.5) | — |

**Kenapa scope project:** plugin, skill, dan MCP tercatat di repo (`.claude/settings.json`, `.claude/skills/`, `.mcp.json`). Kalau pindah laptop atau install ulang, Claude Code tinggal membaca konfigurasi dan memasang ulang.

**Catatan teknis:** file di `.claude/` dan `.mcp.json` hanya bisa dibuat/diubah oleh Claude Code di laptop. Konfigurasi siap pakai disediakan di `docs/setup/` untuk disalin. Setiap MCP aktif menambah konteks di setiap sesi; jika kuota Pro terasa sempit, nonaktifkan `chrome-devtools` sampai dibutuhkan di Fase 7 (audit performa).

#### 16.4.1 Kapan memakai skill apa (berlaku untuk Opus & Sonnet, sesi utama & subagent)

**Urutan prioritas:** PRD & CLAUDE.md (termasuk DoD) → skill proses superpowers (brainstorming, writing-plans, TDD, systematic-debugging, verification) → skill implementasi (ponytail, impeccable, security-review). Jika skill bertentangan dengan PRD, **PRD yang berlaku**.

| Situasi | Skill yang WAJIB dipakai |
|---|---|
| Merencanakan fase / task baru | `superpowers:writing-plans` (+ `brainstorming` bila ada keputusan desain) |
| Menulis kode apa pun (fitur, generator, komponen, backend) | `superpowers:test-driven-development` + **`ponytail`** (pilih solusi paling sederhana yang memenuhi AC) |
| Membuat/mengubah UI | `impeccable` + `ponytail` (konteks desain: `PRODUCT.md`, `DESIGN.md`) |
| Bug | `superpowers:systematic-debugging` |
| Sebelum bilang selesai | `superpowers:verification-before-completion` |
| Review akhir task besar & `/gate` | `/ponytail-review` (kode berlebihan/tidak perlu) + `superpowers:requesting-code-review` |
| Auth, sesi, Parent Gate, entitlement, pembayaran, webhook, harga/kuota | **`security-review`** (wajib, oleh `architect` saat implementasi dan `reviewer` saat gate) |
| Menjelajah codebase besar (mulai Fase 4, jika graphify lolos evaluasi) | `graphify` (query graph dulu sebelum membaca banyak file) |

**Batas ponytail (WAJIB):** ponytail **tidak boleh** menjadi alasan untuk menghapus atau melewati test, i18n (teks ID/EN), design token, aksesibilitas (§8.5), validasi server, cek anti-IDOR, atau apa pun yang diwajibkan AC/DoD. "Minimal" artinya tanpa kode, abstraksi, dan dependency yang tidak perlu, bukan tanpa kualitas.

**Subagent:** skill yang relevan dimuat lewat field `skills:` di frontmatter `.claude/agents/*.md` (lihat CR-003 Bagian A4), sehingga subagent Opus/Sonnet otomatis memakainya tanpa perlu diingatkan.

#### 16.4.2 Rencana graphify (evaluasi di awal Fase 4)

- Prasyarat: Python 3.11+ dan `uv` (`winget install astral-sh.uv`), dicek & dipasang lewat BOOTSTRAP.
- Pasang: `uv tool install graphifyy` → `graphify install --project` (scope project).
- **Mode code-only lokal:** tidak memproses PDF/dokumen/gambar (pass semantik memakai token), **tidak** memakai Graphify Cloud / hosted MCP, **tidak** memasang git hook pada awalnya.
- `graphify-out/` WAJIB masuk `.gitignore`.
- Kriteria lolos evaluasi (dicatat di `DECISIONS.md`): pada 3 task eksplorasi yang sama, pemakaian token/jumlah file yang dibaca turun nyata dibanding tanpa graphify, dan tidak ada error di Windows. Jika tidak lolos → uninstall, catat alasannya.

### 16.5 Protokol sesi Claude Code

```
(Bimo cukup mengetik /next — langkah di bawah dijalankan otomatis)
1. Baca CLAUDE.md + docs/PROGRESS.md
2. Ambil 1 task teratas yang belum selesai di fase aktif; lihat tag [opus]/[sonnet]
3. [opus] → delegasi ke subagent architect; [sonnet] → kerjakan langsung. Jika ada keputusan baru → minta konfirmasi Bimo
4. Tulis test → implementasi → jalankan test & lint
5. Verifikasi (verification-before-completion): jalankan perintah, lihat hasil nyata
6. Update PROGRESS.md, commit
7. Laporkan ringkas: apa yang selesai, bukti test, task berikutnya
```

**Jika task terblokir tindakan manual Bimo (item `B*` di `PROGRESS.md`) — CR-002:** Bimo tidak berlatar teknis, jadi Claude tidak berhenti di "Bimo harus melakukan X". Urutannya:

1. Jelaskan dengan bahasa sederhana: apa yang kurang dan kenapa dibutuhkan.
2. Cek kondisi nyata di laptop dulu (mis. `winget list`, lokasi program) supaya langkah pasti cocok.
3. Coba kerjakan sendiri dengan izin Bimo per instalasi.
4. Jika ditolak sistem izin atau butuh hak admin: **jangan mengakali penolakan.** Beri langkah klik-demi-klik bernomor, satu perintah per langkah, lengkap dengan tampilan yang diharapkan.
5. Setelah Bimo selesai: verifikasi sendiri (mis. `node --version`, `node scripts/doctor.mjs`), centang item `B*` di `PROGRESS.md`, lalu lanjut ke task.

### 16.6 Aturan & larangan coding

**Wajib:**

- Ikuti PRD & struktur folder. Ikuti pola yang sudah ada sebelum membuat pola baru.
- TypeScript `strict`. Fungsi kecil (≤ 40 baris), satu tanggung jawab, nama jelas (Inggris untuk kode, Indonesia boleh di komentar/dokumen).
- Logika murni (engine, generator, mastery) terpisah dari UI agar mudah dites.
- Konten adalah data (JSON), bukan kode.
- Desain dulu, baru kode, untuk mengurangi refactor.

**Dilarang:**

- Menambah dependency baru tanpa alasan tertulis di `DECISIONS.md` (cek ukuran bundle dulu).
- Mengubah skema DB tanpa migrasi Phinx.
- Mengubah atau melewati PRD diam-diam; menambah fitur di luar PRD.
- Menghapus/men-skip test agar CI hijau.
- Hardcode secret, teks UI, warna, harga.
- Refactor besar di luar task (catat sebagai saran di `DECISIONS.md` saja).
- Lanjut fase tanpa persetujuan Bimo.
- Memakai materi/logo Cambridge atau aset tanpa lisensi jelas.
- Menambahkan pelacak pihak ketiga di area anak.

---

## 17. Environment, Deployment & Update Berkala

### 17.1 Environment

| Env | Tempat | Isi |
|---|---|---|
| **Local** | Laptop Bimo (Windows) — MariaDB 11.8 (service) + PHP 8.4 + Node, dijalankan dengan `npm run dev` | Pengembangan |
| **Preview** | **GitHub Pages** — `https://medirty.github.io/studykidsapp/` (mode lokal, tanpa backend) | Demo untuk diuji anak/teman |
| **Staging** | `staging.studykids.id` + DB terpisah | Uji backend & pembayaran sandbox |
| **Production** | Hostinger, domain `studykids.id`, SSL gratis (Let's Encrypt) | Live |

#### Setup dev lokal (keputusan K9)

**Keputusan (CR-004):** database lokal memakai **MariaDB 11.8 standalone** sebagai service Windows, versi yang sama dengan Hostinger dan CI. XAMPP tidak dipakai lagi (MariaDB 10.4 bawaannya sudah tidak didukung dan berbeda versi dengan produksi). Lihat data manual dengan **HeidiSQL** (ikut terinstall).

| Komponen | Cara |
|---|---|
| Database | MariaDB 11.8 (MSI dari mariadb.org), service `MariaDB` otomatis menyala, port 3306. DB `studykids_dev` & `studykids_test`, user `studykids` (bukan root), dibuat dengan `scripts/db-setup.ps1`. |
| PHP | **`C:\php-8.4`** — install bersih PHP 8.4 terbaru (VS17 x64 Non Thread Safe dari windows.php.net), bukan PHP 8.2 bawaan XAMPP. Folder lama `C:\php-8.4.2` tidak dipakai (berisi `php_pdo_mysql.dll` milik PHP 8.2 sehingga error). Aktifkan ekstensi di `php.ini`: `pdo_mysql`, `mbstring`, `openssl`, `curl`, `intl`, `fileinfo`, `zip`, `sodium`. PATH sistem **tidak diubah** (perintah `php` tetap XAMPP 8.2); project memanggil PHP lewat `PHP_BIN=C:\php-8.4\php.exe` di `backend/.env` & script npm. Folder `C:\Program Files\MariaDB 11.8\bin` ada di PATH user (script project tidak bergantung padanya; `DB_CLIENT_BIN` opsional). |
| Composer & Node | Install Composer (Windows installer) & Node.js LTS. Git for Windows. |
| Menjalankan app | `npm run dev` di root → menjalankan bersamaan (pakai `concurrently`): Vite di `localhost:5173` + API `php -S localhost:8000 -t backend/public`. Vite mem-*proxy* `/api` → `localhost:8000`, jadi tidak ada masalah CORS dan URL sama seperti produksi. |
| Akses DB oleh Claude Code | Lewat **CLI** (`mariadb -u studykids -p studykids_dev -e "..."`), Phinx (`migrate`, `seed`), dan script `npm run db:reset`. **Tanpa MCP database** — CLI lebih hemat token & tidak menambah konteks setiap sesi. |
| Lihat data manual | HeidiSQL (ikut installer MariaDB). phpMyAdmin/XAMPP tidak dipakai. |
| Konfigurasi | `backend/.env` (dari `.env.example`): `DB_HOST=127.0.0.1`, `DB_NAME=studykids_dev`, `DB_USER=studykids`, `DB_PASS=...`. |

**Status laptop Bimo (dicek 21 Nov 2026):**

| Program | Status | Tindakan |
|---|---|---|
| Node.js v22.12.0 · npm 11.0.0 | OK | — (memenuhi syarat Vite) |
| Git 2.47.1 | OK | — |
| Composer 2.8.4 | OK | — |
| PHP 8.4.28 NTS x64 di `C:\php-8.4` | OK — 8 ekstensi wajib aktif, tanpa warning | Project memanggil `PHP_BIN=C:\php-8.4\php.exe` (perintah `php` di PATH tetap XAMPP 8.2) |
| MariaDB 11.8 (service) | Dipasang lewat CR-004 | `npm run doctor` hijau |
| GitHub CLI 2.105 | OK — login `medirty` | — |
| Claude Code 2.1.330 | OK — dipakai lewat tab **Code** di Claude Desktop | — |
| Plugin/skill/MCP Claude | Belum diverifikasi | Otomatis lewat `docs/setup/BOOTSTRAP.md` (§16.4) |
| Docker, WSL, PostgreSQL | Terpasang | Tidak dipakai di project ini |

**Fase 0, task pertama:** Claude Code membuat `docs/SETUP_LOCAL.md` (langkah klik-demi-klik untuk Bimo) dan script `scripts/doctor` yang mengecek versi PHP/Node/Composer, koneksi MySQL, dan port 5173/8000 bebas.

> Alternatif yang juga baik (tidak wajib): Laragon. Docker tidak dipakai karena lebih berat di laptop dan tidak diperlukan untuk stack ini.

### 17.2 Hosting & deploy

#### Keputusan hosting (K8): **Hostinger**

| Kriteria | Hostinger | IDwebhost |
|---|---|---|
| Data center Indonesia | Ya | Ya |
| PHP 8.2+ & MySQL | Ya | Ya |
| Database | MariaDB 11.8 | — |
| SSH & Git deploy | Ya (Premium ke atas) | Tergantung paket |
| Cron job | Ya | Ya |
| Panel | hPanel | cPanel |
| Opsi Node.js di masa depan | Ya (Business/Cloud) | Terbatas |
| SSL gratis | Ya | Ya |

**Rekomendasi:** **Hostinger Business Web Hosting** (backup harian + ruang tumbuh); minimal **Premium**. Saat checkout pastikan: data center Indonesia, SSH aktif. Di hPanel set **PHP 8.4** (sama dengan lokal). Domain `studykids.id` boleh dibeli di mana saja lalu diarahkan (DNS) ke hosting.

**Kenapa tidak mengganggu development:**

- Fase 0–3 berjalan 100% di lokal + GitHub Pages; hosting baru dibutuhkan di **Fase 4** (staging).
- Kode hosting-agnostic: tidak ada fitur khusus hosting. Semua pengaturan deploy ada di GitHub Secrets (`DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_METHOD=ssh|ftp`). Pindah ke IDwebhost = ganti secrets saja.

#### Deploy

- Database produksi = MariaDB Hostinger. Saat membuat DB di hPanel (Fase 4), cek `SELECT VERSION();` di phpMyAdmin hosting. Jika versi mayor berubah dari 11.8, samakan image CI (`mariadb:<versi>`) dan catat di DECISIONS. Koneksi app selalu memakai UTC, utf8mb4_unicode_ci, dan sql_mode ketat (CR-004).
- Build frontend → upload `dist/` ke `public_html/`.
- Backend → `public_html/api/` (hanya `index.php` + `.htaccess`), source & `vendor/` & `.env` di luar `public_html`.
- Deploy otomatis via GitHub Actions (SSH/rsync bila paket hosting mendukung SSH; jika tidak, FTP deploy action) saat membuat **tag rilis** (`v1.2.0`), bukan setiap push.
- Migrasi DB dijalankan lewat SSH (`vendor/bin/phinx migrate`) atau endpoint admin terproteksi bila tanpa SSH.
- Backup: backup harian otomatis dari hosting + export DB mingguan (cron) ke email/penyimpanan.
- Langkah lengkap di `docs/DEPLOY.md` (dibuat di Fase 4).

### 17.3 Update sistem secara berkala

| Apa | Frekuensi | Caranya |
|---|---|---|
| Dependency (npm/composer) | Mingguan (otomatis PR) | **Dependabot**; CI wajib hijau sebelum merge |
| Patch keamanan | Segera | Dependabot security alerts |
| Konten soal baru | 2 minggu sekali | Tambah JSON/generator → rilis minor |
| Rilis app | Saat ada perubahan | Tag versi semver → deploy otomatis; PWA menampilkan "versi baru tersedia" |
| Review analytics & feedback | Bulanan | Masukkan temuan ke `CHANGE_REQUESTS.md` |

### 17.4 Checklist launch

Domain + SSL aktif · kebijakan privasi & S&K · backup terjadwal · error logging aktif (log PHP + endpoint error klien) · Lighthouse ≥ 90 · uji di 3 HP asli · pembayaran production diuji · akun admin pakai 2FA · `.env` production aman · disclaimer Cambridge tampil.

### 17.5 Git & GitHub (repo `medirty/studykidsapp`)

**Setup (Fase 0):**

1. Clone repo ke laptop. Isi folder kerja StudyKids saat ini (PRD.md, CLAUDE.md, `claude-setup/` → `.claude/`, `docs/brand/`) dipindahkan ke root repo lalu di-commit pertama kali.
2. `.gitignore` WAJIB berisi: `node_modules/`, `vendor/`, `dist/`, `.env`, `backend/.env`, `*.log`, `.DS_Store`, `coverage/`, `playwright-report/`.
3. **Repo PUBLIC (final).** Preview demo memakai **GitHub Pages** (gratis). Konsekuensi & aturan wajib:
   - **Secret tidak boleh pernah masuk repo.** Hanya `.env.example` (tanpa nilai asli). Aktifkan *Settings → Code security → Secret scanning & Push protection* (gratis untuk repo public) supaya push yang berisi key/password otomatis ditolak.
   - **Tambahkan file `LICENSE` berisi "All rights reserved"** (bukan lisensi open source). Repo public tanpa lisensi terbuka artinya orang boleh melihat kode, tapi tidak boleh memakai/menyalinnya secara legal.
   - Jangan commit data asli: dump database, data pengguna, file export CSV, screenshot berisi data anak.
   - Keamanan tidak boleh bergantung pada kode yang "tersembunyi": semua pengecekan (entitlement, admin, harga, kuota early bird) tetap di server.
   - **Konten Full ikut terlihat di repo public.** Untuk v1 ini diterima (harga murah, generator tetap butuh app untuk dipakai). Di awal Fase 5 Bimo memutuskan: tetap begitu, atau memindahkan konten Full (5 mapel non-demo + unit ≥ 3) ke repo private terpisah `studykidsapp-content` yang ditarik saat build lewat deploy key.
4. Pengaturan Pages: *Settings → Pages → Source: GitHub Actions* (workflow `deploy-pages.yml`).

**Base path (penting untuk build):** di GitHub Pages app berjalan di sub-path `/studykidsapp/`, sedangkan di produksi di root `studykids.id/`. Jadi `vite.config.ts` HARUS membaca `VITE_BASE` dari env: `/studykidsapp/` untuk build Pages, `/` untuk build produksi & Cloudflare Pages. Semua link/aset memakai path relatif terhadap base (tidak boleh hardcode `/`). Service worker PWA juga memakai base ini.

**Branch & alur kerja:**

| Aturan | Isi |
|---|---|
| `main` | Selalu stabil & lolos CI. Dilindungi: tidak boleh push langsung dan tidak boleh force push; merge hanya lewat PR dengan CI hijau. |
| Branch kerja | Satu branch per task: `feat/f3-mcq-component`, `fix/sync-duplicate`, `docs/...` (prefix `f<nomor fase>`). |
| PR | Dibuat oleh Claude Code (`gh pr create`) setelah task selesai. Deskripsi berisi: task dari `PROGRESS.md`, ringkasan perubahan, bukti test. **Di-merge otomatis oleh Claude** jika memenuhi aturan auto-merge di bawah; selain itu menunggu Bimo. |
| Commit | Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`). |
| Rilis | Tag semver (`v0.3.0` = demo Fase 3, `v1.0.0` = launch). Tag memicu deploy ke hosting. |
| Phase gate | Akhir fase ditandai tag `phase-N-approved` setelah Bimo menyetujui. |

#### Aturan auto-merge

Claude **langsung merge tanpa bertanya** (`gh pr merge <nomor> --squash --delete-branch`, lalu `git switch main && git pull`) jika **SEMUA** syarat ini terpenuhi:

1. Acceptance criteria task terpenuhi dan perintah verifikasi (lint, typecheck, test) sudah dijalankan dengan hasil **lolos**, output ditampilkan di laporan/PR.
2. **CI hijau** di PR. Sebelum CI ada (sebelum T0.10 selesai): semua pemeriksaan lokal yang relevan lolos.
3. Isi PR hanya untuk task itu (tidak ada perubahan di luar scope).
4. Tidak ada pertanyaan terbuka atau temuan `reviewer` yang belum diselesaikan.
5. PR **bukan** kategori "wajib review Bimo" di bawah.

**Wajib review Bimo (Claude bertanya dulu, tidak auto-merge):**

| Kategori | Contoh |
|---|---|
| Aturan & dokumen inti | Perubahan `PRD.md`, `CLAUDE.md`, isi `.claude/` (kecuali yang berasal dari CR yang sudah disetujui Bimo) |
| Skema & data | Migrasi database baru |
| Keamanan & uang | Auth, sesi, Parent Gate, entitlement, pembayaran, webhook, harga/kuota early bird |
| Deploy & rahasia | Workflow deploy ke hosting, pengaturan secrets |
| Visual yang harus dilihat | Mockup & logo (Fase 1), perubahan besar tampilan |
| Phase gate | Persetujuan fase selalu oleh Bimo ("Fase X disetujui") |
| Dependabot | Update **major**. Update patch/minor dengan CI hijau boleh auto-merge. |

**Setelah auto-merge:** laporan akhir task menyebut "PR #N sudah di-merge otomatis" + ringkasan. Jika Bimo ingin membatalkan: `Batalkan PR #N` → Claude membuat PR revert.

**Skill `superpowers:finishing-a-development-branch`:** jangan tampilkan pilihan merge/PR/simpan/buang ke Bimo. Ikuti aturan auto-merge ini: PR lalu auto-merge, atau PR lalu tanya Bimo bila termasuk kategori wajib review.

**Setelah CI & branch protection aktif (T0.10 + B8):** gunakan `gh pr merge <nomor> --squash --auto --delete-branch` agar GitHub yang merge begitu CI hijau. Syarat: Settings → General → centang **Allow auto-merge**.

**GitHub Secrets** (ditambahkan saat dibutuhkan, tidak pernah di kode): `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_METHOD`, `DEPLOY_SSH_KEY` atau `DEPLOY_FTP_PASSWORD` (Fase 4); `MIDTRANS_SERVER_KEY` dan lainnya disimpan hanya di `.env` server, bukan di GitHub (Fase 6).

**Otomatisasi repo:** Dependabot (npm, composer, github-actions; mingguan), CI wajib di setiap PR, Issues dipakai untuk bug dari kritik & saran (label `bug`, `konten`, `ide`).

**Akses Claude Code:** install GitHub CLI (`gh`) dan login (`gh auth login`) di Fase 0 agar Claude bisa membuat branch, PR, dan mengecek status CI. GitHub MCP tidak diperlukan.

---

## 18. Change Management (Update PRD / Fitur Baru)

Jika ada perubahan PRD atau fitur baru saat development sudah berjalan:

1. **Catat** di `docs/CHANGE_REQUESTS.md`: ID (CR-001), deskripsi, alasan, prioritas (wajib/bagus-jika-ada).
2. **Analisis dampak** (Opus): fitur/file/tabel yang terpengaruh, perkiraan jumlah task, risiko, apakah mengganggu fase aktif.
3. **Keputusan Bimo:** terima sekarang / jadwalkan di fase tertentu / tolak.
4. **Update PRD:** naikkan versi (1.0 → 1.1), tulis ringkasan perubahan di bagian "Riwayat Versi" di bawah, update §/FR terkait.
5. **Update `PROGRESS.md`:** tambah task baru ke fase yang ditentukan.
6. **Kerjakan** seperti task biasa (test dulu, DoD berlaku). Jika menyentuh skema DB → migrasi baru, jangan ubah migrasi lama.
7. **Regresi:** jalankan seluruh test suite sebelum merge.

**Aturan:** fitur baru TIDAK BOLEH menyela fase aktif kecuali bug kritis. Claude Code yang menemukan kebutuhan di luar PRD **berhenti dan bertanya**, lalu membuat CR jika disetujui.

---

## 19. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Volume konten 8 mapel × 6 kelas sangat besar | Launch tertunda | Generator untuk mapel eksak; launch Full boleh dengan konten minimum §6.5 lalu ditambah berkala |
| Limit Claude Pro | Pengerjaan lambat | Aturan §16.3; upgrade sementara jika perlu |
| Klaim "Cambridge" bermasalah | Hukum/reputasi | Aturan §6.1 |
| Pendaftaran payment gateway lama | Tidak bisa jualan | Kode aktivasi manual + transfer/QRIS manual dulu (K6) |
| Web Speech tidak seragam di semua HP | Fitur suara tidak jalan | Progressive enhancement + fallback teks; mesin on-device opsional (CR-014) |
| Lisensi bobot arboTTS tidak jelas / kualitas ID kurang; unduhan model besar di data seluler | Blok mesin Indonesia; kuota pengguna terbuang | Gate sebelum dipakai (spike CR-014); fallback Web Speech; konfirmasi sebelum unduh via seluler |
| Shared hosting lambat saat ramai | UX buruk | Logika di klien, agregat harian, cache statis, bisa pindah ke paket cloud tanpa ubah kode |
| Repo public: secret bocor atau kode disalin | Keamanan / hak cipta | Push protection + secret scanning, `LICENSE` all rights reserved, semua pengecekan di server (§17.5) |
| Konten Full bisa "dibajak" dari bundle atau repo public | Kehilangan penjualan | Konten Full di chunk terpisah dengan token; terima bahwa proteksi 100% tidak mungkin, harga murah mengurangi motivasi membajak |

---

## 20. Pertanyaan Terbuka (dijawab Bimo, lalu PRD di-update)

Sudah terjawab di v1.1: nama & domain (`studykids.id`), harga (Rp50rb untuk 100 pertama → Rp100rb), demo (3 mapel, unit 1–2), hosting (Hostinger), dev lokal (XAMPP via CLI), routing model (otomatis), repo (`medirty/studykidsapp`, public → preview di GitHub Pages).

Masih terbuka:

0. (Awal Fase 5) Konten Full tetap di repo public atau dipindah ke repo private terpisah? (§17.5)
1. Apakah "StudyKids" perlu didaftarkan sebagai merek di PDKI? (Disarankan cek ketersediaan merek sebelum marketing besar.)
2. Apakah ingin suara rekaman manusia untuk kelas 1–2 di masa depan (di luar scope v1)?
3. Persetujuan konsep maskot Kiko (dijawab saat review mockup Fase 1).

---

## 21. Lampiran: Repo & Library Rujukan

| Repo / Library | Kegunaan |
|---|---|
| `sveltejs/svelte`, `vitejs/vite` | Frontend |
| `dexie/Dexie.js` | IndexedDB |
| `vite-pwa/vite-plugin-pwa` | PWA |
| `isaacHagoel/svelte-dnd-action` | Drag & drop soal (cek dukungan Svelte 5) |
| `leeoniya/uPlot` | Grafik ringan |
| `catdad/canvas-confetti` | Efek perayaan |
| `slimphp/Slim`, `cakephp/phinx`, `PHPMailer/PHPMailer` | Backend |
| `Midtrans/midtrans-php` | Integrasi pembayaran (Fase 6) |
| `microsoft/playwright`, `vitest-dev/vitest`, `GoogleChrome/lighthouse-ci`, `dequelabs/axe-core` | Testing |
| `obra/superpowers`, `vercel-labs/skills` (find-skills) | Workflow Claude Code |
| `microsoft/playwright-mcp`, `upstash/context7`, `ChromeDevTools/chrome-devtools-mcp` | MCP |
| `SamKirkland/FTP-Deploy-Action` | Deploy via FTP bila hosting tanpa SSH |

> Sebelum memakai library, Claude Code HARUS mengecek versi terbaru, lisensi (MIT/Apache/BSD), dan ukuran bundle-nya, lalu mencatat di `DECISIONS.md`.

---

## Riwayat Versi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 21 Nov 2026 | Versi awal dari dokumen ide Bimo |
| 1.1 | 21 Nov 2026 | Harga final: Rp50.000 untuk 100 pembeli pertama, lalu Rp100.000 (+ aturan teknis kuota, §4.2, FR-11, Fase 6). Demo final: 3 mapel, unit 1–2. Domain `studykids.id`. Logo baru bergaya fun dengan maskot Kiko + palet warna baru (§9.2, §9.4). Routing Opus/Sonnet otomatis via `.claude/` (§16.2). Dev lokal XAMPP via CLI (§17.1). Hosting: Hostinger (§17.2). Keputusan K8–K10. |
| 1.2 | 21 Nov 2026 | Repo `github.com/medirty/studykidsapp` ditetapkan (§1, §11, Fase 0). Aturan Git & GitHub baru (§17.5): branch protection, PR per task, tag rilis, secrets, base path Vite `/studykidsapp/` untuk GitHub Pages, catatan repo private vs public. Staging `staging.studykids.id`. GitHub MCP diganti `gh` CLI. |
| 1.3 | 21 Nov 2026 | Repo dipastikan **public** → preview di GitHub Pages. Aturan repo public: push protection & secret scanning, `LICENSE` all rights reserved, larangan commit data asli, keputusan lokasi konten Full di awal Fase 5 (§17.5, §19, §20). |
| 1.4 | 21 Nov 2026 | Hasil cek laptop Bimo dicatat di §17.1. PHP dinaikkan ke **8.4** (8.2 habis masa patch keamanan Des 2026) memakai `C:\php-8.4`; kode tetap kompatibel 8.2+. Tambah langkah install `gh`, Claude Code CLI, dan `mysql` di PATH. |
| 1.5 | 21 Nov 2026 | §16.4 ditulis ulang: semua plugin/skill/MCP dipasang **otomatis** oleh Claude Code lewat `docs/setup/BOOTSTRAP.md` (scope project), hook `SessionStart` + `doctor`. claude-mem tidak dipasang default (kuota, Bun, lisensi). PHP dipanggil via `PHP_BIN`, PATH sistem tidak diubah. |
| 1.6 | 21 Nov 2026 | claude-mem **tidak dipakai** (final). Memori project dipegang file repo: CLAUDE.md, PROGRESS.md, DECISIONS.md, docs/plans, Git (§16.3 butir 9, §16.4, §21). |
| 1.7 | 21 Nov 2026 | CR-001: aturan subagent (hanya 4 subagent project, maks. 1 bersamaan, eksekusi inline, tanpa worktree; §16.2) dan aturan auto-merge PR dengan daftar kategori wajib review Bimo (§17.5). |
| 1.8 | 22 Nov 2026 | CR-002: protokol bantuan langsung saat task terblokir tindakan manual Bimo — jelaskan sederhana, cek kondisi nyata, coba sendiri, jika diblokir beri langkah klik-demi-klik, lalu verifikasi (§16.5). |
| 1.9 | 23 Nov 2026 | CR-003: tambah plugin **ponytail** (kode minimal) dan skill **security-review** (selektif dari ECC); **graphify** dijadwalkan evaluasi di awal Fase 4; ECC paket penuh tidak dipakai. Tabel "kapan memakai skill apa" + batas ponytail (§16.4.1–16.4.2). |
| 1.10 | 23 Nov 2026 | CR-004: XAMPP diganti **MariaDB 11.8 standalone** (sama dengan Hostinger & CI); CI pindah dari MySQL 8.0 ke `mariadb:11.8`; koneksi DB mengatur sql_mode/UTC/collation sendiri; `scripts/db-setup.ps1`; HeidiSQL pengganti phpMyAdmin. Alur deploy tidak berubah. |
| 1.11 | 24 Nov 2026 | CR-005: plugin **frontend-design** diganti skill **impeccable** (desain UI + detektor "AI slop"); tanpa subagent bawaannya (§16.2). Lihat D-010. |
| 1.12 | 25 Nov 2026 | CR-006: model bisnis **sekali bayar → langganan** (bulanan & tahunan = 10× bulanan). Early bird 100 pelanggan pertama (Rp50.000/bln) terkunci selama langganan tidak terputus; normal Rp100.000/bln; perpanjangan manual + pengingat email; masa tenggang 3 hari; progres tetap tersimpan saat kedaluwarsa. §1, §4.1 (K11), §4.2, §5.1–5.2, FR-10/11/13/14, §12 (`subscriptions`, `entitlements.expires_at`, `orders.type/period`, `activation_codes.duration_days`), §13, Fase 4 & 6. |
| 1.13 | 25 Nov 2026 | CR-007: warna English `#8B5CF6` → `#7C3AED` (kontras putih 5,70:1, lolos AA). §9.2 diperbarui. |
| 1.14 | 26 Nov 2026 | CR-008: arah visual "ceria penuh warna" untuk anak SD. §9.1 poin 6, §9.2 (token turunan: tint & teks per mapel; token lama tidak berubah), §14 baris Fase 3 (task awal penyegaran visual). Larangan visual §9.4 berlaku juga untuk ikon mapel. |
| 1.15 | 27 Nov 2026 | CR-009: auto-posting media sosial (Instagram, Facebook, lalu TikTok) lewat adapter per platform. §5.2 (Out of Scope disempitkan), FR-14 poin 5 diubah + poin 6 baru (aturan persetujuan `auto`/`required`, kuota hanya di caption, pembatalan otomatis). Skema (`social_posts`, `social_accounts`), §11–§13, §8.3, §17.2 dirinci di task pertama Fase 5. |
| 1.16 | 28 Nov 2026 | CR-010: latar titik-titik krem jadi latar global semua layar (termasuk soal/feedback). §9.2: Background `#FFF8F2` → `#FFFDF7`, token baru `--color-bg-dot` `#E8DEC8`, paragraf latar bertitik. Tidak ada FR/DB/API yang berubah. |
| 1.17 | 30 Nov 2026 | CR-011: mode **Explore** (coba dulu sambil dijelaskan) sebelum Challenge. FR-4, FR-5 (alur + aturan Explore tidak memengaruhi progres), §6.4 (blok `explore`), §9.3, §14 (Fase 3). Alat manipulatif Math + coba-coba generik GP/Art; skill demo saja. Tidak ada tabel DB/API yang berubah. |
| 1.18 | 1 Des 2026 | CR-012: "mainan dulu, soal kemudian" (rasa versi lama). §9.1 poin 7 (prinsip + anti-sasaran; header/Landing tidak diubah), §6.4 (kontrak alat + `demonstrate`, alat `pattern`), FR-4, FR-5 (alat pola Art; salah → petunjuk → coba sekali lagi, hanya jawaban pertama dihitung, ADR D-016; penjelasan di ringkasan + "Tunjukkan"; chime/confetti), FR-8 (baca otomatis default kelas 1–2 + sorot kata), §9.3, §14 (Fase 3). Font tetap Baloo 2 + Nunito sampai Bimo memilih di mockup v3. Tidak ada tabel DB/API/harga/auth yang berubah. |
| 1.20 | 1 Des 2026 | CR-013: kerangka UX versi lama untuk semua skill. §6.4 (alat `items` berbasis data menggantikan `generic`), §9.3 (toggle Explore/Challenge, "Benda baru 🔄", Check hijau teks Ink, banner petunjuk kuning). Keputusan Bimo: setuju semua rekomendasi. Mockup v3 disetujui (B14). Header versi dirapikan (sebelumnya tertinggal di 1.18). |
| 1.19 | 1 Des 2026 | CR-012 lanjutan: font judul **Fredoka** (bukan Baloo 2) atas keputusan Bimo; wordmark logo tetap Baloo 2; Nunito tetap. §9.2. Tidak ada perubahan lain. |
| 1.21 | 2 Des 2026 | CR-014: suara on-device. K5, FR-8 (mesin Kokoro EN + arboTTS ID bila lolos gate; Web Speech tetap fallback; unduh model Wi-Fi otomatis, data seluler dengan konfirmasi; teks tidak dikirim ke jaringan), §11 (`speech.ts`), §19 (risiko). Dijadwalkan Fase 5, spike arboTTS lebih awal. Keputusan Bimo: setuju semua rekomendasi. |
| 1.22 | 6 Des 2026 | CR-015: kotak sama tinggi, hapus label Gratis/Terkunci (grayout + gembok kecil), ikon Font Awesome untuk UI & topik skill (unik per skill), grid Peta 3–4 skill. §9.1 poin 8. harness2 ditolak. Keputusan Bimo: setuju semua rekomendasi. |
| 1.23 | 6 Des 2026 | CR-016: Landing 8 mapel statis (tanpa grayout/gembok), kotak sama tinggi juga di Landing/Explore/Challenge, **mainan khusus per skill untuk semua mapel** (menggantikan alat `items` data-driven, D-018 b) + Challenge visual. §9.1 poin 9. Keputusan Bimo: mainan khusus per skill; mockup dulu (B16). |
| 1.24 | 6 Des 2026 | CR-017: selaraskan PRD dengan ADR D-021 (disetujui Bimo). §6.4 (`explore.toy`, `items` dipensiunkan), FR-5 (mainan khusus per skill, seret + alternatif ketuk), §9.3 butir 5. Tidak ada FR/DB/API/harga/auth baru. |
| 1.25 | 7 Des 2026 | CR-018 (umpan balik B17, disetujui Bimo): mainan "less text". FR-5 alat manipulatif (label tersembunyi kelas 1–2 + suara nama benda, instruksi di atas, kalimat hasil tanpa sisa), FR-8 (antrian & prioritas suara). Tidak ada tabel DB/API/harga/auth/engine yang berubah. |
| 1.26 | 7 Des 2026 | CR-019: petunjuk Explore teks saja untuk semua kelas (tanpa baca otomatis, tanpa tombol 🔊, tanpa sorot kata). FR-5 tata letak, FR-8. Suara nama benda & kalimat hasil tetap; Challenge tidak berubah. Keputusan Bimo: hapus semua audio petunjuk, semua kelas. |
| 1.27 | 10 Des 2026 | CR-021 (disetujui Bimo): penulis AI pemanis untuk caption marketing lewat gateway OmniRoute. FR-14 poin 1 diubah + poin 7 baru + AC; Fase 5. Templat tetap dasar & fallback, AI hanya menulis draf, semua teks AI wajib disetujui, gambar tetap templat. Skema/§8.3/§17.2 dirinci di task spike Fase 5. |
