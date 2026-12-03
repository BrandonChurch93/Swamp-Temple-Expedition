// Which test files start a browser, so that the test runner can give them a pool of their own, one at a time
// (vitest.config.ts; the lead's word of 3:50 PM MT, Dec 3, 2026: a trial).
//
// Why. A page of the showcase is drawn by the browser in software on a build machine, and one such page takes most of
// the machine's cores by itself. Two or three test files that each hold a page open then run into their bounds by
// time alone. One at a time, none does.
//
// The rule, read from the files' own text and from nothing else (no list of names is kept by hand):
//   1. a test file that imports the module that starts the browser (tools/lib/browser.mjs) or the one that opens the
//      page (tools/lib/capture.mjs) is a browser file: by itself, or by a helper of the tests it imports (a file of a
//      folder that holds tests alone);
//   2. a test file that hands a child process a script of this repo (`spawnSync(process.execPath, [rootPath(...)`)
//      is a browser file where that script reaches one of the two modules by its imports.
// A test that imports a tool and hands it a stand-in page (tests/tools/capture-standin.mjs) starts no browser and is
// none: the rule does not follow a test's imports into the tools or the world's code.
//
// Nothing here is on the way to a pixel or to a decision of the world. Every test runs under either pool: the two
// lists together are every test file, and no file stands in both (tests/tools/test-pools.test.mjs).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
/** The root of the repo: this file lies in tools/lib. */
export const REPO_ROOT = resolve(HERE, '..', '..');
/** The modules a test or a script must reach to count as starting a browser. */
export const BROWSER_MODULES = [join(HERE, 'browser.mjs'), join(HERE, 'capture.mjs')];

/** Where test files lie and how their names end. The runner's globs and the walk below are both made from this. */
export const TEST_PLACES = [
  { folder: 'src', endings: ['.test.ts'], testsAlone: false },
  { folder: 'tests', endings: ['.test.ts', '.test.mjs'], testsAlone: true },
];
/** The globs of every test file, for the runner's `include`. */
export const testGlobs = (places = TEST_PLACES) => places.flatMap(({ folder, endings }) => endings.map((ending) => `${folder}/**/*${ending}`));

const slashed = (path) => path.split(sep).join('/');
const filesUnder = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (name !== 'node_modules') filesUnder(path, out); } else out.push(path);
  }
  return out;
};

/** Every test file under `root`, as paths from the root with forward slashes, sorted. */
export const testFiles = (root = REPO_ROOT, places = TEST_PLACES) => places
  .flatMap(({ folder, endings }) => filesUnder(join(root, folder)).filter((path) => endings.some((ending) => path.endsWith(ending))))
  .map((path) => slashed(relative(root, path)))
  .sort();

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+)\1/g;
const CHILD = /\b(?:spawnSync|spawn|execFileSync|execFile|fork)\(\s*process\.execPath\s*,\s*\[\s*rootPath\(([^)]*)\)/g;
const WORD = /(['"])([^'"]+)\1/g;

// The files a file imports by a path of its own (`./x`, `../x`), static or by `import()`.
const importsOf = (file) => {
  const found = [];
  for (const [, , spec] of readFileSync(file, 'utf8').matchAll(IMPORT)) {
    const path = resolve(dirname(file), spec);
    const there = [path, `${path}.ts`, `${path}.mjs`, path.replace(/\.js$/, '.ts')].find((p) => existsSync(p) && statSync(p).isFile());
    if (there) found.push(there);
  }
  return found;
};
// The scripts of the repo a file hands to a child process.
const childrenOf = (file, root) => {
  const found = [];
  for (const [, args] of readFileSync(file, 'utf8').matchAll(CHILD)) {
    const path = join(root, ...[...args.matchAll(WORD)].map((m) => m[2]));
    if (existsSync(path) && statSync(path).isFile()) found.push(path);
  }
  return found;
};
const within = (path, dir) => path.startsWith(dir + sep);
// Whether a file reaches one of the targets by its imports, going on only through the files `through` lets by.
const reaches = (file, targets, through = () => true, seen = new Set()) => {
  if (seen.has(file)) return null;
  seen.add(file);
  for (const next of importsOf(file)) {
    if (targets.includes(next)) return next;
    const further = through(next) ? reaches(next, targets, through, seen) : null;
    if (further) return further;
  }
  return null;
};

/** Why a test file is a browser file, in words, or null where it is none. */
export const browserReason = (file, { root = REPO_ROOT, places = TEST_PLACES, modules = BROWSER_MODULES } = {}) => {
  const path = resolve(root, file);
  const helpers = places.filter((place) => place.testsAlone).map((place) => join(root, place.folder));
  const own = reaches(path, modules, (next) => helpers.some((dir) => within(next, dir)));
  if (own) return `imports ${slashed(relative(root, own))}, itself or by a helper of the tests`;
  // A script of an installed package is no script of this repo.
  const child = childrenOf(path, root).find((script) => !within(script, join(root, 'node_modules')) && (modules.includes(script) || reaches(script, modules) !== null));
  if (child) return `hands a child process ${slashed(relative(root, child))}, which reaches the browser by its imports`;
  return null;
};

/** The two pools: `browser` (one file at a time) and `rest`, each a sorted list of paths from the root. */
export const testPools = ({ root = REPO_ROOT, places = TEST_PLACES, modules = BROWSER_MODULES } = {}) => {
  const all = testFiles(root, places);
  const browser = all.filter((file) => browserReason(file, { root, places, modules }) !== null);
  return { all, browser, rest: all.filter((file) => !browser.includes(file)) };
};
