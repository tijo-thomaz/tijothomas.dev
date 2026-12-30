#!/usr/bin/env node
// Gate for NAME-AC-08: runs `npm run seo:check` against the production build of this checkout.
// Usage: node scripts/seo-local.mjs [--root <dir>]   exit 0 = 0 checks print FAIL
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { cliOptions, startNext } from './lib/gate-utils.mjs';

const SITE = 'https://tijothomas.dev';
const root = path.resolve(cliOptions().get('--root', process.cwd()));
const server = await startNext(root);
try {
  const args = ['scripts/name-search.mjs', server.url, '--name', 'Tijo Thomas', '--handle', 'tijothomas', '--site', SITE];
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
  console.log(r.stdout + r.stderr);
  console.log(`${r.status === 0 ? 'PASS' : 'FAIL'} NAME-AC-08 name-search checks on the local build`);
  process.exitCode = r.status === 0 ? 0 : 1;
} finally {
  server.stop();
}
