// Finds a command-line tool by its full path. Relative PATH entries (such as '.') are skipped, so a
// file planted in the working folder can never run in place of the real tool. No dependencies.
import fs from 'node:fs';
import path from 'node:path';

export const isFile = (f) => Boolean(f) && fs.existsSync(f) && fs.statSync(f).isFile();

/** Full path of a tool, or null when no absolute PATH folder has it. */
export function findOnPath(name, { env = process.env, platform = process.platform } = {}) {
  const exts = platform === 'win32' ? (env.PATHEXT ?? '.EXE;.CMD;.BAT').toLowerCase().split(';') : [''];
  const dirs = (env.PATH ?? env.Path ?? '').split(path.delimiter).filter((d) => path.isAbsolute(d));
  return dirs.flatMap((dir) => exts.map((ext) => path.join(dir, name + ext))).find(isFile) ?? null;
}

/** Same, but a missing tool is an error. */
export function toolPath(name) {
  const found = findOnPath(name);
  if (!found) throw new Error(`${name} is not installed (not on PATH)`);
  return found;
}
