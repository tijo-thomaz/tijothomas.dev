#!/usr/bin/env node
// Spec lifecycle and coverage (EDD gate CG15). No dependencies, Node 20+.
// Usage: node spec.mjs <status|check|publish|draft|built> [file] [--root <dir>] [options]
//   publish <file> --by <owner> --quote <their words>   Draft -> Published, stamps a hash of the text
//   draft   <file>                                      Published or Built -> Draft
//   built   <file> --evidence <path>                    Published -> Built, needs every AC cited
//   check   [--lifecycle-only]                          statuses, frozen text and AC coverage
// Exit 0 = pass, 1 = a rule failed, 2 = wrong usage.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const ID = String.raw`[A-Z][A-Z0-9]*-AC-\d{2,3}`;
const ACTIVE = new RegExp(String.raw`^\s*-\s+\*\*(${ID})\*\*(.*)$`, 'gm');
const RETIRED = new RegExp(String.raw`^\s*-\s+~~\*\*(${ID})\*\*(.*)$`, 'gm');
const CITED = /(?<![A-Za-z0-9])[A-Z][A-Z0-9]*[-_]AC[-_]\d{2,3}(?!\d)/g;
const STAMPS = /^(Status|Published|Built):.*$\n?/gm;
// "Approved" is the older name for Published, from before hashes were stamped.
const STATUSES = ['Draft', 'Published', 'Built', 'Approved'];
const SKIP = new Set(['node_modules', '.git', '.next', '.claude', 'dist', 'build', 'coverage', 'vendor', 'specs', 'edd-docs', 'docs']);
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$|_test\.(go|py)$|(^|\/)test_[^/]*\.py$|Tests?\.(java|kt|cs)$|(^|\/)e2e\//;
const TOKEN = /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*|^[ \t]*#[^\n]*/gm;

/** The calendar day where the person approves, not the UTC day, which can be a day earlier or later. */
export const localDay = (date = new Date()) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const today = () => localDay();
const unix = (text) => text.replace(/\r\n/g, '\n');

/** Hash of everything but the lifecycle lines, so a stamp never changes its own hash. */
export const hashOf = (text) =>
  createHash('sha256').update(unix(text).replace(STAMPS, '').split('\n').map((l) => l.trimEnd()).join('\n').trim()).digest('hex').slice(0, 16);

export function parseSpec(text) {
  const body = unix(text);
  const status = body.match(/^Status:\s*(\w+)/m)?.[1] ?? null;
  return {
    status,
    hash: body.match(/^Published:.*sha256:([0-9a-f]{16})/m)?.[1] ?? null,
    active: [...body.matchAll(ACTIVE)].map((m) => ({ id: m[1], text: m[2] })),
    retired: [...body.matchAll(RETIRED)].map((m) => ({ id: m[1], text: m[2] })),
    questions: openQuestions(body),
  };
}

function openQuestions(body) {
  const section = body.split(/^## /m).find((s) => /^Open questions/i.test(s)) ?? '';
  return section.split('\n').slice(1).filter((l) => /^\s*[-*\d]/.test(l) && !/^\s*-\s*none\.?\s*$/i.test(l));
}

/** What stops a draft from being published. */
export function draftProblems(spec) {
  const weak = spec.active.filter(({ text }) => !/\bgiven\b[\s\S]*\bthen\b/i.test(text)).map((a) => `${a.id}: no "Given … then …"`);
  const noVerify = spec.active.filter(({ text }) => !/Verify:\s*(unit|e2e|gate)/i.test(text)).map((a) => `${a.id}: no "Verify: unit | e2e | gate"`);
  const vague = spec.active.filter(({ text }) => /\b(TBD|TODO|TBC)\b/.test(text)).map((a) => `${a.id}: still has a TBD`);
  return [
    ...(spec.active.length ? [] : ['no acceptance criteria']),
    ...spec.questions.map((q) => `open question: ${q.trim()}`), ...weak, ...noVerify, ...vague,
  ];
}

function walk(root, dir = '', out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(root, rel, out);
    else if (TEST_FILE.test(rel)) out.push(rel);
  }
  return out;
}

/** IDs in test files. Comments are removed first, so an ID in a comment is not coverage. */
function citations(root) {
  const cited = new Map();
  for (const file of walk(root)) {
    const code = fs.readFileSync(path.join(root, file), 'utf8').replace(TOKEN, (m, string) => string ?? '');
    for (const raw of code.match(CITED) ?? []) {
      const id = raw.replaceAll('_', '-');
      if (!cited.has(id)) cited.set(id, file);
    }
  }
  return cited;
}

function load(root) {
  const dir = path.join(root, 'specs');
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md') : [];
  const pendingFile = path.join(dir, 'pending.txt');
  const pending = fs.existsSync(pendingFile)
    ? fs.readFileSync(pendingFile, 'utf8').split(/\r?\n/).map((l) => l.split('#', 1)[0].trim()).filter(Boolean) : [];
  const specs = names.map((f) => {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    return { file: `specs/${f}`, text, ...parseSpec(text) };
  });
  return { specs, pending };
}

