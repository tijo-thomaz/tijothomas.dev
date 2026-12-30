// HOME-AC-06 (U-07): with JavaScript disabled, `/` shows every section, no "Loading" text, and each nav
// anchor scrolls to its target.
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

const SECTIONS = ['top', 'work', 'experience', 'writing', 'contact'];

test('HOME-AC-06 with JS disabled every section is visible and no "Loading" text exists', async ({ page }) => {
  await page.goto('/');
  for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.getByRole('region', { name: 'How I work with customers' })).toBeVisible();
  await expect(page.getByText(/Loading/i)).toHaveCount(0);
});

test('HOME-AC-06 HOME-AC-09 with JS disabled each nav anchor scrolls its target into view', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const id of ['work', 'experience', 'writing', 'contact']) {
    await nav.locator(`a[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test('RED-AC-10 with JS disabled all 3 slides can be scrolled to, and no control that needs script is shown', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#work button:visible, #work textarea:visible')).toHaveCount(0);
  for (const name of ['Sluice', 'Zero', 'Evidence-Driven Delivery']) {
    const heading = page.locator('#work').getByRole('heading', { name, exact: true });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeInViewport();
  }
});

test('RED-AC-16 with JS disabled every job opens', async ({ page }) => {
  await page.goto('/');
  for (const id of ['bet365', 'infosys', 'netobjex', 'qburst', 'speridian', 'opteamix']) {
    await page.locator(`[data-entry="${id}"] summary`).click();
    await expect(page.locator(`[data-entry="${id}"] li`).first()).toBeVisible();
  }
});
