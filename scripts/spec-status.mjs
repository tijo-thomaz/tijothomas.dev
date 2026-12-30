#!/usr/bin/env node
// Gate for RED-AC-14: the requirement counts on the home page equal the output of the spec check.
// Usage: node scripts/spec-status.mjs [--check]
//   no option: writes src/content/spec-status.ts from the counts that scripts/spec-check.mjs prints.
//   --check:   exit 1 when the file does not hold those counts.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { paths } from './paths.mjs';

const FILE = `${paths.layers.content}/spec-status.ts`;
const { stdout } = spawnSync(process.execPath, ['scripts/spec-check.mjs'], { encoding: 'utf8' });
const [, total, linked] = /ACs: (\d+) active, \d+ retired; cited: (\d+);/.exec(stdout) ?? [];
if (!total) {
  console.log('FAIL RED-AC-14 scripts/spec-check.mjs printed no counts');
  process.exit(1);
}

const wanted = `// Written by \`node scripts/spec-status.mjs\`; do not edit by hand. A gate compares it with the specs.
export const specStatus = { total: ${total}, linked: ${linked} };
`;

if (process.argv.includes('--check')) {
  const same = fs.existsSync(FILE) && fs.readFileSync(FILE, 'utf8').replaceAll('\r\n', '\n') === wanted;
  console.log(`${same ? 'PASS' : 'FAIL'} RED-AC-14 the counts on the home page are ${linked} of ${total}, as in the specs`);
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(FILE, wanted);
console.log(`Wrote ${FILE}: ${linked} of ${total}`);