export function lifecycleProblems({ specs, pending }) {
  return specs.flatMap((s) => {
    const stamped = s.status === 'Published' || s.status === 'Built';
    return [
      ...(STATUSES.includes(s.status) ? [] : [`${s.file}: Status is "${s.status}", expected ${STATUSES.join(', ')}`]),
      ...(stamped && !s.hash ? [`${s.file}: ${s.status} without a publish stamp; use the publish command`] : []),
      ...(stamped && s.hash && s.hash !== hashOf(s.text) ? [`${s.file}: changed after it was published; set it back to Draft and publish again`] : []),
      ...(s.status === 'Built' ? s.active.filter((a) => pending.includes(a.id)).map((a) => `${s.file}: Built, but ${a.id} is pending`) : []),
    ];
  });
}

function coverageProblems({ specs, pending }, cited) {
  const active = new Set(specs.flatMap((s) => s.active.map((a) => a.id)));
  const known = new Set([...active, ...specs.flatMap((s) => s.retired.map((a) => a.id))]);
  return [
    ...(active.size ? [] : ['no acceptance criteria found in specs/']),
    ...[...active].filter((id) => !cited.has(id) && !pending.includes(id)).map((id) => `no test names ${id}`),
    ...[...cited].filter(([id]) => !known.has(id)).map(([id, file]) => `${file} names unknown ${id}`),
    ...pending.filter((id) => !active.has(id)).map((id) => `pending.txt lists unknown ${id}`),
    ...pending.filter((id) => cited.has(id)).map((id) => `pending.txt still lists ${id}, which ${cited.get(id)} names`),
  ];
}

const duplicates = (specs) => {
  const ids = specs.flatMap((s) => [...s.active, ...s.retired].map((a) => a.id));
  return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].map((id) => `${id} is defined twice`);
};

function report(name, problems) {
  console.log(`${problems.length ? 'FAIL' : 'PASS'} CG15 ${name}${problems.length ? ` (${problems.length})` : ''}`);
  for (const p of problems) console.log(`  - ${p}`);
  return problems.length > 0;
}

function stamp(text, status, lines) {
  const rest = unix(text).replace(/^(Published|Built):.*$\n?/gm, '');
  return rest.replace(/^Status:.*$/m, [`Status: ${status}`, ...lines].join('\n'));
}

const existing = (text, key) => unix(text).match(new RegExp(`^${key}:.*$`, 'm'))?.[0];

const commands = {
  status({ root }) {
    const all = load(root);
    const cited = citations(root);
    for (const s of all.specs) {
      const done = s.active.filter((a) => cited.has(a.id)).length;
      console.log(`${(s.status ?? 'no status').padEnd(10)} ${s.file}  ${done}/${s.active.length} criteria have a test, ${s.retired.length} retired, ${s.questions.length} open questions`);
    }
    return 0;
  },
  check({ root, values }) {
    const all = load(root);
    const failed = [report('spec status and frozen text', lifecycleProblems(all)), report('criterion IDs are unique', duplicates(all.specs))];
    if (!values['lifecycle-only']) failed.push(report('every criterion is named by a test or is pending', coverageProblems(all, citations(root))));
    return failed.some(Boolean) ? 1 : 0;
  },
  publish({ spec, text, write, values }) {
    if (!values.by || !values.quote) return usage('publish needs --by <owner> and --quote <their words>');
    const problems = [...(spec.status === 'Draft' ? [] : [`Status is ${spec.status}, not Draft`]), ...draftProblems(spec)];
    if (report('draft is ready to publish', problems)) return 1;
    write(stamp(text, 'Published', [`Published: ${today()} by ${values.by}, "${values.quote.replace(/[\r\n"]+/g, ' ')}" (sha256:${hashOf(text)})`]));
    return 0;
  },
  draft({ text, write }) {
    write(stamp(text, 'Draft', []));
    return 0;
  },
  built({ root, spec, text, write, values }) {
    if (!values.evidence) return usage('built needs --evidence <gate record>');
    const { pending } = load(root);
    const cited = citations(root);
    const problems = [
      ...(spec.status === 'Published' ? [] : [`Status is ${spec.status}, not Published`]),
      ...(spec.hash === hashOf(text) ? [] : ['the text changed after it was published']),
      ...(fs.existsSync(path.join(root, values.evidence)) ? [] : [`no such evidence: ${values.evidence}`]),
      ...spec.active.filter((a) => !cited.has(a.id) || pending.includes(a.id)).map((a) => `${a.id} has no test`),
    ];
    if (report('spec is built', problems)) return 1;
    write(stamp(text, 'Built', [existing(text, 'Published'), `Built: ${today()}, evidence ${values.evidence}`]));
    return 0;
  },
};

function usage(message) {
  console.error(message);
  return 2;
}

export function main(argv) {
  const { values, positionals } = parseArgs({
    args: argv, allowPositionals: true,
    options: {
      root: { type: 'string', default: '.' }, by: { type: 'string' }, quote: { type: 'string' },
      evidence: { type: 'string' }, 'lifecycle-only': { type: 'boolean', default: false },
    },
  });
  const [name, file] = positionals;
  if (!Object.hasOwn(commands, name ?? '')) return usage(`Usage: spec.mjs <${Object.keys(commands).join('|')}> [file]`);
  const root = path.resolve(values.root);
  if (name === 'status' || name === 'check') return commands[name]({ root, values });
  const target = file && path.join(root, file);
  if (!target || !fs.existsSync(target)) return usage(`${name} needs a spec file`);
  const text = fs.readFileSync(target, 'utf8');
  const write = (next) => {
    fs.writeFileSync(target, next);
    console.log(`${file}: ${parseSpec(next).status}`);
  };
  return commands[name]({ root, values, text, write, spec: parseSpec(text) });
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) process.exitCode = main(process.argv.slice(2));
