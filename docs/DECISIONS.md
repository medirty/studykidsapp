# DECISIONS — Log Keputusan

Format ADR singkat. Tambahkan entri baru di paling bawah. Setiap dependency baru wajib dicatat di sini (alasan, lisensi, ukuran). Saran refactor besar di luar task juga ditulis di sini.

## Template

```
## D-NNN — Judul (tanggal)
- **Status:** diusulkan | disetujui | digantikan oleh D-XXX
- **Konteks:** kenapa keputusan ini perlu
- **Keputusan:** apa yang dipilih
- **Alternatif:** yang dipertimbangkan
- **Konsekuensi:** dampak, lisensi, ukuran (untuk dependency)
```

## Entri

D-001 s.d. D-007 dibuat di T0.3 (22 Nov 2026) sebagai acuan T0.4–T0.11. Rencana: [plans/phase-0-T0.3.md](plans/phase-0-T0.3.md). Versi & lisensi dicek dari registry npm dan Packagist pada 22 Nov 2026 (tanpa instalasi).

## D-001 — Layout repo & npm workspaces (22 Nov 2026)
- **Status:** disetujui
- **Konteks:** PRD §11 menetapkan `frontend/`, `backend/`, `scripts/`, `docs/` di satu repo. Perlu diputuskan di mana `package.json`, lockfile, dan `.env` frontend berada, supaya `npm run dev` bisa dijalankan dari root (§17.1).
- **Keputusan:**
  - Folder persis mengikuti PRD §11. Tidak ada folder tingkat atas tambahan.
  - **npm workspaces**: `package.json` root (privat, `"workspaces": ["frontend"]`) berisi script orkestrasi + `concurrently`. `frontend/package.json` berisi dependency & script frontend. Satu lockfile `package-lock.json` di root; `node_modules/` di-hoist ke root.
  - Backend dikelola Composer sendiri: `backend/composer.json`, `backend/composer.lock`, `backend/vendor/`. Tidak masuk workspaces npm.
  - `.env` frontend tetap di **root** (sesuai §11). `frontend/vite.config.ts` memakai `envDir: '..'`.
  - Admin = entry Vite kedua (`frontend/admin/`, multi-page `build.rollupOptions.input`), bukan package terpisah.
  - Script Node lintas-bagian (`check-bundle-size`, `run-php`, `db-reset`, `doctor`) di `scripts/`, tanpa dependency (hanya modul bawaan Node), helper murni di `scripts/lib/` dengan test `node --test`.
- **Alternatif:** (a) tanpa workspaces, `cd frontend && npm i` terpisah: dua lockfile & dua `npm install`, lebih mudah lupa. (b) pnpm/yarn: tambah tool baru tanpa manfaat berarti.
- **Konsekuensi:** satu `npm install` di root cukup. CI memakai `npm ci` di root. Perintah frontend dari root: `npm run <script> -w frontend`.

## D-002 — Kontrak script npm & Composer (22 Nov 2026)
- **Status:** disetujui
- **Konteks:** CLAUDE.md dan PRD §15/§17.1 merujuk `npm run dev|build|check|test:e2e|db:reset` dan `composer test|lint`. Nama ini harus tetap, isinya diimplementasi bertahap di T0.4–T0.10. PHP lokal harus `PHP_BIN` (8.4), bukan `php` di PATH (XAMPP 8.2).
- **Keputusan:**

  **Root `package.json`** (dijalankan dari root):

  | Script | Isi | Task |
  |---|---|---|
  | `dev` | `concurrently -k -n web,api "npm:dev:web" "npm:dev:api"` | T0.9 |
  | `dev:web` | `npm run dev -w frontend` (Vite :5173, proxy `/api` → :8000) | T0.9 |
  | `dev:api` | `node scripts/run-php.mjs -S localhost:8000 -t backend/public` | T0.9 |
  | `build` | `npm run build -w frontend` | T0.4 |
  | `check` | `npm run check -w frontend` | T0.5 |
  | `test:e2e` | `npm run test:e2e -w frontend` | T0.6 |
  | `test:api` | `node scripts/run-php.mjs backend/vendor/bin/phpunit -c backend/phpunit.xml.dist` | T0.7 |
  | `lint:api` | PHPStan + PHP-CS-Fixer (dry-run) lewat `run-php.mjs` | T0.7 |
  | `db:migrate` | Phinx `migrate` lewat `run-php.mjs` | T0.8 |
  | `db:reset` | `node scripts/db-reset.mjs` → rollback semua + migrate + seed, dengan pengaman env (D-003) | T0.8 |
  | `doctor` | `node scripts/doctor.mjs` | T0.4 (script sudah ada) |
  | `format` | `npm run format -w frontend` | T0.5 |

  **`frontend/package.json`:**

  | Script | Isi |
  |---|---|
  | `dev` / `build` / `preview` | `vite` / `vite build` / `vite preview` |
  | `lint` | `eslint . && prettier --check .` |
  | `format` | `prettier --write .` |
  | `typecheck` | `svelte-check --tsconfig ./tsconfig.json --fail-on-warnings` |
  | `test` | `vitest run` |
  | `size` | `node ../scripts/check-bundle-size.mjs dist` |
  | `check` | `lint` → `typecheck` → `test` → `build` → `size` (berhenti di langkah pertama yang gagal) |
  | `test:e2e` | `playwright test` |

  **`backend/composer.json` scripts:** `test` (`@php vendor/bin/phpunit`), `lint` (`@php vendor/bin/phpstan analyse` + `@php vendor/bin/php-cs-fixer check`), `fix` (`php-cs-fixer fix`), `migrate` (`phinx migrate`).

  **`scripts/run-php.mjs`** (T0.7, tanpa dependency): baca `PHP_BIN` dari `backend/.env` (pakai `parseEnv` di `scripts/lib/doctor-utils.mjs`), fallback `php` bila kosong (CI/server), teruskan argumen & exit code.
- **Alternatif:** memanggil `composer test` di lokal: Composer berjalan dengan PHP tempat ia di-install (kemungkinan XAMPP 8.2), jadi tidak menjamin 8.4. `cross-env` untuk set env di script: tidak perlu karena env build diset di workflow CI (D-003).
- **Konsekuensi:** di lokal pakai `npm run test:api` / `lint:api` (pasti PHP 8.4). `composer test` / `composer lint` tetap valid dan dipakai CI (matrix PHP 8.2 & 8.4). Nama script di atas adalah kontrak: mengganti nama = ADR baru.

