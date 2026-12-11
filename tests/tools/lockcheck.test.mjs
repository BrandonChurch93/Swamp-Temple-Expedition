// `npm run lockcheck`: a folder that names the mouse lock is refused and its files are named; a folder that
// names none and fits the budgets is passed. The measuring on folders held in memory, then the command itself
// on two small folders made under out/work/. Nothing is built and no address is opened.
// And the build the folder names (the deputy's note n3822): refused where the page's script names no commit,
// where it says dirty true, and, a commit being asked for, where it names another.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { FAIL, MEGABYTE, PASS, UNKNOWN, hostcheckSettings } from '../../tools/lib/hostcheck-core.mjs';
import { buildFacts, buildLines, folderLines, lockLines, lockNames, lockcheckEnd } from '../../tools/lib/lockcheck-core.mjs';

const settings = hostcheckSettings(readConfig());
const PAGE = '<script type="module" src="./assets/index.js"></script>';
const SHA = '0123456789abcdef0123456789abcdef01234567';
const OTHER = 'fedcba9876543210fedcba9876543210fedcba98';
const CONFIG = 'c'.repeat(64);
// The build's facts as the built script holds them, made small: a text in back quotes, false as !1, true as !0.
const facts = (commit, dirty) => `const b={commit:${commit},dirty:${dirty},configSha256:\`${CONFIG}\`,versions:{app:\`0.0.0\`}};`;
const MOVES = 'const held=false;addEventListener("mousemove",()=>{});';
const FREE = `${MOVES}${facts(`\`${SHA}\``, '!1')}`;
const HELD = 'c.requestPointerLock();document.pointerLockElement===c;document.addEventListener("pointerlockerror",f);document.addEventListener("pointerlockerror",g);';
const lineOf = (lines, id) => lines.find((l) => l.id === id);
const folder = (texts, sizes = {}, commit = undefined) => {
  const files = Object.keys(texts).map((path) => ({ path, bytes: sizes[path] ?? texts[path].length }));
  return folderLines({ settings, files, commit, namesOf: (path) => lockNames(texts[path]), read: (path) => texts[path] });
};
const built = (commit, dirty, asked = undefined) => folder({ 'index.html': PAGE, 'assets/index.js': `${MOVES}${facts(commit, dirty)}` }, {}, asked);

describe('the names of the mouse lock in a text', () => {
  it('finds each of the five names as written, with how often', () => {
    expect(lockNames(HELD)).toEqual([
      { name: 'pointerLockElement', times: 1 }, { name: 'pointerlockerror', times: 2 }, { name: 'requestPointerLock', times: 1 },
    ]);
    for (const name of ['requestPointerLock', 'pointerLockElement', 'pointerlockerror', 'pointerlockchange', 'exitPointerLock']) {
      expect(lockNames(`a.${name};`)).toEqual([{ name, times: 1 }]);
    }
  });

  it('finds the word in any case of letters and inside a longer word', () => {
    expect(lockNames('POINTERLOCK PointerLock mozRequestPointerLock onpointerlockchange').map((n) => n.name)).toEqual(
      ['POINTERLOCK', 'PointerLock', 'mozRequestPointerLock', 'onpointerlockchange'],
    );
  });

  it('finds none in a text that holds the mouse by no lock, and none in the two words apart', () => {
    expect(lockNames(FREE)).toEqual([]);
    expect(lockNames('the pointer is free; lock the door; pointer-lock; pointer_lock')).toEqual([]);
    expect(lockNames('')).toEqual([]);
  });
});

describe('a folder held in memory', () => {
  it('is passed where no file names the lock and the files fit', () => {
    const lines = folder({ 'index.html': PAGE, 'assets/index.js': FREE, 'NOTICES.txt': 'paper' });
    expect(lineOf(lines, 'lock.names')).toMatchObject({ result: PASS });
    expect(lineOf(lines, 'lock.names').text).toContain('none of 3 file(s)');
    expect(lines.map((l) => l.id)).toEqual(['lock.names', 'build.commit', 'build.dirty', 'site.total', 'site.limits', 'site.largest', 'site.firstLoad']);
    expect(lines.every((l) => l.result === PASS)).toBe(true);
    expect(lineOf(lines, 'site.total').text).toContain('3 files');
    expect(lockcheckEnd(lines)).toMatchObject({ ok: true });
    expect(lockcheckEnd(lines).text).toMatch(/^passed: no file names the mouse lock/);
  });

  it('is refused where one script names the lock, and that file is named with its names', () => {
    const lines = folder({ 'index.html': PAGE, 'assets/index.js': FREE, 'assets/interface.js': HELD });
    const lock = lineOf(lines, 'lock.names');
    expect(lock.result).toBe(FAIL);
    expect(lock.text).toContain('1 of 3 file(s)');
    expect(lock.text).toContain('assets/interface.js (pointerLockElement x1, pointerlockerror x2, requestPointerLock x1)');
    expect(lock.text).not.toContain('assets/index.js');
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
    expect(lockcheckEnd(lines).text).toMatch(/^REFUSED: the mouse lock is NAMED/);
  });

  it('names every file that names the lock, a page and a paper as well as a script', () => {
    const lines = folder({ 'index.html': `${PAGE}<p onpointerlockchange="x()"></p>`, 'assets/index.js': FREE, 'notes/how.txt': 'call exitPointerLock' });
    const lock = lineOf(lines, 'lock.names');
    expect(lock.result).toBe(FAIL);
    expect(lock.text).toContain('2 of 3 file(s)');
    expect(lock.text).toContain('index.html (onpointerlockchange x1)');
    expect(lock.text).toContain('notes/how.txt (exitPointerLock x1)');
  });

  it('does not pass a packed file by silence: its inside is not read', () => {
    const lines = lockLines({ files: [{ path: 'index.html', bytes: 10 }, { path: 'assets/index.js.gz', bytes: 10 }], namesOf: () => [] });
    expect(lineOf(lines, 'lock.names').result).toBe(PASS);
    expect(lineOf(lines, 'lock.packed')).toMatchObject({ result: UNKNOWN });
    expect(lineOf(lines, 'lock.packed').text).toContain('assets/index.js.gz');
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
    expect(lockcheckEnd(lines).text).toContain('could not be measured (lock.packed)');
  });

  it('is refused where a file is over the largest hosted file, though no file names the lock', () => {
    const texts = { 'index.html': PAGE, 'assets/index.js': FREE, 'models/big.glb': 'x' };
    const lines = folder(texts, { 'models/big.glb': settings.largestFileMb * MEGABYTE + 1 });
    expect(lineOf(lines, 'lock.names').result).toBe(PASS);
    expect(lineOf(lines, 'site.largest').result).toBe(FAIL);
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
    expect(lockcheckEnd(lines).text).toContain('1 other line(s) fail (site.largest)');
  });

  it('is refused where the whole is over the budget of the site', () => {
    const lines = folder({ 'index.html': PAGE, 'assets/index.js': FREE }, { 'assets/index.js': settings.totalMb * MEGABYTE + 1 });
    expect(lineOf(lines, 'site.total').result).toBe(FAIL);
    expect(lockcheckEnd(lines).ok).toBe(false);
  });
});

describe('the build a folder names', () => {
  it('reads the facts from a script made small and from one that was not', () => {
    expect(buildFacts(facts(`\`${SHA}\``, '!1'))).toEqual([{ commit: SHA, dirty: false }]);
    expect(buildFacts(facts(`"${SHA}"`, '!0'))).toEqual([{ commit: SHA, dirty: true }]);
    expect(buildFacts(facts('null', 'null'))).toEqual([{ commit: null, dirty: null }]);
    expect(buildFacts(`export const build = {"commit":"${SHA}","dirty":false,"configSha256":"${CONFIG}"};`)).toEqual([{ commit: SHA, dirty: false }]);
    expect(buildFacts(`const build = { commit: '${SHA}', dirty: true, configSha256: '${CONFIG}' };`)).toEqual([{ commit: SHA, dirty: true }]);
  });

  it('reads none from a script that only reads the facts, and none from a text without them', () => {
    expect(buildFacts('const r={commit:o.build.commit,commitDirty:o.build.dirty,config:o.build.configSha256??null};')).toEqual([]);
    expect(buildFacts(MOVES)).toEqual([]);
    expect(buildFacts('')).toEqual([]);
  });

  it('passes a folder whose script names a whole commit, built from unchanged files, and says the commit', () => {
    const lines = built(`\`${SHA}\``, '!1');
    expect(lineOf(lines, 'build.commit')).toMatchObject({ result: PASS });
    expect(lineOf(lines, 'build.commit').text).toContain(`assets/index.js names the commit ${SHA}`);
    expect(lineOf(lines, 'build.dirty')).toMatchObject({ result: PASS });
    expect(lineOf(lines, 'build.asked')).toBeUndefined();
    expect(lockcheckEnd(lines)).toMatchObject({ ok: true });
    expect(lockcheckEnd(lines).text).toContain('its script names one commit, built from unchanged files');
  });

  it('refuses a folder built with no .git: commit null and dirty null', () => {
    const lines = built('null', 'null');
    expect(lineOf(lines, 'build.commit').result).toBe(FAIL);
    expect(lineOf(lines, 'build.commit').text).toContain('assets/index.js names no commit (commit: null)');
    expect(lineOf(lines, 'build.dirty').result).toBe(UNKNOWN);
    expect(lineOf(lines, 'lock.names').result).toBe(PASS);
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
    expect(lockcheckEnd(lines).text).toContain('1 other line(s) fail (build.commit)');
    expect(lockcheckEnd(lines).text).toContain('could not be measured (build.dirty)');
  });

  it('refuses a folder none of whose scripts holds the facts at all', () => {
    const lines = folder({ 'index.html': PAGE, 'assets/index.js': MOVES });
    expect(lineOf(lines, 'build.commit').result).toBe(FAIL);
    expect(lineOf(lines, 'build.commit').text).toContain("no script of the page holds the build's facts");
    expect(lineOf(lines, 'build.dirty')).toBeUndefined();
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
  });

  it('does not count facts that lie in a file the page never loads', () => {
    const lines = folder({ 'index.html': PAGE, 'assets/index.js': MOVES, 'assets/stray.js': facts(`\`${SHA}\``, '!1') });
    expect(lineOf(lines, 'build.commit').result).toBe(FAIL);
    expect(lockcheckEnd(lines).ok).toBe(false);
  });

  it('finds the facts in a script the page imports, now or later', () => {
    const now = folder({ 'index.html': PAGE, 'assets/index.js': 'import"./facts.js";', 'assets/facts.js': facts(`\`${SHA}\``, '!1') });
    expect(lineOf(now, 'build.commit').text).toContain(`assets/facts.js names the commit ${SHA}`);
    const later = folder({ 'index.html': PAGE, 'assets/index.js': 'const f=()=>import("./facts.js");', 'assets/facts.js': facts(`\`${SHA}\``, '!1') });
    expect(lineOf(later, 'build.commit').result).toBe(PASS);
  });

  it('refuses a folder built from changed files: dirty true', () => {
    for (const dirty of ['!0', 'true']) {
      const lines = built(`\`${SHA}\``, dirty);
      expect(lineOf(lines, 'build.commit').result).toBe(PASS);
      expect(lineOf(lines, 'build.dirty').result).toBe(FAIL);
      expect(lineOf(lines, 'build.dirty').text).toContain('assets/index.js says dirty: true');
      expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
      expect(lockcheckEnd(lines).text).toContain('1 other line(s) fail (build.dirty)');
    }
  });

  it('refuses a folder that names another commit than the one asked for, and passes the one asked for, whole or short', () => {
    const other = built(`\`${SHA}\``, '!1', OTHER);
    expect(lineOf(other, 'build.commit').result).toBe(PASS);
    expect(lineOf(other, 'build.asked').result).toBe(FAIL);
    expect(lineOf(other, 'build.asked').text).toBe(`the folder names another commit: ${SHA}; the commit asked for is ${OTHER}`);
    expect(lockcheckEnd(other)).toMatchObject({ ok: false });
    expect(lockcheckEnd(other).text).toContain('1 other line(s) fail (build.asked)');
    for (const asked of [SHA, SHA.slice(0, 7), SHA.slice(0, 12)]) {
      const same = built(`\`${SHA}\``, '!1', asked);
      expect(lineOf(same, 'build.asked')).toMatchObject({ result: PASS });
      expect(lockcheckEnd(same)).toMatchObject({ ok: true });
      expect(lockcheckEnd(same).text).toContain('the one asked for');
    }
    // The first letters of another commit are no match, and neither is the end of the right one.
    expect(lineOf(built(`\`${SHA}\``, '!1', OTHER.slice(0, 7)), 'build.asked').result).toBe(FAIL);
    expect(lineOf(built(`\`${SHA}\``, '!1', SHA.slice(-7)), 'build.asked').result).toBe(FAIL);
  });

  it('refuses, a commit being asked for, a folder that names none', () => {
    const none = built('null', 'null', SHA);
    expect(lineOf(none, 'build.asked').result).toBe(FAIL);
    expect(lineOf(none, 'build.asked').text).toContain('the folder names none');
    const bare = folder({ 'index.html': PAGE, 'assets/index.js': MOVES }, {}, SHA);
    expect(lineOf(bare, 'build.asked').result).toBe(FAIL);
  });

  it('refuses a name that is no whole commit, and scripts that hold more than one build', () => {
    const short = built('`0123456`', '!1');
    expect(lineOf(short, 'build.commit').result).toBe(FAIL);
    expect(lineOf(short, 'build.commit').text).toContain('no whole name of a commit');
    const two = folder({ 'index.html': PAGE, 'assets/index.js': `import"./b.js";${facts(`\`${SHA}\``, '!1')}`, 'assets/b.js': facts(`\`${OTHER}\``, '!1') });
    expect(lineOf(two, 'build.commit').result).toBe(FAIL);
    expect(lineOf(two, 'build.commit').text).toContain('more than one build');
    expect(lockcheckEnd(two).ok).toBe(false);
  });

  it('gives the lines on the build by themselves, with no line on a commit asked for where none is asked', () => {
    const files = [{ path: 'index.html', bytes: 1 }, { path: 'assets/index.js', bytes: 1 }];
    const read = (path) => ({ 'index.html': PAGE, 'assets/index.js': FREE })[path];
    expect(buildLines({ files, read }).map((l) => [l.id, l.result])).toEqual([['build.commit', PASS], ['build.dirty', PASS]]);
    expect(buildLines({ files, read, commit: SHA }).map((l) => [l.id, l.result])).toEqual([['build.commit', PASS], ['build.dirty', PASS], ['build.asked', PASS]]);
  });
});

