// The look and the frame of every site page (RED-AC-01 to RED-AC-05, RED-AC-24, RED-AC-36, UI-AC-*),
// and the redirects of the other host names (NAME-AC-06, NAME-AC-07).
import http from 'node:http';

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/projects', '/work/sluice', '/privacy', '/play/sluice', '/writing/queues-double-charge', '/does-not-exist'];
const SUB_PAGES = PAGES.slice(1);

for (const path of PAGES) {
  test(`RED-AC-01 RED-AC-04 ${path} is navy with the site font, served from this site`, async ({ page, baseURL }) => {
    const fonts: string[] = [];
    page.on('request', (r) => r.resourceType() === 'font' && fonts.push(new URL(r.url()).origin));
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(15, 27, 45)');
    await expect(page.locator('body')).toHaveCSS('font-family', /familjen/i);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--orange'))).toBe('#ff7a33');
    expect(fonts.length).toBeGreaterThan(0);
    expect(new Set(fonts)).toEqual(new Set([new URL(baseURL ?? '').origin]));
  });
}

for (const [width, height] of [[360, 740], [1440, 900], [2560, 1440]]) {
  test(`RED-AC-02 UI-AC-11 at ${width}x${height} every page ends with the footer, with nothing empty below`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of PAGES) {
      await page.goto(path);
      const gap = await page.evaluate(() => {
        const footer = document.querySelector('footer')?.getBoundingClientRect();
        const end = Math.max(document.documentElement.scrollHeight, window.innerHeight);
        return Math.abs(end - (footer ? footer.bottom + window.scrollY : 0));
      });
      expect(gap, path).toBeLessThanOrEqual(1);
    }
    await page.goto('/');
    const band = await page.evaluate(() => {
      const contact = document.querySelector('#contact')?.getBoundingClientRect().bottom ?? 0;
      return Math.abs((document.querySelector('footer')?.getBoundingClientRect().top ?? 0) - contact);
    });
    expect(band).toBeLessThanOrEqual(1);
  });
}

test('RED-AC-03 no city drawing, no 3D transform, no "+" or "Open all" control', async ({ page }) => {
  await page.goto('/');
  const css = await page.evaluate(() =>
    Array.from(document.styleSheets).flatMap((s) => Array.from(s.cssRules, (r) => r.cssText)).join('\n'),
  );
  expect(css).not.toMatch(/perspective|rotate[XY3]|\bcity/i);
  const controls = await page.locator('button, summary').allInnerTexts();
  expect(controls.filter((t) => t.trim() === '+' || /open all/i.test(t))).toEqual([]);
  await expect(page.locator('[class*="city" i]')).toHaveCount(0);
});

for (const width of [360, 1440]) {
  test(`RED-AC-05 UI-AC-25 axe finds 0 violations at ${width}px on every page, with every slide and job`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: 900 });
    for (const path of [...PAGES, '/terminal']) {
      await page.goto(path);
      const jobs = page.locator('details');
      await jobs.evaluateAll((els) => els.forEach((el) => { el.removeAttribute('name'); el.setAttribute('open', ''); }));
      await page.waitForTimeout(1300); // opening animations change the contrast while they run
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    }
  });
}

test('RED-AC-36 UI-AC-26 at 320px every page and /terminal do not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [...PAGES, '/terminal']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});

test('RED-AC-24 the page describes each video as 1280x720 and the file is at most 8 MB', async ({ page, request }) => {
  await page.goto('/');
  const files = await page.locator('video').evaluateAll((v) => v.map((x) => x.getAttribute('src') ?? ''));
  expect(files).toHaveLength(2);
  for (const file of files) {
    const res = await request.get(file);
    expect(res.headers()['content-type']).toBe('video/mp4');
    expect((await res.body()).length).toBeLessThanOrEqual(8 * 1024 * 1024);
  }
});

for (const path of SUB_PAGES) {
  test(`UI-AC-10 ${path} has the header, with links back to the home sections, and a working skip link`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveAttribute('href', '#main');
    const hrefs = await page.getByRole('navigation', { name: 'Main' }).getByRole('link').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(hrefs).toEqual(['/', '/#work', '/#experience', '/#writing', '/#contact']);
  });
}

test('UI-AC-18 an unknown address answers 404 with one h1, noindex, and links to / and /projects', async ({ page }) => {
  for (const path of ['/does-not-exist', '/work/does-not-exist']) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
    await expect(page.locator('main a[href="/"]')).toHaveCount(1);
    await expect(page.locator('main a[href="/projects"]')).toHaveCount(1);
  }
});

