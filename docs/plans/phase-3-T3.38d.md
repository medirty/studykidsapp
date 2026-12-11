# T3.38d — Mainan bagi (`g4/Share.svelte`) menampilkan total dulu

Masukan B13 no. 9 + audit `audit-explore-math.md` (baris g4.u2): bilangan yang dibagi ikut membesar tiap putaran ("6 ÷ 3", lalu "9 ÷ 3"), total tidak pernah terlihat di awal, bagian dipisah teks "|".

## Desain kecil (pola mainan yang ada, D-021)

1. **Tumpukan di atas:** panel "tumpukan" (ikon + angka sisa) memuat putaran yang belum dibagi. Angka awal = total (`d × isi tiap bagian`), lalu berkurang.
2. **Bagian di bawah:** `Basket` tetap target seret/ketuk; isinya `d` kotak bagian terpisah (border token, angka isi tiap kotak), bukan teks "|". `d` tetap sepanjang mainan.
3. **Kalimat angka selalu benar dan total tetap:**
   - tiap putaran (belum habis): sisa tumpukan, mis. `12 − 3 = 9`;
   - putaran terakhir: `12 ÷ 3 = 4`; dengan puluhan, triknya "bagi puluhan dulu, lalu satuan": `42 ÷ 3 = 10 + 4 = 14` (`divSentence`, pasangan `mulSentence` T3.38c).
4. Konten 9 skill (`math/g4|g5|g6/u2.json`): `steps` diganti (tumpukan → bagian; kalimat saat tumpukan habis). Tidak ada kunci teks baru (angka saja).

Tidak diubah: `pickShare`, generator soal, engine.

## Tes (TDD)
- `g4.logic.test.ts`: `divSentence` (satuan saja, puluhan + satuan).
- `g4.component.test.ts`: angka tumpukan awal = total akhir; `d` kotak bagian; kalimat antara `a − d·v = b` berantai; kalimat akhir `total ÷ d = …`.
- e2e `toys.spec.ts`: hasil ketuk pertama `\d+ − \d+ = \d+` untuk 9 skill.