## D-003 — Kontrak variabel env (22 Nov 2026)
- **Status:** disetujui
- **Konteks:** PRD §10.2 (mode lokal), §17.1 (`backend/.env`), §17.5 (`VITE_BASE`, GitHub Secrets, repo public). Env frontend ikut masuk bundle → publik; env backend berisi rahasia.
- **Keputusan:**

  **Frontend — `.env` di root** (template `.env.example`; semua nilai publik, dibaca saat build):

  | Variabel | Nilai | Default | Dipakai di |
  |---|---|---|---|
  | `VITE_BASE` | `/` (lokal, produksi, staging) · `/studykidsapp/` (GitHub Pages) | `/` | `vite.config.ts` `base`, scope & `start_url` PWA, router |
  | `VITE_API_MODE` | `local` (IndexedDB, tanpa backend) · `api` (REST ke backend) | `local` | `services/api.ts` memilih adapter |

  - URL API **tidak** dijadikan env: `services/api.ts` memakai `` `${import.meta.env.BASE_URL}api/` `` (relatif terhadap base, tidak hardcode `/`). Lokal di-proxy Vite ke `localhost:8000`; produksi/staging = `public_html/api/` (§10.2).
  - Nama mode `api` mengikuti `.env.example` dari T0.2 (menggantikan "remote" di rencana fase).
  - Build Pages: workflow `deploy-pages.yml` men-set `VITE_BASE=/studykidsapp/` dan `VITE_API_MODE=local` di blok `env:` (bukan file `.env` yang di-commit).
  - Port dev (5173, 8000) adalah konstanta di config, bukan env.
  - Dilarang menaruh rahasia apa pun di variabel `VITE_*`.

  **Backend — `backend/.env`** (template `backend/.env.example`; di-ignore Git; di server berada di luar `public_html`; dimuat `vlucas/phpdotenv`):

  | Variabel | Isi | Ada sejak |
  |---|---|---|
  | `APP_ENV` | `local` · `testing` · `staging` · `production` (mengatur mode debug & pengaman `db:reset`) | ditambahkan ke `.env.example` di T0.7 |
  | `PHP_BIN` | path PHP 8.4 lokal; kosong di CI/server → `php` | T0.2 |
  | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_TEST_NAME`, `DB_USER`, `DB_PASS` | koneksi MySQL/MariaDB; `DB_PASS` hanya diisi di `.env` asli | T0.2 |
  | `SMTP_*` | email PHPMailer | Fase 4 (nama pasti ditentukan saat itu) |
  | `MIDTRANS_*` | kunci gateway, hanya di `.env` server | Fase 6 |

  - Test PHPUnit memakai `DB_TEST_NAME`, tidak pernah `DB_NAME`.
  - **Pengaman `db:reset`:** menolak jalan kecuali `APP_ENV` ∈ {`local`, `testing`} **dan** nama DB berakhiran `_dev` atau `_test`.

  **GitHub Secrets** (bukan file env, §17.5): `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_METHOD`, `DEPLOY_SSH_KEY`/`DEPLOY_FTP_PASSWORD` (Fase 4).
- **Alternatif:** `VITE_API_URL` sebagai env: tidak perlu karena API selalu di `<base>api/`; menambah peluang salah konfigurasi.
- **Konsekuensi:** menambah variabel env = update `.env.example` terkait + tabel ini di PR yang sama.

## D-004 — Versi runtime: Node, PHP, TypeScript (22 Nov 2026)
- **Status:** diusulkan — butuh tindakan Bimo (upgrade Node, lihat B9 di `PROGRESS.md`) sebelum T0.5
- **Konteks:** Laptop memakai Node 22.12.0 (doctor mensyaratkan ≥ 22.12). Versi stabil terbaru beberapa tool mensyaratkan lebih: ESLint 10 & `@eslint/js` 10 → Node ≥ 22.13; `@lhci/cli` 0.16 → ≥ 22.19; `jsdom` 31 → ≥ 22.22. Vite 8, Vitest 5, `@axe-core/playwright` 4.14 → ≥ 22.12. Node 22 berakhir dukungan April 2027 (sekitar waktu launch); Node 24 adalah LTS aktif.
- **Keputusan:**
  - **Node 24 LTS** untuk lokal & CI (`engines.node: ">=22.22"` di root `package.json`, `.nvmrc`/`node-version: 24` di CI). Doctor dinaikkan ke ≥ 22.22 di T0.4.
  - **PHP:** dev & produksi 8.4, kode kompatibel 8.2 (PRD §10.1). `backend/composer.json` memakai `"config": {"platform": {"php": "8.2.0"}}` agar lockfile hanya berisi paket yang jalan di 8.2; CI menguji 8.2 & 8.4.
  - **TypeScript `~6.0`**, bukan 7.0: `svelte-check` 4.7 hanya mendukung TS `^5 || ^6` dan `typescript-eslint` 8.73 mendukung `<6.1`. Naik ke TS 7 setelah kedua tool mendukung (Dependabot).
- **Alternatif:** tetap Node 22.12 dengan ESLint 9 + jsdom lama: jalan, tapi mengunci versi lama dan Node 22 habis dukungan dekat launch.
- **Konsekuensi:** Bimo perlu upgrade Node (`winget upgrade OpenJS.NodeJS.LTS` atau installer Node 24 LTS) — instalasi butuh izin Bimo. Jika ditunda, T0.5 memakai ESLint 9 sebagai fallback dan dicatat di ADR baru.

## D-005 — Dependency frontend + lisensi (22 Nov 2026)
- **Status:** disetujui (hanya yang tertulis; dependency lain wajib ADR baru)
- **Konteks:** Stack final PRD §10.1; budget JS awal ≤ 120 KB gzip (§8.1). Semua lisensi harus permisif untuk produk komersial closed-source.
- **Keputusan:** versi = mayor terbaru stabil per 22 Nov 2026, dipasang dengan `^` (TypeScript `~`); versi persis dikunci di lockfile.

  **Runtime (masuk bundle)** — ukuran gzip adalah perkiraan, angka pasti diukur `check-bundle-size`:

  | Paket | Versi | Lisensi | Ukuran gzip (perk.) | Dimuat | Alasan | Dipasang |
  |---|---|---|---|---|---|---|
  | `svelte` | ^5.59 | MIT | ~5–15 KB runtime | awal | framework UI, bundle kecil | T0.4 |
  | `svelte-spa-router` | ^5.1 | MIT | ~3 KB | awal | routing hash, jalan di Pages & hosting statis; peer `svelte ^5` | Fase 2 |
  | `dexie` | ^4.4 | Apache-2.0 | ~30 KB | awal atau lazy setelah render pertama | IndexedDB untuk progress offline & antrian | Fase 2/3 |
  | `workbox-window` (via `vite-plugin-pwa`) | ^7.4 | MIT | ~2 KB | awal | registrasi service worker | Fase 2 |
  | `uplot` | ^1.6 | MIT | ~20 KB | **lazy** (laporan ortu & admin) | grafik ringan | Fase 4/5 |
  | `canvas-confetti` | ^1.9 | ISC | ~5 KB | **lazy** | efek perayaan | Fase 3 |

  Perkiraan JS awal = Svelte + router + Dexie + workbox-window + kode app ≈ 40–50 KB + kode app, aman di bawah 120 KB. Bila mepet, `db.ts` (Dexie) di-import dinamis.

  **Dev (tidak masuk bundle):**

  | Paket | Versi | Lisensi | Alasan | Dipasang |
  |---|---|---|---|---|
  | `vite` | ^8.3 | MIT | bundler/dev server | T0.4 |
  | `@sveltejs/vite-plugin-svelte` | ^7.3 | MIT | plugin Svelte untuk Vite 8 | T0.4 |
  | `typescript` | ~6.0 | Apache-2.0 | TS strict (lihat D-004) | T0.4 |
  | `vite-plugin-pwa` | ^2.0 | MIT | manifest + service worker Workbox | Fase 2 |
  | `svelte-check` | ^4.7 | MIT | typecheck `.svelte` | T0.5 |
  | `eslint`, `@eslint/js` | ^10 | MIT | lint (aturan `no-console`) | T0.5 |
  | `typescript-eslint` | ^8.73 | MIT | lint TS | T0.5 |
  | `eslint-plugin-svelte` | ^3.24 | MIT | lint Svelte | T0.5 |
  | `eslint-config-prettier` | ^10.1 | MIT | matikan aturan yang bentrok dengan Prettier | T0.5 |
  | `globals` | ^17 | MIT | daftar global browser/node untuk flat config | T0.5 |
  | `prettier`, `prettier-plugin-svelte` | ^3.10, ^4.2 | MIT | format | T0.5 |
  | `vitest` | ^5.1 | MIT | unit test (environment `node` untuk engine) | T0.5 |
  | `@playwright/test` | ^1.65 | Apache-2.0 | E2E Pixel 5, iPhone 12, desktop | T0.6 |
  | `@axe-core/playwright` | ^4.14 | MPL-2.0 | cek aksesibilitas di E2E. MPL hanya copyleft per-file bila file-nya dimodifikasi; dipakai apa adanya sebagai alat test, tidak didistribusikan → aman | T0.6 |
  | `concurrently` (root) | ^10.0 | MIT | jalankan Vite + `php -S` bersamaan (§17.1) | T0.9 |

  **Tidak dipasang sebagai dependency:**
  - Lighthouse CI: dijalankan di CI dengan `npx @lhci/cli@0.16.x` (Apache-2.0, butuh Node ≥ 22.19) agar tidak membengkakkan lockfile. T0.10.
  - DOM test environment (`happy-dom` MIT atau `jsdom` MIT) dan `@testing-library/svelte` (MIT): ditunda sampai ada test komponen pertama; dicatat di ADR saat itu.
  - `@types/node`, `@tsconfig/svelte`, `cross-env`: tidak perlu untuk Fase 0.
- **Alternatif:** framework CSS (Tailwind dsb.) — ditolak PRD §10.1. Router lain (`svelte-routing`, SvelteKit) — SvelteKit terlalu berat untuk SPA statis + PHP.
- **Konsekuensi:** semua lisensi runtime permisif (MIT/ISC/Apache-2.0) → tidak ada kewajiban membuka kode. Apache-2.0 (Dexie): sertakan pemberitahuan lisensi pihak ketiga di build (komentar lisensi dipertahankan bundler) — dicek saat Fase 7.

## D-006 — Dependency backend + lisensi (22 Nov 2026)
- **Status:** disetujui (hanya yang tertulis)
- **Konteks:** PRD §10.1 (Slim 4, PDO, Phinx, PHPMailer, PHPUnit, PHPStan level 6, PHP-CS-Fixer). Kode harus jalan di PHP 8.2 (D-004). Shared hosting: `vendor/` di luar `public_html`, deploy dengan `composer install --no-dev`.
- **Keputusan:**

  **Runtime (`require`):**

  | Paket | Versi | Lisensi | Syarat PHP | Alasan | Dipasang |
  |---|---|---|---|---|---|
  | `php` + `ext-pdo`, `ext-pdo_mysql`, `ext-mbstring`, `ext-json` | ^8.2 | — | — | runtime + driver DB (PDO bawaan, bukan paket) | T0.7 |
  | `slim/slim` | ^4.15 | MIT | 8.2–8.6 | micro-framework REST | T0.7 |
  | `slim/psr7` | ^1.8 | MIT | ^8.0 | implementasi PSR-7 resmi Slim | T0.7 |
  | `php-di/php-di` | ^7.1 | MIT | ≥ 8.0 | container PSR-11 dengan autowiring → controller/service/repository bisa disuntik tanpa wiring manual | T0.7 |
  | `vlucas/phpdotenv` | ^5.8 | BSD-3-Clause | ^8.0 | membaca `backend/.env` (shared hosting tidak menyediakan env var) | T0.7 |
  | `robmorgan/phinx` | ^0.16 | MIT | 64-bit ≥ 8.1 | migrasi & seed (§17.1). Membawa `cakephp/database` (MIT) | T0.8 |
  | `phpmailer/phpmailer` | ^7.2 | LGPL-2.1 | ≥ 5.5 | kirim email SMTP hosting. LGPL: dipakai sebagai library tanpa modifikasi → aman untuk kode closed-source | Fase 4 |

  **Dev (`require-dev`):**

  | Paket | Versi | Lisensi | Alasan | Dipasang |
  |---|---|---|---|---|
  | `phpunit/phpunit` | ^11.5 | BSD-3-Clause | unit/integration test. **Bukan 12/13**: PHPUnit 12 butuh PHP 8.3, 13 butuh 8.5 | T0.7 |
  | `phpstan/phpstan` | ^2.3 | MIT | static analysis level 6 | T0.7 |
  | `friendsofphp/php-cs-fixer` | ^3.95 | MIT | format (PER-CS) | T0.7 |

- **Alternatif:** tanpa container (closure route saja): wiring manual makin rumit di Fase 4. `illuminate/database`/Doctrine: berat, PRD minta PDO langsung. Symfony Mailer: lebih besar dari PHPMailer.
- **Konsekuensi:** `vendor/` produksi kecil (tanpa dev). Pembayaran (Midtrans) tidak memakai SDK di Fase 0; diputuskan di Fase 6 dengan ADR baru.

## D-007 — Cara cek performance budget (22 Nov 2026)
- **Status:** disetujui
- **Konteks:** PRD §8.1 mewajibkan budget dicek di CI: JS awal ≤ 120 KB gzip, CSS awal ≤ 25 KB, per chunk mini game ≤ 60 KB, per JSON unit ≤ 15 KB, gambar ≤ 50 KB; Lighthouse mobile ≥ 90.
- **Keputusan:**
  - `scripts/check-bundle-size.mjs` (T0.5, tanpa dependency, `node:zlib` `gzipSync`). Vite diset `build.manifest: true`; script membaca `dist/.vite/manifest.json`:
    - **JS awal** = chunk entry `index.html` + semua `imports` statisnya (rekursif). `dynamicImports` tidak dihitung.
    - **CSS awal** = `css` milik chunk-chunk awal tersebut.
    - Entry admin dihitung terpisah (tidak masuk budget app anak).
    - Chunk dari `src/games/**` ≤ 60 KB masing-masing; `src/content/**/*.json` ≤ 15 KB; gambar di `dist` ≤ 50 KB. Aturan ini aktif begitu file jenis itu ada (Fase 2/3), angka diambil dari satu objek konfigurasi di script.
    - Cetak tabel ukuran; exit code 1 bila ada yang melewati batas.
  - Logika hitung (parse manifest, kumpulkan chunk awal, bandingkan budget) di `scripts/lib/` sebagai fungsi murni dengan test `node --test` (TDD).
  - Lighthouse CI di `ci.yml` (T0.10) dengan preset mobile, assert `categories:performance ≥ 0.9`, LCP < 2500 ms, CLS < 0.1.
- **Alternatif:** `size-limit`/`bundlesize`: dependency tambahan dan tidak paham pembagian awal vs lazy dari manifest Vite.
- **Konsekuensi:** `npm run check` gagal bila budget dilanggar; T0.5 wajib membuktikan dengan pelanggaran sengaja.

## D-008 — Skill tambahan ponytail & security-review (CR-003, 23 Nov 2026)
- **Status:** disetujui (CR-003, Bimo)
- **Konteks:** PRD v1.9 §16.4.1. Sebelum dipasang, `SKILL.md`, hook, dan script dibaca; tidak ada panggilan jaringan (kecuali webhook opsional ponytail, kosong secara default), tidak ada penghapusan file di luar bendera/tmp milik plugin.
- **Keputusan:**
  - **ponytail** `5.3.3`, MIT, repo `DietrichGebert/ponytail`, commit `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10`. Plugin scope project (`ponytail@ponytail`), marketplace dideklarasikan di `.claude/settings.json` → `extraKnownMarketplaces`. Auto-update **tidak** diaktifkan; update hanya lewat CR/PR. Nama skill di Claude Code: `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help` (nama di field `skills:` agent diverifikasi di sesi baru).
  - **security-review** dari ECC (MIT), commit `4adeee6732a12d1540f49a4d50a38ce8c97f9a53`, hanya folder `skills/security-review` (`SKILL.md`, `cloud-infrastructure-security.md`) disalin ke `.claude/skills/security-review/`. Tanpa hooks/rules/agents/memory/installer.
- **Efek samping ponytail yang diketahui:** (1) 3 hook (SessionStart, SubagentStart, UserPromptSubmit) menambah aturan + peta kode (maks 2000 karakter) ke konteks tiap sesi; (2) menulis di luar project: `~/.claude/.ponytail-active`, salinan script statusline di `~/.claude`, catatan biaya/token per giliran di `~/.config/ponytail/band/*.csv` (lokal); (3) menyarankan edit `settings.json` global untuk statusline: **ditolak**, tidak diubah. Bisa dimatikan: `PONYTAIL_MAP=0` (peta kode), `/ponytail band off`, `/ponytail off`.
- **Catatan security-review:** contoh kode untuk Next.js/Supabase/Solana, bukan PHP/Slim/PDO. Di task auth/pembayaran, padukan dengan checklist keamanan PRD §15 (PDO prepared statements, CSRF Slim, anti-IDOR).
- **Alternatif:** ECC paket penuh (ditolak, lihat PRD §16.4); graphify (ditunda ke awal Fase 4, §16.4.2).
- **Konsekuensi:** `scripts/doctor.mjs` mengecek ponytail aktif + `.claude/skills/security-review/SKILL.md`.

## D-009 — MariaDB 11.8 lokal & koneksi DB tahan-beda-server (CR-004, 23 Nov 2026)
- **Status:** disetujui (CR-004, Bimo)
- **Keputusan:** MariaDB **11.8.2** dipasang lewat `winget` (MSI, service `MariaDB`, Running + Automatic) di `C:\Program Files\MariaDB 11.8` (path sesuai rencana, tidak berbeda). Password root acak di `%USERPROFILE%\.studykids\mariadb-root.txt` (ACL hanya user Windows), di luar repo. `scripts/db-setup.ps1` membuat DB dev/test + user `studykids`. `Database::pdo()` mengeset `sql_mode` ketat, `time_zone='+00:00'`, `utf8mb4_unicode_ci` (test: `DatabaseSessionTest`). CI memakai `mariadb:11.8`. Nama job CI tidak diubah.
- **Catatan:** user `studykids` dibuat untuk `'localhost'` saja; koneksi `127.0.0.1` tetap diterima MariaDB (diverifikasi doctor). XAMPP tidak di-uninstall (rollback: start MySQL XAMPP + kembalikan `backend/.env`).

## D-010 — Skill impeccable menggantikan frontend-design (CR-005, 24 Nov 2026)
- **Status:** disetujui (CR-005, Bimo)
- **Keputusan:** `npx impeccable install --providers=claude --scope=project -y` (impeccable skill `4.10.0`, engine `v0.1.27`, Apache-2.0). Plugin `frontend-design` di-uninstall dan dihapus dari `enabledPlugins`; `doctor` tidak lagi memintanya, tetapi mengecek `.claude/skills/impeccable/SKILL.md`.
- **Penyimpangan dari installer:** installer menambah 5 subagent `impeccable-*` di `.claude/agents/`. Dihapus karena PRD §16.2 hanya mengizinkan 4 subagent (maks 1 bersamaan). Skill punya jalur tanpa subagent.
- **Efek samping yang diketahui:** (1) engine biner diunduh ke `~/.impeccable/bin/` (di luar project); (2) hook SessionStart/PostToolUse/Stop ditulis ke `.claude/settings.local.json` (git-ignored, hanya laptop ini) dan memindai file UI setelah Edit/Write; (3) skill menulis `PRODUCT.md`, `DESIGN.md`, `.impeccable/` saat `/impeccable init` / `document`; (4) mode `live` dan Apply menjalankan CLI `claude`/`codex` dengan izin dilewati: **jangan dipakai** (set `IMPECCABLE_LIVE_COPY_AGENT=off`). Hook tidak dipakai di CI.
- **Aturan pakai:** impeccable tidak boleh menang atas PRD §8.5/§9, `tokens.css`, i18n, dan brand (PRD yang berlaku). Hasil desain tetap lewat persetujuan Bimo (§17.5).
- **Belum dikerjakan:** `/impeccable init` (menulis `PRODUCT.md`) dijalankan di awal Fase 1, bersama Bimo.

## D-011 — Arsitektur frontend Fase 2: route, store, Dexie, api.ts, ikon, DOM test env (T2.0, 26 Nov 2026)
- **Status:** diusulkan (T2.0; berlaku setelah PR di-review)
- **Konteks:** Fase 2 membangun fondasi FE ([plans/phase-2.md](plans/phase-2.md), rencana task [plans/phase-2-T2.0.md](plans/phase-2-T2.0.md)). Acuan: PRD §8.1 (JS awal ≤ 120 KB gzip; saat ini **16,81 KB**), §8.4 (privasi anak), §10.1–10.2 (mode `local`), §11, §12.2, FR-2, FR-3; D-003, D-004, D-005, D-007. Tipe data: [`frontend/src/services/types.ts`](../frontend/src/services/types.ts).
- **Keputusan:**

  **(a) Route — `svelte-spa-router` mode hash (`#/…`).**

  | Route | Layar | Muat | Dibangun |
  |---|---|---|---|
  | `/` | Landing | awal | T2.10 |
  | `/start` | Pilih kelas / profil | awal | T2.11 |
  | `/home` | Beranda | awal | T2.11 |
  | `*` | 404 ramah | awal | T2.5 |
  | `/subject/:subjectId` | Peta belajar | lazy | Fase 3 |
  | `/session/:skillId` | Sesi: soal → feedback → ringkasan (state di dalam route, bukan route terpisah) | lazy | Fase 3 |
  | `/explore/:skillId` | Explore: alat coba-coba + petunjuk + toggle Explore/Challenge (D-015, D-018; tidak menulis progres) | lazy | Fase 3 (T3.23n) |
  | `/game/:gameId` | Mini game (1 chunk per game, D-007) | lazy | Fase 3 |
  | `/report` | Laporan anak | lazy | Fase 3 |
  | `/unlock` | Paywall / kode aktivasi | lazy | Fase 4 |
  | `/parent`, `/parent/*` | Parent Gate + area ortu (laporan, langganan, saran, pengaturan) | lazy + `conditions` gate | Fase 4 |

  - Lazy = `wrap({ asyncComponent: () => import('./routes/X.svelte') })`. Admin **bukan** route: entry Vite terpisah (D-001, FR-13).
  - Alasan: hash tidak butuh rewrite server → jalan sama di GitHub Pages `/studykidsapp/` dan Hostinger tanpa `404.html`/`.htaccess`; route tidak bergantung `VITE_BASE`. Hanya Landing yang perlu SEO, dan Landing ada di `/` tanpa hash. Kedalaman tetap ≤ 3 level (§9.1 no. 5).
  - Budget: router ±3 KB + 4 layar alur pertama di JS awal; sisanya chunk lazy (tidak dihitung, D-007).

  **(b) Store — Svelte 5 runes, bukan `svelte/store`.**
  - File `stores/profile.svelte.ts`, `stores/settings.svelte.ts`, `stores/entitlement.svelte.ts` (folder §11 tetap). Masing-masing class dengan field `$state` dan getter turunan, diekspor sebagai satu instance + factory `createXStore(api: Api)` agar test bisa menyuntik `Api` palsu.
  - `profile`: `list`, `activeId`, getter `active`; `load()`, `create()`, `select()`, `remove()`.
  - `settings`: `locale` = locale profil aktif, atau `DeviceSettings.locale` bila belum ada profil (Landing); `setLocale()` menulis ke profil aktif/perangkat lalu memanggil i18n (ganti teks + `<html lang>`). `prefs` (`autoRead`, `reduceMotion`) milik profil aktif.
  - `entitlement`: di mode `local` selalu `{ plan: 'demo', expiresAt: null }`; batas demo dari `PublicSettings.demo` (satu sumber, tidak disalin). Hanya untuk tampilan; server yang menegakkan (FR-10).
  - Simpan data lewat **pemanggilan method eksplisit** ke `Api` (write-through), bukan `$effect` → mudah diuji, tanpa loop effect. Svelte melarang mengekspor `$state` primitif yang di-assign ulang, maka state dibungkus class.
  - i18n (T2.2): state locale reaktif di file `.svelte.ts` terpisah (mis. `i18n/locale.svelte.ts`); `i18n/index.ts` tetap mengekspor `Locale` & `t` agar impor `../i18n` tidak berubah.
  - Alasan: runes adalah model reaktivitas utama Svelte 5, tanpa boilerplate `writable`/`subscribe`. Budget: 0 KB tambahan (bagian runtime Svelte).

  **(c) Skema Dexie v1** (`services/db.ts`, nama DB tetap `studykids` — tidak ikut `brand.config.ts`, mengganti nama = kehilangan data).

  | Tabel | Indeks Dexie v1 | Isi (tipe di `types.ts`) |
  |---|---|---|
  | `profiles` | `id` | `Profile`: UUID, `serverId`, `nickname`, `grade`, `avatarId`, `locale`, `prefs`, waktu |
  | `settings` | `key` | `SettingRow`: `activeProfileId`, `locale` perangkat |
  | `progressEvents` | `clientEventId, profileId, [profileId+skillId], createdAt` | `ProgressEvent` (cermin `progress_events` §12.1) |
  | `skillMastery` | `[profileId+skillId], profileId` | `SkillMastery` |
  | `syncQueue` | `clientEventId, profileId, enqueuedAt` | `SyncQueueItem` (referensi event, dihapus setelah ack server Fase 4) |

  - **Privasi §8.4:** anak hanya punya nama panggilan, kelas, `avatarId` (salah satu 12 avatar bawaan, bukan unggahan), locale, preferensi, dan progress. Tidak ada field email/HP/foto/lokasi; PIN tidak disimpan lokal (Fase 4, `pin_hash` di server). Token/sesi auth **tidak pernah** ke IndexedDB/`localStorage` (cookie `HttpOnly`, §8.3). `nickname` divalidasi (trim, 1–20 karakter) dan hanya dirender sebagai teks (tanpa `{@html}`).
  - **Idempoten (FR-2, §12.2):** `clientEventId` = UUID v4 dari `crypto.randomUUID()` menjadi PK `progressEvents` dan `syncQueue` → event ganda ditolak oleh PK; `recordProgress` menulis event + mastery + antrian dalam satu transaksi. `randomUUID` tidak ada di Safari iOS 15.0–15.3 (§8.6 iOS 15+) → T2.6 menyediakan fallback v4 dari `crypto.getRandomValues` di `lib/`.
  - **Hapus profil** menghapus baris di semua tabel lewat indeks `profileId` dalam satu transaksi (§8.4 hak hapus).
  - **ID profil lokal = UUID**, bukan angka: aman saat merge ke akun dari beberapa perangkat (FR-2); `serverId` diisi saat merge.
  - Waktu disimpan sebagai string ISO UTC (`toISOString()`), sama dengan server dan bisa diurutkan.
  - **Versi/migrasi:** `db.version(1).stores({...})` sekali. Perubahan **indeks/PK/tabel** = tambah `db.version(n+1).stores({...}).upgrade(tx => …)`; deklarasi versi lama tidak pernah diedit atau dihapus (sama dengan aturan Phinx). Menambah field **tanpa indeks** tidak perlu versi baru (Dexie hanya menyimpan skema indeks); kode baca memberi default untuk baris lama. Setiap versi baru wajib test upgrade: isi data versi lama di IndexedDB tiruan → buka versi baru → data utuh. Handler `versionchange`/`blocked` menutup DB dan meminta muat ulang (dipadukan dengan prompt update SW, T2.9). Kandidat v2 yang sudah terlihat: indeks fingerprint/sesi untuk anti-repeat FR-5 (Fase 3).
  - **Risiko diketahui:** Safari menghapus storage situs (bukan PWA terpasang) setelah 7 hari tanpa interaksi. Mitigasi: `navigator.storage.persist()` saat profil pertama dibuat, dorong install PWA (T2.9), sinkron akun (Fase 4). IndexedDB gagal dibuka → pesan i18n ramah, belajar tetap jalan tanpa simpan (detail T2.6).
  - Budget: Dexie ±30 KB gzip. `db.ts` di-**import dinamis** dari adapter (method `Api` sudah async) → Landing tidak memuat Dexie; JS awal tetap ±25–40 KB.

  **(d) `services/api.ts` — satu interface `Api` (lihat `types.ts`), dua adapter.**
  - Method: `getPublicSettings`, `getEntitlement`, `listProfiles`, `saveProfile`, `deleteProfile`, `getSetting`, `setSetting`, `recordProgress`, `listMastery`. Endpoint akun/auth/order (§13) ditambahkan ke interface saat Fase 4/6, bukan sekarang.
  - Adapter `local`: hanya Dexie + `PublicSettings` dari config lokal (harga §4.2 no. 11, `demo.subjects`, `demo.unit_limit = 2`; `earlyBirdSlotsLeft: null` → penghitung slot disembunyikan, FR-1). **Tanpa request jaringan.**
  - Adapter `api`: menulis ke Dexie dulu (offline-first, §12.2), lalu bicara ke `` `${import.meta.env.BASE_URL}api/` `` (D-003); di Fase 2 berupa stub yang melempar "belum tersedia". Pengiriman `syncQueue` ke `POST /api/sync` ada di `services/sync.ts` (Fase 4). Bentuk JSON di kabel diputuskan di `backend/API.md` Fase 4; adapter memetakan ke tipe ini.
  - Pemilihan: `import.meta.env.VITE_API_MODE === 'api' ? apiAdapter : localAdapter` di `api.ts`. Env dibaca saat build sehingga cabang lain dibuang bundler → build Pages (`local`) tidak membawa kode `fetch`. Budget: hanya satu adapter (±1–2 KB) di bundle.

  **(e) Ikon — SVG buatan sendiri, inline lewat komponen `Icon`.**
  - Set awal (T2.3): `lock`, `speaker`, `star`, `flame` (streak), `check`, `cross`, `arrow-left`, `arrow-right`, `home`, `settings`. `viewBox="0 0 24 24"`, `stroke="currentColor"` (warna dari token lewat `color`), garis membulat agar serasi dengan Kiko. Path disimpan di satu map TS; tanpa `<text>`/`<script>`.
  - Dekoratif → `aria-hidden="true"`; bermakna → label i18n. Status tetap ikon + teks (§8.5).
  - Alasan: emoji tampil berbeda per HP (catatan gate Fase 1 no. 5, [plans/gate-phase-1.md](plans/gate-phase-1.md)); library ikon (mis. Lucide) = dependency + atribusi untuk ±10 ikon. Inline (bukan sprite `<use href>`) → tanpa request tambahan dan tidak terpengaruh base path.
  - Lisensi: karya sendiri, dicatat di `docs/ASSET_LICENSES.md` (T2.3). Budget: ±10 × 200 B ≈ < 1 KB gzip.

  **(f) DOM test env — `jsdom`** (MIT, dev-only), environment per-file lewat komentar `// @vitest-environment jsdom` di test komponen; default Vitest tetap `node` (engine, generator, services).
  - Alasan: AC T2.4 (fokus terjebak di `Modal`, kueri role/label) butuh perilaku DOM yang paling dekat spesifikasi; jsdom adalah env acuan Testing Library. Selisih kecepatan happy-dom tidak berarti untuk puluhan test. Syarat jsdom terbaru Node ≥ 22.22 sudah dipenuhi (lokal v22.23.5, CI Node 24, D-004). happy-dom punya riwayat celah keamanan eksekusi skrip (2024–2025) — risiko kecil untuk test, tapi tidak ada alasan memilihnya.
  - T2.1 memasang `jsdom` + `@testing-library/svelte` dengan ADR dependency (versi, lisensi, ukuran) dan menambah plugin `svelte()` + `svelteTesting()` ke `vitest.config.ts` (dibutuhkan juga untuk menguji store `.svelte.ts`).
  - Budget: 0 KB (tidak masuk bundle).

- **Alternatif:** (a) mode history: butuh rewrite di tiap hosting & `404.html` di Pages. (b) `svelte/store` `writable`: boilerplate subscribe, gaya Svelte 4. (c) satu tabel event dengan kolom `syncedAt` tanpa `syncQueue`: lebih sedikit tabel, tapi rencana fase meminta antrian terpisah yang nanti bisa memuat operasi selain progress. Prefs di tabel `settings` per profil: dua bentuk baris di satu tabel, tipe longgar. (d) fetch langsung dari store: test butuh mock jaringan, mode lokal sulit dijamin tanpa request. (e) emoji / Lucide. (f) happy-dom.
- **Konsekuensi:** perkiraan JS awal setelah Fase 2 = 16,81 KB + router ±3 + workbox-window ±2 + layar alur pertama, komponen & store ±10–15 KB ≈ **35–40 KB** tanpa Dexie (±65–70 KB bila Dexie terpaksa statis), jauh di bawah 120 KB; angka nyata dicatat di T2.5/T2.6/T2.12. Tidak ada dependency baru di ADR ini; `jsdom`, `@testing-library/svelte`, dan (bila dipakai) `fake-indexeddb` diputuskan di ADR T2.1/T2.6.

## D-012 — Dependency test komponen: jsdom + @testing-library/svelte (T2.1, 26 Nov 2026)

- **Status:** diterapkan (melaksanakan D-011 f).
- **Konteks:** Test komponen UI (E1 Fase 2) butuh DOM; engine/services tetap di environment `node`.
- **Keputusan:** dua devDependency di `frontend/` (tidak masuk bundle produksi, 0 KB):
  - `jsdom` ^31.0.1 — MIT, ±6,9 MB unpacked, Node ≥ 22.22 (D-004).
  - `@testing-library/svelte` ^5.4.2 — MIT, ±38 KB, dukung Svelte 5; plugin `svelteTesting()` (auto-cleanup, resolve kondisi browser) ditambah ke `vitest.config.ts` bersama `svelte()`.
- **Pemakaian:** test komponen memakai komentar `// @vitest-environment jsdom` di baris pertama; tanpa komentar = `node`. Tanpa `@testing-library/jest-dom` (assertion cukup dengan `expect` bawaan; tambah bila perlu dengan ADR).
- **Alternatif:** `happy-dom` (lihat D-011 f).

## D-013 — Dependency lapisan data lokal: dexie + fake-indexeddb (T2.6, 26 Nov 2026)

- **Status:** diterapkan (melaksanakan D-011 c/d).
- **Keputusan:**
  - `dexie` ^4.4.7 (runtime) — Apache-2.0, ±3,2 MB unpacked (bundle: `api`+`db`+`sync`+Dexie = 36,6 KB gzip tanpa minify). Di-**import dinamis** dari `services/api.ts` → tidak masuk JS awal (tetap 21,14 KB gzip).
  - `fake-indexeddb` ^6.2.8 (dev) — Apache-2.0, ±0,35 MB unpacked, 0 KB bundle. Dipakai test unit lewat `import 'fake-indexeddb/auto'` (env `node`).
- **Alasan:** Dexie sudah dipilih di stack (CLAUDE.md, D-011). fake-indexeddb = IndexedDB lengkap di Node, tanpa browser untuk test unit; E2E memakai IndexedDB Chromium asli.
- **Alternatif:** `idb` (lebih kecil, tanpa transaksi/kueri indeks majemuk yang nyaman); test hanya lewat Playwright (lambat, TDD sulit).

## D-014 — Engine soal & konten Fase 3 (T3.4, 26 Nov 2026)

- **Status:** diusulkan (T3.4; berlaku setelah PR di-review Bimo — menyentuh engine & skema lokal)
- **Konteks:** Fase 3 membangun engine soal yang jalan 100% di browser (PRD §10.2) dan konten demo 3 mapel × 6 kelas ([plans/phase-3.md](plans/phase-3.md), rencana task [plans/phase-3-T3.4.md](plans/phase-3-T3.4.md)). Acuan: FR-4, FR-5, FR-6, FR-7, FR-9, FR-10 (AC konten Full), §6.2–6.5, §8.1, §8.4, §11, §12.1–12.2; D-007, D-011, D-013. Kontrak tipe: [`frontend/src/engine/types.ts`](../frontend/src/engine/types.ts), diuji `engine/types.test.ts` lewat `satisfies` (contoh unit, indeks, 9 format) → `npm run typecheck` gagal bila tipe menyimpang dari ADR ini.
- **Keputusan:**

  **(a) Skema JSON konten.** Teks selalu `{ "id", "en" }` (§6.4). Dua jenis file per mapel × kelas:

  | File | Isi | Tipe |
  |---|---|---|
  | `content/{subject}/g{grade}/index.json` | semua unit kelas itu, **judul saja** (termasuk unit terkunci) | `GradeIndex` |
  | `content/{subject}/g{grade}/u{n}.json` | unit lengkap: skill + generator + `explain` (bentuk PRD §6.4) | `Unit` |

  ```json
  { "id": "math.g1", "units": [
      { "id": "math.g1.u1", "title": { "id": "Bilangan sampai 20", "en": "Numbers to 20" } },
      { "id": "math.g1.u3", "title": { "id": "Bentuk di sekitarku", "en": "Shapes around me" } } ] }
  ```
  - Unit **terkunci** = ada di `index.json` tetapi tidak punya `u{n}.json` di `src/content/`. Tidak ada flag `locked` di data; status kunci dihitung UI dari entitlement.
  - ID: unit `{subject}.g{grade}.u{n}`, skill `{unitId}.s{n}` (§6.2). Test T3.5 memastikan ID cocok dengan path file, ID skill unik global, ≥ 3 skill/unit, ≥ 1 generator/skill, `formats` ⊆ format yang didukung generator.
  - **Bank soal** = generator `"type": "bank"` dengan `params.items: BankItem[]`. Bentuk item per format: `mcq`/`listen`/`tap` → `correct[]` + `wrong[]` (+ `speak` untuk listen); `input` → `accept[]`; `tf` → `answer`; `order` → `sequence`; `match` → `pairs`; `dragdrop` → `groups`; `draw` → `template?`. `level` item opsional (default 1). Gambar = `AssetKey` (kunci sprite/`?url`), bukan URL → aman di `/studykidsapp/`. Contoh lengkap ada di `engine/types.test.ts`.
  - Validasi skema **hanya di test** (fungsi TS di T3.5, tanpa zod/JSON Schema): konten adalah file bawaan build, bukan input pengguna → 0 KB runtime.

  **(b) Kontrak generator** (`Generator<P>` di `types.ts`; 1 file per tipe di `engine/generators/{area}/`, didaftarkan di `engine/generators/registry.ts`):
  - `generate(rng, params, level, format) → GeneratedQuestion`. Engine melengkapi `skillId`, `generator`, `fingerprint`.
  - `validate(q, given, params) → boolean` menghitung kebenaran **dari `q.core` + `params`, bukan dari `q.answer`** → validator independen (AC FR-5). UI juga memakai `validate` untuk menilai jawaban anak (satu sumber kebenaran).
  - `core` = parameter inti (mis. `{ a: 3, b: 4 }`; bank: `{ item: "i07" }`). **Fingerprint** = `cyrb53(type + "|" + key=value terurut)` dalam hex, **tanpa format** → `3 + 4` sebagai mcq dan input dihitung soal yang sama (FR-5 aturan 2).
  - ID pilihan = nilai kanonik untuk generator (mis. `"7"`) atau `c<n>`/`w<n>` untuk bank → unik per soal, `validate` tidak perlu mengurai teks.
  - Distraktor MCQ dari **kesalahan umum** (FR-5 aturan 4), mis. `arith.add`: lupa menyimpan, ±1, salah kolom; pilihan diacak `rng.shuffle`.

  **(c) Tipe `Question`/`Answer` 9 format** — union terdiskriminasi `format` (`QuestionOf<F>`):

  | Format | Field soal | `Answer` |
  |---|---|---|
  | `mcq` | `choices` (2–4) | id pilihan |
  | `input` | `inputMode: numeric \| text` | string (numeric: `,`→`.` lalu banding angka; text: trim + huruf kecil, dicocokkan ke `accept`) |
  | `tf` | — | boolean |
  | `dragdrop` | `items`, `targets` | `{ itemId: targetId }` |
  | `match` | `left`, `right` | `{ leftId: rightId }` |
  | `order` | `items` (tampil teracak) | id berurutan |
  | `tap` | `choices` | himpunan id benar (bisa > 1) |
  | `listen` | `speak` (dibacakan TTS) + `choices` | id pilihan |
  | `draw` | `template?` | `"done"` (tidak dinilai) |

  Semua soal punya `prompt`, `level`, `hint?` (fallback `Skill.explain`), `core`, `fingerprint`, `answer`. Semua teks `LocalizedText` → ganti bahasa di tengah sesi tidak membuat ulang soal.

  **(d) Seed & counter.** RNG = **mulberry32**, seed 32-bit dari **cyrb53** atas `profileId|skillId|sessionCounter|index` (FR-5 aturan 1 + `index` soal) → tiap soal bisa direproduksi sendiri tanpa memutar ulang sesi. Kedua fungsi ±10 baris, ditulis sendiri (algoritma domain publik), tanpa dependency. `sessionCounter` per `[profileId+skillId]` di tabel Dexie v2 `skillHistory`, **naik saat sesi/run game dimulai** (sesi yang ditinggal tetap memakai counter → sesi berikut tidak identik). Debug: `(profileId, skillId, counter, index)` + riwayat fingerprint → soal yang sama.

  **(e) Adaptif & petunjuk** (FR-5 aturan 5). Level 1–3 (= `ProgressEvent.difficulty`). Level awal dari mastery efektif skill: < 40 → 1, 40–74 → 2, ≥ 75 → 3. Dalam sesi: 2 benar berturut-turut → level +1 (maks 3); 2 salah berturut-turut → level −1 (min 1) **dan** soal berikutnya menampilkan petunjuk (`hint ?? explain`), juga bila sudah level 1; penghitung direset setelah naik/turun. Soal review (f) memakai level dari mastery skill-nya sendiri dan tidak mengubah level skill utama.

  **(f) Sesi, anti-repeat, rotasi, spaced repetition** (`engine/session.ts`, T3.7):
  - Ukuran sesi: kelas 1–2 = 8 soal, kelas 3–6 = 10 soal.
  - **Rotasi format:** tiap soal memilih ref generator (acak) lalu format dari `ref.formats` secara acak, kecuali format yang sudah muncul 3× berturut-turut (FR-5 aturan 3). Skill dengan satu format saja (mis. `draw`) dikecualikan; test mencatatnya.
  - **Anti-repeat:** terlarang = fingerprint di `recent` (5 sesi terakhir skill itu) ∪ sesi ini. Generate ≤ 20× dengan RNG soal yang sama; bila semua terlarang → kandidat yang tidak ada di sesi ini dengan kemunculan **paling lama**; bila tetap tidak ada → kandidat terakhir (pool terlalu kecil, dicatat test). Dalam satu sesi tidak ada fingerprint ganda selama pool ≥ ukuran sesi.
  - **Spaced repetition 20%:** `round(0,2 × ukuran)` = 2 soal dari skill lain **mapel & kelas yang sama** yang pernah dilatih dan mastery efektifnya turun ≥ 5 poin karena decay (g), urut mastery efektif terendah; posisi acak selain soal pertama. Tanpa kandidat → semua soal dari skill utama. Fingerprint soal review masuk `recent` skill review (counter-nya tidak naik).
  - Tiap jawaban → `validate` → `ProgressEvent` → `recordAndEnqueue` (D-011/D-013, satu transaksi). Event **tidak** berisi fingerprint, seed, atau teks jawaban (§8.4); bentuknya tetap cermin `progress_events` §12.1.
  - **Dexie v2:** `this.version(2).stores({ skillHistory: '[profileId+skillId], profileId' })` — hanya tabel baru, versi 1 tidak diedit (D-011 c). Tidak ada data v1 yang diubah (tanpa `upgrade`; counter mulai 0). `recent` maks 5 × 10 fingerprint per skill. Wajib: test migrasi (isi data v1 → buka v2 → data utuh, `skillHistory` bisa ditulis) dan `deleteProfile` ikut menghapus `skillHistory` lewat indeks `profileId` (§8.4). Lokal saja, tidak disinkronkan.

  - *Diterapkan T3.7* ([plans/phase-3-T3.7.md](plans/phase-3-T3.7.md)): `engine/session.ts` (`startSession`, `currentQuestion`, `answer`, `reviewSkills`, `historiesAfter`, `sessionSize`, `levelFor`, `isDone`), tabel kasus di `engine/session.test.ts`. Rincian: soal review juga diseed `rngFor(profileId, skillUtama, counter, index)` → setiap soal sesi direproduksi dari satu tuple; petunjuk setelah 2 salah tampil di soal **skill utama** berikutnya (melewati slot review); rotasi format berlaku lintas skill utama & review. `historiesAfter` idempoten → disimpan setelah start (counter naik) dan setelah tiap jawaban lewat `Api.saveSkillHistory` (sesi yang ditinggal tetap tercatat). Skill review mendapat baris `skillHistory` dengan counter 0 bila belum ada. Mode game (D-014 h) belum: ditambahkan di T3.22.

  **(g) Mastery, bintang, XP, streak** (`engine/mastery.ts`, fungsi murni, T3.6; rumus yang sama di PHP Fase 4 karena server menghitung ulang dari event, §12.2):
  - **Event dinilai** = event skill itu kecuali `format = 'draw'`, urut `createdAt` lalu `clientEventId`.
  - **Mastery tersimpan** (`SkillMastery.mastery`, tanpa decay, deterministik dari event): ≤ 20 event dinilai terbaru, bobot `w_k = 0,8^k` (k = 0 untuk terbaru), `mastery = round(100 × Σ w_k·benar_k / Σ w_k)`; tanpa event → 0. `attempts` = jumlah semua event dinilai. Contoh: 5 benar lalu 1 salah terbaru → `round(100 × (0,8+0,64+0,512+0,41+0,328) / (1+0,8+0,64+0,512+0,41+0,328))` = 73.
  - **Mastery efektif** (dihitung saat dibaca, tidak disimpan): `round(mastery × 0,5^(max(0, d − 3) / 30))`, `d` = hari penuh sejak `lastPracticedAt` (UTC). 3 hari tanpa decay, lalu waktu-paruh 30 hari.
  - **Data belum cukup** (FR-9): laporan tanpa kesimpulan bila total event dinilai profil < 10; skill masuk "Kamu jago di…" hanya bila `attempts` ≥ 10.
  - **Bintang** 0–3: `attempts = 0` → 0; `mastery ≥ 85 && attempts ≥ 10` → 3; `mastery ≥ 60` → 2; selain itu 1. Bintang **tidak pernah turun**: `SkillMastery.stars = max(lama, baru)` (field baru tanpa indeks → tanpa versi Dexie) — FR-7 tanpa rasa gagal.
  - **XP** per event: benar 10, salah 2 (usaha dihargai), `draw` selesai 10. Total di `Profile.xp` (field baru tanpa indeks), diperbarui di transaksi `recordAndEnqueue` (tabel `profiles` ikut transaksi). XP ringkasan sesi = jumlah XP event sesi itu. Level profil/lencana = Fase 5.
  - **Streak** (`Profile.streak: StreakState`): hari = tanggal lokal perangkat `YYYY-MM-DD` dengan ≥ 1 event. Aktivitas di hari `D`: `D = lastDay` → tetap; selisih 1 → `count + 1`; selisih 2 dan minggu ISO hari yang terlewat ≠ `restWeek` → `count + 1` dan `restWeek` = minggu itu (hari libur gratis); selain itu → `count = 1`. UI tidak pernah menampilkan "streak hilang": `count = 1` setelah jeda tampil sebagai ajakan positif (teks i18n).
  - Perubahan `services/types.ts` (`Profile.xp`, `Profile.streak`, `SkillMastery.stars`) dikerjakan T3.6; baris lama dibaca dengan default `0` / `{ count: 0, lastDay: null, restWeek: null }` / bintang dihitung dari mastery.
  - *Diterapkan T3.6* ([plans/phase-3-T3.6.md](plans/phase-3-T3.6.md)): rumus di atas = `engine/mastery.ts` (`masteryOf`, `effectiveMastery`, `starsFor`, `hasEnoughData`, `xpFor`, `sessionXp`, `localDay`, `isoWeek`, `nextStreak`, `nextSkillMastery`, `applyEventToProfile`), tabel kasus di `engine/mastery.test.ts`. Rincian: jam perangkat mundur (`D < lastDay`) → streak tidak berubah; `lastPracticedAt` = `createdAt` event terbaru skill (termasuk `draw`). `Api.recordProgress(event)` tidak lagi menerima mastery: `recordAndEnqueue` menghitung ulang mastery dari semua event skill itu + XP/streak profil dalam transaksi yang sama (klien & server menghitung dari event yang sama). `xp`/`streak` milik `recordProgress`; `saveProfile` me-merge baris lama agar salinan profil di store tidak menimpanya. Default pertanyaan terbuka no. 2 & 3 dipakai.

  **(h) Kontrak mini game** (`GameInfo`, `GameHost`, `GameProps`):
  - `games/registry.ts` berisi `{ id, subject, format, load: () => import('./balloon/Game.svelte') }`; satu-satunya import ke game → 1 chunk lazy per game ≤ 60 KB gzip (sudah dicek `check-bundle-size`, D-007).
  - Game = komponen Svelte dengan props `{ host, paused }`. **Host** (route `#/game/:gameId`) memegang tombol & overlay jeda (Lanjut/Selesai/Keluar), menyediakan `host.nextQuestion()` dari session engine mode game (format tetap = `GameInfo.format`, tanpa review & rotasi; adaptif, anti-repeat, dan counter sama dengan sesi), dan `host.answer()` → validate → event → mastery/XP lewat jalur yang sama dengan sesi. Game **tidak boleh** import Dexie/`api.ts` → chunk kecil, data satu jalur.
  - Skill untuk game: skill terbuka (unit ≤ `demo.unitLimit`) mapel game & kelas profil yang ref-nya mendukung `format`; pilih mastery efektif terendah di antara yang pernah dilatih, kalau belum ada → skill pertama unit 1.
  - Durasi 60–120 dtk dan skor ditangani game; jawaban yang sudah terkirim tetap tersimpan saat Keluar. Logika game murni di `games/{id}/logic.ts` agar bisa di-unit-test.

  **(i) Pemuatan konten** (`engine/content.ts`):
  ```ts
  const units = import.meta.glob<Unit>('../content/*/g*/u*.json', { import: 'default' });
  const indexes = import.meta.glob<GradeIndex>('../content/*/g*/index.json', { import: 'default' });
  ```
  - Tiap file = chunk lazy sendiri; `loadUnit(id)` mengembalikan `null` bila file tidak ada (unit terkunci). Engine hanya diimpor route lazy (peta, sesi, game, laporan) → **JS awal tidak naik** (AC T3.5).
  - **Aturan 15 KB gzip/unit** (§8.1): `check-bundle-size` menambah pemeriksaan chunk manifest dengan `src` diawali `src/content/` (pola sama dengan `gameChunkErrors`), aktif di T3.5. Yang diukur chunk JS hasil Vite (sedikit lebih besar dari JSON mentah → lebih ketat).
  - **Konten Full terpisah (FR-10):** `src/content/` hanya boleh berisi `u{n}.json` untuk `demo.subjects` dengan `n ≤ demo.unitLimit` (dari `public-settings.local.json`); test T3.5 menegakkannya. Konten Full (Fase 5) tidak pernah masuk bundle publik; cara kirimnya (API + token bertanda tangan) diputuskan ADR Fase 4.
  - **Offline:** chunk konten diberi nama `assets/content/[name]-[hash].js` (`chunkFileNames`), dikecualikan dari precache (`globIgnores`) dan di-cache **CacheFirst** saat dibuka (§8.2 "konten yang sudah dibuka") → instal PWA tidak mengunduh semua konten. E2E offline (T3.15) membuka skill sekali saat online.

  **(j) Kriteria uji bank vs generator** (harness T3.5 menjalankan **semua** skill di `content/` otomatis):
  - **Generator** (`type ≠ bank`): per skill × ref × format, 1.000 percobaan (seed `harness|skillId|i`, level `i % 3 + 1`) → **≥ 50 fingerprint unik**; 100% `validate(q, q.answer)` benar; `mcq`/`listen`: 2–4 pilihan, id unik, tepat 1 pilihan lolos `validate`; `tap`: setiap pilihan salah gagal; `tf`: kebalikan jawaban gagal; seed sama → soal sama (`toEqual`).
  - **Bank** (§6.5): **≥ 20 item dasar per skill** (id unik), 100% item lolos `validate`, setiap item muncul dalam 1.000 percobaan, dan **≥ 50 varian tampil unik** (fingerprint + urutan id pilihan) per 1.000 seed. Skill yang hanya berisi item `draw`/`tf` cukup ≥ 20 item (tidak bisa diacak).
  - Bank 20 item dengan sesi 8–10 soal hanya cukup ±2 sesi tanpa ulangan; sesudahnya berlaku fallback "paling lama" di (f). Lihat pertanyaan no. 1.

  **(k) Coverage `engine/` ≥ 80%** (§15.1): devDependency **`@vitest/coverage-v8`** (MIT, versi = versi `vitest` terpasang, dev-only, 0 KB bundle) dipasang di T3.5 dengan entri versi/ukuran di sini. `vitest.config.ts`: `coverage: { provider: 'v8', include: ['src/engine/**/*.ts'], exclude: ['**/*.test.ts', 'src/engine/types.ts'], thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 } }`; script `test` = `vitest run --coverage` → `npm run check` gagal bila < 80%. *Terpasang T3.5:* `@vitest/coverage-v8@5.1.1` (MIT, ±30 KB unpacked, dev-only, 0 KB bundle).

- **Dampak budget (§8.1):** JS awal **+0 KB** (engine, konten, generator, game lazy). Perkiraan chunk engine (rng + registry + session + mastery + loader + generator demo) ≤ 15 KB gzip; per unit ≤ 15 KB dan per game ≤ 60 KB (dicek CI); Dexie v2 +0 KB. Tanpa dependency runtime baru; satu devDependency (k).
- **Privasi (§8.4):** bentuk event tidak berubah (tanpa fingerprint/seed/teks bebas); `skillHistory` hanya hash parameter soal, lokal, ikut terhapus bersama profil.
- **Alternatif:** (a) satu file konten per kelas (> 15 KB dan memuat unit terkunci ke perangkat); flag `locked` di JSON (duplikasi entitlement). (b) `checkAnswer` generik di UI + `validate` hanya di test (dua sumber kebenaran). (d) satu RNG per sesi (soal ke-n bergantung soal sebelumnya → debug sulit); `seedrandom` (dependency untuk 20 baris). (f) fingerprint di `progressEvents` (mengubah cermin tabel server, ikut tersinkron). (g) mastery berdecay yang disimpan (server tidak bisa menghitung ulang identik); EWMA tanpa jendela (event lama tidak pernah hilang pengaruhnya); bintang dari mastery saat ini (bisa turun). (h) game dengan `mount()` framework-agnostik (lebih banyak kode lem). (i) precache semua konten (unduhan ±150–500 KB saat instal). (k) `@vitest/coverage-istanbul` (instrumentasi, lebih lambat).
- **Konsekuensi:** T3.5 = rng/fingerprint/registry/harness/loader/aturan 15 KB/coverage; T3.6 = mastery/bintang/XP/streak + field baru `services/types.ts`; T3.7 = session + Dexie v2 + `deleteProfile`; T3.12–T3.13 memakai `QuestionOf<F>`; T3.22–T3.23 memakai `GameProps`. Server Fase 4 memakai rumus (g) yang sama (tabel kasus dibagi lewat fixture JSON). Route peta: D-011 menulis `/subject/:subjectId`, rencana Fase 3 `#/map/:subject` — T3.14 memakai `#/map/:subject` dan memperbarui tabel D-011 a.
- **Pertanyaan terbuka untuk Bimo** (default di atas dipakai bila tidak dijawab):
  1. Bank soal minimal 20 item/skill (§6.5) membuat anti-repeat 5 sesi tidak bisa penuh (8–10 soal/sesi butuh ±50 item). Default: tetap 20, ulangan memilih soal yang paling lama tidak muncul. Naikkan minimal bank ke 40–50 item untuk GP/Art? (menambah kerja konten T3.19–T3.21)
  2. XP: benar 10, salah 2, gambar selesai 10 — oke, atau salah = 0?
  3. Streak dihitung per tanggal perangkat anak (bukan UTC) — oke?