describe('the command on a folder on the disk', () => {
  const dir = rootPath('out', 'work', 'test-lockcheck');
  const put = (name, texts) => {
    for (const [path, text] of Object.entries(texts)) {
      const file = `${dir}/${name}/${path}`;
      mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
      writeFileSync(file, text);
    }
    return `${dir}/${name}`;
  };
  const run = (...args) => spawnSync(process.execPath, [rootPath('tools', 'lockcheck.mjs'), ...args], { cwd: rootPath(), encoding: 'utf8' });
  beforeAll(() => rmSync(dir, { recursive: true, force: true }));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('ends with 1 on a folder whose script names the lock, and names the file', () => {
    const refused = put('refused', { 'index.html': PAGE, 'assets/index.js': FREE, 'assets/interface.js': HELD });
    const done = run('--folder', refused);
    expect(done.status).toBe(1);
    expect(done.stdout).toContain('FAIL    lock.names: 1 of 3 file(s) name the mouse lock: assets/interface.js (pointerLockElement x1, pointerlockerror x2, requestPointerLock x1)');
    expect(done.stdout).toContain('lockcheck: REFUSED: the mouse lock is NAMED');
  });

  it('ends with 0 on the same folder without that script, and says its files and bytes', () => {
    const passed = put('passed', { 'index.html': PAGE, 'assets/index.js': FREE });
    const done = run('--folder', passed);
    expect(done.stdout).toContain('pass    lock.names: none of 2 file(s) names the mouse lock');
    expect(done.stdout).toContain(`the whole site: 2 files, ${PAGE.length + FREE.length} bytes`);
    expect(done.stdout).toContain('lockcheck: passed: no file names the mouse lock');
    expect(done.status).toBe(0);
  });

  it('finds the name in a file that is no text, and in a folder inside a folder', () => {
    const bytes = Buffer.concat([Buffer.from([0, 255, 254, 137, 1]), Buffer.from('xxPOINTERLOCKCHANGExx'), Buffer.from([0, 200])]);
    const deep = put('deep', { 'index.html': PAGE, 'assets/index.js': FREE });
    mkdirSync(`${deep}/a/b/c`, { recursive: true });
    writeFileSync(`${deep}/a/b/c/blob.bin`, bytes);
    const done = run(`--folder=${deep}`);
    expect(done.status).toBe(1);
    expect(done.stdout).toContain('a/b/c/blob.bin (xxPOINTERLOCKCHANGExx x1)');
  });

  it('ends with 1 and says why where no folder is named or the folder is none', () => {
    const none = run();
    expect(none.status).toBe(1);
    expect(none.stderr).toContain('no folder is named');
    const missing = run('--folder', `${dir}/not-there`);
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain('is no folder');
  });

  it('ends with 1 on a folder built with no .git, on one built from changed files, and on one with no facts', () => {
    const archive = run('--folder', put('archive', { 'index.html': PAGE, 'assets/index.js': `${MOVES}${facts('null', 'null')}` }));
    expect(archive.status).toBe(1);
    expect(archive.stdout).toContain('FAIL    build.commit: assets/index.js names no commit (commit: null)');
    expect(archive.stdout).toContain('UNKNOWN build.dirty: assets/index.js says dirty: null');
    expect(archive.stdout).toContain('pass    lock.names');
    expect(archive.stdout).toContain('lockcheck: REFUSED: no file names the mouse lock; 1 other line(s) fail (build.commit)');
    const dirty = run('--folder', put('dirty', { 'index.html': PAGE, 'assets/index.js': `${MOVES}${facts(`\`${SHA}\``, '!0')}` }));
    expect(dirty.status).toBe(1);
    expect(dirty.stdout).toContain('FAIL    build.dirty: assets/index.js says dirty: true');
    const bare = run('--folder', put('bare', { 'index.html': PAGE, 'assets/index.js': MOVES }));
    expect(bare.status).toBe(1);
    expect(bare.stdout).toContain("FAIL    build.commit: no script of the page holds the build's facts");
  });

  it('with --commit ends with 1 on a folder that names another commit and with 0 on the one asked for', () => {
    const clean = put('clean', { 'index.html': PAGE, 'assets/index.js': FREE });
    const other = run('--folder', clean, '--commit', OTHER);
    expect(other.status).toBe(1);
    expect(other.stdout).toContain(`FAIL    build.asked: the folder names another commit: ${SHA}; the commit asked for is ${OTHER}`);
    const whole = run('--folder', clean, '--commit', SHA);
    expect(whole.stdout).toContain(`pass    build.asked: the commit asked for, ${SHA}, is the one the folder names`);
    expect(whole.status).toBe(0);
    const short = run('--folder', clean, `--commit=${SHA.slice(0, 9).toUpperCase()}`);
    expect(short.stdout).toContain(`pass    build.asked: the commit asked for, ${SHA.slice(0, 9)}, is the one the folder names`);
    expect(short.status).toBe(0);
    const none = run('--folder', clean);
    expect(none.stdout).not.toContain('build.asked');
    expect(none.stdout).toContain(`pass    build.commit: assets/index.js names the commit ${SHA}`);
    expect(none.status).toBe(0);
  });

  it('ends with 1 and says why where --commit is given no name of a commit', () => {
    const clean = put('asked', { 'index.html': PAGE, 'assets/index.js': FREE });
    for (const args of [['--commit'], ['--commit', 'main'], ['--commit', '0123'], ['--commit', `${SHA}0`]]) {
      const done = run('--folder', clean, ...args);
      expect(done.status).toBe(1);
      expect(done.stderr).toContain('--commit takes the name of a commit');
      expect(done.stdout).toBe('');
    }
  });

  it('writes nothing into the folder it reads, and the script of npm names the tool', () => {
    const kept = put('kept', { 'index.html': PAGE, 'assets/index.js': FREE });
    run('--folder', kept);
    expect(readFileSync(`${kept}/index.html`, 'utf8')).toBe(PAGE);
    expect(spawnSync('find', [kept, '-type', 'f'], { encoding: 'utf8' }).stdout.trim().split('\n')).toHaveLength(2);
    expect(JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts.lockcheck).toBe('node tools/lockcheck.mjs');
  });
});
