// TERM-AC-03 (Verify: unit): /terminal metadata is robots noindex, follow and its canonical is
// <siteUrl>/terminal. Next merges layout and page metadata (page wins, shallow), so the test does too.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/font/google', () => {
  const font = (name: string) => () => ({ className: `font-${name}`, variable: `--font-${name}`, style: { fontFamily: name } });
  return { Familjen_Grotesk: font('familjen-grotesk'), JetBrains_Mono: font('jetbrains-mono') };
});
vi.mock('@vercel/analytics/react', () => ({ Analytics: () => null }));

import * as layout from './layout';
import * as page from './terminal/page';
import { siteUrl } from '../../lib/site';

const merged = { ...layout.metadata, ...(page as { metadata?: object }).metadata } as Record<string, unknown>;

describe('/terminal metadata', () => {
  it('TERM-AC-03 robots is index false, follow true (renders <meta name="robots" content="noindex, follow">)', () => {
    expect(merged.robots).toMatchObject({ index: false, follow: true });
  });

  it('TERM-AC-03 canonical resolves to <siteUrl>/terminal', () => {
    const alternates = merged.alternates as { canonical?: string | URL } | undefined;
    expect(alternates?.canonical).toBeDefined();
    const base = (merged.metadataBase as URL | undefined) ?? new URL(siteUrl);
    expect(new URL(String(alternates?.canonical), base).href).toBe(`${siteUrl}/terminal`);
  });

  it('TERM-AC-03 the shared link names the /terminal address, and zoom is not blocked', () => {
    expect((layout.metadata.openGraph as { url: string }).url).toBe(`${siteUrl}/terminal`);
    expect(layout.viewport.maximumScale).toBeUndefined();
  });

  it('RED-AC-27 the page starts with the Dark theme', () => {
    const Layout = layout.default as (p: { children: React.ReactNode }) => React.ReactElement;
    expect(renderToStaticMarkup(<Layout>x</Layout>)).toMatch(/^<html[^>]*class="[^"]*\btheme-dark\b/);
  });

  it('U-03 the (terminal) layout is its own root layout: it renders <html> around its children', () => {
    const Layout = layout.default as (p: { children: React.ReactNode }) => React.ReactElement;
    const out = renderToStaticMarkup(<Layout><div id="child" /></Layout>);
    expect(out).toMatch(/^<html[^>]*>/);
    expect(out).toContain('<div id="child"></div>');
  });
});
