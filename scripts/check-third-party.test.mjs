// PROJ-AC-14 (U-16, Verify: gate): the projects pages load no script from another host.
// Unit tests of the matcher in scripts/lib/third-party.mjs, plus the gate wiring in gates.yml.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { auditUrl } from './lib/gate-utils.mjs';
import { foreignScripts, scriptUrls } from './lib/third-party.mjs';
import { readText, repoFile, repoRoot } from './lib/test-utils.mjs';

const ORIGIN = 'http://127.0.0.1:3000';

test('PROJ-AC-14 scriptUrls finds <script src> and script preloads, not stylesheets or inline scripts', () => {
  const html = [
    '<script src="/_next/static/chunks/a.js" async=""></script>',
    "<script src='/_vercel/insights/script.js' defer></script>",
    '<link rel="modulepreload" href="/_next/static/chunks/b.js">',
    '<link rel="preload" as="script" href="/_next/static/chunks/c.js">',
    '<link rel="stylesheet" href="/_next/static/css/x.css">',
    '<link rel="preload" as="font" href="/f.woff2">',
    '<script>self.__next_f.push([1,"x"])</script>',
  ].join('');
  assert.deepEqual(scriptUrls(html), [
    '/_next/static/chunks/a.js', '/_vercel/insights/script.js', '/_next/static/chunks/b.js', '/_next/static/chunks/c.js',
  ]);
});

test('PROJ-AC-14 foreignScripts reports scripts on another host, protocol-relative ones included', () => {
  const html = [
    '<script src="/_next/static/chunks/a.js"></script>',
    `<script src="${ORIGIN}/same.js"></script>`,
    '<script src="https://cdn.example.com/lib.js"></script>',
    '<script src="//evil.example/x.js"></script>',
    '<link rel="modulepreload" href="https://cdn.example.com/m.js">',
  ].join('');
  assert.deepEqual(foreignScripts(html, ORIGIN), [
    'https://cdn.example.com/lib.js', '//evil.example/x.js', 'https://cdn.example.com/m.js',
  ]);
});

test('PROJ-AC-14 foreignScripts is empty for a page with same-origin scripts only', () => {
  assert.deepEqual(foreignScripts('<script src="/a.js"></script><script src="a/b.js"></script>', ORIGIN), []);
});

// U-16 review #3: loads the first matcher missed.
test('PROJ-AC-14 foreignScripts catches unquoted, slash-separated, duplicate and SVG script sources', () => {
  const cases = [
    ['<script src=https://cdn.example.com/u.js></script>', ['https://cdn.example.com/u.js']],
    ['<script/src="https://cdn.example.com/s.js"></script>', ['https://cdn.example.com/s.js']],
    ['<script src="https://cdn.example.com/first.js" src="/second.js"></script>', ['https://cdn.example.com/first.js']],
    ['<svg><script href="https://cdn.example.com/svg.js"></script></svg>', ['https://cdn.example.com/svg.js']],
    ['<svg><script xlink:href="https://cdn.example.com/x.js"></script></svg>', ['https://cdn.example.com/x.js']],
    ['<SCRIPT SRC="https://cdn.example.com/up.js"></SCRIPT>', ['https://cdn.example.com/up.js']],
    ['<link rel=preload as=script href=https://cdn.example.com/p.js>', ['https://cdn.example.com/p.js']],
    ['<iframe src="https://other.example/frame"></iframe>', ['https://other.example/frame']],
  ];
  for (const [html, want] of cases) assert.deepEqual(foreignScripts(html, ORIGIN), want, html);
});

test('PROJ-AC-14 foreignScripts reports a foreign <base href>, an import map and an iframe srcdoc', () => {
  assert.deepEqual(foreignScripts('<base href="https://cdn.example.com/"><script src="a.js"></script>', ORIGIN),
    ['a.js', '<base href="https://cdn.example.com/">']); // a.js resolves against the foreign base
  assert.deepEqual(foreignScripts('<script type="importmap">{}</script>', ORIGIN), ['<script type="importmap">']);
  assert.deepEqual(foreignScripts('<iframe srcdoc="<script>x</script>"></iframe>', ORIGIN), ['<iframe srcdoc>']);
  assert.deepEqual(foreignScripts('<base href="/"><script src="a.js"></script>', ORIGIN), []);
});

