// CQBP helpers: linear-time text helpers and full-path tool lookup.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { beforeHash, byText, trimSlash } from './lib/text.mjs';
import { makeFixture, removeFixture } from './lib/test-utils.mjs';
import { findOnPath, toolPath } from './lib/tool-path.mjs';

test('byText sorts by code unit, the same as the default sort', () => {
  const words = ['b', 'a', 'B', 'a/b', 'a', 'é', 'z'];
  assert.deepEqual([...words].sort(byText), ['B', 'a', 'a', 'a/b', 'b', 'z', 'é']);
});

test('trimSlash and beforeHash', () => {
  assert.deepEqual(['a/', 'a//', 'a', '/', ''].map(trimSlash), ['a', 'a', 'a', '', '']);
  assert.deepEqual(['a # why', '# note', ' a ', 'a#b#c'].map(beforeHash), ['a', '', 'a', 'a']);
});

test('findOnPath skips relative folders and returns a full path', () => {
  const dir = makeFixture({ 'evil/tool.cmd': '', 'good/tool.cmd': '' });
  try {
    const find = (...dirs) => findOnPath('tool', { env: { PATH: dirs.join(path.delimiter), PATHEXT: '.CMD' }, platform: 'win32' });
    const relative = path.relative(process.cwd(), path.join(dir, 'evil'));
    assert.equal(find('.', ...(path.isAbsolute(relative) ? [] : [relative]), path.join(dir, 'good')), path.join(dir, 'good', 'tool.cmd'));
    assert.equal(find('.'), null);
  } finally {
    removeFixture(dir);
  }
});

test('toolPath finds git and names a missing tool', () => {
  assert.ok(path.isAbsolute(toolPath('git')));
  assert.throws(() => toolPath('edd-no-such-tool'), /edd-no-such-tool is not installed/);
});
