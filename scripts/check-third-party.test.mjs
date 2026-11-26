// PROJ-AC-14 (U-16, Verify: gate): the projects pages load no script from another host.
// Unit tests of the matcher in scripts/lib/third-party.mjs, plus the gate wiring in gates.yml.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { foreignScripts, scriptUrls } from './lib/third-party.mjs';
import { readText } from './lib/test-utils.mjs';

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
  assert.match(readText('scripts/lighthouse.mjs'), /opts\.get\('--path'/);
});
