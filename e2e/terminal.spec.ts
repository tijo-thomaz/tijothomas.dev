// /terminal against `next build && next start` (TERM-AC-01 to TERM-AC-06, RED-AC-25 to RED-AC-33). Runs in
// Chromium, Firefox and WebKit (RED-AC-37).
import fs from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

import { openTerminal } from './support';

const THEME_KEY = 'tijothomas-theme';
const COMMANDS = [
  'about', 'highlights', 'projects', 'sluice', 'zero', 'edd', 'experience',
  'skills', 'process', 'writing', 'contact', 'check', 'help', 'clear',
];

const input = (page: Page) => page.getByRole('textbox', { name: /type a command/i });
const log = (page: Page) => page.getByRole('log');

async function run(page: Page, line: string) {
  await input(page).fill(line);
  await input(page).press('Enter');
}

// The Vercel Analytics script exists only on Vercel; an empty one keeps the console check to our code.
test.beforeEach(async ({ page }) => {
  await page.route('**/_vercel/insights/**', (r) => r.fulfill({ contentType: 'application/javascript', body: '' }));
});

test('TERM-AC-01 RED-AC-25 RED-AC-37 every command prints its output, with 0 console errors', async ({ page }) => {
  const messages: string[] = [];
  // Not from the page's code: Chromium no longer knows one name in our Permissions-Policy header
  // (threat model, PLAT-AC-21), and WebKit reports a preloaded font it had no need for yet.
  const BROWSER_NOTES = /Unrecognized feature: 'browsing-topics'|was preloaded using link preload but not used/;
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()) && !BROWSER_NOTES.test(m.text())) messages.push(m.text());
  });
  page.on('pageerror', (e) => messages.push(e.message));
  expect((await openTerminal(page))?.status()).toBe(200);
  await run(page, 'help');
  for (const name of COMMANDS) await expect(log(page).locator('.entry').last()).toContainText(`${name}:`);
  const outputs = new Set<string>();
  for (const name of COMMANDS.slice(0, -1)) {
    await run(page, name);
    outputs.add(await log(page).locator('.entry').last().innerText());
  }
  expect(outputs.size).toBe(COMMANDS.length - 1);
  await run(page, 'sudo');
  await expect(log(page).locator('.entry').last()).toContainText('Type help');
  await run(page, 'clear');
  await expect(log(page).locator('.entry')).toHaveCount(0);
  expect(messages).toEqual([]);
});

