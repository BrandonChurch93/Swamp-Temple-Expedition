// A test file's own builds of the site, removed when the file has ended (the lead's mail of Dec 15, 2026, task B;
// kit/05-ARCHITECTURE.md, Tests). A test file that reads the built page builds the site itself into a folder of
// its own under out/work/, each some hundred megabytes. The reporter of `npm test` (tools/lib/test-builds.mjs)
// removes such a folder when its file ends green; a plain `npx vitest run`, which is what the gate calls, names
// no reporter, so a whole run of the gate left every build on the disk (gate 1 of train 2, Dec 15, 2026).
//
// This file is the one place of the mend, and vitest.config.ts names its two doors for every run:
//   tests/setup/own-builds.mjs      in each test file that builds the site: when the file has ended, pass or fail,
//                                   the folders that the file's own text names are removed.
//   tests/setup/own-builds-end.mjs  at the end of the tests: a build folder of an ended file that still stands
//                                   is named, and the run ends 1.
// A file removes only what it names itself and no other test file names. No test is changed by it, none reads
// what another built, and no build is shared.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ROOT } from './config.mjs';
import { buildFoldersOf, removeBuild } from './test-builds.mjs';

/** Where every output of a tool or a test lies (kit/05-ARCHITECTURE.md, the table). */
const WORK = ['out', 'work'];
/** How long the removing step may take: a folder of two sites is over a gigabyte of small files. */
export const REMOVE_MS = 600000;

/**
 * The one test file whose builds may stand after it: a run of single parts of it uses the two sites as they
 * stand from the run before (its own step before all cases says so). Where the word below is set in the
 * environment, a part was asked for and the folder is kept; the whole file removes it like every other.
 */
export const PART_RUNS = { 'tests/core/page.test.mjs': 'PAGE_PART' };

const read = (file) => { try { return readFileSync(file, 'utf8'); } catch { return ''; } };
const slashed = (path) => path.split(sep).join('/');

/** True where the text of a test file builds the site with vite into a folder it names: the mark tests/tools/test-builds.test.mjs reads. */
export function buildsTheSite(source) {
  const text = String(source);
  return /['"]--outDir['"]/.test(text) && /['"]vite\.js['"]/.test(text);
}

/** Every test file under `root`, as vitest.config.ts takes them in: under src/ and tests/. */
export function testFilesOf(root = ROOT) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.test\.(ts|mjs)$/.test(name)) out.push(path);
    }
  };
  for (const top of ['src', 'tests']) if (existsSync(join(root, top))) walk(join(root, top));
  return out;
}

/**
 * The build folders that are `file`'s own: those its text names, where the file builds the site, save every
 * folder that another test file under `root` names too. `others` may be given; it is read from `root` otherwise.
 */
export function ownBuildsOf(file, { root = ROOT, others } = {}) {
  const text = read(file);
  if (!buildsTheSite(text)) return [];
  const named = buildFoldersOf(text);
  if (!named.length) return [];
  const taken = new Set();
  for (const other of others ?? testFilesOf(root)) if (other !== file) for (const name of buildFoldersOf(read(other))) taken.add(name);
  return named.filter((name) => !taken.has(name));
}

/** The word of the environment that keeps `file`'s builds for a run of single parts, where it is set; else null. */
export function keptForParts(file, { root = ROOT, env = process.env } = {}) {
  const word = PART_RUNS[slashed(relative(root, file))];
  return word && String(env[word] ?? '').trim() ? word : null;
}

/** Removes `file`'s own build folders. What it removed and what a part run kept, by name. */
export function removeOwnBuilds(file, { root = ROOT, env = process.env, others } = {}) {
  const names = ownBuildsOf(file, { root, others });
  if (!names.length) return { removed: [], kept: [] };
  if (keptForParts(file, { root, env })) return { removed: [], kept: names.filter((name) => existsSync(join(root, ...WORK, name))) };
  return { removed: names.filter((name) => removeBuild(name, join(root, ...WORK))), kept: [] };
}

/**
 * The door of each test file. `afterAll` is vitest's, as the setup file holds it; a setup file's closing step
 * runs after the file's own, so the servers and the browser of the file are closed before its folder goes, and
 * it runs also where the file's step before all cases stopped.
 */
export function removeWhenEnded(afterAll, file, options = {}) {
  if (!file || !buildsTheSite(read(file))) return false;
  afterAll(() => { removeOwnBuilds(file, options); }, REMOVE_MS);
  return true;
}

/**
 * The check at the end of the tests. `ended` holds the test files of the run, every one of which has ended.
 * `standing` are the build folders of those files that still stand; `kept` are those a part run keeps by rule.
 */
export function buildsAtTheEnd(ended, { root = ROOT, env = process.env, others } = {}) {
  const all = others ?? testFilesOf(root);
  const standing = [];
  const kept = [];
  for (const file of ended) {
    for (const name of ownBuildsOf(file, { root, others: all })) {
      if (!existsSync(join(root, ...WORK, name))) continue;
      const row = { folder: `${WORK.join('/')}/${name}`, file: slashed(relative(root, file)) };
      (keptForParts(file, { root, env }) ? kept : standing).push(row);
    }
  }
  return { standing, kept };
}

/**
 * The door at the end of a run: vitest's global setup gives its project, and what this returns runs when every
 * test file of the run has ended. It reads the files of its own project only, so each project answers once.
 * A thrown error would not end the run red there (MEASURED, vitest 4.1.12), so the exit code is set.
 */
export function endStep(project, options = {}) {
  return () => {
    const ended = project.vitest.state.getTestModules().filter((one) => one.project.name === project.name).map((one) => one.moduleId);
    const { standing, kept } = buildsAtTheEnd(ended, options);
    const told = (rows) => rows.map((row) => `${row.folder} (${row.file})`).join(', ');
    if (kept.length) console.log(`own builds: kept for the next part run, ${Object.values(PART_RUNS).join(', ')} is set: ${told(kept)}`);
    if (standing.length) {
      console.error(`own builds: NOT MET: the build folder of an ended test file still stands at the end of the tests: ${told(standing)}`);
      process.exitCode = 1;
    }
    return { standing, kept };
  };
}
