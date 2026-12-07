// The builds of the page that the tests write (the lead's note n3010, point 5; kit/05-ARCHITECTURE.md, Tests).
// A test file that reads the built page builds the site itself into a folder of its own under out/work/, so
// that it never reads a stale dist/. One whole `npm test` left every one of them on the disk, some gigabytes
// together. This is a reporter that stands beside vitest's own in `npm test`: when a test file has ended green,
// the folders that the file's own text names for its builds are removed. Nothing is removed while a file that
// names the same folder has still to end, and nothing of a file that ended red: its build is left for its
// builder and named in one line. No test is changed by it and none reads what another built.
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { rootPath } from './config.mjs';

/** Where every output of a tool or a test lies, as the tools write it (kit/05-ARCHITECTURE.md, the table). */
const WORK = ['out', 'work'];
/** How a folder of a test's own begins, as the test files name theirs. Only such a folder is ever removed. */
const OWN = 'test-';

/** The folders directly under out/work/ that the text of a test file names as its own, in the order met. */
export function buildFoldersOf(source) {
  const quoted = (word) => `['"\`]${word}['"\`]`;
  const one = new RegExp(`${WORK.map(quoted).join('\\s*,\\s*')}\\s*,\\s*['"\`](${OWN}[a-z0-9-]+)['"\`]`, 'g');
  const joined = new RegExp(`${WORK.join('/')}/(${OWN}[a-z0-9-]+)`, 'g');
  const found = [];
  for (const pattern of [one, joined]) {
    for (const match of String(source).matchAll(pattern)) if (!found.includes(match[1])) found.push(match[1]);
  }
  return found;
}

/**
 * What may be removed now that `ended` has ended: its folders, save those that a file still to end names too.
 * `folders` is a map from a test file to the folders its text names; `open` holds the files that have not ended.
 */
export function removable(folders, ended, open) {
  const held = new Set();
  for (const file of open) if (file !== ended) for (const name of folders.get(file) ?? []) held.add(name);
  return (folders.get(ended) ?? []).filter((name) => !held.has(name));
}

/** Removes one folder of a test's own under out/work/. It refuses every other path. True where one was removed. */
export function removeBuild(name, root = rootPath(...WORK)) {
  if (!name.startsWith(OWN) || name.includes('/') || name.includes(sep) || name.includes('..')) {
    throw new Error(`${name} is no folder of a test's own under ${WORK.join('/')}/: nothing was removed`);
  }
  const path = `${root}${sep}${name}`;
  if (!existsSync(path)) return false;
  rmSync(path, { recursive: true, force: true });
  return true;
}

const read = (file) => { try { return readFileSync(file, 'utf8'); } catch { return ''; } };

/** The reporter. `npm test` names this file beside vitest's own reporter. */
export default class TestBuilds {
  folders = new Map();
  open = new Set();
  kept = [];

  note(file) {
    if (!this.folders.has(file)) this.folders.set(file, buildFoldersOf(read(file)));
    this.open.add(file);
  }

  onTestRunStart(specifications) {
    this.folders.clear(); this.open.clear(); this.kept = [];
    for (const one of specifications) this.note(one.moduleId);
  }

  onTestModuleEnd(testModule) {
    const file = testModule.moduleId;
    if (!this.folders.has(file)) this.note(file);
    const names = removable(this.folders, file, this.open);
    this.open.delete(file);
    if (!names.length) return;
    if (!testModule.ok()) { this.kept.push(...names.map((name) => `${WORK.join('/')}/${name} (${relative(rootPath(), file)})`)); return; }
    for (const name of names) removeBuild(name);
  }

  onTestRunEnd() {
    if (this.kept.length) console.log(`test builds: left for its builder, the file ended red: ${this.kept.join(', ')}`);
  }
}
