// U-08: first viewport and horizontal overflow on `/` (HOME-AC-07, HOME-AC-22).
import { expect, test } from '@playwright/test';

for (const vp of [
  { width: 360, height: 740 },
  { width: 1440, height: 900 },
]) {
  test(`HOME-AC-07 at ${vp.width}x${vp.height} the location line, h1, intro and "View work" start in the first viewport`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/');
    for (const sel of ['.hero-line', 'h1', '.hero-intro', '.btn']) {
      const top = await page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top);
      expect(top, sel).toBeLessThan(vp.height);
    }
  });
}

test('HOME-AC-11 the brand link (#top) returns to the very top with the header and name visible', async ({ page }) => {
  await page.goto('/');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  const brand = page.getByRole('navigation', { name: 'Main' }).locator('a[href="#top"]');
  await brand.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(brand).toBeInViewport();
});

test('HOME-AC-22 at 360x740, scrolled to the end, the page is no wider than the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