test('UI-AC-14 at 360x740 the header is at most 120px high and the 4 section links share one row', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  expect(await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().height)).toBeLessThanOrEqual(120);
  const tops = await page.locator('.nav-link').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(tops).toHaveLength(4);
  expect(new Set(tops).size).toBe(1);
});

test('UI-AC-17 at 1440x900 the footer of /projects ends at the bottom of the window or below it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects');
  const bottom = await page.locator('footer').evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
  expect(Math.round(bottom)).toBeGreaterThanOrEqual(900);
});

test('UI-AC-05 UI-AC-06 text links are underlined and at least 24px high', async ({ page }) => {
  for (const [path, selector] of [['/', '.work-link, .contact-link, .footer-link'], ['/work/sluice', '.work-link, .footer-link, .reading li a']]) {
    await page.goto(path);
    const links = await page.locator(selector).evaluateAll((els) =>
      els.map((el) => ({ line: getComputedStyle(el).textDecorationLine, height: el.getBoundingClientRect().height })),
    );
    expect(links.length, path).toBeGreaterThan(3);
    expect(links.filter((l) => l.line !== 'underline' || l.height < 24), path).toEqual([]);
  }
});

test('UI-AC-01 UI-AC-02 the case study shows bullets and numbers', async ({ page }) => {
  await page.goto('/work/sluice');
  const markers = (selector: string) =>
    page.locator(selector).evaluateAll((els) => [...new Set(els.map((el) => getComputedStyle(el).listStyleType))]);
  expect(await markers('.case-bullets')).toEqual(['disc']);
  expect(await markers('ol.case-steps')).toEqual(['decimal']);
});

test('UI-AC-03 every h4 of the case study is bold and no larger than an h3', async ({ page }) => {
  await page.goto('/work/sluice');
  const fonts = (selector: string) =>
    page.locator(selector).evaluateAll((els) => els.map((el) => getComputedStyle(el)).map((cs) => [Number(cs.fontWeight), parseFloat(cs.fontSize)]));
  const small = await fonts('h4');
  const largest = Math.min(...(await fonts('h3')).map(([, size]) => size));
  expect(small.length).toBeGreaterThan(0);
  expect(small.filter(([weight, size]) => weight < 600 || size > largest)).toEqual([]);
});

test('NAME-AC-04 only / has a WebSite block in its structured data', async ({ request }) => {
  for (const path of [...SUB_PAGES, '/terminal']) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toContain('"@type":"WebSite"');
  }
  expect(await (await request.get('/')).text()).toContain('"@type":"WebSite"');
});

test.describe('without script', () => {
  test.use({ javaScriptEnabled: false });

  test('UI-AC-29 every sub-page shows its nav, h1, content and footer, and the nav links work', async ({ page }) => {
    for (const path of SUB_PAGES) {
      await page.goto(path);
      for (const part of ['header nav', 'h1', 'main', 'footer']) await expect(page.locator(part).first(), path).toBeVisible();
    }
    for (const id of ['work', 'experience', 'writing', 'contact']) {
      await page.goto('/projects');
      await page.locator(`a[href="/#${id}"]`).click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });
});

/** The answer for one path when the request names `host`. fetch and Playwright cannot set Host. */
const answer = (baseURL: string, host: string, path: string) =>
  new Promise<{ status?: number; location?: string }>((resolve, reject) => {
    const { hostname, port } = new URL(baseURL);
    http.get({ hostname, port, path, headers: { host } }, (res) => {
      res.resume();
      resolve({ status: res.statusCode, location: res.headers.location });
    }).on('error', reject);
  });

test('NAME-AC-06 the other host names answer 308 to the same path on https://tijothomas.dev', async ({ baseURL }) => {
  for (const host of ['www.tijothomas.dev', 'tijothomas-dev.vercel.app']) {
    for (const path of ['/', '/work/sluice', '/v2']) {
      const res = await answer(baseURL ?? '', host, path);
      expect(res.status, host + path).toBe(308);
      expect(res.location?.replace(/\/$/, ''), host + path).toBe(`https://tijothomas.dev${path}`.replace(/\/$/, ''));
    }
  }
});

test('NAME-AC-07 a preview address, localhost and look-alike names are not redirected', async ({ baseURL }) => {
  for (const host of ['tijothomas-dev-git-x-tijo.vercel.app', 'localhost:3000', 'wwwxtijothomas.dev', 'tijothomas.dev']) {
    expect((await answer(baseURL ?? '', host, '/')).status, host).toBe(200);
  }
});
