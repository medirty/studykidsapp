import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// T3.33d: mainan contoh (Math, GP, Art) — ketuk bekerja, tanpa overflow, axe bersih, Explore tidak menulis progres.
const sizes = [
  { width: 360, height: 740 },
  { width: 820, height: 1180 },
  { width: 1180, height: 820 },
];

async function signUp(page: Page) {
  await page.goto('/#/start');
  await page.getByText('Kelas 1', { exact: true }).click();
  await page.getByLabel('Nama panggilan').fill('Dina');
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await expect(page).toHaveURL(/#\/home/);
}

const stored = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const open = indexedDB.open('studykids');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const names = ['progressEvents', 'syncQueue', 'skillHistory'];
          const tx = open.result.transaction(names, 'readonly');
          const r = names.map((n) => tx.objectStore(n).count());
          tx.oncomplete = () => resolve(r.reduce((a, x) => a + x.result, 0));
        };
      }),
  );

const toys = [
  { skill: 'math.g1.u1.s2', tap: /Apel merah|Apel hijau/, result: /🍎 \+ \d+ 🍏 = 1/ },
  { skill: 'math.g1.u1.s1', tap: /Anak ayam/, result: /= 1/ },
  { skill: 'math.g1.u1.s3', tap: /Bebek|Katak/, result: /= 1/ },
  { skill: 'math.g1.u2.s1', tap: /Layang-layang/, result: /− 1 = |mencoba semua/ },
  { skill: 'math.g1.u2.s2', tap: /Kupu-kupu/, result: /− 1 = |mencoba semua/ },
  { skill: 'math.g1.u2.s3', tap: /Kue potong/, result: /− 1 = |mencoba semua/ },
  { skill: 'math.g2.u1.s1', tap: /Balok puluhan/, result: /^\s*10\s*$/ },
  { skill: 'math.g2.u1.s2', tap: /Kotak 10 telur|Telur/, result: /^\s*\d+\s*$/ },
  { skill: 'math.g2.u1.s3', tap: /Kardus 10 permen|Permen/, result: /^\s*\d+\s*$/ },
  { skill: 'math.g2.u2.s1', tap: /Koin puluhan/, result: /− 10 = / },
  { skill: 'math.g2.u2.s2', tap: /Bintang puluhan|Stiker satuan/, result: /− \d+ = / },
  { skill: 'math.g2.u2.s3', tap: /Ikat 10 wortel|Tomat/, result: /− \d+ = / },
  { skill: 'math.g3.u1.s1', tap: /Papan 100/, result: /^\s*\d+\s*$/ },
  { skill: 'math.g3.u1.s2', tap: /Peti 100 apel/, result: /− \d+ = / },
  { skill: 'math.g3.u1.s3', tap: /Lembar 100 tiket/, result: /^\s*\d+\s*$|− \d+ = / },
  { skill: 'math.g3.u2.s1', tap: /Piring kue/, result: /1 × \d+ = / },
  { skill: 'math.g3.u2.s2', tap: /Peti telur/, result: /1 × \d+ = / },
  { skill: 'math.g3.u2.s3', tap: /Lembar stiker/, result: /1 × \d+ = / },
  { skill: 'math.g4.u1.s1', tap: /Kantong kelereng/, result: /1 × \d+ = / },
  { skill: 'math.g4.u1.s2', tap: /Palet bata/, result: /1 × \d+ = / },
  { skill: 'math.g4.u1.s3', tap: /Kotak bekal/, result: /1 × \d+ = / },
  { skill: 'math.g4.u2.s1', tap: /Bagi 1 permen/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g4.u2.s2', tap: /Bagi koin/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g4.u2.s3', tap: /Bagi kue/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g5.u1.s1', tap: /Kardus buku/, result: /1 × \d+ = / },
  { skill: 'math.g5.u1.s2', tap: /Nampan bibit/, result: /1 × \d+ = / },
  { skill: 'math.g5.u1.s3', tap: /Keranjang apel/, result: /1 × \d+ = / },
  { skill: 'math.g5.u2.s1', tap: /Bagi pensil/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g5.u2.s2', tap: /Bagi uang/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g5.u2.s3', tap: /Bagi wortel/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g6.u1.s1', tap: /Peti kontainer/, result: /1 × \d+ = / },
  { skill: 'math.g6.u1.s2', tap: /Dus ubin/, result: /1 × \d+ = / },
  { skill: 'math.g6.u1.s3', tap: /Rak makanan/, result: /1 × \d+ = / },
  { skill: 'math.g6.u2.s1', tap: /Bagi beras/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g6.u2.s2', tap: /Bagi anak/, result: /\d+ − \d+ = \d+/ },
  { skill: 'math.g6.u2.s3', tap: /Bagi tas/, result: /\d+ − \d+ = \d+/ },
  { skill: 'gp.g1.u1.s3', tap: /Matikan keran saat sikat gigi/, then: 'Hemat', result: /Hemat!/ },
  {
    skill: 'gp.g1.u1.s1',
    tap: /Kulit pisang/,
    then: /Tempat sampah/,
    result: /tempat sampah, bukan ke jalan/,
  },
  { skill: 'gp.g1.u1.s2', tap: /Air/, then: /Membantu tanaman/, result: /Air membuat tanaman/ },
  { skill: 'gp.g1.u2.s1', tap: /Rendang/, then: /Makanan khas/, result: /Rendang makanan khas/ },
  { skill: 'gp.g1.u2.s2', tap: /Menyapu/, then: /Membantu/, result: /Menyapu membantu/ },
  {
    skill: 'gp.g1.u2.s3',
    tap: /Mengucap terima kasih/,
    then: /Sopan/,
    result: /terima kasih membuat/,
  },
  {
    skill: 'gp.g2.u1.s1',
    tap: /Kantong plastik/,
    then: /Sungai kotor/,
    result: /Plastik di sungai/,
  },
  {
    skill: 'gp.g2.u1.s2',
    tap: /Mandi singkat/,
    then: /Hemat air/,
    result: /Mandi singkat menghemat/,
  },
  { skill: 'gp.g2.u1.s3', tap: /Koran/, then: /Daur ulang atau/, result: /menjadi kertas baru/ },
  { skill: 'gp.g2.u2.s1', tap: /Sayur/, then: /Setiap hari/, result: /Sayur membuat tubuh/ },
  {
    skill: 'gp.g2.u2.s2',
    tap: /Cuci tangan sebelum/,
    then: /Kebiasaan bersih/,
    result: /Cuci tangan dengan sabun/,
  },
  {
    skill: 'gp.g2.u2.s3',
    tap: /Berlari/,
    then: /Baik untuk tubuhku/,
    result: /jantung dan kaki kuat/,
  },
  { skill: 'art.g1.u2.s1', tap: /Zig-zag/, result: /garis zig-zag/ },
  { skill: 'art.g1.u1.s1', tap: /Apel/, result: /Apel berwarna merah/ },
  { skill: 'art.g1.u1.s2', tap: /Merah \+ kuning/, result: /= oranye/ },
  { skill: 'art.g1.u1.s3', tap: /Bola/, result: /berbentuk lingkaran/ },
  { skill: 'art.g1.u2.s2', tap: /Dua merah satu biru/, result: /pola AAB/ },
  { skill: 'art.g1.u2.s3', tap: /Canting/, result: /alat menggambar lilin/ },
  { skill: 'art.g2.u1.s1', tap: /Merah/, result: /warna primer/ },
  { skill: 'art.g2.u1.s2', tap: /Api/, result: /warna hangat/ },
  { skill: 'art.g2.u1.s3', tap: /Tambah putih/, result: /lebih terang/ },
  { skill: 'art.g2.u2.s1', tap: /Merah biru/, result: /pola ABAB/ },
  { skill: 'art.g2.u2.s2', tap: /Pewarna/, result: /dicelup ke pewarna/ },
  { skill: 'art.g2.u2.s3', tap: /Kardus/, result: /rumah-rumahan/ },
  { skill: 'art.g3.u1.s1', tap: /Garis datar/, result: /terasa tenang/ },
  { skill: 'art.g3.u1.s2', tap: /Batu/, result: /terasa kasar/ },
  { skill: 'art.g3.u1.s3', tap: /Matahari terbenam/, result: /suasana hangat/ },
  { skill: 'art.g3.u2.s1', tap: /Batik tulis/, result: /dengan tangan/ },
  { skill: 'art.g3.u2.s2', tap: /Dalang/, result: /bercerita/ },
  { skill: 'art.g3.u2.s3', tap: /Anyaman/, result: /bambu atau pandan/ },
  { skill: 'art.g4.u1.s1', tap: /Titik fokus/, result: /pertama dilihat/ },
  { skill: 'art.g4.u1.s2', tap: /Warna hangat/, result: /lebih dekat/ },
  { skill: 'art.g4.u1.s3', tap: /Arsir/, result: /lebih gelap/ },
  { skill: 'art.g4.u2.s1', tap: /Huruf besar/, result: /dari jauh/ },
  { skill: 'art.g4.u2.s2', tap: /Warna/, result: /menarik perhatian pembeli/ },
  { skill: 'art.g4.u2.s3', tap: /Ikon toilet/, result: /tanpa tulisan/ },
  { skill: 'art.g5.u1.s1', tap: /Rel kereta/, result: /satu titik/ },
  { skill: 'art.g5.u1.s2', tap: /Sore hari/, result: /bayangan panjang/ },
  { skill: 'art.g5.u1.s3', tap: /Rumah dan pintu/, result: /tampak janggal/ },
  { skill: 'art.g5.u2.s1', tap: /Songket/, result: /benang emas/ },
  { skill: 'art.g5.u2.s2', tap: /Mona Lisa/, result: /Leonardo da Vinci/ },
  { skill: 'art.g5.u2.s3', tap: /Kubisme/, result: /bentuk geometris/ },
  { skill: 'art.g6.u1.s1', tap: /Kursi/, result: /nyaman punya tinggi/ },
  { skill: 'art.g6.u1.s2', tap: /Grafik/, result: /mudah dibandingkan/ },
  { skill: 'art.g6.u1.s3', tap: /Botol plastik/, result: /vas atau tempat pensil/ },
  { skill: 'art.g6.u2.s1', tap: /Merah/, result: /berani, atau bahaya/ },
  { skill: 'art.g6.u2.s2', tap: /Cap tangan/, result: /gua Sulawesi/ },
  { skill: 'art.g6.u2.s3', tap: /Mengamati/, result: /Lihat dulu warna/ },
  {
    skill: 'gp.g3.u1.s1',
    tap: /Minyak bumi/,
    then: /Energi tak terbarukan/,
    result: /Minyak bumi bisa habis/,
  },
  {
    skill: 'gp.g3.u1.s2',
    tap: /Tangan basah/,
    then: /Berbahaya/,
    result: /Tangan basah dan listrik berbahaya/,
  },
  {
    skill: 'gp.g3.u1.s3',
    tap: /Mobil sendirian/,
    then: /Banyak asap/,
    result: /satu orang memakai banyak bensin/,
  },
  {
    skill: 'gp.g3.u2.s1',
    tap: /Idulfitri/,
    then: /Hari raya agama/,
    result: /dirayakan umat Islam/,
  },
  {
    skill: 'gp.g3.u2.s2',
    tap: /Rumah Gadang/,
    then: /Dari Sumatra/,
    result: /rumah adat Minangkabau/,
  },
  {
    skill: 'gp.g3.u2.s3',
    tap: /Gotong royong/,
    then: /Menjaga persatuan/,
    result: /semangat bersatu/,
  },
  {
    skill: 'gp.g4.u1.s1',
    tap: /Hujan sore ini/,
    then: /Cuaca/,
    result: /hanya terjadi hari ini/,
  },
  {
    skill: 'gp.g4.u1.s2',
    tap: /Siapkan tas siaga/,
    then: /Sebelum bencana/,
    result: /disiapkan sebelum bencana/,
  },
  {
    skill: 'gp.g4.u1.s3',
    tap: /Menanam pohon/,
    then: /Menjaga bumi/,
    result: /udara lebih bersih/,
  },
  {
    skill: 'gp.g4.u2.s1',
    tap: /Mendengarkan pendapat teman/,
    then: /Toleransi/,
    result: /menghargai dia/,
  },
  {
    skill: 'gp.g4.u2.s2',
    tap: /Gamelan/,
    then: /Musik daerah/,
    result: /dari Jawa dan Bali/,
  },
  {
    skill: 'gp.g4.u2.s3',
    tap: /Belajar di sekolah/,
    then: /Hak/,
    result: /hak setiap anak/,
  },
  {
    skill: 'gp.g5.u1.s1',
    tap: /Penebangan liar/,
    then: /Ancaman/,
    result: /merusak rumah hewan/,
  },
  {
    skill: 'gp.g5.u1.s2',
    tap: /Rumput/,
    then: /Produsen/,
    result: /membuat makanan sendiri/,
  },
  {
    skill: 'gp.g5.u1.s3',
    tap: /Menanam pohon kembali/,
    then: /Merawat alam/,
    result: /memulihkan hutan/,
  },
  {
    skill: 'gp.g5.u2.s1',
    tap: /Bersekolah/,
    then: /Hak anak/,
    result: /berhak bersekolah/,
  },
  {
    skill: 'gp.g5.u2.s2',
    tap: /Imunisasi/,
    then: /Menjaga sehat/,
    result: /melindungi tubuh/,
  },
  {
    skill: 'gp.g5.u2.s3',
    tap: /Bahasa/,
    then: /Berbeda-beda/,
    result: /bahasa yang berbeda/,
  },
  {
    skill: 'gp.g6.u1.s1',
    tap: /Asap pabrik/,
    then: /Penyebab pemanasan/,
    result: /Asap pabrik menambah gas/,
  },
  {
    skill: 'gp.g6.u1.s2',
    tap: /Panel surya/,
    then: /Energi bersih/,
    result: /Panel surya mengubah sina/,
  },
  {
    skill: 'gp.g6.u1.s3',
    tap: /Banjir rob/,
    then: /Dampak pada manusia/,
    result: /Air laut naik bisa membua/,
  },
  {
    skill: 'gp.g6.u2.s1',
    tap: /Memilih damai/,
    then: /Warga dunia peduli/,
    result: /Warga dunia memilih menye/,
  },
  {
    skill: 'gp.g6.u2.s2',
    tap: /Kopi Indonesia dijual ke luar negeri/,
    then: /Ekspor/,
    result: /Indonesia menjual kopi ke/,
  },
  {
    skill: 'gp.g6.u2.s3',
    tap: /Memeriksa sumber berita/,
    then: /Aman dan bijak/,
    result: /Periksa sumber berita seb/,
  },
];

for (const toy of toys) {
  test(`mainan ${toy.skill}: ketuk, tanpa overflow, axe, tanpa progres`, async ({ page }) => {
    await page.setViewportSize(sizes[0]!);
    await signUp(page);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await page.goto(`/#/explore/${toy.skill}`);
      await page.reload(); // mainan baru tiap ukuran (hash sama tidak me-mount ulang)
      await expect(page.getByRole('region').first()).toBeVisible();
      await page.getByRole('button', { name: toy.tap }).first().click();
      if (toy.then) await page.getByRole('button', { name: toy.then }).first().click();
      await expect(page.getByRole('status', { name: 'Hasil' })).toContainText(toy.result);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    expect(await stored(page)).toBe(0);
  });
}
