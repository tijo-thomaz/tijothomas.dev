#!/usr/bin/env node
// Name-search readiness of a site's home page. No dependencies, Node 20+.
// Usage: node name-search.mjs <url> --name "Full Name" [--handle fullname] [--also <other address>]... [--site <canonical url>] [--json <file>]
//   --site: the public address, when <url> is a local build of it.
// Prints PASS, FAIL or BLOCKED per check. BLOCKED needs a person (Search Console). It never claims a rank.
// Exit 0 = no FAIL, 1 = a check failed, 2 = wrong usage.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
/** The attributes of one tag, as { name: value }. */
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/(?<![\w-])([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), decode(m[2] ?? m[3])]));
const tags = (html, name) => (html.match(new RegExp(String.raw`<${name}\b[^<>]*>`, 'gi')) ?? []).map(attributes);
const has = (text, word) => text.toLowerCase().includes(word.toLowerCase());
const list = (v) => (v === undefined ? [] : [v].flat());
const sameUrl = (a, b) => a.replace(/\/$/, '') === b.replace(/\/$/, '');

export function readPage(html) {
  const meta = (name) => tags(html, 'meta').find((t) => t.name?.toLowerCase() === name)?.content ?? '';
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
    try {
      const data = JSON.parse(m[1]);
      return list(data['@graph'] ?? data);
    } catch {
      return [];
    }
  });
  const body = html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<(script|style|template)[\s\S]*?<\/\1>/gi, ' ');
  return {
    title: decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? ''),
    description: meta('description'),
    robots: meta('robots'),
    canonical: tags(html, 'link').find((t) => t.rel?.toLowerCase() === 'canonical')?.href ?? '',
    h1: tags(html, 'h1').length,
    text: decode(body.replace(/<[^<>]+>/g, ' ').replace(/\s+/g, ' ')),
    blocks,
  };
}

const ofType = (blocks, type) => blocks.find((b) => list(b['@type']).includes(type));

function dataChecks(page, { name, handle }) {
  const website = ofType(page.blocks, 'WebSite') ?? {};
  const profile = ofType(page.blocks, 'ProfilePage');
  const person = profile?.mainEntity ?? {};
  const names = (thing) => list(thing.alternateName).map((n) => n.toLowerCase());
  return [
    ['WebSite data has the name', website.name === name, website.name ?? 'no WebSite block'],
    ['ProfilePage data describes a Person with the name', person['@type'] === 'Person' && person.name === name, person.name ?? 'no ProfilePage block'],
    ['the Person lists profiles in sameAs', list(person.sameAs).length > 0, list(person.sameAs).join(', ')],
    ...(handle ? [['WebSite and Person data list the handle', names(website).includes(handle.toLowerCase()) && names(person).includes(handle.toLowerCase()), handle]] : []),
  ];
}

/** The checks that need only the page itself. */
export function pageChecks(page, options) {
  const { name, site } = options;
  return [
    ['the page allows indexing', !/noindex/i.test(page.robots), page.robots || 'no robots meta'],
    ['the title starts with the name', page.title.toLowerCase().startsWith(name.toLowerCase()), page.title],
    ['the description names the person', has(page.description, name), page.description],
    ['the name is in the visible text', has(page.text, name), ''],
    ['there is exactly one h1', page.h1 === 1, `${page.h1}`],
    ['the canonical is the public address', sameUrl(page.canonical, site), page.canonical || 'none'],
    ...dataChecks(page, options),
  ];
}

async function get(url, redirect = 'follow') {
  const res = await fetch(url, { redirect, signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'edd-name-search' } });
  return { status: res.status, location: res.headers.get('location') ?? '', robots: res.headers.get('x-robots-tag') ?? '', text: await res.text() };
}

async function siteChecks(url, { site, also }) {
  const robots = await get(new URL('/robots.txt', url));
  const sitemap = await get(new URL('/sitemap.xml', url));
  const listed = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  const others = await Promise.all(also.map(async (address) => {
    const r = await get(address, 'manual');
    const ok = [301, 308].includes(r.status) && sameUrl(new URL(r.location, address).origin, new URL(site).origin);
    return [`${address} redirects for good to the public address`, ok, `${r.status} ${r.location}`.trim()];
  }));
  return [
    ['robots.txt allows crawling and names the sitemap', robots.status === 200 && !/^Disallow:\s*\/\s*$/im.test(robots.text) && /^Sitemap:/im.test(robots.text), `${robots.status}`],
    ['the sitemap lists the home page', listed.some((l) => sameUrl(l, site)), `${listed.length} addresses`],
    ...others,
  ];
}

export async function main(argv) {
  const { values, positionals } = parseArgs({
    args: argv, allowPositionals: true,
    options: { name: { type: 'string' }, handle: { type: 'string' }, site: { type: 'string' }, json: { type: 'string' }, also: { type: 'string', multiple: true, default: [] } },
  });
  const [url] = positionals;
  if (!url || !values.name) {
    console.error('Usage: name-search.mjs <url> --name "Full Name" [--handle fullname] [--also <address>] [--site <public address>] [--json <file>]');
    return 2;
  }
  const options = { ...values, site: values.site ?? url };
  const home = await get(url);
  const checks = [
    ['the home page answers 200 without a noindex header', home.status === 200 && !/noindex/i.test(home.robots), `${home.status} ${home.robots}`.trim()],
    ...pageChecks(readPage(home.text), options),
    ...(await siteChecks(url, options)),
  ];
  const results = [
    ...checks.map(([check, ok, found]) => ({ result: ok ? 'PASS' : 'FAIL', check, found })),
    { result: 'BLOCKED', check: 'the home page is in the Google index', found: 'needs the owner: Search Console, URL inspection' },
    { result: 'BLOCKED', check: 'position for the name', found: 'needs the owner: Search Console, query report' },
  ];
  for (const r of results) console.log(`${r.result.padEnd(7)} ${r.check}${r.found ? `: ${r.found}` : ''}`);
  if (values.json) fs.writeFileSync(values.json, `${JSON.stringify({ url, site: options.site, results }, null, 2)}\n`);
  return results.some((r) => r.result === 'FAIL') ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) process.exitCode = await main(process.argv.slice(2));
