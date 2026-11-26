#!/usr/bin/env node
// Gate for PROJ-AC-14 (U-16): the projects pages load no script from another host.
// Usage: node scripts/check-third-party.mjs [--url <base url>] [--out <dir>] [--root <dir>]
//   no --url: starts `next start` on a free port from the existing build (CG1 must have run).
// Fetches each page's server HTML (no SLUICE_ORIGIN in the gate env, so /play/sluice is the in-site
// page) and fails on any <script src> or script preload whose origin is not the site's.
// The static and "use client" halves of PROJ-AC-14 are in check-use-client.mjs.
import path from 'node:path';
import { cliOptions, startNext, writeJson } from './lib/gate-utils.mjs';
import { foreignScripts, scriptUrls } from './lib/third-party.mjs';

const PAGES = ['/projects', '/work/sluice', '/play/sluice'];

const opts = cliOptions();
const root = path.resolve(opts.get('--root', process.cwd()));
const outDir = opts.get('--out') && path.resolve(root, opts.get('--out'));
const server = opts.get('--url') ? null : await startNext(root);
const base = opts.get('--url') ?? server.url;
try {
  const results = [];
  for (const page of PAGES) {
    const res = await fetch(new URL(page, base), { redirect: 'manual' });
    const html = await res.text();
    results.push({ page, status: res.status, scripts: scriptUrls(html), foreign: foreignScripts(html, base) });
  }
  for (const r of results) {
    const ok = r.status === 200 && r.foreign.length === 0;
    console.log(`${ok ? 'PASS' : 'FAIL'} PROJ-AC-14 ${r.page}: status ${r.status}, ${r.scripts.length} scripts, ${r.foreign.length} from another host`);
    for (const f of r.foreign) console.log(`  - ${f}`);
  }
  if (outDir) writeJson(path.join(outDir, 'third-party.json'), { base: opts.get('--url') ?? 'next start (local build)', results });
  process.exitCode = results.every((r) => r.status === 200 && r.foreign.length === 0) ? 0 : 1;
} finally {
  server?.stop();
}
