import { expect, test, type Page } from '@playwright/test';

// T3.33b: kotak bergaris/berlatar yang sebaris harus sama tinggi di Landing, 4 alat Explore
// dan Challenge (mcq, tf, input). Ukur kotak sungguhan (anak langsung, atau kartu di dalam li),
// bukan hanya `li`, supaya kasus "li rata tapi isinya tidak" tertangkap.
const viewports = [
  { width: 360, height: 740 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1180, height: 820 },
];

const EXPLORE = ['math.g1.u1.s1', 'gp.g1.u1.s2', 'gp.g2.u1.s1', 'math.g3.u2.s1', 'art.g1.u2.s4'];
const SESSION = ['gp.g1.u1.s2', 'gp.g2.u1.s1', 'math.g1.u1.s1'];

async function unevenBoxes(page: Page): Promise<string[]> {
  // Pilihan jawaban masuk dengan animasi scale/translate; ukur setelah selesai, kalau tidak
  // getBoundingClientRect ikut terskala (flaky di CI lambat: 169 vs 167).
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  return page.evaluate(() => {
    const out: string[] = [];
    const visual = (el: Element) => {
      const s = getComputedStyle(el);
      return (
        parseFloat(s.borderTopWidth) > 0 ||
        (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent')
      );
    };
    const name = (el: Element) => `${el.tagName.toLowerCase()}.${el.classList[0] ?? ''}`;
    document.querySelectorAll('main *, .landing *').forEach((p) => {
      const rows = new Map<number, Element[]>();
      for (const k of p.children) {
        const r = k.getBoundingClientRect();
        if (r.height === 0) continue;
        const top = Math.round(r.top + window.scrollY);
        rows.set(top, [...(rows.get(top) ?? []), k]);
      }
      for (const [top, els] of rows) {
        const boxes = els.map((e) => (visual(e) ? e : (e.firstElementChild ?? e)));
        if (els.length < 2 || !boxes.every(visual)) continue;
        const hs = boxes.map((b) => Math.round(b.getBoundingClientRect().height));
        if (Math.max(...hs) - Math.min(...hs) > 1)
          out.push(`${name(p)}>${name(boxes[0])}@${top}: ${hs}`);
      }
    });
    return out;
  });
}

async function startProfile(page: Page) {
  await page.goto('/#/start');
  await page.getByText('Kelas 1', { exact: true }).click();
  await page.getByLabel('Nama panggilan').fill('Dina');
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
}

async function nextQuestion(page: Page) {
  const pick = page
    .locator('main button:not([disabled]):not([aria-label="Dengarkan"])')
    .filter({ hasNotText: /Periksa|Lanjut/ })
    .first();
  await pick.click();
  const check = page.getByRole('button', { name: 'Periksa' });
  if (await check.isVisible()) await check.click();
  const next = page.getByRole('button', { name: 'Lanjut' });
  if (await next.isVisible()) await next.click();
}

for (const vp of viewports) {
  test(`kotak Landing, Explore, Challenge sama tinggi ${vp.width}x${vp.height}`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'ukuran diatur sendiri, cukup sekali');
    test.setTimeout(120_000);
    await page.setViewportSize(vp);
    await startProfile(page);
    const found: string[] = [];
    for (const lang of ['id', 'en']) {
      await page.goto('/#/');
      await page.evaluate((l) => localStorage.setItem('sk.locale', l), lang);
      await page.reload();
      found.push(...(await unevenBoxes(page)).map((x) => `landing/${lang} ${x}`));
    }
    for (const id of EXPLORE) {
      await page.goto(`/#/explore/${id}`);
      await page.waitForTimeout(300);
      found.push(...(await unevenBoxes(page)).map((x) => `explore ${id} ${x}`));
    }
    for (const id of SESSION) {
      await page.goto(`/#/session/${id}`);
      for (let i = 0; i < 8; i++) {
        found.push(...(await unevenBoxes(page)).map((x) => `q${i} ${id} ${x}`));
        await nextQuestion(page);
      }
    }
    expect([...new Set(found)]).toEqual([]);
  });
}