## D-015 — Mode Explore: route, blok konten `explore`, kontrak alat (CR-011, T3.23b, 1 Des 2026)

- **Status:** diusulkan (T3.23b; berlaku setelah PR di-review Bimo — menyentuh skema konten & alur sesi). Diperluas oleh **D-017** (T3.23k: `demonstrate`, alat `pattern` menggantikan `art.pattern → generic` di b) dan **D-018** (T3.23x: alat `items` menggantikan `generic` di a/b/d/g, toggle Explore/Challenge menggantikan "Tantang aku!", `steps` 1–4). Diperluas/digantikan sebagian oleh **D-021** (CR-016: blok `explore` = `toy` per skill + registri `toyId`; `tools` tinggal untuk "Tunjukkan"; fallback gagal-muat; budget per mainan).
- **Konteks:** CR-011 (diterima 30 Nov 2026), PRD v1.17 FR-4, FR-5 (Explore), §6.4, §8.1, §14 (Fase 3). Rencana task: [plans/phase-3-T3.23b.md](plans/phase-3-T3.23b.md). Melanjutkan D-011 a (route lazy) dan D-014 a/b/h/i (skema konten, generator, pola komponen lazy `GameInfo`). Kontrak tipe: [`frontend/src/engine/types.ts`](../frontend/src/engine/types.ts) (`ExploreBlock`, `ExploreToolParams`, `ExploreToolProps`, `ExploreTools`), diuji `engine/types.test.ts` lewat `satisfies` + `@ts-expect-error`.
- **Keputusan:**

  **(a) Route & alur.** Route lazy baru `#/explore/:skillId` (`routes/Explore.svelte`, `wrap({ asyncComponent })`, judul tab `explore.title`). Challenge = route yang sudah ada `#/session/:skillId` (tidak berubah).

  | Dari | Aksi | Ke |
  |---|---|---|
  | Peta (titik skill terbuka) | ketuk | `#/explore/:skillId` (sebelumnya `#/session/…`) |
  | Explore | "⭐ Tantang aku!" (selalu terlihat, di bawah layar) | `#/session/:skillId` |
  | Explore | ← / ✕ | `#/map/:subject` |
  | Sesi (soal & ringkasan) | "Coba lagi di Explore" | `#/explore/:skillId` (sesi yang ditinggal tetap tercatat, D-014 f) |
  | Beranda "Lanjut belajar" | ketuk | tetap `#/session/:skillId` (pertanyaan no. 2) |

  - Skill tak dikenal / terkunci → pesan ramah yang sama dengan Sesi (logika cek dipakai ulang, tidak disalin). Explore boleh dilewati; tidak ada status "sudah Explore".
  - Skill **tanpa** blok `explore` → mode generik dengan `explain` sebagai satu-satunya langkah (konten Fase 5 tetap jalan tanpa blok).

  **(b) Blok konten `explore`** (opsional per skill, §6.4) — union terdiskriminasi `tool`:
  ```json
  "explore": { "tool": "counters", "params": { "op": "add", "max": 20 },
               "steps": [{ "id": "Ketuk kotak untuk menaruh apel.", "en": "Tap a box to put an apple." },
                         { "id": "Hitung semuanya.", "en": "Count them all." }] }
  "explore": { "tool": "array", "params": { "op": "mul", "max": 10 }, "steps": [ … ] }
  "explore": { "tool": "generic", "steps": [ … ] }
  ```

  | `tool` | `params` | Isi |
  |---|---|---|
  | `counters` | `op: add \| sub`, `max: 10 \| 20` | benda (apel, CR-011 no. 1) + 1–2 kotak sepuluh |
  | `array` | `op: mul \| div`, `max: 2–10` (baris & kolom) | kisi susun baris × kolom |
  | `generic` | — | coba-coba soal skill itu sendiri (d) |

  - `steps`: **2–4** langkah `LocalizedText`, tampil satu per satu (🔊 membacakan langkah aktif); langkah tidak mengunci alat atau tombol Tantang.
  - Angka alat sengaja **kecil** (≤ 20, ≤ 10 × 10): alat menunjukkan idenya; skill bilangan besar (kelas 3–6) memakai alat yang sama dengan angka kecil + langkah "cara yang sama untuk angka besar" (pertanyaan no. 1).
  - Pemetaan isi (T3.23h/i): skill Math dengan ref `arith.add`/`arith.sub` → `counters`; `arith.mul`/`arith.div` → `array`; skill bank (cerita Math, GP, Art) dan `art.pattern` → `generic`.

  **(c) Kontrak komponen alat** (`ExploreToolProps<P>` = `{ params, reduceMotion, onchange }`):
  - `explore/registry.ts` (pola `games/registry.ts`) berisi `{ counters: () => import('./counters/Tool.svelte'), array: () => import('./array/Tool.svelte') }` `satisfies ExploreTools` → typecheck gagal bila alat belum terdaftar atau props salah. Satu-satunya import → **1 chunk lazy per alat ≤ 10 KB gzip**.
  - `params` = params blok (sudah divalidasi content-check). `reduceMotion` = pref profil ∨ `prefers-reduced-motion` (sama dengan `GameHost.reduceMotion`; tambahan kecil dari usulan `{ params, onchange }` agar alat tidak membaca store).
  - `onchange(sentence: LocalizedText)` dipanggil setelah tiap ketukan dengan kalimat angka saat ini ("3 + 4 = 7"). **Host** (route Explore) menampilkannya di region `aria-live`, membacakannya bila 🔊 diketuk, dan membuat Kiko bereaksi. Alat menampilkan angkanya sendiri juga (angka berubah langsung).
  - Alat **tidak boleh** mengimpor `services/*` (Dexie, `api.ts`), `stores/*`, atau `engine/session.ts`. State alat hanya di komponen, hilang saat keluar. Logika murni (isi kotak sepuluh, kalimat) di `explore/{id}/logic.ts` agar bisa di-unit-test. Aksesibilitas: ketuk (bukan seret), label per kotak, target ≥ 48 px.

  **(d) Mode generik** (`tool: generic`, juga fallback a):
  - Soal dari ref skill itu lewat `makeQuestion` + `checkAnswer` (D-014 b; satu sumber penilaian), **bukan** `startSession`. Seed `rngFor('explore', skillId, visit, index)` dengan `visit = Date.now()` saat layar dibuka (tidak disimpan) → tiap kunjungan berbeda; dalam satu kunjungan fingerprint yang sudah muncul dilewati (≤ 20 percobaan). Level naik pelan: soal 1–3 level 1, 4–6 level 2, lalu 3 (tanpa membaca mastery).
  - Format hanya `EXPLORE_GENERIC_FORMATS` = `mcq, tf, listen, dragdrop, match, order` (jawaban lengkap = langsung dinilai, tanpa tombol Periksa). `input` (tiap ketikan berubah), `tap` (himpunan, kapan selesai tidak jelas) dan `draw` (tidak dinilai) dilewati.
  - Umpan balik langsung: benar → Kiko senang; belum benar → `hint ?? explain`, boleh mencoba lagi. Tombol "Soal lain" kapan saja. Tanpa skor, tanpa hitungan benar.

  **(e) Explore tidak menulis progres** (FR-5, AC). Route Explore, alat, dan mode generik **tidak** memanggil `recordProgress`, `saveSkillHistory`, `saveProfile`, atau `setSetting`; tidak ada `ProgressEvent`, mastery, bintang, XP, streak, `skillHistory`, maupun item `syncQueue`. Route Explore boleh **membaca** profil aktif dari store (kelas, locale, pref) saja. Ditegakkan oleh: (1) test unit statis (T3.23e) bahwa file `src/explore/**` tidak mengimpor `services/`/`stores/`; (2) E2E T3.23j: jumlah baris `progressEvents`, `skillMastery`, `skillHistory`, `syncQueue` dan `profiles.xp` sama sebelum & sesudah Explore.

  **(f) Budget (§8.1).** _Terukur T3.32b: named import dari indeks tidak ter-tree-shake (JS awal 70,8 KB), maka dipakai deep import `…/free-solid-svg-icons/faNama` (fallback di b) → JS awal 48,3 KB gzip (+4,9 KB); chunk registri Math 7,3 / GP 10,4 / Art 10,9 KB gzip._ JS awal **+0 KB**: route Explore lazy; tiap alat chunk lazy sendiri ≤ **10 KB gzip** — T3.23e menambah `exploreChunk: 10 KB` untuk `src/explore/` di `scripts/lib/bundle-size.mjs` (pola `chunkErrors` game) + test node. Mode generik memakai komponen soal yang sudah ada (chunk bersama dengan Sesi). Blok `explore` menambah ±0,3 KB/skill → aturan 15 KB gzip/unit tetap dicek `content.test.ts`.

  **(g) `content-check`** (`checkExplore`, aktif sekarang; hanya test, D-014 a): bila blok ada → `steps` 2–4, tiap langkah id + en tidak kosong; `tool` ∈ `counters | array | generic`; params alat sesuai (b); `generic` butuh ≥ 1 ref dengan format di `EXPLORE_GENERIC_FORMATS`. Kelengkapan ("setiap skill demo punya `explore`") **belum** diwajibkan agar T3.23d–g bisa merge tanpa konten; T3.23i menambah aturan itu di `checkContentSet` setelah konten GP + Art masuk.

