import { expect, type Page } from '@playwright/test';

/**
 * WebKit applies the CSP directive `upgrade-insecure-requests` to 127.0.0.1 too, so no script or
 * stylesheet would load from the plain-HTTP test server. This removes that one directive from the page
 * in WebKit. The CSP itself is tested in Chromium (csp.spec.ts, headers.spec.ts).
 */
export async function openHome(page: Page, browserName: string) {
  if (browserName === 'webkit') {
    await page.route('/', async (route) => {
      const response = await route.fetch();
      const headers = response.headers();
      headers['content-security-policy'] = headers['content-security-policy'].replace('; upgrade-insecure-requests', '');
      await route.fulfill({ response, headers });
    });
  }
  await page.goto('/');
  await expect(page.locator('.track')).toHaveAttribute('tabindex', '0'); // the script has started
}

/** Opens /terminal and waits until its script has started. */
export async function openTerminal(page: Page) {
  const response = await page.goto('/terminal');
  await expect(page.getByRole('log')).toHaveAttribute('tabindex', '0');
  return response;
}
