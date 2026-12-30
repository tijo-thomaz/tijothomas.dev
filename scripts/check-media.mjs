#!/usr/bin/env node
// Gate for RED-AC-24: every video in public/media is 1280x720 and at most 8 MB.
// Usage: node scripts/check-media.mjs [--root <dir>]
// Reads the size from the MP4 track header, so no video tool is needed. That no frame shows the list of
// recent projects is checked by eye and recorded in scripts/media-review.json with the file's hash, so a
// replaced video fails until its frames are checked again.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cliOptions } from './lib/gate-utils.mjs';

const MAX_BYTES = 8 * 1024 * 1024;
const PARENTS = new Set(['moov', 'trak']);

/** The [type, start, end] of each MP4 box between two offsets. */
function boxes(buf, start, end) {
  const out = [];
  for (let at = start; at + 8 <= end;) {
    const short = buf.readUInt32BE(at);
    const size = short === 1 ? Number(buf.readBigUInt64BE(at + 8)) : short || end - at;
    if (size < 8) break;
    out.push([buf.toString('latin1', at + 4, at + 8), at + (short === 1 ? 16 : 8), Math.min(at + size, end)]);
    at += size;
  }
  return out;
}

/** "1280x720" for the video track: the last 8 bytes of its `tkhd` box are 16.16 width and height. */
export function videoSize(buf, start = 0, end = buf.length) {
  for (const [type, from, to] of boxes(buf, start, end)) {
    const size = type === 'tkhd' ? `${buf.readUInt16BE(to - 8)}x${buf.readUInt16BE(to - 4)}` : null;
    if (size && size !== '0x0') return size;
    const inner = PARENTS.has(type) ? videoSize(buf, from, to) : null;
    if (inner) return inner;
  }
  return null;
}

const root = path.resolve(cliOptions().get('--root', process.cwd()));
const dir = path.join(root, 'public/media');
const reviewFile = path.join(root, 'scripts/media-review.json');
const reviewed = new Set((fs.existsSync(reviewFile) ? JSON.parse(fs.readFileSync(reviewFile, 'utf8')).videos : []).map((v) => `${v.file} ${v.sha256}`));
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.mp4')) : [];
if (files.length === 0) console.log('FAIL RED-AC-24 public/media has no video');
const results = files.map((file) => {
  const buf = fs.readFileSync(path.join(dir, file));
  const size = videoSize(buf);
  const seen = reviewed.has(`${file} ${createHash('sha256').update(buf).digest('hex')}`);
  const ok = size === '1280x720' && buf.length <= MAX_BYTES && seen;
  console.log(`${ok ? 'PASS' : 'FAIL'} RED-AC-24 ${file}: ${size}, ${(buf.length / 1024 / 1024).toFixed(2)} MB, frames ${seen ? 'checked' : 'not checked'}`);
  return ok;
});
process.exitCode = files.length > 0 && results.every(Boolean) ? 0 : 1;