for (const width of [320, 360, 1280]) {
  test(`the name in block letters opens the terminal and fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openTerminal(page);
    const words = log(page).locator('.banner-word');
    await expect(words).toHaveCount(2);
    const box = (await log(page).boundingBox())!;
    for (const word of await words.all()) {
      const w = (await word.boundingBox())!;
      expect(w.x).toBeGreaterThanOrEqual(box.x);
      expect(w.x + w.width).toBeLessThanOrEqual(box.x + box.width);
      expect(w.width).toBeGreaterThan(100);
    }
    await expect(words.first()).toBeInViewport();
    await expect(log(page)).toContainText('Lead Software Engineer | 9+ years | Bengaluru, India');
    await run(page, 'clear');
    await expect(words).toHaveCount(0);
  });
}

test('RED-AC-25 the command buttons run their command', async ({ page }) => {
  await openTerminal(page);
  const buttons = page.getByRole('navigation', { name: 'Commands' }).getByRole('button');
  await expect(buttons).toHaveCount(COMMANDS.length);
  await buttons.filter({ hasText: /^check/ }).click();
  await expect(log(page).locator('.entry').last()).toContainText('Blocked');
});

test('TERM-AC-02 a chosen theme is kept after a reload', async ({ page }) => {
  await openTerminal(page);
  await page.getByRole('button', { name: 'Cyber' }).click();
  expect(await page.evaluate((k) => localStorage.getItem(k), THEME_KEY)).toBe('cyber');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/\btheme-cyber\b/);
  await expect(page.getByRole('button', { name: 'Cyber' })).toHaveAttribute('aria-pressed', 'true');
});

test('RED-AC-27 the 4 themes have the original colours and Dark is the default', async ({ page }) => {
  await openTerminal(page);
  const colours = () =>
    page.evaluate(() => {
      const of = (selector: string) => getComputedStyle(document.querySelector(selector) as Element);
      return [of('body').backgroundColor, of('body').color, of('.command-name').color, of('.window').borderTopColor];
    });
  // Background, text, accent and border from src/terminal/globals.css before the redesign (commit 07a0803).
  const expected = {
    Dark: ['rgb(15, 15, 15)', 'rgb(224, 224, 224)', 'rgb(74, 158, 255)', 'rgb(51, 51, 51)'],
    Terminal: ['rgb(0, 0, 0)', 'rgb(129, 248, 129)', 'rgb(171, 255, 171)', 'rgb(110, 253, 110)'],
    Light: ['rgb(255, 255, 255)', 'rgb(26, 26, 26)', 'rgb(0, 102, 204)', 'rgb(204, 204, 204)'],
    Cyber: ['rgb(0, 10, 14)', 'rgb(0, 255, 255)', 'rgb(255, 0, 128)', 'rgb(0, 255, 255)'],
  };
  expect(await colours()).toEqual(expected.Dark);
  for (const [name, value] of Object.entries(expected)) {
    await page.getByRole('button', { name, exact: true }).click();
    expect(await colours(), name).toEqual(value);
  }
});

test('RED-AC-28 the Up and Down arrows step through the history', async ({ page }) => {
  await openTerminal(page);
  await run(page, 'zero');
  await run(page, 'edd');
  for (const [key, value] of [['ArrowUp', 'edd'], ['ArrowUp', 'zero'], ['ArrowDown', 'edd'], ['ArrowDown', '']]) {
    await input(page).press(key);
    await expect(input(page)).toHaveValue(value);
  }
});

test('RED-AC-29 at 360x740 the output, the input and every button are on the screen, large enough to tap', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openTerminal(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  for (const el of [log(page), input(page), page.getByRole('button', { name: 'clear' })]) await expect(el).toBeInViewport({ ratio: 1 });
  const small = await page.getByRole('button').evaluateAll((els) =>
    els.filter((el) => el.getBoundingClientRect().height < 44).map((el) => el.textContent),
  );
  expect(small).toEqual([]);
  expect(await input(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
});

test('RED-AC-31 markup and 5,000 characters are shown as text and do not widen the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openTerminal(page);
  let dialogs = 0;
  page.on('dialog', (d) => { dialogs += 1; void d.dismiss(); });
  await run(page, '<img src=x onerror=alert(1)>');
  await expect(log(page)).toContainText('<img src=x onerror=alert(1)>');
  await expect(log(page).locator('img')).toHaveCount(0);
  await run(page, 'x'.repeat(5000));
  await expect(log(page)).toContainText('x'.repeat(5000));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(dialogs).toBe(0);
});

test('RED-AC-32 an output is added once to the live log, its start is in view, and the focus stays in the input', async ({ page }) => {
  await openTerminal(page);
  await log(page).evaluate((el) => {
    const w = window as unknown as { added: number };
    w.added = 0;
    new MutationObserver((list) => list.forEach((m) => { w.added += m.addedNodes.length; })).observe(el, { childList: true });
  });
  await run(page, 'experience');
  await expect(log(page).locator('.entry')).toHaveCount(3);
  expect(await page.evaluate(() => (window as unknown as { added: number }).added)).toBe(1);
  await expect(log(page).locator('.entry').last().locator('.entered')).toBeInViewport();
  await expect(input(page)).toBeFocused();
});

test('TERM-AC-06 RED-AC-33 links to / and /privacy, none of the old extras, and 0 requests to other hosts', async ({ page, baseURL }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => hosts.add(new URL(r.url()).origin));
  await openTerminal(page);
  await run(page, 'projects');
  await page.waitForLoadState('networkidle');
  expect([...hosts]).toEqual([new URL(baseURL ?? '').origin]);
  await expect(page.locator('header a[href="/"]')).toHaveCount(1);
  await expect(page.locator('header a[href="/privacy"]')).toHaveCount(1);
  await expect(page.getByRole('button', { name: /^(chat|sound|zoom|version|visit)/i })).toHaveCount(0);
  expect(await page.locator('body').innerText()).not.toMatch(/\p{Extended_Pictographic}/u);
});

test('TERM-AC-03 /terminal has robots noindex, follow and canonical https://tijothomas.dev/terminal', async ({ request }) => {
  const html = await (await request.get('/terminal')).text();
  expect(html).toMatch(/<meta name="robots" content="noindex, follow"\s*\/?>/);
  expect(html).toMatch(/<link rel="canonical" href="https:\/\/tijothomas\.dev\/terminal"\s*\/?>/);
});

test('RED-AC-26 the terminal source holds no job, place or date of its own', () => {
  const files = (fs.readdirSync('src/terminal', { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
  const source = files.map((f) => fs.readFileSync(`src/terminal/${f}`, 'utf8')).join('\n');
  expect(files.length).toBeGreaterThan(3);
  expect(source).not.toMatch(/bet365|infosys|opteamix|qburst|netobjex|speridian|manchester|bengaluru|\b20(1|2)\d\b|\d\+? years/i);
});
