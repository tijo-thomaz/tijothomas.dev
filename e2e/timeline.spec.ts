// The experience timeline (RED-AC-17, RED-AC-18). Runs in Chromium, Firefox and WebKit (RED-AC-37).
import { expect, test, type Page } from '@playwright/test';

import { openHome } from './support';

const openJobs = (page: Page) =>
  page.locator('details[open]').evaluateAll((els) => els.map((el) => el.closest('[data-entry]')?.getAttribute('data-entry')));
const summary = (page: Page, id: string) => page.locator(`[data-entry="${id}"] summary`);

test('RED-AC-17 RED-AC-37 the newest job is open; opening another closes it; selecting the open job closes it', async ({ page, browserName }) => {
  await openHome(page, browserName);
  expect(await openJobs(page)).toEqual(['opteamix']);
  await summary(page, 'bet365').click();
  await expect.poll(() => openJobs(page)).toEqual(['bet365']);
  await summary(page, 'bet365').click();
  await expect.poll(() => openJobs(page)).toEqual([]);
});

test('RED-AC-18 Enter and Space open and close a job, and the state is exposed', async ({ page, browserName }) => {
  await openHome(page, browserName);
  await summary(page, 'infosys').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => openJobs(page)).toEqual(['infosys']);
  await page.keyboard.press('Space');
  await expect.poll(() => openJobs(page)).toEqual([]);
  // <summary> of a <details> is the element that carries the expanded state for assistive technology.
  expect(await page.locator('details > summary').count()).toBe(await page.locator('details').count());
});
