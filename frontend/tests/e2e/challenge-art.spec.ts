import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// T3.33e: Challenge punya panel gambar soal; layout benar di ponsel, tablet portrait & landscape.
const viewports = [
  { name: 'ponsel', width: 360, height: 740 },
  { name: 'tablet-portrait', width: 820, height: 1180 },
  { name: 'tablet-landscape', width: 1180, height: 820 },
];

for (const vp of viewports) {
  test(`Challenge: panel gambar soal tampil tanpa overflow, axe bersih (${vp.name})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/#/start');
    await page.getByText('Kelas 1', { exact: true }).click();
    await page.getByLabel('Nama panggilan').fill('Dina');
    await page.getByRole('button', { name: 'Mulai belajar' }).click();
    await page.getByRole('button', { name: /Math/ }).click();
    await page.getByRole('link', { name: /^Pulau 1 ·/ }).click();
    await page.getByRole('link', { name: /Menjumlah dua bilangan satu angka/ }).click();
    await page.getByRole('link', { name: 'Challenge' }).click();
    await expect(page.getByText('Soal 1 dari 8')).toBeVisible();
    const art = page.locator('main .art');
    await expect(art).toBeVisible();
    await expect(art).toHaveAttribute('aria-hidden', 'true');
    const box = await art.boundingBox();
    expect(box!.width).toBeGreaterThan(0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    await page.screenshot({ path: `../.impeccable/shots/t333e-${vp.name}.png` });
  });
}
