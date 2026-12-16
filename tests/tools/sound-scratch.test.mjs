// The scratch folders of the sound's tests (tests/sound/helpers.mjs, workDir): a run of those tests leaves none of
// them behind in the system's temp folder, whether a test passes or fails. The runs here are handed a temp folder of
// their own, so nothing of the machine's own temp folder is read or counted, and no service is called.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';

const helpers = rootPath('tests', 'sound', 'helpers.mjs');
// The word the helper names its folders with, read from the helper itself.
const prefix = readFileSync(helpers, 'utf8').match(/mkdtempSync\(join\(tmpdir\(\), '([^']+)'\)\)/)?.[1];
const scratch = mkdtempSync(join(tmpdir(), 'scratch-of-the-sound-tests-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** A run of the test runner of its own, with its temp folder handed in; none of this run's own state goes with it. */
function runTests(args, temp) {
  mkdirSync(temp, { recursive: true });
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(VITEST|VITE_|TEST$|NODE_ENV$)/.test(name)));
  return spawnSync(process.execPath, [rootPath('node_modules', 'vitest', 'vitest.mjs'), 'run', ...args], { cwd: rootPath(), encoding: 'utf8', env: { ...env, TMPDIR: temp, NO_COLOR: '1' } });
}
const left = (temp) => readdirSync(temp).filter((name) => name.startsWith(prefix));

describe('the scratch folders of the sound\'s tests', () => {
  it('are named by the helper with one word', () => {
    expect(prefix).toMatch(/\S/);
  });

  it('are gone after a run of the sound\'s tests', () => {
    const temp = join(scratch, 'whole');
    // With --no-cache this run neither reads nor writes the tree's shared results file, which a run in the tree itself keeps under node_modules.
    const run = runTests(['--no-cache', join('tests', 'sound')], temp);
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stdout).toMatch(/Tests\s+\d+ passed/);
    expect(left(temp)).toEqual([]);
    // A limit of time of this case's own: 240000 ms, in place of the 120000 ms that vitest.config.ts gives every test
    // (the lead's ruling of Dec 15, 2026, 9:25 PM MT, moved knowingly). The case is housekeeping whose time follows
    // the machine's load, a whole run of the sound's tests; it asks nothing of the product, and no other timed case is moved.
  }, 240000);

  it('are gone after a test that fails, and after one that made its folder before any test ran', () => {
    const temp = join(scratch, 'failing');
    const dir = join(scratch, 'tests');
    mkdirSync(dir, { recursive: true });
    const said = join(scratch, 'made.txt');
    writeFileSync(join(dir, 'made-to-fail.test.mjs'), [
      "import { appendFileSync, existsSync } from 'node:fs';",
      "import { describe, expect, it } from 'vitest';",
      `import { workDir } from ${JSON.stringify(helpers)};`,
      "const early = workDir();",
      "const own = [];",
      `const say = (dir) => appendFileSync(${JSON.stringify(said)}, dir + '\\n');`,
      "describe('a test made to fail', () => {",
      "  say(early);",
      "  it('makes a folder and fails', () => { const dir = workDir(); own.push(dir); say(dir); expect(existsSync(dir)).toBe(true); expect(existsSync(early)).toBe(true); expect('a folder').toBe('gone'); });",
      "  it('makes a folder and throws', () => { const dir = workDir(); own.push(dir); say(dir); throw new Error('thrown by the test'); });",
      // The last test says what it finds of the folders of the tests before it, and of the early one.
      "  it('makes a folder and passes', () => { say(workDir()); say(`before: ${own.map((dir) => existsSync(dir)).join(' ')}; early: ${existsSync(early)}`); });",
      "});",
      '',
    ].join('\n'));
    writeFileSync(join(scratch, 'vitest.config.mjs'), `export default { test: { include: [${JSON.stringify(join(dir, '*.test.mjs'))}], environment: 'node' } };\n`);
    const run = runTests(['--config', join(scratch, 'vitest.config.mjs'), '--root', scratch], temp);
    expect(run.status).not.toBe(0);
    expect(run.stdout + run.stderr).toMatch(/2 failed/);
    expect(run.stdout + run.stderr).toMatch(/1 passed/);
    // The folders were made: four of them, each in the temp folder handed in, each with the helper's word.
    const made = existsSync(said) ? readFileSync(said, 'utf8').split('\n').filter(Boolean) : [];
    // A test's own folder is gone when the next test runs; the early one stands until the file's tests have ended.
    expect(made.pop()).toBe('before: false false; early: true');
    expect(made).toHaveLength(4);
    for (const folder of made) expect(folder.startsWith(join(temp, prefix))).toBe(true);
    expect(left(temp)).toEqual([]);
  });
});
