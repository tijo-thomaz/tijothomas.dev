// U-15: /projects and the /work/sluice case study against the production build (PROJ-AC-07,
// PROJ-AC-08, PROJ-AC-10). The e2e server runs with no SLUICE_ORIGIN, so no "Play" link renders.
import { expect, test } from '@playwright/test';

test('PROJ-AC-07 /projects lists Sluice with a case-study link and no Play link', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projects');
  const card = page.getByRole('article').filter({ hasText: 'Sluice' });
  await expect(card).toHaveCount(1);
  await expect(card.getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', '/work/sluice');
  await expect(page.getByRole('link', { name: 'Play', exact: true })).toHaveCount(0);
});

test('PROJ-AC-10 the home Sluice card links to /work/sluice and the link works', async ({ page }) => {
  await page.goto('/');
  await page.locator('#work').getByRole('link', { name: 'Read the case study' }).click();
  await expect(page).toHaveURL(/\/work\/sluice$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sluice');
});

// PROJ-AC-14, runtime half: scripts injected after load (e.g. Vercel Analytics) are not in the server
// HTML the third_party gate reads, so check every script request the browser makes (U-16 review #4).
for (const path of ['/projects', '/work/sluice', '/play/sluice']) {
  test(`PROJ-AC-14 ${path} requests scripts only from its own host`, async ({ page, baseURL }) => {
    const scripts: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'script') scripts.push(req.url());
    });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(scripts.length).toBeGreaterThan(0);
    const host = new URL(baseURL ?? '').origin;
    expect(scripts.filter((u) => new URL(u).origin !== host)).toEqual([]);
  });
}

test('PROJ-AC-08 /work/sluice has the five sections and "Evaluation in progress"', async ({ page }) => {
  await page.goto('/work/sluice');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Problem', 'Why it matters', 'Architecture', 'Evaluation', 'Trade-offs']);
  await expect(page.getByText('Evaluation in progress')).toBeVisible();
  await expect(page.locator('svg[role="img"]')).toHaveCount(2);
});
