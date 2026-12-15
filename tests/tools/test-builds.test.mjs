// The reporter that removes a test file's builds of the page when the file has ended (tools/lib/test-builds.mjs;
// the lead's note n3010, point 5). It fails where a folder would be removed that a file still running reads,
// where a path that is no test's own could be removed, where `npm test` does not name the reporter, and where a
// test file builds the page into a folder that the reporter would not find. The folders named in this file are
// samples that no test writes: the reporter reads this file's text as it reads every other.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import TestBuilds, { buildFoldersOf, removable, removeBuild } from '../../tools/lib/test-builds.mjs';
import { rootPath } from '../../tools/lib/config.mjs';

const made = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
const room = () => { const dir = mkdtempSync(join(tmpdir(), 'test-builds-')); made.push(dir); return dir; };

/** Every test file of the repo, as vitest.config.ts takes them in: under src/ and tests/. */
function testFiles(dir = rootPath(), out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (dir !== rootPath() || name === 'src' || name === 'tests') testFiles(path, out); continue; }
    if (dir !== rootPath() && /\.test\.(ts|mjs)$/.test(name)) out.push(path);
  }
  return out;
}

describe('the builds a test file writes', () => {
  it('are read from the text of the file, as rootPath has them and as a joined path', () => {
    expect(buildFoldersOf("const dir = rootPath('out', 'work', 'test-sample-site', 'dist');\nconst b = rootPath('out', 'work', 'test-sample-site', 'working-dist');")).toEqual(['test-sample-site']);
    expect(buildFoldersOf('resolve(__dirname, "..", "out", "work", "test-sample-notices", "repo")')).toEqual(['test-sample-notices']);
    expect(buildFoldersOf("const a = 'out/work/test-sample-page/dist'; rootPath('out', 'work', 'test-sample-hands')")).toEqual(['test-sample-hands', 'test-sample-page']);
    expect(buildFoldersOf("rootPath('out', 'work', 'walk'); rootPath('out', 'work', 'takes', 'test-x')")).toEqual([]);
  });

  it('are held while another file that names the same folder has still to end', () => {
    const folders = new Map([['a', ['test-one', 'test-both']], ['b', ['test-both']], ['c', []]]);
    expect(removable(folders, 'a', new Set(['a', 'b', 'c']))).toEqual(['test-one']);
    expect(removable(folders, 'b', new Set(['b', 'c']))).toEqual(['test-both']);
    expect(removable(folders, 'c', new Set(['c']))).toEqual([]);
    expect(removable(folders, 'unknown', new Set())).toEqual([]);
  });

  it('are removed only where the folder is a test\'s own, directly under the work folder', () => {
    const root = room();
    mkdirSync(join(root, 'test-sample-page', 'dist'), { recursive: true });
    writeFileSync(join(root, 'test-sample-page', 'dist', 'index.html'), 'x');
    mkdirSync(join(root, 'walk'));
    expect(removeBuild('test-sample-page', root)).toBe(true);
    expect(existsSync(join(root, 'test-sample-page'))).toBe(false);
    expect(removeBuild('test-sample-page', root)).toBe(false);
    for (const bad of ['walk', '../test-sample-page', 'test-a/../../x', '']) expect(() => removeBuild(bad, root)).toThrow(/nothing was removed/);
    expect(existsSync(join(root, 'walk'))).toBe(true);
  });

  it('go when their file ends green; of a red file the folder that stands is named as left, and the folder that is not there as not there', () => {
    // A red file's folder is said to be left for its builder only where it still stands at that moment. Where it
    // is not there, the row says that and no more: the folder of a file that builds the site has been removed by
    // then (tools/lib/own-builds.mjs), and the folder of a file that stopped before it wrote one never was.
    const reporter = new TestBuilds();
    const root = room();
    reporter.root = root;
    mkdirSync(join(root, 'test-sample-red-stands'));
    writeFileSync(join(root, 'test-sample-red-stands', 'index.html'), 'made');
    const lines = [];
    const log = console.log;
    reporter.folders = new Map([['/x/green.test.mjs', []], ['/x/red.test.mjs', ['test-sample-red-stands']], ['/x/gone.test.mjs', ['test-never-there-red']]]);
    reporter.open = new Set(reporter.folders.keys());
    reporter.onTestModuleEnd({ moduleId: '/x/green.test.mjs', ok: () => true });
    reporter.onTestModuleEnd({ moduleId: '/x/red.test.mjs', ok: () => false });
    reporter.onTestModuleEnd({ moduleId: '/x/gone.test.mjs', ok: () => false });
    expect([...reporter.open]).toEqual([]);
    console.log = (line) => lines.push(line);
    try { reporter.onTestRunEnd(); } finally { console.log = log; }
    // The reporter removes nothing of a red file itself: the folder that stood still stands.
    expect(existsSync(join(root, 'test-sample-red-stands', 'index.html'))).toBe(true);
    const left = lines.filter((line) => /left for its builder/.test(line));
    const absent = lines.filter((line) => /not there/.test(line));
    expect(left.length).toBe(1);
    expect(left[0]).toMatch(/left for its builder, the file ended red: out\/work\/test-sample-red-stands \(/);
    expect(left[0]).not.toMatch(/test-never-there-red/);
    expect(absent.length).toBe(1);
    expect(absent[0]).toMatch(/^test builds: not there when the file ended, which ended red: out\/work\/test-never-there-red \(/);
    expect(absent[0]).not.toMatch(/test-sample-red-stands/);
    // Of a folder that is not there the reporter does not say how that came: it was not seen to be removed.
    expect(lines.join('\n')).not.toMatch(/removed/);
    expect(lines.length).toBe(2);
  });
});

describe('npm test', () => {
  const scripts = JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts;

  it('names the reporter beside vitest\'s own', () => {
    expect(scripts.test).toMatch(/--reporter[= ]default\b/);
    expect(scripts.test).toMatch(/--reporter[= ]\.\/tools\/lib\/test-builds\.mjs\b/);
    expect(existsSync(rootPath('tools', 'lib', 'test-builds.mjs'))).toBe(true);
  });

  it('has no test file that builds the page into a folder the reporter would not find', () => {
    const lost = testFiles().filter((file) => {
      const text = readFileSync(file, 'utf8');
      return /['"]--outDir['"]/.test(text) && /['"]vite\.js['"]/.test(text) && buildFoldersOf(text).length === 0;
    }).map((file) => file.slice(rootPath().length + 1));
    expect(lost).toEqual([]);
  });
});
