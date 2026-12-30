// The gates added with the redesign: RED-AC-14 (counts), RED-AC-24 (media), RED-AC-34 (SonarQube),
// RED-AC-35 (Lighthouse on /terminal) and NAME-AC-08 (name search).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeFixture, removeFixture, readText, runScript } from './lib/test-utils.mjs';

const box = (type, body) => {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length + 8);
  head.write(type, 4, 'latin1');
  return Buffer.concat([head, body]);
};
function video(width, height, padding = 0) {
  const tkhd = Buffer.alloc(84);
  tkhd.writeUInt16BE(width, 76);
  tkhd.writeUInt16BE(height, 80);
  const sound = box('trak', box('tkhd', Buffer.alloc(84)));
  return Buffer.concat([box('ftyp', Buffer.alloc(8)), box('moov', Buffer.concat([sound, box('trak', box('tkhd', tkhd))])), box('mdat', Buffer.alloc(padding))]);
}
const review = (buf) => ({
  'scripts/media-review.json': JSON.stringify({ videos: [{ file: 'a.mp4', sha256: createHash('sha256').update(buf).digest('hex') }] }),
});
const check = (files) => {
  const dir = makeFixture({ ...review(files['public/media/a.mp4'] ?? ''), ...files });
  try { return runScript('check-media.mjs', ['--root', dir]); } finally { removeFixture(dir); }
};

test('RED-AC-24 check-media accepts a small 1280x720 video, also when the sound track comes first', () => {
  const r = check({ 'public/media/a.mp4': video(1280, 720) });
  assert.equal(r.status, 0, r.out);
});

for (const [label, files] of [
  ['another size', { 'public/media/a.mp4': video(1920, 1080) }],
  ['a file above 8 MB', { 'public/media/a.mp4': video(1280, 720, 8 * 1024 * 1024) }],
  ['no video at all', { 'public/media/a.jpg': 'x' }],
  ['a file that is not a video', { 'public/media/a.mp4': 'not a video' }],
]) {
  test(`RED-AC-24 check-media fails on ${label}`, () => assert.equal(check(files).status, 1));
}

test('RED-AC-24 check-media fails on a video whose frames nobody checked', () => {
  const r = check({ 'public/media/a.mp4': video(1280, 720), ...review('another file') });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /not checked/);
});

test('RED-AC-24 the committed videos pass', () => {
  const r = runScript('check-media.mjs', []);
  assert.equal(r.status, 0, r.out);
});

for (const [id, command] of [
  ['RED-AC-14', 'node scripts/spec-status.mjs --check'],
  ['RED-AC-24', 'node scripts/check-media.mjs'],
  ['RED-AC-34', 'npm run cqbp'],
  ['RED-AC-37', 'npm run test:e2e'],
  ['RED-AC-35', '--path /terminal --only accessibility --runs 3'],
  ['NAME-AC-08', 'node scripts/seo-local.mjs'],
]) {
  test(`${id} gates.yml enforces a gate with "${command}"`, () => {
    const block = readText('gates.yml').split(/\n\s*-\s+id:\s*/).find((b) => b.includes(command));
    assert.ok(block, `no gate runs ${command}`);
    assert.match(block, /enforce:\s*true/);
    assert.ok(block.includes(id), `the gate does not name ${id}`);
  });
}

test('RED-AC-35 lighthouse.mjs --only audits one category and keeps the 95 minimum', () => {
  const script = readText('scripts/lighthouse.mjs');
  assert.match(script, /const CATEGORIES = only \? \[only\] : \['performance', 'accessibility', 'best-practices', 'seo'\];/);
  assert.match(script, /const MIN_SCORE = 95;/);
});

test('RED-AC-34 no NOSONAR comment and no rule turned off', () => {
  assert.doesNotMatch(readText('sonar-project.properties'), /issue\.ignore|NOSONAR/);
});
