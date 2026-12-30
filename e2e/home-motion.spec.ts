// Motion on `/` (HOME-AC-21, RED-AC-19 to RED-AC-21).
import { expect, test, type Page } from '@playwright/test';

const job = (page: Page, id: string) => page.locator(`[data-entry="${id}"]`);

/** End time in ms of every running animation or transition on the page. */
const endTimes = (page: Page) =>
  page.evaluate(() => document.getAnimations().map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0)));

for (const width of [360, 1440]) {
  test(`RED-AC-19 at ${width}px neighbouring lines tilt in opposite directions by at most 1 degree, and text is level`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const tilts = await page.locator('.rule').evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).rotate)));
    expect(tilts.length).toBeGreaterThan(2);
    expect(tilts.filter((t) => t === 0 || Math.abs(t) > 1)).toEqual([]);
    expect(tilts.filter((t, i) => i > 0 && Math.sign(t) === Math.sign(tilts[i - 1]))).toEqual([]);
    const tiltedText = await page.locator('.timeline :is(summary, li, .job)').evaluateAll(
      (els) => els.filter((el) => { const cs = getComputedStyle(el); return cs.rotate !== 'none' || cs.transform !== 'none'; }).length,
    );
    expect(tiltedText).toBe(0);
  });
}

test('RED-AC-20 opening a job draws its line in the accent colour and brings in its bullets in order, within 1.2 s', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1300); // the job that is open at the start has finished
  const row = job(page, 'infosys');
  await row.locator('summary').click();
  const ends = await endTimes(page);
  expect(ends.length).toBeGreaterThan(0);
  expect(Math.max(...ends)).toBeLessThanOrEqual(1200);
  const delays = await row.locator('li').evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).animationDelay)));
  expect(delays).toEqual([...delays].sort((a, b) => a - b));
  expect(new Set(delays).size).toBe(delays.length);
  await expect(row.locator('.dot')).toHaveCSS('background-color', 'rgb(255, 122, 51)');
  await expect(row.locator('.rail-hot')).toHaveCSS('clip-path', 'inset(0px -20px)');
  await expect(row.locator('.rail-hot')).toHaveCSS('stroke', 'rgb(255, 122, 51)');
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('HOME-AC-21 RED-AC-21 opening a job and moving the carousel animate nothing and show the result at once', async ({ page }) => {
    await page.goto('/');
    const row = job(page, 'bet365');
    await row.locator('summary').click();
    expect(await endTimes(page)).toEqual([]);
    await expect(row.locator('li').last()).toBeVisible();
    await page.getByRole('button', { name: 'Zero', exact: true }).click();
    const left = () => page.locator('.track').evaluate((el) => el.scrollLeft);
    const first = await left();
    await page.waitForTimeout(400);
    expect(first).toBeGreaterThan(100);
    expect(await left()).toBe(first);
    const durations = await page.evaluate(() =>
      Array.from(document.querySelectorAll('*')).flatMap((el) => {
        const cs = getComputedStyle(el);
        return `${cs.transitionDuration},${cs.animationDuration}`.split(',').map((d) => parseFloat(d) || 0);
      }),
    );
    expect(durations.filter((d) => d > 0.01)).toEqual([]);
  });
});