- **Dampak ke task:**
  - **T3.23c** mockup: layar Explore alat `counters`, `array`, `generic` + langkah + Tantang + kembali, 360/1280, axe → B14.
  - **T3.23d** route `#/explore/:skillId`, tautan peta → Explore, Sesi → Explore, judul tab, i18n ID/EN, fallback generik (a); tabel D-011 a ditambah baris `/explore/:skillId`.
  - **T3.23e** `explore/registry.ts` + `counters` + `logic.ts` + cek bundle 10 KB + test statis (e).
  - **T3.23f** `array` (kali = baris × kolom; bagi = total dibagi rata ke baris).
  - **T3.23g** mode generik (d), fungsi murni pemilih soal (pindahkan `EXPLORE_GENERIC_FORMATS` ke modul itu bila perlu) + test.
  - **T3.23h/i** konten sesuai pemetaan (b); T3.23i menambah aturan kelengkapan (g).
  - **T3.23j** E2E 360 px peta → Explore → Challenge → kembali, cek Dexie (e), axe, bundle.
- **Alternatif:** (1) params alat diturunkan dari params generator skill — tanpa field `params`, tetapi alat harus memahami semua generator dan angka kelas 3–6 tidak muat di 360 px. (2) Explore sebagai state di dalam route Sesi — satu route lebih sedikit, tetapi Sesi menulis progres sejak dimulai (counter naik) sehingga "tidak menulis" sulit dibuktikan. (3) mode generik lewat `startSession` + flag "jangan simpan" — mudah lupa di satu jalur; `makeQuestion` langsung tidak menyentuh state progres. (4) seret benda — ditolak PRD (ketuk saja).
- **Konsekuensi:** tidak ada tabel DB, API, migrasi, atau dependency baru. Server Fase 4 tidak tahu Explore ada. Privasi §8.4: Explore tidak menyimpan apa pun.
- **Pertanyaan terbuka untuk Bimo** (default di atas dipakai bila tidak dijawab):
  1. Alat Math memakai angka kecil (≤ 20 / ≤ 10 × 10) juga untuk kelas 3–6, dengan langkah "cara yang sama untuk angka besar". Default: ya. Alternatif: kelas 5–6 memakai mode generik saja.
  2. Beranda "Lanjut belajar" tetap langsung ke Challenge (default), atau ke Explore dulu?

