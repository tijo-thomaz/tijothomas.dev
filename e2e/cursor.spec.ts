// U-07 owner request: no text-selection (I-beam) cursor over titles, text, badges or button labels on
// the site pages. The arrow is the default, and links and buttons show the hand. The terminal is out of
// scope (owner: "ignore terminal"). Text can be selected again since the redesign.
import { expect, test } from '@playwright/test';

const cursorOf = (page: import('@playwright/test').Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).cursor);

test('UI-AC-21 / shows the arrow over headings, text, badges and highlights, and the hand over links', async ({ page }) => {
  await page.goto('/');
  for (const sel of ['h1', 'h2', '.hero-intro', '.highlight-value', '.step-title', '.post-title']) {
    expect(await cursorOf(page, sel), sel).toBe('default');
  }
  for (const sel of ['.nav-link', '.btn', '.tab', 'summary', '.contact-link', '.footer-link']) {
    expect(await cursorOf(page, sel), sel).toBe('pointer');
  }
});

test('UI-AC-21 text on the site pages can be selected', async ({ page }) => {
  for (const path of ['/', '/work/sluice', '/privacy']) {
    await page.goto(path);
    const locked = await page.locator('h1, h2, h3, p, li').evaluateAll((els) => els.filter((el) => getComputedStyle(el).userSelect === 'none').length);
    expect(locked, path).toBe(0);
  }
});
