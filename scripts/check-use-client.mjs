#!/usr/bin/env node
// Gate for HOME-AC-03 (U-06): the public site ships no client component of our own, except the ones
// listed with a reason in <root>/scripts/client-islands.json, and those only on `/` (PROJ-AC-14).
// Usage: node scripts/check-use-client.mjs [--root <dir>] [--no-build]
// Starts from every non-test module in the site layers (scripts/paths.mjs: site, components, content,
// lib) and follows local imports. Fails on:
//   - a module whose first statement is a "use client" directive and that is not a listed island;
//   - a listed island that does not exist, is not a client module or has no reason;
//   - an island in the import closure of a site page other than `/`;
//   - a bare (package) import other than next, react or @vercel/analytics (the one allowed client
//     package, per the AC);
//   - unless --no-build: `/` missing from .next/prerender-manifest.json (not static).
// Exit 0 clean, 1 on any failure, 2 when the build is missing (and --no-build is not given).
import fs from 'node:fs';
import path from 'node:path';
import { walk, isCode, isTest, specifiers, resolveLocal, inRoots, stripComments } from './lib/repo-graph.mjs';
import { byText } from './lib/text.mjs';
import { paths } from './paths.mjs';

const args = process.argv.slice(2);
const i = args.indexOf('--root');
const root = path.resolve(i >= 0 ? args[i + 1] : process.cwd());
const withBuild = !args.includes('--no-build');
const { site, components, content, lib } = paths.layers;
const SITE_LAYERS = [site, components, content, lib];
// Exact package specifiers only (U-06 review #3). next/link, next/image, next/dynamic and next/script
// are client modules or inject client JS, so they are not allowed. Add an entry only with a reason.
const ALLOWED_PACKAGES = new Set([
  'next', // types (Metadata, Viewport)
  'next/font/google', // build-time font loading
  'next/font/local',
  'react', // types and server components
  'react-dom',
  '@vercel/analytics/react', // the one client package HOME-AC-03 allows
  'next/og', // U-09: opengraph-image, rendered to a PNG at build time (server only, ships no JS)
  'next/navigation', // U-09: notFound() in the placeholder routes (server use; no client hooks)
  'node:fs/promises', // U-09 owner choice b: opengraph-image reads the committed font at build time
  'node:path', // same; Node built-ins cannot reach the browser bundle
]);
// The directive prologue: the leading run of string-literal statements. "use client" anywhere in it
// counts ('use strict'; 'use client'; included).
const PROLOGUE = /^\s*(?:(['"])[^'"\n]*\1[\s;]*)+/;
const hasUseClient = (code) => /(['"])use client\1/.test(code.match(PROLOGUE)?.[0] ?? '');

const manifest = path.join(root, '.next/prerender-manifest.json');
if (withBuild && !fs.existsSync(manifest)) {
  console.log('FAIL HOME-AC-03 no build: .next/prerender-manifest.json is missing (build first, or pass --no-build) exit 2');
  process.exit(2);
}

const NOT_FOUND = `${path.posix.dirname(site)}/global-not-found.tsx`; // the 404 page renders the site UI
const start = walk(root).filter((f) => isCode(f) && !isTest(f) && (inRoots(f, SITE_LAYERS) || f === NOT_FOUND));

/** Every module reached from `entries` through local imports, with its client modules and bad imports. */
function closure(entries) {
  const seen = new Set();
  const stack = [...entries];
  const clientModules = [];
  const badPackages = [];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    if (hasUseClient(stripComments(src))) clientModules.push(f);
    for (const s of specifiers(src)) {
      const r = resolveLocal(root, f, s);
      if (typeof r === 'string') stack.push(r);
      else if (r === null && !ALLOWED_PACKAGES.has(s)) badPackages.push(`${f} imports ${s}`);
      else if (r && typeof r === 'object') badPackages.push(`${f} has an unresolved local import ${s}`);
    }
  }
  return { seen, clientModules, badPackages };
}

const { seen, clientModules, badPackages } = closure(start);
const islandFile = path.join(root, 'scripts/client-islands.json');
const islands = fs.existsSync(islandFile) ? JSON.parse(fs.readFileSync(islandFile, 'utf8')).islands : [];
const listed = new Set(islands.map((entry) => entry.path));
const homePage = `${site}/page.tsx`;
const otherPages = start.filter((f) => f === NOT_FOUND || (f.startsWith(`${site}/`) && f !== homePage));

let failed = false;
const report = (name, problems) => {
  if (problems.length) failed = true;
  console.log(`${problems.length ? 'FAIL' : 'PASS'} HOME-AC-03 ${name}${problems.length ? ` (${problems.length})` : ''}`);
  for (const p of problems) console.log(`  - ${p}`);
};

report(`site modules and their local imports have no "use client" directive except the listed islands (${seen.size} modules, ${islands.length} islands)`,
  clientModules.filter((f) => !listed.has(f)).sort(byText));
report('every listed island is a client module of the site and has a reason',
  islands.filter((entry) => !clientModules.includes(entry.path) || !entry.reason?.trim()).map((entry) => entry.path));
report('PROJ-AC-14 no page but / reaches an island',
  otherPages.flatMap((page) => closure([page]).clientModules.map((f) => `${page} reaches ${f}`)).sort(byText));
report("site modules import only allowed packages and resolve every local import", [...new Set(badPackages)].sort(byText));
if (withBuild) {
  const routes = JSON.parse(fs.readFileSync(manifest, 'utf8')).routes ?? {};
  // HOME-AC-03 (/), HOME-AC-28 (/privacy, U-10) and PROJ-AC-14 (the projects pages, U-16) must be
  // static pages.
  const STATIC_ROUTES = ['/', '/privacy', '/projects', '/work/sluice', '/play/sluice'];
  report(`the build marks ${STATIC_ROUTES.join(', ')} as static (prerender-manifest.json)`,
    STATIC_ROUTES.filter((r) => !(r in routes)).map((r) => `${r} is not prerendered`));
}
process.exit(failed ? 1 : 0);
