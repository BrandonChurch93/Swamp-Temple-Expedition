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
// The one packed take that is read inside (the lead's order GC-REPLAY-1 of Dec 16, 2026): the groups at the end.
import { gzipSync } from 'node:zlib';
import { REPLAY, REPLAY_LIMIT_KEY, replayLimit, replayLine as replayLineOf } from '../../tools/lib/lockcheck-core.mjs';
// The most the take may unpack to is the config's number (the lead's ruling GC-REPLAY-2 of Dec 16, 2026,
// 11:42 AM MT): the cases hand in the limit the command reads from config/showcase.json of this tree, in bytes,
// wherever they name no other. The tool holds no number of its own: the group at the very end.
import { constants } from 'node:buffer';
import { cpSync } from 'node:fs';
const REPLAY_MAX_BYTES = replayLimit(readConfig());
const replayLine = (given) => replayLineOf({ limit: REPLAY_MAX_BYTES, ...given });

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

// 022: missing permission leaves the disk commands visibly skipped. No setup or command is started.
const canStart = process.env.REAL_COMMANDS_START === '1';
if (!canStart) console.info('Set REAL_COMMANDS_START=1 to run the lockcheck command tests.');
describe.skipIf(!canStart)('the command on a folder on the disk', () => {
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

// The take the working page plays, packed: the one packed file that is read inside. A small take file as the
// walk writes it (src/walk/play.ts, takeOf), packed here with node's own gzip; nothing of the real take is read.
const FORMAT = 'walk-take/1';
const takeFile = (change = {}, take = {}) => ({
  format: FORMAT, list: 'out/work/takes/whole.inputs.json',
  take: { preset: 'start', seed: 7, inputs: [{ tick: 0, move: [0, 0] }, { tick: 3, move: [0, 1] }], frames: 2, ...take },
  areas: [{ unit: 'landing', tick: 0 }],
  ...change,
});
const pack = (inside, options = { level: 9 }) => gzipSync(Buffer.isBuffer(inside) ? inside : Buffer.from(typeof inside === 'string' ? inside : JSON.stringify(inside)), options);
const GOOD = pack(takeFile());
const rawNames = (bytes) => lockNames(bytes.toString('latin1'));
/** A folder in memory whose files are bytes or texts; the reader of the packed take is handed in as the command hands it. */
const held = (texts, { format = FORMAT, reader = true, limit = REPLAY_MAX_BYTES } = {}) => {
  const files = Object.keys(texts).map((path) => ({ path, bytes: texts[path].length }));
  return folderLines({
    settings, files,
    namesOf: (path) => rawNames(Buffer.from(texts[path])),
    read: (path) => Buffer.from(texts[path]).toString('utf8'),
    replay: reader ? () => ({ bytes: Buffer.from(texts[REPLAY]), format, limit }) : undefined,
  });
};
const SITE = { 'index.html': PAGE, 'assets/index.js': FREE };

describe('the one packed take, read inside', () => {
  it('is one path, letter for letter', () => {
    expect(REPLAY).toBe('takes/whole.take.json.gz');
  });

  it('passes a small whole take and says what it counted', () => {
    const line = replayLine({ bytes: GOOD, format: FORMAT });
    const plain = JSON.stringify(takeFile()).length;
    expect(line).toMatchObject({ id: 'lock.replay', result: PASS, inside: [] });
    expect(line.text).toContain(`${REPLAY} read whole: ${GOOD.length} packed bytes, one gzip member (10 of header, ${GOOD.length - 18} packed, 8 of sum and length, 0 behind), sum and length right by zlib; ${plain} unpacked bytes, JSON in UTF-8`);
    expect(line.text).toContain('the take as the walk writes it ("walk-take/1"): preset start, seed 7, 2 input(s) from tick 0 to tick 3, 2 frame(s), 1 area(s)');
    expect(line.text).toContain('the mouse lock is named 0 time(s) in the unpacked bytes and 0 in the JSON written anew');
  });

  it('passes the folder that holds it, with its line, no line on packed files, and its packed bytes in the budgets', () => {
    const lines = held({ ...SITE, [REPLAY]: GOOD });
    expect(lines.map((l) => l.id)).toEqual(['lock.names', 'lock.replay', 'build.commit', 'build.dirty', 'site.total', 'site.limits', 'site.largest', 'site.firstLoad']);
    expect(lines.every((l) => l.result === PASS)).toBe(true);
    expect(lineOf(lines, 'lock.names').text).toContain(`none of 3 file(s) names the mouse lock (no "pointerlock" in any case of letters, in any file, read whole, and none inside ${REPLAY}, unpacked)`);
    expect(lineOf(lines, 'site.total').text).toContain(`3 files, ${PAGE.length + FREE.length + GOOD.length} bytes`);
    expect(lockcheckEnd(lines)).toMatchObject({ ok: true });
  });

  it('holds the packed bytes to the largest hosted file, whatever is inside', () => {
    const files = [{ path: 'index.html', bytes: PAGE.length }, { path: 'assets/index.js', bytes: FREE.length }, { path: REPLAY, bytes: settings.hostedFileMaxMb * MEGABYTE + 1 }];
    const texts = { ...SITE, [REPLAY]: GOOD };
    const lines = folderLines({ settings, files, namesOf: () => [], read: (path) => String(texts[path]), replay: () => ({ bytes: GOOD, format: FORMAT, limit: REPLAY_MAX_BYTES }) });
    expect(lineOf(lines, 'lock.replay').result).toBe(PASS);
    expect(lineOf(lines, 'site.largest')).toMatchObject({ result: FAIL });
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
  });

  it('passes no file by its name alone: without a reader of its bytes it stays unread', () => {
    const lines = held({ ...SITE, [REPLAY]: GOOD }, { reader: false });
    expect(lineOf(lines, 'lock.replay')).toBeUndefined();
    expect(lineOf(lines, 'lock.packed')).toMatchObject({ result: UNKNOWN });
    expect(lineOf(lines, 'lock.packed').text).toContain(`1 packed file(s) whose inside is not read: ${REPLAY}`);
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
  });

  it('reads no other packed file inside, though it holds the same whole take: another name, case or folder', () => {
    for (const path of ['takes/whole.take.json.GZ', 'Takes/whole.take.json.gz', 'takes/Whole.take.json.gz', 'whole.take.json.gz', 'a/takes/whole.take.json.gz', 'takes/other.take.json.gz', 'takes/whole.take.json.gz.gz', 'takes/whole.take.json.br']) {
      const lines = held({ ...SITE, [path]: GOOD });
      expect(lineOf(lines, 'lock.replay'), path).toBeUndefined();
      expect(lineOf(lines, 'lock.packed'), path).toMatchObject({ result: UNKNOWN });
      expect(lineOf(lines, 'lock.packed').text, path).toContain(path);
      expect(lockcheckEnd(lines).ok, path).toBe(false);
    }
  });

  it('refuses the folder where another packed file lies beside the whole take', () => {
    const lines = held({ ...SITE, [REPLAY]: GOOD, 'assets/index.js.gz': pack(FREE) });
    expect(lineOf(lines, 'lock.replay').result).toBe(PASS);
    expect(lineOf(lines, 'lock.packed')).toMatchObject({ result: UNKNOWN });
    expect(lineOf(lines, 'lock.packed').text).toContain('1 packed file(s) whose inside is not read: assets/index.js.gz');
    expect(lockcheckEnd(lines).text).toContain('could not be measured (lock.packed)');
  });

  it('finds a name that lies only inside the packed take, in any case of letters', () => {
    const hidden = pack(takeFile({}, { inputs: [{ tick: 0, note: 'c.ReQuEsTpOiNtErLoCk()' }] }));
    expect(rawNames(hidden)).toEqual([]);
    const lines = held({ ...SITE, [REPLAY]: hidden });
    expect(lineOf(lines, 'lock.names')).toMatchObject({ result: FAIL });
    expect(lineOf(lines, 'lock.names').text).toContain(`1 of 3 file(s) name the mouse lock: ${REPLAY}, unpacked (ReQuEsTpOiNtErLoCk x1); ${REPLAY}, its JSON written anew (ReQuEsTpOiNtErLoCk x1)`);
    expect(lineOf(lines, 'lock.replay').text).toContain('the mouse lock is named 1 time(s) in the unpacked bytes and 1 in the JSON written anew');
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
    expect(lockcheckEnd(lines).text).toContain('the mouse lock is NAMED');
  });

  it('finds a name inside whose letter is written as an escape of JSON', () => {
    const escaped = pack(JSON.stringify(takeFile({ list: 'exitPOINTERLOCK' })).replace('POINTERLOCK', 'POINTER\\u004cOCK'));
    const line = replayLine({ bytes: escaped, format: FORMAT });
    expect(line.result).toBe(PASS);
    expect(line.inside).toEqual([{ path: `${REPLAY}, its JSON written anew`, names: [{ name: 'exitPOINTERLOCK', times: 1 }] }]);
    expect(line.text).toContain('named 0 time(s) in the unpacked bytes and 1 in the JSON written anew');
    expect(lockcheckEnd(held({ ...SITE, [REPLAY]: escaped }))).toMatchObject({ ok: false });
  });

  it('names the file once where the packed bytes as they lie hold the name too, and names the script beside it', () => {
    const stored = pack(takeFile({ list: 'pointerLockElement' }), { level: 0 });
    expect(rawNames(stored)).toEqual([{ name: 'pointerLockElement', times: 1 }]);
    const lines = held({ ...SITE, 'assets/interface.js': HELD, [REPLAY]: stored });
    expect(lineOf(lines, 'lock.names').text).toContain(`2 of 4 file(s) name the mouse lock: assets/interface.js (pointerLockElement x1, pointerlockerror x2, requestPointerLock x1); ${REPLAY} (pointerLockElement x1); ${REPLAY}, unpacked (pointerLockElement x1); ${REPLAY}, its JSON written anew (pointerLockElement x1)`);
  });

  it('names a script that names the lock beside a whole take that names none', () => {
    const lines = held({ ...SITE, 'assets/interface.js': HELD, [REPLAY]: GOOD });
    expect(lineOf(lines, 'lock.replay').result).toBe(PASS);
    expect(lineOf(lines, 'lock.names').text).toContain('1 of 4 file(s) name the mouse lock: assets/interface.js (');
    expect(lineOf(lines, 'lock.names').text).not.toContain(REPLAY);
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
  });

  const refused = (bytes, words, options = {}) => {
    const line = replayLine({ bytes, format: FORMAT, ...options });
    expect(line, words).toMatchObject({ id: 'lock.replay', result: FAIL, inside: [] });
    expect(line.text).toContain(`${REPLAY} is not read whole, and no packed file passes unread: `);
    expect(line.text).toContain(words);
    const lines = held({ ...SITE, [REPLAY]: bytes });
    if (options.limit === undefined) expect(lineOf(lines, 'lock.replay'), words).toMatchObject({ result: FAIL });
    return line;
  };
  const flipped = (at) => { const bytes = Buffer.from(GOOD); bytes[at < 0 ? bytes.length + at : at] ^= 0x55; return bytes; };

  it('refuses a take that is cut off, in its packed bytes or in its sum and length', () => {
    refused(GOOD.subarray(0, GOOD.length - 20), 'it cannot be unpacked (unexpected end of file)');
    refused(GOOD.subarray(0, GOOD.length - 3), 'its end is cut off: 3 of the 8 bytes of its sum and length are missing');
    refused(GOOD.subarray(0, 12), 'it is no file packed with gzip');
    refused(Buffer.alloc(0), 'it is no file packed with gzip');
  });

  it('refuses a take whose bytes are changed: in the packed bytes, in the sum, in the length', () => {
    refused(flipped(20), 'no packed file passes unread: ');
    refused(flipped(-6), 'it cannot be unpacked (incorrect data check)');
    refused(flipped(-1), 'it cannot be unpacked (incorrect length check)');
  });

  it('refuses bytes behind the one member: one byte, more bytes, a second member, an empty member ahead', () => {
    refused(Buffer.concat([GOOD, Buffer.alloc(1)]), '1 byte(s) lie behind its one gzip member');
    refused(Buffer.concat([GOOD, Buffer.from('more')]), '4 byte(s) lie behind its one gzip member');
    refused(Buffer.concat([GOOD, GOOD]), `${GOOD.length} byte(s) lie behind its one gzip member`);
    refused(Buffer.concat([pack(''), GOOD]), `${GOOD.length} byte(s) lie behind its one gzip member`);
  });

  it('refuses a take packed twice, and a file of another kind under the name', () => {
    refused(pack(GOOD), 'unpacked byte(s) are no JSON in UTF-8');
    refused(Buffer.from(JSON.stringify(takeFile())), 'it is no file packed with gzip');
    refused(Buffer.concat([Buffer.from('PK\u0003\u0004'), Buffer.alloc(40)]), 'it is no file packed with gzip');
    const named = Buffer.from(GOOD); named[3] = 8;
    refused(named, 'its gzip header holds more than the plain ten bytes (flags 8)');
  });

  it('refuses what is no JSON, or no text', () => {
    refused(pack('{"format":"walk-take/1","take":'), 'unpacked byte(s) are no JSON in UTF-8');
    refused(pack(`${JSON.stringify(takeFile())}{}`), 'unpacked byte(s) are no JSON in UTF-8');
    refused(pack(Buffer.concat([Buffer.from('{"format":"'), Buffer.from([0xff, 0xfe]), Buffer.from('"}')])), 'unpacked byte(s) are no JSON in UTF-8');
  });

  it('refuses JSON that is no take file as the walk writes it', () => {
    refused(pack('[]'), 'it holds no object');
    refused(pack('{}'), 'it names no format');
    refused(pack(takeFile({ format: 'walk-report/1' })), 'its format is "walk-report/1"');
    refused(pack(takeFile({ take: undefined })), 'a take is an object');
    refused(pack(takeFile({}, { inputs: [] })), 'the take holds no inputs');
    refused(pack(takeFile({}, { inputs: [{ tick: 4 }, { tick: 2 }] })), 'input 1 is at tick 2, before the one ahead of it');
    refused(pack(takeFile({}, { inputs: [{ tick: 0 }, { tick: 1.5 }] })), 'input 1 has no tick number');
    refused(pack(takeFile({}, { frames: 0 })), 'frames is a whole number, 1 or more');
    refused(pack(takeFile({}, { frames: undefined })), 'the take names no count of frames');
    refused(pack(takeFile({ areas: [] })), 'areas is a list');
    refused(pack(takeFile({ script: 'x' })), 'the file inside holds what the walk does not write: script');
    refused(pack(takeFile({}, { run: 'x' })), 'the file inside holds what the walk does not write: take.run');
    refused(pack(takeFile({}, { preset: undefined })), 'the take inside names no preset');
    refused(pack(takeFile({}, { seed: undefined })), 'the seed of the take inside is no whole number from 0 to 4294967295');
    refused(pack(takeFile({}, { seed: 4294967296 })), 'the seed of the take inside is no whole number from 0 to 4294967295: 4294967296');
    expect(replayLine({ bytes: pack(takeFile({}, { seed: 4294967295 })), format: FORMAT }).result).toBe(PASS);
  });

  it('unpacks no more than its limit of bytes, and the limit is 64 MiB', () => {
    const plain = JSON.stringify(takeFile()).length;
    expect(REPLAY_MAX_BYTES).toBe(64 * 1024 * 1024);
    expect(replayLine({ bytes: GOOD, format: FORMAT, limit: plain }).result).toBe(PASS);
    refused(GOOD, `it unpacks to more than ${plain - 1} bytes`, { limit: plain - 1 });
  });

  it('is not measured, and the folder is refused, where the walk names no format or the bytes cannot be had', () => {
    for (const format of [null, undefined, '', 7]) {
      expect(replayLine({ bytes: GOOD, format })).toMatchObject({ result: UNKNOWN, inside: [] });
      const lines = held({ ...SITE, [REPLAY]: GOOD }, { format: format ?? null });
      expect(lineOf(lines, 'lock.replay')).toMatchObject({ result: UNKNOWN });
      expect(lockcheckEnd(lines).text).toContain('could not be measured (lock.replay)');
    }
    const files = [{ path: 'index.html', bytes: 1 }, { path: REPLAY, bytes: 1 }];
    const lines = lockLines({ files, namesOf: () => [], replay: () => { throw new Error('no such file'); } });
    expect(lineOf(lines, 'lock.replay')).toMatchObject({ result: UNKNOWN, text: `${REPLAY} could not be read (no such file)` });
    expect(lineOf(lines, 'lock.packed')).toBeUndefined();
    expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
  });
});

describe.skipIf(!canStart)('the command on a folder that holds the packed take', () => {
  const dir = rootPath('out', 'work', 'test-lockcheck-replay');
  const put = (name, files) => {
    for (const [path, bytes] of Object.entries(files)) {
      const file = `${dir}/${name}/${path}`;
      mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
      writeFileSync(file, bytes);
    }
    return `${dir}/${name}`;
  };
  const run = (...args) => spawnSync(process.execPath, [rootPath('tools', 'lockcheck.mjs'), ...args], { cwd: rootPath(), encoding: 'utf8' });
  beforeAll(() => rmSync(dir, { recursive: true, force: true }));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('ends with 0 on a small whole take beside the page, holds it to the format the walk itself names, and writes nothing', () => {
    const whole = put('whole', { ...SITE, [REPLAY]: GOOD });
    const done = run('--folder', whole);
    expect(done.stdout).toContain(`pass    lock.replay: ${REPLAY} read whole: ${GOOD.length} packed bytes, one gzip member (10 of header, ${GOOD.length - 18} packed, 8 of sum and length, 0 behind)`);
    expect(done.stdout).toContain('the take as the walk writes it ("walk-take/1"): preset start, seed 7, 2 input(s) from tick 0 to tick 3, 2 frame(s), 1 area(s)');
    expect(done.stdout).toContain(`the whole site: 3 files, ${PAGE.length + FREE.length + GOOD.length} bytes`);
    expect(done.stdout).not.toContain('lock.packed');
    expect(done.stdout).toContain('lockcheck: passed: no file names the mouse lock');
    expect(done.status).toBe(0);
    expect(readFileSync(`${whole}/${REPLAY}`).equals(GOOD)).toBe(true);
    expect(spawnSync('find', [whole, '-type', 'f'], { encoding: 'utf8' }).stdout.trim().split('\n')).toHaveLength(3);
    expect(readFileSync(rootPath('src', 'walk', 'play.ts'), 'utf8')).toContain(`export const TAKE_FORMAT = '${FORMAT}';`);
  });

  it('ends with 1 where a name lies only inside the packed take, and names where', () => {
    const hidden = pack(takeFile({ list: 'a.exitPointerLOCK()' }));
    expect(rawNames(hidden)).toEqual([]);
    const done = run('--folder', put('hidden', { ...SITE, [REPLAY]: hidden }));
    expect(done.status).toBe(1);
    expect(done.stdout).toContain(`FAIL    lock.names: 1 of 3 file(s) name the mouse lock: ${REPLAY}, unpacked (exitPointerLOCK x1)`);
    expect(done.stdout).toContain('lockcheck: REFUSED: the mouse lock is NAMED');
  });

  it('ends with 1 on a take with a byte behind it, on one cut off, and on one that is no take', () => {
    for (const [name, bytes, words] of [
      ['behind', Buffer.concat([GOOD, Buffer.alloc(1)]), '1 byte(s) lie behind its one gzip member'],
      ['cut', GOOD.subarray(0, GOOD.length - 20), 'it cannot be unpacked (unexpected end of file)'],
      ['other', pack({ format: FORMAT, notes: 'no take' }), 'a take is an object'],
    ]) {
      const done = run('--folder', put(name, { ...SITE, [REPLAY]: bytes }));
      expect(done.status, name).toBe(1);
      expect(done.stdout, name).toContain(`FAIL    lock.replay: ${REPLAY} is not read whole, and no packed file passes unread: `);
      expect(done.stdout, name).toContain(words);
      expect(done.stdout, name).toContain('lockcheck: REFUSED: no file names the mouse lock; 1 other line(s) fail (lock.replay)');
    }
  });

  it('ends with 1 on the same whole take under another name, and on another packed file beside the take', () => {
    const renamed = run('--folder', put('renamed', { ...SITE, 'takes/Whole.take.json.gz': GOOD }));
    expect(renamed.status).toBe(1);
    expect(renamed.stdout).toContain('UNKNOWN lock.packed: 1 packed file(s) whose inside is not read: takes/Whole.take.json.gz');
    expect(renamed.stdout).not.toContain('lock.replay');
    const beside = run('--folder', put('beside', { ...SITE, [REPLAY]: GOOD, 'assets/index.js.gz': pack(FREE) }));
    expect(beside.status).toBe(1);
    expect(beside.stdout).toContain(`pass    lock.replay: ${REPLAY} read whole`);
    expect(beside.stdout).toContain('UNKNOWN lock.packed: 1 packed file(s) whose inside is not read: assets/index.js.gz');
  });

  it('ends with 1 on a take that unpacks to more than 64 MiB, and unpacks no more', () => {
    const large = pack(Buffer.concat([Buffer.from(JSON.stringify(takeFile())), Buffer.alloc(REPLAY_MAX_BYTES, 0x20)]), { level: 1 });
    expect(large.length).toBeLessThan(MEGABYTE);
    const done = run('--folder', put('large', { ...SITE, [REPLAY]: large }));
    expect(done.status).toBe(1);
    expect(done.stdout).toContain(`FAIL    lock.replay: ${REPLAY} is not read whole, and no packed file passes unread: it unpacks to more than ${REPLAY_MAX_BYTES} bytes`);
  });
});

// The limit of the packed take is the config's (the lead's ruling GC-REPLAY-2 of Dec 16, 2026, 11:42 AM MT;
// addendum 005, rule 23): tools.lockcheck.replayUnpackedMaxMb, in MB. The tool holds no number of its own.
const withLimit = (mb) => ({ tools: { lockcheck: { replayUnpackedMaxMb: mb } } });
/** A whole take that unpacks to `bytes` bytes: the small take, then spaces, which JSON lets stand behind it. */
const takeOfBytes = (bytes) => {
  const text = Buffer.from(JSON.stringify(takeFile()));
  return pack(Buffer.concat([text, Buffer.alloc(bytes - text.length, 0x20)]), { level: 1 });
};

describe('the limit of the packed take, from the config', () => {
  it('is tools.lockcheck.replayUnpackedMaxMb of config/showcase.json: 64 MB, the build\'s starting number, with its unit and its reason', () => {
    const { lockcheck } = readConfig().tools;
    expect(REPLAY_LIMIT_KEY).toBe('tools.lockcheck.replayUnpackedMaxMb');
    expect(lockcheck.replayUnpackedMaxMb).toBe(64);
    expect(replayLimit(readConfig())).toBe(64 * 1024 * 1024);
    expect(REPLAY_MAX_BYTES).toBe(replayLimit(readConfig()));
    for (const words of ['The build\'s starting number', 'addendum 005, rule 23', 'in MB of 1,048,576 bytes', 'The reason for 64:', REPLAY]) expect(lockcheck.note, words).toContain(words);
    expect(replayLimit(withLimit(3))).toBe(3 * MEGABYTE);
  });

  it('stands as a number nowhere in the tool: neither file holds 64 or its bytes', () => {
    for (const file of [['tools', 'lockcheck.mjs'], ['tools', 'lib', 'lockcheck-core.mjs']]) expect(readFileSync(rootPath(...file), 'utf8'), file.join('/')).not.toMatch(/\b64\b|67108864|67,108,864/);
  });

  it('is no limit where the key is missing or holds no whole number of MB above zero', () => {
    for (const bad of [undefined, null, 0, -64, 1.5, '64', true, [64], { mb: 64 }, NaN, Infinity, 2 ** 53]) expect(replayLimit(withLimit(bad)), String(bad)).toBeNull();
    for (const config of [undefined, null, {}, { tools: {} }, { tools: { lockcheck: {} } }, { tools: { lockcheck: { replayUnpackedMaxMB: 64 } } }, { tools: { hostcheck: { replayUnpackedMaxMb: 64 } } }]) expect(replayLimit(config), JSON.stringify(config)).toBeNull();
  });

  it('reads no take without it: not measured, the folder refused, and no number is taken in its place', () => {
    for (const limit of [undefined, null, 0, -1, 1.5, '67108864', true, NaN, Infinity, constants.MAX_LENGTH + 1, replayLimit(withLimit('64'))]) {
      const line = replayLineOf({ bytes: GOOD, format: FORMAT, limit });
      expect(line, String(limit)).toMatchObject({ id: 'lock.replay', result: UNKNOWN, inside: [] });
      expect(line.text).toBe(`${REPLAY} is not read: config/showcase.json holds no whole number of MB above zero, that node can hold in one piece, in ${REPLAY_LIMIT_KEY}, so how far the take may be unpacked could not be measured`);
      const lines = held({ ...SITE, [REPLAY]: GOOD }, { limit: limit ?? null });
      expect(lineOf(lines, 'lock.replay'), String(limit)).toMatchObject({ result: UNKNOWN });
      expect(lockcheckEnd(lines)).toMatchObject({ ok: false });
      expect(lockcheckEnd(lines).text).toContain('could not be measured (lock.replay)');
    }
    expect(replayLineOf({ bytes: GOOD, format: FORMAT }).result).toBe(UNKNOWN);
    expect(replayLineOf({ bytes: GOOD, format: FORMAT, limit: REPLAY_MAX_BYTES }).result).toBe(PASS);
  });

  it('holds a take to it to the byte, and says the limit it read', () => {
    const limit = replayLimit(withLimit(1));
    const line = replayLineOf({ bytes: takeOfBytes(limit), format: FORMAT, limit });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain(`${limit} unpacked bytes, JSON in UTF-8 (of ${limit} it may unpack to, ${REPLAY_LIMIT_KEY})`);
    const over = replayLineOf({ bytes: takeOfBytes(limit + 1), format: FORMAT, limit });
    expect(over).toMatchObject({ result: FAIL, inside: [] });
    expect(over.text).toContain(`it unpacks to more than ${limit} bytes`);
    expect(replayLineOf({ bytes: takeOfBytes(limit + 1), format: FORMAT, limit: replayLimit(withLimit(2)) }).result).toBe(PASS);
  });

  it('leaves a folder that holds no packed take, or only another packed file, as it was', () => {
    const other = { ...SITE, 'takes/other.take.json.gz': GOOD };
    for (const limit of [null, 0, 1]) {
      expect(held(SITE, { limit })).toEqual(held(SITE));
      expect(held(other, { limit })).toEqual(held(other));
    }
    expect(held(SITE, { limit: null }).map((l) => l.id)).toEqual(['lock.names', 'build.commit', 'build.dirty', 'site.total', 'site.limits', 'site.largest', 'site.firstLoad']);
    expect(lockcheckEnd(held(SITE, { limit: null }))).toMatchObject({ ok: true });
    expect(lineOf(held(other, { limit: null }), 'lock.packed')).toMatchObject({ result: UNKNOWN });
    expect(lineOf(held(other, { limit: null }), 'lock.replay')).toBeUndefined();
  });
});

describe.skipIf(!canStart)('the command reads the limit from the config of the tree it stands in', () => {
  const dir = rootPath('out', 'work', 'test-lockcheck-limit');
  const tree = `${dir}/tree`;
  const put = (name, files) => {
    for (const [path, bytes] of Object.entries(files)) {
      const file = `${dir}/${name}/${path}`;
      mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
      writeFileSync(file, bytes);
    }
    return `${dir}/${name}`;
  };
  /** The command of this tree, on a folder. */
  const own = (folder) => spawnSync(process.execPath, [rootPath('tools', 'lockcheck.mjs'), '--folder', folder], { cwd: rootPath(), encoding: 'utf8' });
  /** The command of a copy of the tool, on a folder, with `change` made to the copy's config: this tree's files stay as they are. */
  const copy = (change, folder) => {
    const config = readConfig();
    change(config);
    writeFileSync(`${tree}/config/showcase.json`, JSON.stringify(config));
    return spawnSync(process.execPath, [`${tree}/tools/lockcheck.mjs`, '--folder', folder], { cwd: tree, encoding: 'utf8' });
  };
  beforeAll(() => {
    rmSync(dir, { recursive: true, force: true });
    for (const path of [['tools', 'lockcheck.mjs'], ['tools', 'lib'], ['src', 'walk', 'play.ts']]) cpSync(rootPath(...path), `${tree}/${path.join('/')}`, { recursive: true });
    mkdirSync(`${tree}/config`, { recursive: true });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('passes a take of over 1 MB at the 64 of this tree, refuses it at 1, passes it at 2, and reads no config that lies in the folder', () => {
    const bytes = MEGABYTE + 1;
    const folder = put('over-one', { ...SITE, [REPLAY]: takeOfBytes(bytes), 'config/showcase.json': JSON.stringify(withLimit(1)) });
    const here = own(folder);
    expect(here.stdout).toContain(`${bytes} unpacked bytes, JSON in UTF-8 (of ${REPLAY_MAX_BYTES} it may unpack to, ${REPLAY_LIMIT_KEY})`);
    expect(here.status).toBe(0);
    const same = copy(() => {}, folder);
    expect(same.stdout).toBe(here.stdout);
    expect(same.status).toBe(0);
    const one = copy((config) => { config.tools.lockcheck.replayUnpackedMaxMb = 1; }, folder);
    expect(one.stdout).toContain(`FAIL    lock.replay: ${REPLAY} is not read whole, and no packed file passes unread: it unpacks to more than ${MEGABYTE} bytes`);
    expect(one.status).toBe(1);
    const two = copy((config) => { config.tools.lockcheck.replayUnpackedMaxMb = 2; }, folder);
    expect(two.stdout).toContain(`${bytes} unpacked bytes, JSON in UTF-8 (of ${2 * MEGABYTE} it may unpack to, ${REPLAY_LIMIT_KEY})`);
    expect(two.status).toBe(0);
  });

  it('ends with 1, not measured, where the key is missing or wrong and the folder holds the packed take; a folder with none ends as before', () => {
    const whole = put('whole', { ...SITE, [REPLAY]: GOOD });
    const plain = put('plain', SITE);
    const before = own(plain);
    expect(before.status).toBe(0);
    expect(own(whole).status).toBe(0);
    for (const [name, change] of [
      ['no group', (config) => { delete config.tools.lockcheck; }],
      ['no key', (config) => { delete config.tools.lockcheck.replayUnpackedMaxMb; }],
      ['zero', (config) => { config.tools.lockcheck.replayUnpackedMaxMb = 0; }],
      ['words', (config) => { config.tools.lockcheck.replayUnpackedMaxMb = '64'; }],
    ]) {
      const done = copy(change, whole);
      expect(done.stdout, name).toContain(`UNKNOWN lock.replay: ${REPLAY} is not read: config/showcase.json holds no whole number of MB above zero, that node can hold in one piece, in ${REPLAY_LIMIT_KEY}`);
      expect(done.stdout, name).toContain('lockcheck: REFUSED: no file names the mouse lock; 1 line(s) could not be measured (lock.replay)');
      expect(done.stdout, name).not.toContain('pass    lock.replay');
      expect(done.status, name).toBe(1);
      const none = copy(change, plain);
      expect(none.stdout, name).toBe(before.stdout);
      expect(none.status, name).toBe(0);
    }
  });
});
