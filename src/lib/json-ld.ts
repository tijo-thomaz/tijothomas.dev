import { createElement } from 'react';

import type { Post, Profile } from '@/content/types';

// The site's only raw-HTML sink (SEC-09, SEC-10, PLAT-AC-23). JSON-LD is a data block, not executed,
// but a "</script>" inside the data would end the element early. Every "<" is therefore written as
// the JSON unicode escape for U+003C (backslash, "u", "003c"), which JSON parsers read back as "<".
// Data comes only from src/content.

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return createElement('script', {
    type: 'application/ld+json',
    dangerouslySetInnerHTML: { __html: serializeJsonLd(data) },
  });
}

/** SEO-AC-11: the owner as a schema.org Person. No email, telephone or contactPoint (ADR-P5). */
function person(profile: Profile) {
  return {
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.alternateNames[0],
    jobTitle: profile.jobTitle,
    url: `${profile.siteUrl}/`,
    sameAs: [profile.links.linkedin, profile.links.github].filter(Boolean),
    knowsAbout: [...profile.knowsAbout],
  };
}

/** NAME-AC-02: the site itself, so a search engine can show and match its name. Only on `/`. */
export function webSiteJsonLd(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: profile.name,
    alternateName: [...profile.alternateNames],
    url: `${profile.siteUrl}/`,
  };
}

/** NAME-AC-03: `/` is the page about the owner. */
export function profilePageJsonLd(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${profile.siteUrl}/`,
    mainEntity: person(profile),
  };
}

/** SEO-AC-08: a post as a TechArticle. No dates: none are confirmed in content. */
export function techArticleJsonLd(post: Post, profile: Profile, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: post.title,
    description: post.subtitle,
    url,
    author: { '@type': 'Person', name: profile.name, url: `${profile.siteUrl}/` },
  };
}