## D-016 — Coba lagi sekali di Challenge: hanya jawaban pertama yang dihitung (CR-012, 1 Des 2026)

- **Status:** disetujui (keputusan Bimo atas CR-012 no. 2, 1 Des 2026). Rincian UI dan tipe dikerjakan di T3.23k.
- **Konteks:** CR-012 meminta salah → petunjuk → boleh coba sekali lagi. Rumus mastery, bintang, XP, adaptif, dan anti-repeat (D-014 e/f/g) dihitung dari `ProgressEvent`; server Fase 4 menghitung ulang dari event yang sama (§12.2). Kesempatan kedua tidak boleh menaikkan skor dan tidak boleh membuat klien dan server berbeda.
- **Keputusan:**
  - **Engine tidak berubah.** `session.answer()` dipanggil **sekali** per soal, dengan jawaban pertama. Ia tetap menghasilkan satu `ProgressEvent` (`correct` = jawaban pertama, `durationMs` sampai jawaban pertama), mencatat fingerprint, dan menjalankan adaptif. Mastery, bintang, XP, streak, `skillHistory`, dan `syncQueue` otomatis hanya melihat jawaban pertama.
  - **Coba lagi = state UI di route Sesi saja.** Setelah jawaban pertama salah, layar menampilkan petunjuk (`hint ?? explain`, tanpa jawaban benar), lalu anak boleh menjawab sekali lagi pada `SessionQuestion` yang sama. Jawaban kedua dinilai `checkAnswer(q, given, ref)` (satu sumber penilaian), **tanpa** `answer()`, event, XP, atau penyimpanan apa pun. Benar → pujian tanpa XP; masih salah → jawaban benar + penjelasan dengan nada lembut (FR-5 Feedback). Lalu soal berikutnya.
  - **Tidak ada coba lagi** bila kesempatan kedua hampir pasti benar atau tidak bermakna: `tf`, `mcq`/`listen` dengan 2 pilihan, `draw` (tidak dinilai), dan mode game (D-014 h, waktu berjalan). Pilihan yang sudah salah ditandai dan dinonaktifkan saat coba lagi.
  - **Ringkasan** (benar x/n, bintang, XP) memakai jawaban pertama. Daftar soal salah untuk penjelasan akhir sesi disimpan di memori route saja (hilang saat keluar, tidak ke Dexie, §8.4).
  - Explore tidak terpengaruh (D-015 d sudah boleh mencoba berulang dan tidak menulis progres).
- **Alternatif:** (1) catat dua event dan beri bobot setengah pada jawaban kedua — mengubah rumus D-014 g, cermin `progress_events`, dan server Fase 4. (2) panggil `answer()` setelah jawaban terakhir — skor naik palsu dan adaptif tidak pernah turun. (3) tanpa coba lagi — ditolak Bimo.
- **Konsekuensi:** tidak ada perubahan `engine/session.ts`, `engine/mastery.ts`, Dexie, tabel DB, atau API. Test wajib (T3.23o): satu soal salah lalu coba lagi benar → tepat 1 event `correct: false`, XP +2, jumlah `progressEvents`/`syncQueue` = jumlah soal; E2E T3.23w memeriksa hal yang sama di Dexie.

## D-017 — Perluasan D-015: `demonstrate`, alat `pattern`, coba lagi di UI, sfx/confetti, baca otomatis (CR-012, T3.23k, 1 Des 2026)

- **Status:** diusulkan (T3.23k; berlaku setelah PR di-review Bimo). Memperluas D-015 (butir a–g tetap berlaku kecuali yang disebut di sini) dan merinci UI D-016. Diperluas oleh **D-018** (T3.23x: prop `rng` + "Benda baru" juga untuk alat Math; "Skill Art berbasis bank tetap `generic`" di b → `items`). Butir e diperluas oleh **D-021** b (confetti juga saat semua benda mainan Explore dicoba); `demonstrate` tetap hanya di alat dasar.
- **Konteks:** CR-012 (keputusan Bimo no. 1–3, tinjauan architect no. 4–7), PRD v1.19 §6.4, FR-5, FR-8, §8.1. Rencana: [plans/phase-3-T3.23k.md](plans/phase-3-T3.23k.md). Kontrak tipe: `engine/types.ts` (`ExploreToolParams.pattern`, `ExploreDemoCore`, `ExploreToolProps<P, D>.demonstrate`), diuji `engine/types.test.ts`; pemetaan: `explore/demo.ts` + `explore/demo.test.ts`; `content-check.ts` menerima `pattern`.
- **Keputusan:**

  **(a) Kontrak `demonstrate`.** `ExploreToolProps<P, D>` = `{ params, reduceMotion, onchange, demonstrate?: D }`, dengan `D = ExploreDemoCore[tool]` = `Question.core` soal Challenge (bukan `answer`: alat menghitung jawaban sendiri dari `core`, prinsip yang sama dengan `Generator.validate`). Registry `satisfies ExploreTools` → **setiap alat wajib menerima `demonstrate`** (alat yang mengabaikannya gagal typecheck).
  - Tanpa `demonstrate` (route Explore): main bebas seperti D-015 c.
  - Dengan `demonstrate` (tombol "Tunjukkan" di ringkasan sesi): alat mulai kosong lalu memperagakan jawaban benar langkah demi langkah (± 600 ms/langkah), memanggil `onchange(kalimat)` di tiap langkah (host: `aria-live`, 🔊, Kiko). Ketukan dinonaktifkan selama peragaan, lalu alat bebas dimainkan (tanpa skor). **`reduceMotion`** → keadaan akhir langsung + satu `onchange`.
  - Peragaan: `counters` tambah = taruh a, taruh b, hitung; kurang = taruh a, ambil b, hitung sisa. `array` kali = a baris × b kolom, baris demi baris; bagi = a benda dibagi rata ke b baris, satu putaran per langkah. `pattern` = tampilkan `shown` motif, sorot satu unit `period`, lalu taruh motif berikutnya.
  - "Tunjukkan" memuat chunk alat **hanya saat diketuk**; alat tetap tanpa `services/`/`stores/` → tidak menulis progres (D-015 e berlaku). Route Explore tidak pernah mengirim `demonstrate`.

  **(b) Alat `pattern`** (Art, `art.pattern`) — **menggantikan** pemetaan `art.pattern → generic` di D-015 b. Blok: `{ "tool": "pattern", "params": { "maxPeriod": 2–4 }, "steps": [...] }`. Anak mengetuk motif dari palet (`MOTIFS` milik `engine/generators/art/pattern.ts`, 6 motif, import langsung) untuk mengisi pita ≤ 12 kotak; ketuk kotak = kosongkan. `onchange` menyebut unit berulang bila ada ("Pola ● ◆ diulang"), selain itu daftar motif. Logika murni (`explore/pattern/logic.ts`): unit = periode terkecil p ≤ `maxPeriod` dengan panjang pita ≥ 2p dan `pita[i] = pita[i mod p]`. Skill Art berbasis bank tetap `generic`. `content-check`: `maxPeriod` bilangan bulat 2–4.

  **(c) Pemetaan generator → alat + batas angka** (`explore/demo.ts`, `demoFor(q) → { tool, params, demonstrate } | null`, murni, satu sumber; tidak di JSON konten):

  | Generator | Alat | Ada peragaan bila | `params` |
  |---|---|---|---|
  | `arith.add` | `counters` | a + b ≤ 20 | `op: add`, `max` 10 bila a + b ≤ 10, selain itu 20 |
  | `arith.sub` | `counters` | a ≤ 20 | `op: sub`, `max` 10/20 menurut a |
  | `arith.mul` | `array` | a ≤ 10 dan b ≤ 10 | `op: mul`, `max` = max(a, b, 2) |
  | `arith.div` | `array` | b ≤ 10 dan a ÷ b bulat ≤ 10 | `op: div`, `max` = max(b, a ÷ b, 2) |
  | `art.pattern` | `pattern` | selalu (period ≤ 4, shown ≤ 12) | `maxPeriod` = panjang period |
  | `bank`, lainnya, core bukan bilangan cacah | — | tidak pernah | `null` → "Tunjukkan" disembunyikan, cukup penjelasan teks + 🔊 (CR-012 no. 6) |

  Alat dipilih dari **soalnya**, bukan dari blok `explore` skill (skill dengan Explore `generic` tetap bisa punya "Tunjukkan" bila generatornya cocok). `demo.ts` hanya mengimpor tipe; tidak mengimpor komponen alat (dipakai ringkasan sesi, harus tetap kecil).

  **(d) Coba lagi di UI (rincian D-016).** Fungsi murni `canRetry(q: Question): boolean` (T3.23o, `components/question/retry.ts` + unit test): `false` untuk `tf`, `draw`, `mcq`/`listen` dengan ≤ 2 pilihan; `true` untuk format lain. Mini game (`GameHost`) tidak memakainya (tanpa coba lagi). Saat coba lagi:
  - Petunjuk = `q.hint ?? skill.explain`, tanpa jawaban benar; Kiko "semangat", nada lembut (e).
  - `mcq`/`listen`/`tap`: pilihan yang sudah dipilih dan salah ditandai + `disabled`; pilihan benar yang sudah dipilih (`tap`) tetap terpilih. `input`: kolom dikosongkan dan difokus ulang. `order`/`match`/`dragdrop`: susunan dipertahankan untuk diperbaiki.
  - Jawaban kedua: `checkAnswer(q, given, ref)` saja (tanpa `answer()`, event, XP, Dexie). Benar → pujian + chime, tanpa XP. Salah → jawaban benar + penjelasan + 🔊.
  - Daftar ringkasan "yang perlu dilihat lagi" = soal yang **jawaban pertamanya** salah (apa pun hasil coba lagi), di memori route saja (§8.4); tiap baris: penjelasan + 🔊 + "Tunjukkan" bila `demoFor(q) !== null`.

  **(e) Suara & confetti.**
  - **sfx** = `lib/sfx.ts` (± 1 KB, di chunk Sesi, bukan JS awal): satu `AudioContext` dibuat malas pada panggilan pertama (selalu dari ketukan → aman di iOS); `chime()` = dua nada sinus naik ± 120 ms; `soft()` = satu nada segitiga turun ± 200 ms, lebih pelan. Gain rendah dengan envelope (tanpa bunyi klik). Tanpa Web Audio → diam (no-op). Sintesis kode sendiri → tidak ada aset; satu baris di `ASSET_LICENSES.md` ("sfx: sintesis Web Audio, kode sendiri"). Tanpa tombol bisu sendiri (pertanyaan no. 2): volume perangkat.
  - **confetti** = `canvas-confetti` (sudah disetujui D-005: ^1.9, ISC, ± 5 KB), dipasang di T3.23m, hanya lewat `await import('canvas-confetti')` di **akhir sesi** (PRD FR-5; benar per soal = animasi Kiko + chime, bukan confetti). Bila `reduceMotion` (pref ∨ media query) → **tidak di-import sama sekali**. Warna dari token CSS (`getComputedStyle`), bukan hex di kode.

  **(f) Baca otomatis kelas 1–2 + sorot kata (FR-8).**
  - Default: `profile.create()` mengisi `prefs.autoRead = grade <= 2` (sebelumnya selalu `false`). Profil lama **tidak** diubah (nilai `false` bisa jadi pilihan orang tua; tanpa migrasi Dexie, pertanyaan no. 1). Ganti kelas kemudian tidak membalik pref. Server Fase 4 menyimpan pref apa adanya.
  - Berlaku untuk prompt soal (`QuestionPrompt`, sudah membaca `autoRead`) dan langkah Explore yang aktif.
  - Sorot kata: `speak(text, locale, onword?)` menambah callback opsional `onword(start, end)` dari `utterance.onboundary` (`name === 'word'`; `charLength` tidak ada di sebagian browser → panjang sampai spasi berikutnya); `onend`/`onerror`/`cancel` → `onword(-1, -1)` (hapus sorot). Tampilan = tiga node teks (sebelum, `<mark>kata</mark>`, sesudah), tanpa `{@html}`; warna `mark` dari token. Tanpa event `boundary` → tanpa sorot (progressive enhancement).
  - iOS/Safari menolak suara tanpa ketukan: baca otomatis dicoba saat soal tampil; bila diblokir, tidak ada error dan 🔊 tetap tersedia. Tidak ada layar "ketuk untuk mulai" tambahan.

  **(g) Budget (§8.1).** JS awal **+0 KB**: `demo.ts` + sfx di chunk Sesi; alat `pattern` = chunk lazy ≤ 10 KB gzip seperti alat lain (cek `exploreChunk` D-015 f, T3.23p); confetti = chunk lazy sendiri. `demo.ts` di luar aturan chunk alat karena bukan komponen.

