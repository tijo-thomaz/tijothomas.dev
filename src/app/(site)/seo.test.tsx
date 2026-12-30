// U-09: metadata and JSON-LD of `/` (SEO-AC-01, SEO-AC-11, NAME-AC-01 to NAME-AC-05) and the site favicon.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/font/google', () => {
  const font = (name: string) => () => ({ className: `font-${name}`, variable: `--font-${name}`, style: { fontFamily: name } });
  return { Familjen_Grotesk: font('familjen-grotesk'), JetBrains_Mono: font('jetbrains-mono') };
});
vi.mock('@vercel/analytics/react', () => ({ Analytics: () => null }));

import { profile } from '@/content/profile';
import { siteUrl } from '@/lib/site';

import { metadata as layoutMetadata } from './layout';
import Page, { metadata } from './page';

const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const keys = (v: unknown): string[] =>
  v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [k, ...keys(x)]) : [];

describe('metadata of /', () => {
  it('SEO-AC-01 title < 60, description 70-160, canonical <siteUrl>/, OG images, summary_large_image, no twitter.creator', () => {
    // `absolute`, so the layout's "%s · <name>" template does not apply to the home page.
    const title = (metadata.title as { absolute: string }).absolute;
    expect(title).toBe(profile.seo.title);
    expect(title.length).toBeLessThan(60);
    const d = String(metadata.description);
    expect(d).toBe(profile.seo.description);
    expect(d.length).toBeGreaterThanOrEqual(70);
    expect(d.length).toBeLessThanOrEqual(160);
    expect(metadata.alternates?.canonical).toBe(`${siteUrl}/`);
    const og = metadata.openGraph as { images?: unknown[]; url?: string; type?: string };
    // Images come from the opengraph-image.tsx file convention (hashed URL), never a hand-written
    // url; the e2e test checks the og:image tag resolves to the 1200x630 PNG.
    expect(og.images).toBeUndefined();
    expect(og.url).toBe(`${siteUrl}/`);
    const tw = metadata.twitter as { card?: string; creator?: string; images?: unknown };
    expect(tw.card).toBe('summary_large_image');
    expect(tw.creator).toBeUndefined();
    expect(tw.images).toBeUndefined();
  });

  it('NAME-AC-01 the title starts with the name and the description contains it', () => {
    expect((metadata.title as { absolute: string }).absolute).toMatch(/^Tijo Thomas\b/);
    expect(metadata.description).toContain('Tijo Thomas');
  });

  it('SEO-AC-11 the metadata has no email, telephone or contactPoint, and no string contains @', () => {
    expect(keys(metadata).filter((k) => /email|telephone|contactPoint|creator/i.test(k))).toEqual([]);
    expect(strings(metadata).filter((s) => s.includes('@'))).toEqual([]);
  });

  it('U-09 the site layout declares the favicon (U-03 review finding)', () => {
    const icons = layoutMetadata.icons as { icon?: unknown };
    expect(JSON.stringify(icons.icon)).toContain('/favicon.svg');
  });
});

describe('JSON-LD on /', () => {
  const html = renderToStaticMarkup(<Page />);
  const blocks = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)).map((m) => m[1]);

  const [site, page] = blocks.map((block) => JSON.parse(block));

  it('NAME-AC-02 a WebSite block names the site and its other spellings', () => {
    expect(blocks).toHaveLength(2);
    expect(site).toMatchObject({
      '@type': 'WebSite',
      name: 'Tijo Thomas',
      url: 'https://tijothomas.dev/',
      alternateName: ['tijothomas', 'tijothomas.dev'],
    });
  });

  it('NAME-AC-03 a ProfilePage block describes the owner as a Person', () => {
    expect(page['@type']).toBe('ProfilePage');
    expect(page.mainEntity).toEqual({
      '@type': 'Person',
      name: 'Tijo Thomas',
      alternateName: 'tijothomas',
      jobTitle: profile.jobTitle,
      url: `${siteUrl}/`,
      sameAs: [profile.links.linkedin, profile.links.github],
      knowsAbout: [...profile.knowsAbout],
    });
  });

  it('NAME-AC-05 no block holds a raw <', () => {
    expect(blocks.filter((block) => block.includes('<'))).toEqual([]);
  });

  it('SEO-AC-11 the blocks have no email, telephone or contactPoint, and no string contains @', () => {
    const data = [site, page];
    expect(keys(data).filter((k) => /email|telephone|contactPoint/i.test(k))).toEqual([]);
    expect(strings(data).filter((s) => s.includes('@'))).toEqual([]);
  });
});
