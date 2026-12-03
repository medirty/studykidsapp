import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// FR-6: Balon Angka — main → jeda (waktu berhenti) → hasil; 360 px, axe bersih, XP lewat jalur sesi.
test('Balon Angka: peta → main → jeda → selesai → hasil', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // balon diam: ketukan stabil untuk Playwright
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/start');
  await page.getByText('Kelas 1', { exact: true }).click();
  await page.getByLabel('Nama panggilan').fill('Dina');
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  // Mini game terkunci di peta sampai Pulau 1 tuntas; tes membukanya lewat alamat langsung.
  await expect(page.getByRole('heading', { level: 1, name: 'Hai, Dina!' })).toBeVisible();
  await page.evaluate(() => (location.hash = '#/game/balloon'));

  const timer = page.getByRole('timer');
  await expect(timer).toBeVisible();
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
  expect(await overflow()).toBe(false);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

  await page.getByRole('button', { name: /^\d+$/ }).first().click();
  await expect(page.getByText(/^Skor \d+$/)).toBeVisible();

  await page.getByRole('button', { name: /Jeda/ }).click();
  await expect(page.getByRole('heading', { name: 'Game dijeda' })).toBeVisible();
  const frozen = await timer.textContent();
  await page.waitForTimeout(2200);
  expect(await timer.textContent()).toBe(frozen); // waktu berhenti saat jeda

  await page.getByRole('button', { name: 'Selesai sekarang' }).click();
  await expect(page.getByRole('heading', { name: 'Seru sekali, Dina!' })).toBeVisible();
  await expect(page.getByText(/\+\d+ XP/)).toBeVisible();
  expect(await overflow()).toBe(false);
});

// FR-6: Pola Batik — peta Art → main → jeda → selesai → hasil; 360 px, axe bersih.
test('Pola Batik: peta → main → jeda → selesai → hasil', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/start');
  await page.getByText('Kelas 1', { exact: true }).click();
  await page.getByLabel('Nama panggilan').fill('Dina');
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Hai, Dina!' })).toBeVisible();
  await page.evaluate(() => (location.hash = '#/game/batik'));

  await expect(page.getByRole('heading', { name: 'Lanjutkan pola batiknya!' })).toBeVisible();
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
  expect(await overflow()).toBe(false);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

  await page
    .getByRole('button', { name: /Lingkaran|Belah ketupat|Segitiga|Persegi|Bintang|Hati/ })
    .first()
    .click();
  await page.getByRole('button', { name: /Jeda/ }).click();
  await page.getByRole('button', { name: 'Selesai sekarang' }).click();
  await expect(page.getByRole('heading', { name: 'Seru sekali, Dina!' })).toBeVisible();
  await expect(page.getByText(/\+\d+ XP/)).toBeVisible();
  expect(await overflow()).toBe(false);
});