- **Dampak ke task:**
  - **T3.23l** mockup v3: alat `pattern`, peragaan "Tunjukkan", coba lagi (pilihan salah dinonaktifkan), sorot kata.
  - **T3.23m** `lib/sfx.ts` + test (no-op tanpa Web Audio); install `canvas-confetti` (D-005) + import dinamis + test tidak di-import saat `reduceMotion`.
  - **T3.23o** `canRetry` + test; UI coba lagi (d); test D-016 (1 soal = 1 event).
  - **T3.23p/q/r** alat `counters`/`array`/`pattern` dengan `demonstrate` (a) + test logika peragaan + reduced-motion; "Tunjukkan" di ringkasan memakai `demoFor`.
  - **T3.23t** default `autoRead` (f) di `profile.create` + test; `speak(..., onword)` + test (mock `boundary`); sorot di prompt & langkah Explore.
  - **T3.23v** konten Art `art.pattern` → blok `pattern`.
- **Alternatif:** (1) komponen `Demo.svelte` terpisah per alat — kode ganda dan bisa berbeda dari alat yang dimainkan. (2) kirim `answer` ke alat — alat jadi mempercayai data; `core` cukup dan sama dengan input fingerprint. (3) penanda `demo: true` / pemetaan di JSON konten — duplikasi per skill dan rawan salah; satu tabel di kode dengan test lebih aman. (4) `canRetry` di `engine/session.ts` — D-016 mengunci engine. (5) file audio — lisensi + ukuran. (6) confetti buatan sendiri — D-005 sudah memilih `canvas-confetti`. (7) `autoRead` tak terdefinisi = turunan dari kelas — mengubah tipe `ProfilePrefs` dan sinkron Fase 4 demi kasus kecil.
- **Konsekuensi:** tidak ada tabel DB, API, migrasi, atau dependency baru (confetti sudah tercatat di D-005). `ProfilePrefs` tidak berubah bentuk. Privasi §8.4: peragaan dan coba lagi tidak menyimpan apa pun.
- **Pertanyaan terbuka untuk Bimo** (default dipakai bila tidak dijawab):
  1. Profil kelas 1–2 yang **sudah ada** di perangkat: biarkan `autoRead` seperti sekarang (default), atau nyalakan sekali untuk semuanya?
  2. Bunyi benar/salah: cukup volume perangkat (default), atau perlu tombol bisu di pengaturan?

## D-018 — Perluasan D-015/D-017: alat `items` "coba benda", toggle Explore/Challenge, "Benda baru" (CR-013, T3.23x, 1 Des 2026)

- **Status:** disetujui lewat CR-013 (Bimo, 1 Des 2026: "setuju semua rekomendasi"); rincian teknis di sini. Memperluas D-015 dan D-017 (butir lain tetap berlaku). **Butir b (alat `items`) dan alternatif (2) digantikan D-021** (CR-016: mainan khusus per skill; `items` dipensiunkan di T3.37); butir a, c (`rng` + `{#key round}`), d, e tetap, diperluas D-021 b.
- **Konteks:** CR-013, PRD v1.20 §6.4, §9.3, FR-5. Mockup v3 (B14): `mockups/explore-benda.html`, `explore-counters.html`, `sesi-coba-lagi.html`. Rencana: [plans/phase-3-T3.23x.md](plans/phase-3-T3.23x.md). Kontrak tipe: `engine/types.ts` (`ExploreToolParams.items`, `ExploreThing`, `ExploreItem`, `ExploreToolProps.rng`), diuji `engine/types.test.ts`; skema: `content-check.ts` (`checkItems`) + `content-check.test.ts`.
- **Keputusan:**

  **(a) Toggle Explore/Challenge** (menggantikan "⭐ Tantang aku!" di D-015 a). Header halaman skill: ←, judul + ikon, grup dua tautan `🧭 Explore` (`#/explore/:skillId`) / `⭐ Challenge` (`#/session/:skillId`), yang aktif `aria-current="page"`. Route tetap dua (D-015 a); pindah mode = pindah route (Challenge yang ditinggal tetap tercatat, D-014 f). Baris "Explore → Tantang aku!" dan "Sesi → Coba lagi di Explore" di tabel D-015 a diganti toggle ini. Skill **tanpa** blok `explore` → peta membuka Challenge dan toggle hanya menampilkan Challenge (pertanyaan no. 1).

  **(b) Alat `items`** — **menggantikan `generic`** (D-015 b/d/g, dan "Skill Art berbasis bank tetap `generic`" di D-017 b). Satu komponen berbasis data untuk semua skill non-Math (GP, Art bank, mapel Full nanti):
  ```json
  "explore": { "tool": "items",
    "params": { "target": { "icon": "♻️", "label": { "id": "tong daur ulang", "en": "recycling bin" } },
                "things": [{ "icon": "🧴", "label": { "id": "botol plastik", "en": "plastic bottle" },
                             "result": { "id": "Botol plastik: bisa didaur ulang!", "en": "Plastic bottle: can be recycled!" },
                             "resultIcon": "✅" }, …] },
    "steps": [{ "id": "Ketuk benda, lalu lihat apa yang terjadi!", "en": "Tap a thing and see what happens!" }] }
  ```
  - `target` = satu benda utama (`icon` emoji + `label`). `things` = **6–24** benda; tiap benda `icon` + `label` (unik menurut `label.id`) + `result` ID/EN; `resultIcon` opsional = ikon yang tampil di target sesudahnya (mis. 🟠 setelah mencampur cat; tanpa itu target tetap). Hasil = kalimat lengkap yang ditulis konten; tidak ada benar/salah, skor, atau warna sebagai satu-satunya penanda (benda yang sudah dicoba: ✓ + garis putus-putus, sesuai mockup).
  - Ketuk benda (atau seret ke target) → target menampilkan `result`/`resultIcon`, alat memanggil `onchange(result)` → host: `aria-live`, 🔊, Kiko (D-015 c, tanpa kontrak baru). **Ketuk wajib** (tombol ≥ 48 px, keyboard); seret = opsional lewat pointer events tanpa dependency, memanggil handler yang sama (PRD §6.4 "ketuk/seret"; FR "berbasis ketuk" tetap terpenuhi).
  - `demonstrate` tidak ada (`ExploreDemoCore.items = never`, tidak ada generator yang dipetakan ke `items`, D-017 c tidak berubah).
  - Ikon emoji (seperti `GameInfo.icon` dan versi lama): tanpa aset, tanpa lisensi tambahan. Gambar ilustrasi = Fase 5 bila perlu (field baru lewat ADR).

  **(c) "Benda baru 🔄" untuk semua alat** (jawaban Bimo no. 3). `ExploreToolProps` mendapat prop wajib **`rng: Rng`**. Host membuat `rngFor('explore', skillId, visit, round)` (`visit = Date.now()` saat layar dibuka, tidak disimpan; `round` mulai 0, +1 tiap ketukan "Benda baru") dan me-*remount* alat per putaran (`{#key round}`) → state alat mulai bersih; alat tetap tanpa `services/`/`stores/` (D-015 e). Registry `satisfies ExploreTools` → alat yang tidak menerima `rng` gagal typecheck.
  - `items`: tampilkan **6** benda per putaran, dipilih `rng` dari `things` dengan mengutamakan benda yang belum tampil di kunjungan ini; setelah semua pernah tampil, pilih dari semua lagi (pertanyaan no. 2). Pool = 6 → hanya urutan yang diacak. Fungsi murni `explore/items/logic.ts` + test (T3.23s).
  - `counters`/`array`/`pattern`: putaran baru = keadaan awal acak kecil dalam `params` (mis. `counters` a, b dengan a + b ≤ `max`; `array` baris × kolom ≤ `max`; `pattern` satu unit acak ≤ `maxPeriod` dari `MOTIFS`). Putaran 0 boleh kosong seperti sekarang. Saat `demonstrate`, `rng` diabaikan.

  **(d) Challenge** (rincian UI di T3.23o, tanpa perubahan engine/D-016): nomor "Soal n dari 10" di tengah, satu tombol ✅ **Check** hijau besar dengan teks Ink (kontras ≥ 4,5:1, jawaban Bimo no. 2), petunjuk coba lagi di banner kuning lembut (token warna). Format yang langsung dinilai tanpa Check tetap mengikuti D-014 c.

  **(e) `steps` = kalimat petunjuk 1–4** (sebelumnya 2–4, D-015 b). Baris petunjuk + 🔊 di bawah alat menampilkan satu langkah; setelah `onchange` pertama pindah ke langkah berikutnya (berhenti di langkah terakhir), tanpa tombol Lanjut. Panduan langkah Kiko tetap hanya di "Tunjukkan" (D-017 a). Baca otomatis kelas 1–2 berlaku untuk langkah aktif (D-017 f).

  **(f) `content-check`** (`checkExplore`): `tool` ∈ `counters | array | pattern | items` (`generic` = alat tak dikenal); `steps` 1–4 ID/EN; `items` → target ber-`icon` + `label` ID/EN, 6–24 benda, tiap benda `icon` tidak kosong, `label` + `result` ID/EN, `resultIcon` bila ada tidak kosong, `label.id` unik. `EXPLORE_GENERIC_FORMATS` dihapus (hanya dipakai `generic`). Kelengkapan "setiap skill demo punya `explore`" tetap ditambah di T3.23v (ex-T3.23i, D-015 g).

  **(g) Budget (§8.1).** JS awal **+0 KB**. Alat `items` = chunk lazy ≤ 10 KB gzip (`exploreChunk`, D-015 f). Konten ± 150 B/benda → 24 benda ≈ 3,6 KB mentah/skill; aturan 15 KB gzip/unit tetap dicek `content.test.ts` (penulis konten memakai 6–12 benda agar aman).

- **Dampak ke task:**
  - **T3.23n** route Explore + toggle (a), baris petunjuk (e), tombol "Benda baru 🔄" + `rng`/`{#key round}` (c), fallback tanpa blok → Challenge (a).
  - **T3.23o** tombol Check + nomor soal + banner kuning (d), bersama coba lagi D-017 d.
  - **T3.23p/q/r** alat `counters`/`array`/`pattern` menerima `rng` (keadaan awal acak, c).
  - **T3.23s** alat `items` (b) + `explore/items/logic.ts` pemilih 6 benda (c) + test; menggantikan mode generik (D-015 d tidak dibangun).
  - **T3.23u** konten Math tetap `counters`/`array` (langkah boleh 1). **T3.23v** konten GP + Art bank → blok `items`, Art `art.pattern` → `pattern`.
- **Alternatif:** (1) tetap `generic` (coba-coba soal) — bukan "mainan", dan Bimo memilih UX versi lama. (2) komponen khusus per skill — tidak mungkin untuk ± 100 skill demo. (3) `result` biner (cocok/tidak) — tidak muat skill seperti mencampur warna; kalimat + ikon opsional mencakup keduanya. (4) "Benda baru" lewat `Math.random` di alat — tidak bisa di-test dengan seed; `rng` dari host konsisten dengan D-014 b. (5) prop `round` dan alat membuat Rng sendiri — alat perlu tahu `skillId`; host lebih sederhana. (6) gambar aset per benda — lisensi + ukuran; emoji cukup untuk demo.
- **Konsekuensi:** tidak ada tabel DB, API, migrasi, Dexie, atau dependency baru. Engine, mastery, D-016 tidak berubah. Explore tetap tidak menulis progres (D-015 e). Privasi §8.4: tidak ada yang disimpan; `visit`/`round` hanya di memori.
- **Pertanyaan terbuka untuk Bimo** (default dipakai bila tidak dijawab):
  1. Skill yang belum punya blok `explore` (mapel Full Fase 5 sebelum kontennya lengkap): langsung ke Challenge, toggle hanya Challenge (default), atau Explore berisi `explain` saja?
  2. "Benda baru" menampilkan 6 benda dan mengutamakan yang belum pernah tampil, baru mengulang setelah semua terlihat (default), atau acak penuh tiap putaran?

## D-019 — Semua ikon = emoji; ikon topik per skill = field `icon` di JSON konten (3 Des 2026)

