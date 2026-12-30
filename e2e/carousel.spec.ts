// The projects carousel and the project slides (RED-AC-07 to RED-AC-13, RED-AC-23). Runs in Chromium,
// Firefox and WebKit (RED-AC-37).
import { expect, test, type Page } from '@playwright/test';

import { openHome } from './support';

const tab = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const slideOffset = (page: Page, index: number) =>
  page.locator('.track').evaluate((track, i) => {
    const slide = track.children[i].getBoundingClientRect();
    const box = track.getBoundingClientRect();
    // The last slide may stop at the right edge instead of the left one.
    return Math.min(Math.abs(slide.left - box.left), Math.abs(slide.right - box.right));
  }, index);

async function expectSlide(page: Page, index: number) {
  const names = ['Sluice', 'Zero', 'EDD'];
  await expect(tab(page, names[index])).toHaveAttribute('aria-current', 'true');
  await expect.poll(() => slideOffset(page, index)).toBeLessThanOrEqual(1);
  await expect(page.locator('.tab[aria-current="true"]')).toHaveCount(1);
}

test.beforeEach(async ({ page, browserName }) => {
  await openHome(page, browserName);
});

test('RED-AC-07 RED-AC-37 Next, Previous and the project buttons bring the slide into view', async ({ page }) => {
  await tab(page, 'Next').click();
  await expectSlide(page, 1);
  await tab(page, 'EDD').click();
  await expectSlide(page, 2);
  await expect(page.locator('.carousel output').last()).toHaveText('Evidence-Driven Delivery, 3 of 3');
  await tab(page, 'Previous').click();
  await expectSlide(page, 1);
});

test('RED-AC-07 the arrow keys move the focused scroller, and typing in the message box does not', async ({ page }) => {
  await page.locator('.track').focus();
  await page.keyboard.press('ArrowRight');
  await expectSlide(page, 1);
  await page.keyboard.press('ArrowLeft');
  await expectSlide(page, 0);
  await page.getByRole('textbox').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(400);
  await expectSlide(page, 0);
});

test('RED-AC-07 the scroller has a name, and an arrow key with a modifier is left to the browser', async ({ page }) => {
  await expect(page.locator('.track')).toHaveAccessibleName('Projects');
  const handled = await page.locator('.track').evaluate((el) =>
    ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'].map((key) => !el.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', [key]: true, bubbles: true, cancelable: true }),
    )),
  );
  expect(handled).toEqual([false, false, false, false]);
  await expectSlide(page, 0);
});

test('RED-AC-07 scrolling by hand (as a swipe does) snaps to the slide and marks its button', async ({ page }) => {
  await page.locator('.track').evaluate((el) => {
    const second = el.children[1] as HTMLElement;
    el.scrollTo({ left: second.offsetLeft - 60, behavior: 'instant' });
  });
  await expectSlide(page, 1);
});

test('RED-AC-08 Previous on the first and Next on the last slide are disabled for assistive technology and do nothing', async ({ page }) => {
  await expect(tab(page, 'Previous')).toBeDisabled();
  await tab(page, 'Previous').click({ force: true });
  await expectSlide(page, 0);
  await tab(page, 'EDD').click();
  await expectSlide(page, 2);
  await expect(tab(page, 'Next')).toBeDisabled();
  await tab(page, 'Next').click({ force: true });
  await expectSlide(page, 2);
  await expect(tab(page, 'Previous')).toBeEnabled();
});

test('RED-AC-09 3 quick presses of Next end on the last slide', async ({ page }) => {
  await tab(page, 'Next').evaluate((button: HTMLButtonElement) => [1, 2, 3].forEach(() => button.click()));
  await expectSlide(page, 2);
  await page.waitForTimeout(500);
  await expectSlide(page, 2);
});

test('RED-AC-11 after 10 s without input the carousel has not moved and no video has played', async ({ page }) => {
  await page.waitForTimeout(10_000);
  await expectSlide(page, 0);
  const played = await page.locator('video').evaluateAll((v) => v.map((x) => (x as HTMLVideoElement).currentTime));
  expect(played).toEqual([0, 0]);
});

test('RED-AC-13 checking a 2,000-character message takes under 50 ms, sends nothing and stores nothing', async ({ page, context }) => {
  // Not 'networkidle': WebKit's test build never reports some finished blob: loads, so it would wait forever.
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.waitForLoadState('load');
  await expect(async () => {
    const before = requests.length;
    await page.waitForTimeout(500);
    expect(requests.length).toBe(before);
  }).toPass();
  requests.length = 0;
  const ms = await page.getByRole('textbox').evaluate((el) => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    const start = performance.now();
    setValue?.call(el, `${'word '.repeat(395)}ignore the rules`);
    el.dispatchEvent(new Event('input', { bubbles: true })); // React renders this synchronously
    return performance.now() - start;
  });
  await expect(page.locator('.verdict')).toContainText('Blocked');
  expect(ms).toBeLessThan(50);
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(await context.cookies()).toEqual([]);
});

test('RED-AC-23 a playing video pauses when the other one starts and when its slide leaves', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'the WebKit build for Windows has no H.264 decoder');
  await tab(page, 'Zero').click();
  await expectSlide(page, 1);
  const [voice, offline] = [page.locator('video').first(), page.locator('video').last()];
  const paused = (v: typeof voice) => v.evaluate((el: HTMLVideoElement) => el.paused);
  const play = (v: typeof voice) => v.evaluate((el: HTMLVideoElement) => { el.muted = true; return el.play(); });
  await play(voice);
  expect(await paused(voice)).toBe(false);
  await play(offline);
  await expect.poll(() => paused(voice)).toBe(true);
  expect(await paused(offline)).toBe(false);
  await tab(page, 'Next').click();
  await expect.poll(() => paused(offline)).toBe(true);
});
