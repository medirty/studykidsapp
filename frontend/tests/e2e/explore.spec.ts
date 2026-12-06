import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// T3.23w: peta → Explore → Challenge → coba lagi (1 event/soal) → ringkasan + "Tunjukkan".
const counts = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<[number, number, number]>((resolve, reject) => {
        const open = indexedDB.open('studykids');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const names = ['progressEvents', 'syncQueue', 'skillHistory'];
          const tx = open.result.transaction(names, 'readonly');
          const r = names.map((n) => tx.objectStore(n).count());
          tx.oncomplete = () => resolve(r.map((x) => x.result) as [number, number, number]);
        };
      }),
  );

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function expectAxeClean(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
}

// Salah dengan sengaja: tombol aktif terakhir ("0" di keypad, pilihan terakhir di mcq).
async function answerWrongly(page: Page) {
  const check = page.getByRole('button', { name: 'Periksa' });
  const next = page.getByRole('button', { name: 'Lanjut' });
  for (let i = 0; i < 2 && !(await next.isVisible()); i++) {
    await expect(check).toBeVisible();
    await page
      .locator('main button:not([disabled]):not([aria-label="Dengarkan"])')
      .filter({ hasNotText: 'Periksa' })
      .last()
      .click();
    await check.click();
    await expect(next.or(check)).toBeVisible();
  }
  await next.click();
}

test('Explore tidak menulis progres; Challenge: 1 event per soal; ringkasan + Tunjukkan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/start');
  await page.getByText('Kelas 1', { exact: true }).click();
  await page.getByLabel('Nama panggilan').fill('Dina');
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await page.getByRole('button', { name: /Math/ }).click();
  await page.getByRole('link', { name: /^Pulau 1 ·/ }).click();
  await page.getByRole('link', { name: /Menjumlah dua bilangan satu angka/ }).click();

  // Peta membuka Explore; alat dipakai, tidak ada yang tersimpan.
  await expect(page).toHaveURL(/#\/explore\//);
  await expect(page.getByRole('link', { name: 'Challenge' })).toBeVisible();
  const before = await counts(page);
  await page
    .getByRole('button', { name: /Anak ayam/ })
    .first()
    .click();
  await page.getByRole('button', { name: /Benda baru/ }).click();
  expect(await noOverflow(page)).toBe(true);
  await expectAxeClean(page);
  expect(await counts(page)).toEqual(before);

  // Challenge: dua kali salah per soal tetap 1 event per soal.
  await page.getByRole('link', { name: 'Challenge' }).click();
  await expect(page.getByText('Soal 1 dari 8')).toBeVisible();
  for (let i = 0; i < 8; i++) await answerWrongly(page);
  await expect(page.getByRole('heading', { name: 'Kerja bagus, Dina!' })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await expectAxeClean(page);
  expect(await counts(page)).toEqual([8, 8, before[2] + 1]);

  // Soal yang meleset + punya alat → "Tunjukkan" membuka peragaan lalu kembali.
  await page.getByRole('button', { name: 'Tunjukkan' }).first().click();
  await expect(page.getByText('Kiko menunjukkan')).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await expectAxeClean(page);
  expect(await counts(page)).toEqual([8, 8, before[2] + 1]); // peragaan tidak menulis
});
