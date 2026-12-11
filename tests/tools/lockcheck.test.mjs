// `npm run lockcheck`: a folder that names the mouse lock is refused and its files are named; a folder that
// names none and fits the budgets is passed. The measuring on folders held in memory, then the command itself
// on two small folders made under out/work/. Nothing is built and no address is opened.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { FAIL, MEGABYTE, PASS, UNKNOWN, hostcheckSettings } from '../../tools/lib/hostcheck-core.mjs';
import { folderLines, lockLines, lockNames, lockcheckEnd } from '../../tools/lib/lockcheck-core.mjs';

const settings = hostcheckSettings(readConfig());
const PAGE = '<script type="module" src="./assets/index.js"></script>';
const FREE = 'const held=false;addEventListener("mousemove",()=>{});';
const HELD = 'c.requestPointerLock();document.pointerLockElement===c;document.addEventListener("pointerlockerror",f);document.addEventListener("pointerlockerror",g);';
const lineOf = (lines, id) => lines.find((l) => l.id === id);
const folder = (texts, sizes = {}) => {
  const files = Object.keys(texts).map((path) => ({ path, bytes: sizes[path] ?? texts[path].length }));
  return folderLines({ settings, files, namesOf: (path) => lockNames(texts[path]), read: (path) => texts[path] });
};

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
    expect(lines.map((l) => l.id)).toEqual(['lock.names', 'site.total', 'site.limits', 'site.largest', 'site.firstLoad']);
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

  it('writes nothing into the folder it reads, and the script of npm names the tool', () => {
    const kept = put('kept', { 'index.html': PAGE, 'assets/index.js': FREE });
    run('--folder', kept);
    expect(readFileSync(`${kept}/index.html`, 'utf8')).toBe(PAGE);
    expect(spawnSync('find', [kept, '-type', 'f'], { encoding: 'utf8' }).stdout.trim().split('\n')).toHaveLength(2);
    expect(JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts.lockcheck).toBe('node tools/lockcheck.mjs');
  });
});
