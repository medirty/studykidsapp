import { expect, test, type Page } from '@playwright/test';

const viewports = [
  { width: 360, height: 740 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1180, height: 820 },
];

// Kotak yang sebaris (top sama) harus sama tinggi (CR-015).
async function unevenRows(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const rows = new Map<number, number[]>();
    document.querySelectorAll(sel).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;
      const key = Math.round(r.top + window.scrollY);
      rows.set(key, [...(rows.get(key) ?? []), Math.round(r.height)]);
    });
    return [...rows]
      .filter(([, h]) => Math.max(...h) - Math.min(...h) > 1)
      .map(([k, h]) => `${sel}@${k}: ${h}`);
  }, selector);
}

const LANDING = ['.subjects > li > *', '.list > li', '.list > *'];
const HOME = ['.subjects > li > *', 'ul > li > a', 'ol > li > a'];
const MAP = ['.tiles > li > *'];

for (const vp of viewports) {
  test(`kotak sama tinggi per baris ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/#/');
    const found: string[] = [];
    for (const s of LANDING) found.push(...(await unevenRows(page, s)));
    await page.goto('/#/start');
    await page.getByText('Kelas 1', { exact: true }).click();
    await page.getByLabel('Nama panggilan').fill('Dina');
    await page.getByRole('button', { name: 'Mulai belajar' }).click();
    for (const s of HOME) found.push(...(await unevenRows(page, s)));
    for (const path of ['/#/map/math', '/#/map/math/island/1', '/#/map/math/games']) {
      await page.goto(path);
      await page.waitForTimeout(600);
      for (const s of MAP) found.push(...(await unevenRows(page, s)));
    }
    await page.goto('/#/report');
    found.push(...(await unevenRows(page, 'main li, main section > div')));
    expect(found).toEqual([]);
  });
}
