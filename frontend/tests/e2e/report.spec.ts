import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const viewports = [
  { width: 360, height: 740 },
  { width: 820, height: 1180 },
  { width: 1180, height: 820 },
];

for (const vp of viewports) {
  test(`laporan anak: Beranda → Laporanku (data belum cukup), ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto('/#/start');
    await page.getByText('Kelas 1', { exact: true }).click();
    await page.getByLabel('Nama panggilan').fill('Dina');
    await page.getByRole('button', { name: 'Mulai belajar' }).click();
    await page.getByRole('link', { name: 'Laporan', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Data belum cukup' })).toBeVisible();
    await expect(page).toHaveTitle(/Laporanku/);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({ path: `../test-results/report-${vp.width}.png` });
  });
}
