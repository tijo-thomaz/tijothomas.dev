#!/usr/bin/env node
// CQBP gate (EDD CG16): local SonarQube scan with a target of zero. Node 20+, no dependencies.
// Usage: SONAR_TOKEN=... node cqbp.mjs --key <projectKey> [--url http://127.0.0.1:9000] [--out <file>] [--no-scan]
// Exit 0 = zero findings, 1 = findings, 2 = wrong usage or failed scan, 78 = BLOCKED (no server or token).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const SCANNER = '@sonar/scan@5.1.0';
const TYPES = { BUG: 'bugs', VULNERABILITY: 'vulnerabilities', CODE_SMELL: 'code smells' };
const PAGE = 500;

/** Every call only reads, so a dropped connection is safe to retry. A busy local server drops some. */
async function fetchAgain(url, init, tries = 4) {
  for (let i = 1; ; i += 1) {
    try {
      return await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
    } catch (error) {
      if (i === tries) throw new Error(`no answer from ${new URL(url).pathname} after ${tries} tries`, { cause: error });
      await sleep(1000 * i);
    }
  }
}

function client(url, token) {
  return async (endpoint, query) => {
    const res = await fetchAgain(`${url}/api/${endpoint}?${new URLSearchParams(query)}`, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`${endpoint} answered ${res.status}`);
    return res.json();
  };
}

const isUp = async (url) => {
  try {
    const res = await fetch(`${url}/api/system/status`, { signal: AbortSignal.timeout(5000) });
    return (await res.json()).status === 'UP';
  } catch {
    return false;
  }
};

/** npx ships with Node. Running its script with this Node needs no shell and no PATH lookup. */
function npxScript() {
  const bin = path.dirname(process.execPath);
  const tail = ['node_modules', 'npm', 'bin', 'npx-cli.js'];
  const found = [path.join(bin, ...tail), path.join(bin, '../lib', ...tail)].find((f) => fs.existsSync(f));
  if (!found) throw new Error(`npx was not found next to ${process.execPath}`);
  return found;
}

function scan(url, token, key) {
  const args = [npxScript(), '-y', SCANNER, `-Dsonar.host.url=${url}`, `-Dsonar.projectKey=${key}`];
  // The token goes through the environment, so it never shows in a process list.
  const r = spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, SONAR_TOKEN: token } });
  return r.status === 0;
}

/** The server reads the report in the background; its result counts only when that task is done. */
async function waitForReport(api) {
  const report = fs.readFileSync(path.join('.scannerwork', 'report-task.txt'), 'utf8');
  const id = report.match(/^ceTaskId=(.+)$/m)?.[1].trim();
  for (let i = 0; i < 150; i += 1) {
    const { task } = await api('ce/task', { id });
    if (task.status === 'SUCCESS') return;
    if (task.status !== 'PENDING' && task.status !== 'IN_PROGRESS') throw new Error(`report ${task.status}`);
    await sleep(2000);
  }
  throw new Error('the server did not finish reading the report in 5 minutes');
}

async function pages(api, endpoint, query, field) {
  const out = [];
  for (let p = 1; ; p += 1) {
    const data = await api(endpoint, { ...query, p, ps: PAGE });
    out.push(...data[field]);
    const total = data.paging?.total ?? data.total;
    // The server returns at most 10,000 results for one query.
    if (out.length >= total || data[field].length === 0 || p * PAGE >= 10_000) return { items: out, total };
  }
}

const place = (key, x) => `${x.component.replace(`${key}:`, '')}:${x.line ?? 1}`;

export function summarise(key, { open, hotspots, dismissed, measures }) {
  const counts = Object.fromEntries(Object.entries(TYPES).map(([type, label]) => [label, open.items.filter((i) => i.type === type).length]));
  counts['hotspots to review'] = hotspots.total;
  const silent = dismissed.items.filter((i) => !i.comments?.length).map((i) => `${i.rule} ${place(key, i)}`);
  const rules = {};
  for (const i of open.items) rules[i.rule] = (rules[i.rule] ?? 0) + 1;
  return {
    pass: open.total === 0 && hotspots.total === 0 && silent.length === 0,
    total: open.total, counts,
    dismissed: dismissed.items.map((i) => ({ rule: i.rule, at: place(key, i), why: i.comments?.map((c) => c.markdown).join(' ') ?? '' })),
    dismissedWithoutReason: silent, measures,
    byRule: Object.fromEntries(Object.entries(rules).sort((a, b) => b[1] - a[1])),
    findings: open.items.map((i) => ({ type: i.type, severity: i.severity, rule: i.rule, at: place(key, i), message: i.message })),
    hotspots: hotspots.items.map((h) => ({ rule: h.ruleKey, at: place(key, h), message: h.message })),
  };
}

async function read(api, key) {
  const [open, hotspots, dismissed, component] = await Promise.all([
    pages(api, 'issues/search', { componentKeys: key, resolved: 'false' }, 'issues'),
    pages(api, 'hotspots/search', { project: key, status: 'TO_REVIEW' }, 'hotspots'),
    pages(api, 'issues/search', { componentKeys: key, resolutions: 'FALSE-POSITIVE,WONTFIX', additionalFields: 'comments' }, 'issues'),
    api('measures/component', { component: key, metricKeys: 'ncloc,coverage,duplicated_lines_density,cognitive_complexity' }),
  ]);
  const measures = Object.fromEntries(component.component.measures.map((m) => [m.metric, Number(m.value)]));
  // A scan that read no code has no findings either. That is not a pass.
  if (!measures.ncloc) throw new Error(`the scan of ${key} read 0 lines of code`);
  return summarise(key, { open, hotspots, dismissed, measures });
}

async function missingPart(url, token) {
  if (!token) return 'SONAR_TOKEN is not set';
  return (await isUp(url)) ? null : `no SonarQube server at ${url}`;
}

function save(file, key, result) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ date: new Date().toISOString(), key, ...result }, null, 2)}\n`);
}

function print(r) {
  for (const [label, n] of Object.entries(r.counts)) console.log(`${n === 0 ? 'PASS' : 'FAIL'} CG16 ${label}: ${n}`);
  for (const [rule, n] of Object.entries(r.byRule).slice(0, 15)) console.log(`  ${String(n).padStart(4)}  ${rule}`);
  for (const d of r.dismissed) console.log(`  dismissed ${d.rule} ${d.at}: ${d.why || 'NO REASON GIVEN'}`);
  console.log(`measures: ${Object.entries(r.measures).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}

export async function main(argv) {
  const { values } = parseArgs({
    args: argv, allowNegative: true,
    options: { key: { type: 'string' }, url: { type: 'string', default: 'http://127.0.0.1:9000' }, out: { type: 'string' }, scan: { type: 'boolean', default: true } },
  });
  if (!/^[\w.:-]+$/.test(values.key ?? '')) {
    console.error('Usage: SONAR_TOKEN=... cqbp.mjs --key <projectKey> [--url <server>] [--out <file>] [--no-scan]');
    return 2;
  }
  const token = process.env.SONAR_TOKEN;
  const missing = await missingPart(values.url, token);
  if (missing) {
    console.log(`BLOCKED CG16 ${missing}`);
    return 78;
  }
  const api = client(values.url, token);
  if (values.scan) {
    if (!scan(values.url, token, values.key)) return 2;
    await waitForReport(api);
  }
  const result = await read(api, values.key);
  print(result);
  if (values.out) save(values.out, values.key, result);
  return result.pass ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) process.exitCode = await main(process.argv.slice(2));