- **Catatan 6 Des 2026:** ikon UI dan ikon topik skill digantikan D-020 (Font Awesome); ikon mapel, benda Explore, dan ikon game tetap emoji.
- **Konteks:** kotak skill memakai ▶ yang sama untuk semua; Bimo minta ikon sesuai topik seperti referensi StudyKids (https://medirty.github.io/StudyKids/#/k/1), yang memakai emoji polos. Bimo memilih cakupan: topik + ikon UI + ilustrasi mapel; avatar, Kiko, dan logo tetap gambar. Bimo menerima tampilan mengikuti font perangkat.
- **Keputusan:** `Skill.icon?: string` (satu emoji) diisi di JSON konten; kosong = ▶. `components/ui/icons.ts` kini memetakan nama ikon UI ke emoji (API `<Icon name>` tidak berubah). `subjectArt.ts` memetakan mapel ke emoji; 8 SVG ilustrasi mapel di `src/assets/subject/` dihapus. Tes `content/content-icons.test.ts` memastikan setiap skill punya tepat satu emoji.
- **Alternatif:** (1) SVG ikon sendiri (~30 ikon): sudah dicoba, gayanya tidak seperti referensi Bimo. (2) paket emoji (Twemoji/Noto) agar seragam: menambah ukuran dan lisensi; ditolak untuk saat ini.
- **Konsekuensi:** tanpa aset/lisensi gambar baru (emoji = karakter Unicode); tampilan sedikit berbeda antar perangkat (3D di Windows 11/iOS, lebih datar di sebagian Android). Hindari emoji bendera (tidak tampil di Windows). Konten Fase 5 wajib mengisi `icon`.

## D-020 — Ikon UI + ikon topik skill = SVG Font Awesome Free per-ikon; satu ikon unik per skill (CR-015, T3.32a, 6 Des 2026)

- **Status:** diterapkan di T3.32b, 6 Des 2026 (menggantikan D-019 untuk ikon UI dan ikon topik skill; ikon mapel, benda alat Explore, dan ikon mini game tetap emoji D-019).
- **Konteks:** CR-015 poin 3 + keputusan Bimo (2): ikon UI **dan** emoji topik skill diganti Font Awesome, **setiap skill wajib punya ikon berbeda** (PRD §9.1 poin 8). Emoji tampil beda per perangkat; konten saat ini 114 skill (Math 36, GP 36, Art 42) dengan hanya ±50 emoji berbeda. Budget §8.1: JS awal ≤ 120 KB gzip (sekarang ±44,5 KB).
- **Keputusan:**
  **(a) Dependency.** Satu paket runtime: `@fortawesome/free-solid-svg-icons` ^7.3.1 (`dependencies` di `frontend/`). Lisensi npm `(CC-BY-4.0 AND MIT)`: data ikon CC BY 4.0, kode MIT. Unpacked ±5,1 MB (hanya di `node_modules`), 1.422 ikon solid; ESM `index.mjs` + `"sideEffects": false` → hanya ikon yang di-import masuk bundle. Ikut terpasang otomatis: `@fortawesome/fontawesome-common-types` (tipe saja, MIT). **Tidak dipakai:** `free-regular-svg-icons` (gaya campur, set gratis kecil), `free-brands-svg-icons` (logo merek, aturan merek dagang; tidak dibutuhkan), `@fortawesome/fontawesome-free` (paket webfont + CSS ±25 MB unpacked; browser memuat font berisi semua glif → boros terhadap §8.1), `fontawesome-svg-core` / komponen framework (runtime JS tambahan, tidak perlu), Kit/CDN Font Awesome (skrip pihak ketiga di area anak, dilarang CLAUDE.md; tidak jalan offline).
  **(b) Cara impor.** Named import per ikon dari indeks paket, mis. `import { faStar, faLock } from '@fortawesome/free-solid-svg-icons'`. Satu ikon = `IconDefinition` `{ icon: [width, height, aliases, unicode, svgPathData] }`; semua ikon solid yang dipilih memakai satu path. Render sendiri tanpa runtime: `<svg viewBox="0 0 {width} {height}" fill="currentColor" aria-hidden="true" focusable="false"><path d={svgPathData} /></svg>` (atribut Svelte biasa, **tanpa `{@html}`**). Ukuran memakai `em`/`rem` (bukan px), warna lewat `currentColor` + token mapel/brand (`styles/tokens.css`) agar tetap ceria (risiko CR-015 no. 2). Bila build menunjukkan tree-shaking gagal (JS awal naik > 10 KB), fallback = deep import `@fortawesome/free-solid-svg-icons/faStar` (diizinkan `exports: "./*"`); jangan pindah ke webfont.
  **(c) Ikon UI** tetap lewat `<Icon name>` (API tidak berubah). `components/ui/icons.ts` memetakan `IconName` → `IconDefinition` (masuk JS awal). Set = 11 nama sekarang + emoji yang dipakai sebagai ikon langsung di markup komponen (ditemukan lewat grep, 6 Des 2026): `lock`→`lock`, `speaker`→`volume-high`, `star`→`star`, `flame`→`fire`, `play`→`play`, `check`→`check`, `cross`→`xmark`, `arrow-left`→`arrow-left`, `arrow-right`→`arrow-right`, `home`→`house`, `settings`→`gear`; tambahan `explore`→`compass` (🧭 `ModeToggle`), `refresh`→`rotate` (🔄 `Explore`), `pause`→`pause` (⏸ `Game`), `timer`→`stopwatch` (⏱ Balon), `show`→`eye` (👀 `Session`), `hint`→`lightbulb` (💡 `Session`), `think`→`circle-question` (🤔 `Session`). ⭐ 🔥 ▶️ ✅ di markup memakai nama yang sudah ada. Data soal (mis. ♥ di generator pola) dan teks i18n **bukan** ikon UI, tidak diubah.
  **(d) Kontrak ikon topik skill.** `Skill.icon` (JSON konten) = **nama ikon Font Awesome solid** dalam kebab-case tanpa awalan (`"palette"`, bukan `"fa-palette"`/`"faPalette"`). Aturan, dijaga tes `content/content-icons.test.ts` (ditulis ulang di T3.32b): (1) setiap skill punya `icon`; (2) nama ada di registri ikon mapelnya; (3) **unik secara global** di seluruh konten (semua mapel/kelas/unit); (4) tidak memakai ikon set UI di (c) agar tidak tertukar dengan status ✓/▶/🔒 di ubin; (5) setiap entri registri dipakai minimal satu skill (tanpa ikon mati di bundle). Nama tak dikenal saat runtime → ikon UI `play` (tidak pernah merender string konten sebagai markup).
  **(e) Registri per mapel, lazy.** `frontend/src/content/<subject>/icons.ts` mengekspor `default` objek `{ 'nama-ikon': faNamaIkon, … }` (`satisfies Record<string, IconDefinition>`) untuk ikon skill mapel itu saja. Dimuat dengan `import.meta.glob('../../content/*/icons.ts', { import: 'default' })` (pola sama dengan `engine/content.ts`) oleh helper kecil di `components/ui/`, di-`await` bersama konten di loader Peta pulau & Explore. Alasan per mapel, bukan satu file: ukuran terukur (gzip data path, 6 Des 2026) Math ±5,5 KB, GP ±8,9 KB, Art ±8,1 KB; satu registri = ±21 KB sekarang dan ±60–100 KB setelah konten penuh 8 mapel (Fase 5). Engine tidak meng-import Font Awesome (tetap logika murni); `engine/map.ts` meneruskan string nama apa adanya.
  **(f) Budget (§8.1).** JS awal: +±3 KB gzip (18 ikon UI, terukur 3,0 KB gzip data) → ±47–48 KB, jauh di bawah 120 KB. Chunk registri per mapel ≤ 10 KB gzip, hanya dimuat di Peta pulau/Explore (lazy, ikut precache PWA). Tanpa font/CSS baru. Angka nyata dicatat di bukti T3.32b.
  **(g) A11y.** Ikon dekoratif (di samping teks: ubin skill, tombol berlabel) = `aria-hidden="true"` + `focusable="false"`. Tombol hanya-ikon wajib nama aksesibel di tombolnya (`aria-label` lewat `t()`), bukan di `<svg>`. `<Icon label>` yang berdiri sendiri = `role="img"` + `aria-label` (perilaku sekarang dipertahankan). Status terkunci: gembok + teks sr-only (T3.32c). Kontras ikon bermakna ≥ 3:1 (WCAG 1.4.11) dengan token yang ada.
  **(h) Lisensi & atribusi.** CC BY 4.0 wajib atribusi: teks kecil di footer `Landing` (satu-satunya footer; halaman Tentang belum ada) lewat i18n ID/EN, mis. "Ikon: Font Awesome Free oleh Fonticons, Inc., CC BY 4.0" dengan tautan ke https://fontawesome.com dan https://creativecommons.org/licenses/by/4.0/; jika halaman Tentang dibuat (Fase 5), atribusi ikut di sana. Komentar lisensi di berkas paket tidak sengaja dihapus (permintaan Font Awesome). Ikon tidak diubah bentuknya (hanya warna/ukuran) → tidak perlu catatan "diubah". Dicatat di `ASSET_LICENSES.md`.
  **(i) Peta ikon unik per skill** (114 skill, 114 nama berbeda, semua ada di paket 7.3.1 dan tidak bentrok dengan set UI; diverifikasi skrip terhadap isi paket + `frontend/src/content`, 6 Des 2026). `skillId` = `<Unit>.<kolom>`; `—` = unit tanpa s4. Pemilihan: makna topik dulu, lalu benda konteks cerita (Math "Cerita …"); tanpa simbol agama, senjata, merek, atau bendera. Boleh ditukar di T3.32b/B15 selama aturan (d) tetap lulus; perubahan dicatat di sini.

| Unit | s1 | s2 | s3 | s4 |
| --- | --- | --- | --- | --- |
| `art.g1.u1` | `palette` | `fill-drip` | `shapes` | — |
| `art.g1.u2` | `wave-square` | `chess-board` | `masks-theater` | `ellipsis` |
| `art.g2.u1` | `swatchbook` | `temperature-half` | `circle-half-stroke` | — |
| `art.g2.u2` | `grip-lines` | `shirt` | `recycle` | `puzzle-piece` |
| `art.g3.u1` | `draw-polygon` | `cube` | `paintbrush` | — |
| `art.g3.u2` | `brush` | `hands` | `scissors` | `cubes-stacked` |
| `art.g4.u1` | `image` | `snowflake` | `bars-staggered` | — |
| `art.g4.u2` | `rectangle-ad` | `box-open` | `signs-post` | `grip` |
| `art.g5.u1` | `road` | `sun` | `ruler-combined` | — |
| `art.g5.u2` | `landmark` | `building-columns` | `wand-magic-sparkles` | `dice` |
| `art.g6.u1` | `couch` | `chart-pie` | `trash-arrow-up` | — |
| `art.g6.u2` | `eye-dropper` | `scroll` | `thumbs-up` | `chess-knight` |
| `gp.g1.u1` | `broom` | `paw` | `plug` | — |
| `gp.g1.u2` | `people-group` | `people-roof` | `face-smile` | — |
| `gp.g2.u1` | `trash-can` | `faucet-drip` | `arrows-rotate` | — |
| `gp.g2.u2` | `carrot` | `soap` | `person-running` | — |
| `gp.g3.u1` | `bolt` | `plug-circle-exclamation` | `bus` | — |
| `gp.g3.u2` | `drum` | `bowl-rice` | `medal` | — |
| `gp.g4.u1` | `cloud-sun-rain` | `volcano` | `seedling` | — |
| `gp.g4.u2` | `handshake` | `drum-steelpan` | `scale-balanced` | — |
| `gp.g5.u1` | `frog` | `fish` | `tree` | — |
| `gp.g5.u2` | `child` | `hands-bubbles` | `earth-asia` | — |
| `gp.g6.u1` | `temperature-arrow-up` | `solar-panel` | `house-flood-water` | — |
| `gp.g6.u2` | `globe` | `coins` | `laptop` | — |
| `math.g1.u1` | `plus` | `square-plus` | `basket-shopping` | — |
| `math.g1.u2` | `minus` | `square-minus` | `cookie-bite` | — |
| `math.g2.u1` | `circle-plus` | `angles-up` | `cart-shopping` | — |
| `math.g2.u2` | `circle-minus` | `angles-down` | `piggy-bank` | — |
| `math.g3.u1` | `calculator` | `arrow-trend-down` | `store` | — |
| `math.g3.u2` | `border-all` | `table-cells` | `boxes-stacked` | — |
| `math.g4.u1` | `layer-group` | `cubes` | `truck` | — |
| `math.g4.u2` | `divide` | `sitemap` | `pizza-slice` | — |
| `math.g5.u1` | `hashtag` | `chart-column` | `warehouse` | — |
| `math.g5.u2` | `code-fork` | `share-nodes` | `people-carry-box` | — |
| `math.g6.u1` | `rocket` | `mountain` | `receipt` | — |
| `math.g6.u2` | `boxes-packing` | `users` | `money-bill-wave` | — |

- **Dampak ke T3.32b** (`[sonnet]`):
  1. `npm i @fortawesome/free-solid-svg-icons@^7.3.1` di `frontend/` (dependency; ADR ini = alasan). Tanpa paket FA lain.
  2. `icons.ts` → `IconDefinition` (18 nama, c); `Icon.svelte` render `<svg>` (b, g), ukuran rem/em; test komponen Icon (svg ada, `aria-hidden`, `role="img"` saat ber-label) — TDD.
  3. Ganti emoji ikon di markup (`ModeToggle`, `StopTile`, `Explore`, `Game`, Balon, Batik, `Home`, `Session`) dengan `<Icon>`; perbarui test yang mencari karakter emoji.
  4. `content/{math,gp,art}/icons.ts` + helper loader (e); isi `icon` di 36 berkas unit sesuai tabel (i); `StopTile`/`Explore` menerima `IconDefinition` (ikon game tetap emoji); komentar `types.ts`/`map.ts` diperbarui.
  5. Tulis ulang `content-icons.test.ts` (aturan d1–d5), dibuat merah dulu (konten masih emoji) lalu hijau.
  6. Atribusi footer Landing + kunci i18n ID/EN (h).
  7. Bukti budget: JS awal sebelum/sesudah + ukuran chunk registri per mapel (f); `npm run check`, `test:e2e`, cek 360 / 820×1180 / 1180×820 (impeccable).
  8. `ASSET_LICENSES.md` status → "Dipakai"; D-019 diberi catatan "sebagian digantikan D-020"; status D-020 → diterapkan.
- **Alternatif:** (1) tetap emoji (D-019): tampilan beda per HP, ditolak Bimo di CR-015. (2) webfont Font Awesome: satu berkas font berisi seluruh glif solid + CSS, jauh lebih besar dari 18 ikon yang dipakai; boros terhadap §8.1. (3) `fontawesome-svg-core` + komponen Svelte pihak ketiga: runtime tambahan untuk hal yang cukup satu `<svg>`. (4) salin path SVG ke JSON konten: konten membengkak, penulis konten menyalin data mentah, lisensi sulit dilacak. (5) satu registri ikon skill global: paling sederhana sekarang (±21 KB lazy) tapi tumbuh ±60–100 KB di Fase 5. (6) keunikan ikon hanya per mapel/unit: lebih mudah di Fase 5, tetapi Bimo meminta "setiap skill punya ikon berbeda" → global (lihat pertanyaan 1).
- **Konsekuensi:** satu dependency runtime baru; tidak ada DB, API, migrasi, Dexie, atau perubahan engine/mastery. Tidak ada permintaan jaringan baru (ikon dibundel, tanpa CDN). Penulis konten Fase 5 wajib memilih nama ikon unik dan menambahkannya ke registri mapel (tes gagal bila lupa). Ikon monokrom: keceriaan dijaga warna token mapel.
- **Pertanyaan terbuka untuk Bimo** (default dipakai bila tidak dijawab):
  1. Keunikan ikon: global di semua mapel & kelas (default, sesuai kata "setiap skill"), atau cukup unik dalam satu mapel? Konten penuh Fase 5 bisa ratusan skill; global masih mungkin (1.422 ikon) tetapi makna sebagian ikon makin jauh.
  2. Ikon mini game (🎈 Balon, 🪷 Batik) ikut Font Awesome, atau tetap emoji seperti ilustrasi mapel (default: tetap emoji; PRD §9.1 poin 8 tidak menyebutnya)?

## D-021 — Mainan khusus per skill: registri `toyId`, toy kit, chunk, fallback, Challenge visual (CR-016, T3.33c, 6 Des 2026)

- **Status:** disetujui Bimo 6 Des 2026 ("D-021 oke, pakai semua default": 5 pertanyaan terbuka dijawab = default). **Menggantikan** D-018 b (alat `items`) dan alternatif (2) D-018 ("komponen khusus per skill tidak mungkin"); **memperluas** D-015 (a, c, e, f, g), D-017 e (confetti), D-018 c/e. Butir lain D-015/D-016/D-017/D-018 tetap berlaku.
- **Konteks:** CR-016 (keputusan Bimo no. 3–5, 6 Des 2026: pendekatan data-driven ditolak, **mainan khusus per skill untuk semua mapel**, mockup dulu), PRD v1.23 §9.1 poin 9, catatan §6.4, §8.1. Rencana: [plans/cr-016-explore-challenge-seru.md](plans/cr-016-explore-challenge-seru.md). Acuan rasa: mainan Science versi lama (`medirty/StudyKids` → `src/toys/science/*`, mis. magnet: benda bergerak, seret/ketuk, lencana hasil, bunyi "tik", confetti saat semua dicoba). Kondisi kode 6 Des 2026: `explore/registry.ts` (`tools` = `counters | array | pattern | items`, `satisfies ExploreTools`), `engine/types.ts` (`ExploreBlock`, `ExploreToolProps`), `routes/Explore.svelte` (`{#key round}`, `await load()` tanpa penanganan gagal), `explore/Demonstrate.svelte` (`load().then` tanpa `catch`), `explore/demo.ts` (D-017 c), `engine/content-check.ts` (`checkExplore`, `checkItems`), `lib/sfx.ts` (`chime`/`soft`), `lib/confetti.ts` (`celebrate(reduceMotion)`), `scripts/lib/bundle-size.mjs` (`exploreChunk: 10 KB` per chunk `src/explore/`). Konten: 114 skill demo = `items` 72, `array` 21, `counters` 15, `pattern` 6. JS awal 48,28 KB gzip.
- **Keputusan:**

  **(a) Registri `toyId → mainan`, satu mainan per skill.** Skill menunjuk mainannya lewat JSON (`explore.toy`, butir e); kode memetakan `toyId → loader`. Tidak ada fungsi `registerToy` (efek samping sulit di-tree-shake dan di-typecheck): pola objek `satisfies` seperti `explore/registry.ts` dan `games/registry.ts`.
  ```ts
  // engine/types.ts (tipe saja)
  export interface ToyInfo {
    text: readonly string[];                       // kunci teks wajib di explore.text skill (e)
    load: () => Promise<{ default: Component<ToyHost> }>; // satu-satunya import mainan → chunk lazy sendiri
  }
  export type ToyRegistry = Record<string, ToyInfo>; // kunci = toyId
  ```
  - Berkas: `frontend/src/explore/toys/<subject>/g<n>/<NamaMainan>.svelte` (+ `<nama>.logic.ts` + test bila ada logika), dan satu registri per mapel-kelas `explore/toys/<subject>/g<n>/index.ts` → `export default { 'magnet-sort': { text: [...], load: () => import('./MagnetSort.svelte') } } satisfies ToyRegistry`. Satu batch (butir i) = satu folder + satu `index.ts`, tanpa konflik dengan batch lain.
  - Gabungan: `explore/toys/index.ts` = `import.meta.glob('./*/g*/index.ts', { eager: true, import: 'default' })` (pola `engine/content.ts`), digabung ke satu `toys: ToyRegistry`. Hanya objek loader yang eager (± 2 KB gzip untuk 114 entri, di chunk route Explore), komponen tetap lazy.
  - `toyId` = kebab-case `^[a-z][a-z0-9-]{2,39}$`, bahasa Inggris, menggambarkan mainan (`magnet-sort`, `paint-mixer`), **unik global** dan dipakai **tepat satu** skill (1:1). Folder mainan wajib sama dengan prefix skill (`toys/math/g1/*` hanya untuk `math.g1.*`).

  **(b) Kontrak props mainan = `ToyHost`** (datar, seperti `ExploreToolProps`; mainan tidak mengimpor `services/`, `stores/`, `engine/session.ts`, `lib/confetti`, `services/speech`, ditegakkan test statis D-015 e yang sudah mencakup `src/explore/**`).
  ```ts
  export interface ToyHost {
    text: Record<string, LocalizedText>; // dari explore.text, kuncinya = ToyInfo.text (diuji, e)
    locale: Locale;                      // reaktif: ganti ID ↔ EN tidak me-remount, state mainan tetap
    rng: Rng;                            // baru tiap putaran "Benda baru"; dibaca hanya saat mount (D-018 c)
    reduceMotion: boolean;               // pref profil ∨ prefers-reduced-motion (sama dengan sekarang)
    onchange(sentence: LocalizedText): void; // tiap aksi bermakna: host aria-live, Kiko, langkah berikutnya
    speak(text: LocalizedText): void;    // host → services/speech di locale aktif; tanpa Web Speech = diam
    sfx: { tick(): void; chime(): void; soft(): void }; // dari lib/sfx; tick = baru (± 40 ms, sintesis)
    celebrate(): void;                   // "semua sudah dicoba": host = chime + confetti, maks 1×/putaran
  }
  ```
  - **`autoRead` bukan prop**: host yang membacakan. Bila `prefs.autoRead`: langkah aktif dibacakan saat mount/putaran baru (perilaku sekarang), dan setiap `onchange` dibacakan kalimat hasilnya (bukan langkah yang ikut maju, agar tidak dua suara beruntun; 🔊 tetap ada). Mainan tidak perlu tahu.
  - `celebrate` memperluas D-017 e: confetti boleh di Explore saat semua benda dicoba (PRD §9.1 poin 9). Host menjaga sekali per putaran; `reduceMotion` → tanpa confetti (`lib/confetti` tidak di-import), tetap chime + teks kit "Kamu sudah mencoba semua!" (i18n `explore.allTried`). Challenge per soal tetap tanpa confetti (D-017 e).
  - `demonstrate` **tidak** ada di mainan. "Tunjukkan" tetap memakai alat dasar via `explore/demo.ts` (D-017 a/c tidak berubah).

  **(c) Toy kit** (`frontend/src/explore/kit/`, T3.33d; dipakai semua mainan, tidak memuat konten):
  - `drag.ts`: action Svelte `use:drag` berbasis pointer events (tanpa dependency; `setPointerCapture`, `touch-action: none` hanya pada benda) + fungsi murni `dropTarget(point, rects) → targetId | null` (di-unit-test). Lepas di luar target atau di target yang tidak menerima → benda **kembali ke tempat asal**, tanpa `onchange`, tanpa hasil (Review Focus 1).
  - **Seret selalu punya alternatif ketuk** dengan handler yang sama: setiap benda dan target = `<button>` ≥ `--tap-min` dengan `aria-label` dari `text`. Satu target: ketuk benda = kirim ke target. Banyak target: ketuk benda (terpilih, `aria-pressed="true"`) lalu ketuk target; ketuk benda lagi = batal. Keyboard: Enter/Spasi = ketuk (Review Focus 2).
  - `Scene.svelte` (panggung responsif, lebar penuh, rasio lewat CSS, rem), `Basket.svelte` (target/keranjang = tombol), `Badge.svelte` (lencana hasil = ikon **dan** teks, bukan warna saja), `tried.ts` (murni: catat benda yang sudah dicoba → `true` sekali saat semua dicoba → mainan memanggil `celebrate`).
  - `reduceMotion`: tanpa terbang/transisi; posisi akhir dan lencana langsung tampil; tidak ada konten yang hanya muncul lewat animasi (Review Focus 3). CSS juga memakai `@media (prefers-reduced-motion: reduce)` sebagai pengaman.
  - Warna dari `styles/tokens.css`, ukuran rem, target ≥ 48 px, benar di 360×740, 820×1180, 1180×820 dan desktop (CLAUDE.md DoD).

  **(d) Chunk & budget (§8.1).**
  - **Satu chunk per mainan** (dynamic import di `index.ts` mapel-kelas = pengelompokan berkas/registri, bukan satu chunk gabungan). Kit = chunk bersama yang dibuat Rollup otomatis. Cek yang sudah ada `exploreChunk: 10 KB` per chunk `src/explore/` langsung berlaku untuk setiap mainan **dan** kit, tanpa ubah `bundle-size.mjs` dan tanpa `manualChunks`. Target nyata: mainan 3–6 KB gzip, kit ≤ 8 KB.
  - JS awal **+0 KB** (route Explore sudah lazy); route Explore + registri ± +2 KB di chunk route. `canvas-confetti` tetap chunk lazy sendiri (D-017 e).
  - Teks mainan di JSON: aturan 15 KB gzip/unit (`content.test.ts`) tetap; penulis konten menjaga ≤ ± 25 kunci teks per mainan.
  - Bunyi = sintesis Web Audio di `lib/sfx.ts` (tambah `tick`); gambar = emoji atau SVG inline buatan sendiri di komponen. Tanpa berkas audio/gambar berlisensi, tanpa aset Cambridge (§9.4). SVG/berkas baru → baris di `docs/ASSET_LICENSES.md` dalam PR batch yang menambahkannya; baris "Sfx" diperbarui saat `tick` ditambah (T3.33d).

  **(e) Blok `explore` di JSON & tipe.**
  ```json
  "explore": { "toy": "magnet-sort",
    "text": { "magnet": { "id": "magnet", "en": "magnet" },
              "clip":   { "id": "Penjepit kertas menempel!", "en": "The paper clip sticks!" } },
    "steps": [{ "id": "Seret benda ke magnet, atau ketuk bendanya.", "en": "Drag a thing to the magnet, or tap it." }] }
  ```
  ```ts
  export interface ToyBlock { toy: string; text?: Record<string, LocalizedText>; steps: LocalizedText[] } // steps 1–4 (D-018 e)
  export type ExploreBlock = ToolBlock | ToyBlock; // ToolBlock = union lama; setelah T3.37: ExploreBlock = ToyBlock
  ```
  - Kode mainan memegang perilaku dan data non-teks (benda mana menempel, kelompok keranjang, ikon); JSON memegang **semua kata** ID/EN. `text` boleh tidak ada bila `ToyInfo.text` kosong.
  - Route Explore: blok dengan `toy` → `toys[toy]`; blok lama dengan `tool` → `tools[tool]` (masa transisi). Tidak dikenal → langsung Challenge (perilaku D-018 a sekarang).

  **(f) Nasib alat lama.**
  - `counters`, `array`, `pattern` **tetap** sebagai komponen dasar: dipakai "Tunjukkan" (`Demonstrate.svelte` + `demo.ts`, D-017 a/c tidak berubah) dan boleh dipakai di dalam mainan Math/Art sebagai bagian adegan, asal mainan menambah adegan/tujuannya sendiri (bukan pembungkus params lain → tidak lolos B-gate).
  - `items` **dipensiunkan** di T3.37 setelah 72 skill GP/Art punya mainan: hapus `explore/items/*`, `ExploreToolParams.items`, `ExploreThing`/`ExploreItem`, `checkItems`, entri `tools.items`, dan kunci i18n `explore.items.*` yang tidak terpakai.
  - Setelah T3.37 blok `tool` di konten tidak diterima lagi; `ExploreTools`/`tools` tinggal untuk "Tunjukkan".
  - Explore **tetap tidak menulis progres** (D-015 e): tanpa bintang, XP, mastery, streak, `skillHistory`, `syncQueue`; E2E T3.23j tetap berlaku untuk mainan.

  **(g) Fallback gagal-muat** (Review Focus 5).
  - `routes/Explore.svelte`: `await load()` dibungkus `try/catch` → fase `failed`: Kiko + pesan ramah `explore.loadFailed` ("Mainannya belum bisa dibuka. Langsung main Challenge, yuk!") + tombol utama ke `#/session/:skillId` + tombol kembali ke peta. Bukan `location.replace` (anak perlu tahu kenapa). Tidak ada layar kosong.
  - Galat saat mainan berjalan: mainan dibungkus `<svelte:boundary>` (Svelte 5.59) dengan snippet `failed` yang sama.
  - `Demonstrate.svelte`: `load()` gagal → pesan `show.loadFailed` + tombol tutup (penjelasan teks + 🔊 di ringkasan tetap ada, D-017 a). Kunci i18n baru ID + EN.
  - Konteks: chunk ikut precache PWA, jadi gagal muat terutama terjadi sebelum service worker terpasang atau saat hash chunk lama hilang setelah deploy.

  **(h) Validator** (dua lapis, agar `engine/` tetap tidak mengimpor `explore/`).
  - `engine/content-check.ts` `checkExplore` (bentuk, murni): blok `toy` → `toy` cocok pola (a); tidak boleh ada `tool`/`params` bersamaan; `text` (bila ada) objek dengan kunci `^[a-zA-Z][\w-]*$` dan nilai ID + EN tidak kosong; `steps` 1–4 (D-018 e). Blok `tool` lama tetap divalidasi seperti D-018 f sampai T3.37; **sejak T3.37** `tool` = galat dan `checkContentSet` mewajibkan setiap skill demo punya `explore.toy`.
  - `explore/toys/toys.test.ts` (lintas lapis, pola `content/content-icons.test.ts`): (1) setiap `explore.toy` di konten ada di registri; (2) setiap `toyId` dipakai tepat satu skill di seluruh konten; (3) setiap entri registri dipakai (tanpa chunk mati); (4) kunci `explore.text` skill = `ToyInfo.text` (tanpa kurang/lebih); (5) tidak ada `toyId` ganda antar `index.ts`; (6) path `import()` di semua `index.ts` unik (dibaca `?raw`) → dua skill tidak bisa memakai komponen yang sama; (7) folder registri = prefix `skillId`. Sebelum T3.37 aturan (1)–(7) hanya untuk skill yang sudah ber-`toy`.
  - **Ikon:** `Skill.icon` tetap aturan D-020 d (unik global, Font Awesome). Mainan bebas memakai emoji/SVG di adegannya; tidak ada aturan keunikan ikon tambahan, keunikan mainan dijaga `toyId` + (6).

  **(i) Kerangka Challenge visual** (T3.33e, PRD §9.1 poin 9) — **hanya lapisan UI**.
  - Panel gambar soal `components/question/QuestionArt.svelte` di atas prompt, dari fungsi murni `components/question/art.ts` `questionArt(q, skill)` (pola `demo.ts`: membaca `q.generator` + `q.core`, hanya impor tipe): `arith.*` dengan angka kecil (≤ 20 benda) → kelompok benda; `art.pattern` → pita motif; lainnya/bank → ikon topik skill besar (FA, warna token mapel); angka besar → tanpa panel (teks saja).
  - Jawaban bergambar: `Choice.image` (`AssetKey`, sudah ada di tipe dan diteruskan `bank.ts`) akhirnya dirender, menutup `shortcut` di `components/question/text.ts`. Resolver = registri per mapel `content/<subject>/art.ts` (`AssetKey → emoji` atau SVG path sendiri), dimuat lazy bersama `loadSkillIcons` (pola D-020 e). Kunci tak dikenal → teks saja (string konten tidak pernah dirender sebagai markup). Test konten: setiap `image` di bank ada di registri mapelnya.
  - Umpan balik beranimasi lembut: benar → ✓ + pop kecil (± 200 ms) + Kiko senang + `chime`; salah → ✗ + goyang kecil (≤ 4 px, ± 300 ms) + `soft`; `reduceMotion` → ikon + teks saja. Nada CR-012 dan coba lagi D-016/D-017 d tidak berubah. Mini game tidak disentuh.
  - **Batas (tidak ada campur tangan):** tidak mengubah `engine/session.ts`, `engine/mastery.ts`, `engine/generators/*`, bentuk `Question`/`Answer`/`Choice` di `engine/types.ts`, fingerprint, `checkAnswer`, Dexie, tabel DB, API, maupun aturan D-016. Gambar tingkat soal untuk soal bank (field baru) **tidak** dibuat (pertanyaan no. 5).

  **(j) Urutan & persetujuan.**
  - T3.33d kit + 3 mainan contoh (1 Math, 1 GP, 1 Art) + mockup arah → T3.33e kerangka Challenge visual (mockup ikut) → **B16** Bimo menilai arah "seru" → gelombang 1 T3.34a–f (Math g1, GP g1, Art g1, Math g2, GP g2, Art g2) → **B17** → gelombang 2 T3.35a–f → **B18** → gelombang 3 T3.36a–f (gaya kelas 5–6 lebih tenang, `data-grade-band`) → **B19** → T3.37 pensiun `items` + kewajiban `toy` + verifikasi akhir.
  - **Satu batch = satu mapel × satu kelas (unit 1–2, ± 6–7 skill) = satu sesi = satu PR = satu mockup.** Urutan dalam sesi: mockup HTML adegan semua mainan batch di `docs/mockups/` + potret 3 viewport → Bimo menulis "Batch T3.3xy disetujui" → baru kode (TDD logika, `impeccable`, teks ID/EN, test (h), satu e2e asap 360 px, ukur chunk). PR batch **tidak** auto-merge (CLAUDE.md: mockup/perubahan besar tampilan wajib tanya Bimo). B17–B19 = penilaian mainan jadi di perangkat untuk satu gelombang.

- **Dampak ke task:**
  - **T3.33d** `[sonnet]`: tipe `ToyInfo`/`ToyRegistry`/`ToyHost`/`ToyBlock` di `engine/types.ts` + `types.test.ts`; `explore/kit/*` + test (seret→lepas di target/di luar, ketuk setara seret, `tried`, reduced-motion); `lib/sfx.ts` `tick` + test; `explore/toys/index.ts` + 3 mainan contoh; `Explore.svelte` (cabang `toy`, `ToyHost`, autoRead hasil, `celebrate` sekali/putaran, fallback g + `<svelte:boundary>`); `Demonstrate.svelte` fallback; `checkExplore` (h); `toys.test.ts`; i18n `explore.allTried`, `explore.loadFailed`, `explore.toChallenge`, `show.loadFailed`; mockup → B16.
  - **T3.33e** `[sonnet]`: butir i + test (`questionArt`, resolver `image`, animasi reduced-motion) + mockup → B16.
  - **T3.34a–T3.36f** `[sonnet]`: tiap batch sesuai j; blok `explore` skill batch itu diganti `{ toy, text, steps }`.
  - **T3.37** `[sonnet]`: butir f + kewajiban h; potret + axe semua mainan; budget.
- **Alternatif:** (1) satu chunk gabungan per mapel-kelas (`manualChunks`): ± 20–40 KB per chunk, melanggar cek 10 KB yang sudah ada, dan memuat 6 mainan untuk memainkan satu. (2) registri berkunci `skillId` tanpa `toyId` di JSON: satu nama lebih sedikit, tetapi nomor skill bisa bergeser saat konten Fase 5 disusun ulang dan konten tidak bisa menunjuk mainannya sendiri untuk dicek. (3) `registerToy()` dengan efek samping: tidak ter-typecheck lewat `satisfies` dan sulit di-tree-shake. (4) teks mainan di i18n: 114 × ± 15 kunci membengkakkan berkas i18n di JS awal; teks topik = konten (CLAUDE.md "konten = JSON"). (5) `items` v2 berbasis data (rekomendasi CR-016): ditolak Bimo. (6) mainan ikut `demonstrate`: 114 peragaan tambahan tanpa permintaan; `demo.ts` sudah menutup soal yang bisa diperagakan. (7) library seret (mis. dnd-kit, interact.js): dependency untuk ± 60 baris pointer events. (8) gambar soal lewat field baru di generator/`Question`: menyentuh engine dan fingerprint.
- **Konsekuensi:** tidak ada tabel DB, API, migrasi, Dexie, dependency baru, atau perubahan engine/mastery/D-016. JS awal tetap. ± 114 komponen + test → beban review dan konsistensi gaya dijaga kit + B16–B19. PRD §9.3 (baris alat Explore: "tanpa komponen baru per skill", "berbasis ketuk (bukan seret)") tertinggal dari §9.1 poin 9 → disesuaikan setelah ADR ini disetujui (catatan status CR-016: "§9.3 menyusul lewat ADR D-021"). Privasi §8.4: mainan tidak menyimpan apa pun; `visit`/`round` hanya di memori.
- **Pertanyaan terbuka untuk Bimo** (default dipakai bila tidak dijawab):
  1. Persetujuan mockup **per batch** sebelum kode (default, ± 18 kali "Batch … disetujui"), atau cukup per gelombang (B17–B19) setelah B16 menetapkan gaya, agar lebih cepat?
  2. Mainan dimuat **satu chunk per mainan** (default, lebih kecil per kunjungan, cek budget sudah ada), bukan satu chunk per mapel-kelas seperti tertulis di rencana?
  3. "Tunjukkan" di ringkasan Challenge tetap memakai alat dasar `counters`/`array`/`pattern` (default), bukan mainan khusus skill itu?
  4. Bila baca otomatis aktif, kalimat hasil tiap aksi di mainan ikut dibacakan otomatis (default: ya)?
  5. Soal bank (GP/Art) memakai ikon topik skill besar + gambar di pilihan jawaban (default), tanpa gambar khusus per soal (butuh field baru di engine, lewat ADR lain)?