// U-16 review #5: run the gate itself against a local server, so a loosened exit code, a dropped
// status check or a followed redirect fails a test.
async function runGate(pages) {
  const server = http.createServer((req, res) => {
    const page = pages[req.url];
    if (!page) { res.writeHead(404); res.end(); return; }
    res.writeHead(page.status ?? 200, page.headers ?? { 'content-type': 'text/html' });
    res.end(page.html ?? '');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  try {
    const child = spawn(process.execPath, [repoFile('scripts/check-third-party.mjs'), '--url', url], { cwd: repoRoot });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const status = await new Promise((r) => child.on('close', r));
    return { status, out };
  } finally {
    server.close();
  }
}
const CLEAN = '<script src="/_next/a.js"></script>';
const allPages = (html) => Object.fromEntries(['/projects', '/work/sluice', '/play/sluice'].map((p) => [p, { html }]));

test('PROJ-AC-14 the gate exits 0 when all three pages answer 200 with same-origin scripts', async () => {
  const r = await runGate(allPages(CLEAN));
  assert.equal(r.status, 0, r.out);
  assert.equal(r.out.match(/^PASS PROJ-AC-14/gm)?.length, 3, r.out);
});

test('PROJ-AC-14 the gate exits 1 and names the page and URL for a script on another host', async () => {
  const r = await runGate({ ...allPages(CLEAN), '/work/sluice': { html: '<script src="https://cdn.example.com/x.js"></script>' } });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /FAIL PROJ-AC-14 \/work\/sluice/);
  assert.match(r.out, /cdn\.example\.com\/x\.js/);
});

test('PROJ-AC-14 the gate exits 1 for a missing page and does not follow a redirect', async () => {
  const missing = allPages(CLEAN);
  delete missing['/play/sluice'];
  assert.equal((await runGate(missing)).status, 1);
  const redirected = { ...allPages(CLEAN), '/projects': { status: 308, headers: { location: '/elsewhere' } }, '/elsewhere': { html: CLEAN } };
  const r = await runGate(redirected);
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /FAIL PROJ-AC-14 \/projects: status 308/);
});

test('PROJ-AC-14 the third_party gate is enforced in gates.yml and checks /projects, /work/sluice and /play/sluice', () => {
  const block = readText('gates.yml').split(/\n\s*-\s+id:\s*/).find((b) => b.startsWith('third_party'));
  assert.ok(block, 'no third_party gate');
  assert.match(block, /enforce:\s*true/);
  const script = readText('scripts/check-third-party.mjs');
  for (const p of ['/projects', '/work/sluice', '/play/sluice']) assert.ok(script.includes(`'${p}'`), p);
});

test('PROJ-AC-15 Lighthouse is enforced on /projects and /work/sluice, median of 3, same budgets', () => {
  const blocks = readText('gates.yml').split(/\n\s*-\s+id:\s*/);
  for (const p of ['/projects', '/work/sluice']) {
    const block = blocks.find((b) => b.startsWith('lighthouse') && b.includes(`--path ${p}`));
    assert.ok(block, `no lighthouse gate for ${p}`);
    assert.match(block, /enforce:\s*true/);
    assert.match(block, /--runs 3/);
  }
  assert.match(readText('scripts/lighthouse.mjs'), /auditUrl\(/);
});

// U-16 review #6: the --path handling is code, not a source-text match.
test('PROJ-AC-15 auditUrl joins a site path to the local server, and rejects rewritten or ambiguous input', () => {
  const server = 'http://127.0.0.1:4000/';
  assert.equal(auditUrl({ serverUrl: server }), 'http://127.0.0.1:4000/');
  assert.equal(auditUrl({ path: '/projects', serverUrl: server }), 'http://127.0.0.1:4000/projects');
  assert.equal(auditUrl({ path: '/work/sluice', serverUrl: server }), 'http://127.0.0.1:4000/work/sluice');
  assert.equal(auditUrl({ url: 'https://example.dev/x' }), 'https://example.dev/x');
  for (const bad of ['C:/Program Files/Git/projects', 'projects', '//evil.example/x', '/a\\b']) {
    assert.throws(() => auditUrl({ path: bad, serverUrl: server }), /--path must be a site path/, bad);
  }
  assert.throws(() => auditUrl({ url: 'https://example.dev/', path: '/projects' }), /not both/);
});
