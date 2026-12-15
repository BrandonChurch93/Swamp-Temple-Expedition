// The looked-at list of the search for a key, a token or a password (tools/secrets-looked-at.json; the lead's ruling
// GC-3 of Dec 14, 2026, point 8): finds a person has looked at and ruled on, named with no letter of any of them.
// A find of a file is on the list by the file's blob id, its row and its kind; a find of a built folder by its
// source (the package, the lock's version, the file within it, that file's checksum), and only where the same piece
// stands in that source file. Every run counts apart the finds on the list and the finds not on it; a find not on
// it keeps the run red; an entry that matches nothing any longer is named.
// Every string searched for here is MADE at run time, by a seeded maker: no row of this file holds anything that has
// the shape of a key. The last tests hold that of this file and of the list itself.
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { KIND_NAMES, LOOKED_AT_FILE, builtSource, findsHeld, findsIn, heldAgainstList, lookedAtList, secretsEnd } from '../../tools/lib/secrets-core.mjs';

const maker = (seed) => {
  let state = seed;
  const next = () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
  return (letters, length) => Array.from({ length }, () => letters[Math.floor(next() * letters.length)]).join('');
};
const SMALL = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const BASE62 = SMALL.toUpperCase() + SMALL + DIGITS;
const HEX = `${DIGITS}abcdef`;
const make = maker(20261215);
const random = () => make(BASE62, 48);
const RANDOM_KIND = 'long random string';
const KEY_KIND = 'key that begins sk_';
const piecesOf = (thing, length = 8) => Array.from({ length: Math.max(1, thing.length - length + 1) }, (_, i) => thing.slice(i, i + length));
const sha256 = (data) => createHash('sha256').update(data).digest('hex');

const SAID = { readBy: 'a builder', how: 'by shape, masked', ruledBy: 'the lead', when: 'Dec 14, 2026, 3:57 PM MT', why: 'It is no key.' };
const blobA = make(HEX, 40);
const blobB = make(HEX, 40);
const ofHistory = (over = {}) => ({ blob: blobA, row: 3, kind: RANDOM_KIND, ...SAID, ...over });
const ofBuilt = (over = {}) => ({ package: 'decoder', version: '1.2.3', file: 'lib/code.js', sha256: make(HEX, 64), row: 2, kind: RANDOM_KIND, ...SAID, ...over });
const listOf = ({ history = [], built = [] }) => lookedAtList(JSON.stringify({ history, built }));

describe('a find held against a text the caller knows: which holds it, never what it is', () => {
  const one = random(); const two = random();
  const text = `a row of words\nconst a = "${one}"; const b = "${two}";\n`;

  it('names the sources of the find\'s own kind that hold the piece whole', () => {
    const sources = [
      { key: 'first', kind: RANDOM_KIND, text: `x = '${one}'` },
      { key: 'both', kind: RANDOM_KIND, text: `${two} and ${one}` },
      { key: 'neither', kind: RANDOM_KIND, text: `x = '${random()}'` },
    ];
    expect(findsHeld(text, sources)).toEqual([
      { row: 2, kind: RANDOM_KIND, heldBy: ['first', 'both'] },
      { row: 2, kind: RANDOM_KIND, heldBy: ['both'] },
    ]);
  });

  it('a source that lacks one letter of the piece, at either end or within, does not hold it', () => {
    const lacks = [one.slice(1), one.slice(0, -1), `${one.slice(0, 20)}${one.slice(21)}`, `${one.slice(0, 20)} ${one.slice(20)}`];
    for (const source of lacks) expect(findsHeld(`v = "${one}"`, [{ key: 1, kind: RANDOM_KIND, text: `v = "${source}"` }])).toEqual([{ row: 1, kind: RANDOM_KIND, heldBy: [] }]);
    expect(findsHeld(`v = "${one}"`, [{ key: 1, kind: RANDOM_KIND, text: `v="${one}"` }])).toEqual([{ row: 1, kind: RANDOM_KIND, heldBy: [1] }]);
  });

  it('a source of another kind does not hold it, nor one with no text; with no source every find is held by none', () => {
    expect(findsHeld(text, [{ key: 1, kind: KEY_KIND, text }, { key: 2, kind: RANDOM_KIND, text: null }]).map((f) => f.heldBy)).toEqual([[], []]);
    expect(findsHeld(text).map((f) => f.heldBy)).toEqual([[], []]);
  });

  it('gives the same finds as the plain reading, and no letter of a piece', () => {
    const sources = [{ key: 7, kind: RANDOM_KIND, text }];
    const got = findsHeld(text, sources);
    expect(got.map(({ row, kind }) => ({ row, kind }))).toEqual(findsIn(text));
    for (const find of got) expect(Object.keys(find).sort()).toEqual(['heldBy', 'kind', 'row']);
    for (const piece of [...piecesOf(one), ...piecesOf(two)]) expect(JSON.stringify(got)).not.toContain(piece);
  });
});

describe('the list as it is read', () => {
  it('no file is a list with no entry and no fault; a text that is no JSON, or no object, is a fault', () => {
    expect(lookedAtList(null)).toEqual({ history: [], built: [], faults: [] });
    expect(lookedAtList('{ not json').faults).toEqual([`${LOOKED_AT_FILE} cannot be read as JSON`]);
    expect(lookedAtList('[]').faults).toEqual([`${LOOKED_AT_FILE} holds no object`]);
    expect(lookedAtList('{"history": {}}').faults).toEqual([`${LOOKED_AT_FILE}: \`history\` is no list`]);
  });

  it('an entry of the history: the blob id whole, the row, the kind, who read it and how, who ruled, when, and why', () => {
    const got = listOf({ history: [ofHistory()] });
    expect(got.faults).toEqual([]);
    expect(got.history).toEqual([{ ...ofHistory(), at: 0, name: `history entry 1 (blob ${blobA}, row 3, ${RANDOM_KIND})` }]);
    const wrong = [
      [{ blob: blobA.slice(0, 39) }, 'does not name its file by a whole blob id (40 hex digits)'],
      [{ blob: blobA.slice(0, 9) }, 'does not name its file by a whole blob id (40 hex digits)'],
      [{ blob: blobA.toUpperCase() === blobA ? `${blobA.slice(0, 39)}G` : blobA.toUpperCase() }, 'does not name its file by a whole blob id (40 hex digits)'],
      [{ row: 0 }, 'names no row'], [{ row: 2.5 }, 'names no row'], [{ row: '3' }, 'names no row'],
      [{ kind: 'a thing' }, 'names no kind this search knows'],
      [{ readBy: '' }, 'does not say readBy'], [{ how: undefined }, 'does not say how'], [{ ruledBy: ' ' }, 'does not say ruledBy'], [{ when: 5 }, 'does not say when'], [{ why: null }, 'does not say why'],
    ];
    for (const [over, words] of wrong) {
      const bad = listOf({ history: [ofHistory(), ofHistory(over)] });
      expect(bad.history.length, words).toBe(1);
      expect(bad.faults.length, words).toBe(1);
      expect(bad.faults[0], words).toContain('history entry 2 (');
      expect(bad.faults[0], words).toContain(words);
    }
  });

  it('an entry of a built folder: the package, its version, the file within it, that file\'s checksum, the row, the kind', () => {
    const entry = ofBuilt();
    const got = listOf({ built: [entry] });
    expect(got.faults).toEqual([]);
    expect(got.built).toEqual([{ ...entry, at: 0, name: `built entry 1 (decoder 1.2.3, lib/code.js, row 2, ${RANDOM_KIND})` }]);
    const wrong = [
      [{ package: '' }, 'does not name its package, the version and the file within it'], [{ version: undefined }, 'does not name its package, the version and the file within it'], [{ file: null }, 'does not name its package, the version and the file within it'],
      [{ file: '../other/code.js' }, 'names a file outside its package'], [{ file: 'lib/../../x.js' }, 'names a file outside its package'], [{ file: '/etc/x' }, 'names a file outside its package'], [{ package: '../decoder' }, 'names a file outside its package'],
      [{ sha256: entry.sha256.slice(0, 63) }, 'does not name its source file by a sha256'], [{ sha256: undefined }, 'does not name its source file by a sha256'],
      [{ row: 0 }, 'names no row'], [{ kind: 'a thing' }, 'names no kind this search knows'], [{ why: '' }, 'does not say why'],
    ];
    for (const [over, words] of wrong) {
      const bad = listOf({ built: [ofBuilt(over)] });
      expect(bad.built, words).toEqual([]);
      expect(bad.faults.length, words).toBe(1);
      expect(bad.faults[0], words).toContain(words);
    }
  });

  it('no entry holds a letter of a find: an entry that holds a thing of a find\'s shape is a fault, told by its kind alone, and lets nothing through', () => {
    const thing = random();
    for (const part of ['history', 'built']) {
      const base = part === 'history' ? ofHistory() : ofBuilt();
      const got = listOf({ [part]: [{ ...base, why: `it reads ${thing}` }] });
      expect(got[part]).toEqual([]);
      expect(got.faults.length).toBe(1);
      expect(got.faults[0]).toContain(`holds a string with the shape of a find itself (1 ${RANDOM_KIND}): no entry holds a letter of a find`);
      for (const piece of piecesOf(thing)) expect(got.faults[0]).not.toContain(piece);
    }
  });
});

describe('the source of a built entry, as this machine holds it', () => {
  const text = `// a decoder\nconst wasm = "${random()}";\nexport default wasm;\n`;
  const entry = { ...ofBuilt({ sha256: sha256(text) }), at: 0 };
  const held = { entry, lockVersion: '1.2.3', sha256: sha256(text), text };

  it('the lock\'s version and the file\'s checksum are the entry\'s: the entry\'s row of the file is what a find is held against', () => {
    expect(builtSource(held)).toEqual({ text: text.split('\n')[1] });
    expect(builtSource({ ...held, entry: { ...entry, row: 1 } })).toEqual({ text: '// a decoder' });
  });

  it('another version in the lock, or none; no such file; another checksum; no such row: a fault, and no text', () => {
    expect(builtSource({ ...held, lockVersion: '1.2.4' })).toEqual({ fault: 'the lock file holds decoder 1.2.4, and the entry names 1.2.3' });
    expect(builtSource({ ...held, lockVersion: null })).toEqual({ fault: 'the lock file holds decoder not at all, and the entry names 1.2.3' });
    expect(builtSource({ ...held, sha256: null, text: null })).toEqual({ fault: 'no file lib/code.js of decoder can be read on this machine' });
    expect(builtSource({ ...held, sha256: sha256(`${text} `) })).toEqual({ fault: 'lib/code.js of decoder does not have the entry\'s sha256' });
    expect(builtSource({ ...held, entry: { ...entry, row: 5 } })).toEqual({ fault: 'lib/code.js of decoder has no row 5' });
    expect(builtSource({ ...held, entry: { ...entry, row: 4 } })).toEqual({ text: '' });
  });
});

describe('the finds held against the list', () => {
  const find = (over = {}) => ({ where: 'history, a file', row: 3, kind: RANDOM_KIND, blob: blobA, ...over });
  const all = { history: true, built: true };

  it('a find of a file is on the list by the file\'s blob, its row and its kind, all three', () => {
    const list = listOf({ history: [ofHistory()] });
    expect(heldAgainstList({ finds: [find()], list, searched: all }).finds[0].listed).toBe(`history entry 1 (blob ${blobA}, row 3, ${RANDOM_KIND})`);
    for (const over of [{ blob: blobB }, { row: 4 }, { row: 2 }, { kind: KEY_KIND }, { blob: undefined }]) {
      const got = heldAgainstList({ finds: [find(over)], list, searched: all });
      expect(got.finds[0].listed, JSON.stringify(over)).toBe(null);
      expect([got.on.length, got.off.length, got.idle.length]).toEqual([0, 1, 1]);
    }
  });

  it('one entry stands for one find: two finds of one kind in one row need two entries', () => {
    const two = [find(), find()];
    const one = heldAgainstList({ finds: two, list: listOf({ history: [ofHistory()] }), searched: all });
    expect(one.finds.map((f) => f.listed !== null)).toEqual([true, false]);
    expect([one.on.length, one.off.length]).toEqual([1, 1]);
    const both = heldAgainstList({ finds: two, list: listOf({ history: [ofHistory(), ofHistory()] }), searched: all });
    expect([both.on.length, both.off.length, both.idle.length]).toEqual([2, 0, 0]);
    expect(both.finds.map((f) => f.listed)).toEqual([`history entry 1 (blob ${blobA}, row 3, ${RANDOM_KIND})`, `history entry 2 (blob ${blobA}, row 3, ${RANDOM_KIND})`]);
  });

  it('a find of a built folder is on the list only by a built entry whose source holds its piece, of its own kind', () => {
    const list = listOf({ built: [ofBuilt(), ofBuilt({ row: 9 }), ofBuilt({ kind: KEY_KIND })] });
    const built = (over = {}) => ({ where: 'site/app.js', row: 1, kind: RANDOM_KIND, heldBy: [1], ...over });
    const got = heldAgainstList({ finds: [built(), built(), built({ heldBy: [] }), built({ heldBy: [2] }), built({ heldBy: undefined })], list, searched: all });
    expect(got.finds.map((f) => f.listed)).toEqual([`built entry 2 (decoder 1.2.3, lib/code.js, row 9, ${RANDOM_KIND})`, null, null, null, null]);
    expect(got.idle).toEqual([`built entry 1 (decoder 1.2.3, lib/code.js, row 2, ${RANDOM_KIND})`, `built entry 3 (decoder 1.2.3, lib/code.js, row 2, ${KEY_KIND})`]);
    // an entry of the history never lets a built find through, nor a built entry a find of a file
    const mixed = listOf({ history: [ofHistory({ row: 1 })], built: [ofBuilt()] });
    expect(heldAgainstList({ finds: [built({ heldBy: [] }), find({ heldBy: undefined })], list: mixed, searched: all }).on).toEqual([]);
  });

  it('a built entry whose source could not be held lets nothing through and is named with why', () => {
    const list = listOf({ built: [ofBuilt()] });
    const got = heldAgainstList({ finds: [{ where: 'site/app.js', row: 1, kind: RANDOM_KIND, heldBy: [0] }], list, searched: all, broken: [{ at: 0, fault: 'the lock file holds decoder 2.0.0, and the entry names 1.2.3' }] });
    expect(got.on).toEqual([]);
    expect(got.off.length).toBe(1);
    expect(got.idle).toEqual([]);
    expect(got.broken).toEqual([`built entry 1 (decoder 1.2.3, lib/code.js, row 2, ${RANDOM_KIND}): the lock file holds decoder 2.0.0, and the entry names 1.2.3`]);
  });

  it('an entry that matches nothing is named where its part was searched, and counted as not held where it was not', () => {
    const list = listOf({ history: [ofHistory(), ofHistory({ blob: blobB })], built: [ofBuilt()] });
    const finds = [find()];
    const names = { h2: `history entry 2 (blob ${blobB}, row 3, ${RANDOM_KIND})`, b1: `built entry 1 (decoder 1.2.3, lib/code.js, row 2, ${RANDOM_KIND})` };
    expect(heldAgainstList({ finds, list, searched: all })).toMatchObject({ idle: [names.h2, names.b1], notHeld: 0 });
    expect(heldAgainstList({ finds, list, searched: { history: true, built: false } })).toMatchObject({ idle: [names.h2], notHeld: 1 });
    expect(heldAgainstList({ finds, list, searched: { history: false, built: true } })).toMatchObject({ idle: [names.b1], notHeld: 1 });
    expect(heldAgainstList({ finds, list, searched: {} })).toMatchObject({ idle: [], notHeld: 2 });
    expect(heldAgainstList({ finds, list })).toMatchObject({ idle: [], notHeld: 2 });
    expect(heldAgainstList({ finds, list, searched: { history: true }, broken: [{ at: 0, fault: 'x' }] })).toMatchObject({ idle: [names.h2], notHeld: 1, broken: [] });
  });
});

describe('how the command ends with the list', () => {
  const parts = [{ name: 'tracked files', read: 5, notText: 0, tooLarge: 0, unread: 0 }];
  const on = { kind: RANDOM_KIND, listed: 'history entry 1' };
  const off = { kind: KEY_KIND, listed: null };
  const held = (over) => ({ on: [], off: [], idle: [], broken: [], notHeld: 0, ...over });

  it('finds on the list alone: green, and counted', () => {
    const got = secretsEnd({ finds: [on, on], parts, held: held({ on: [on, on] }) });
    expect(got.green).toBe(true);
    expect(got.text).toBe(`green: no find that is not on the looked-at list; 2 find(s) on the looked-at list (${LOOKED_AT_FILE}): 2 ${RANDOM_KIND}. tracked files: 5 read`);
  });

  it('a find not on the list keeps the run red, whatever is on it; the two are counted apart, each by kind', () => {
    const got = secretsEnd({ finds: [on, off], parts, held: held({ on: [on], off: [off] }) });
    expect(got.green).toBe(false);
    expect(got.text).toBe(`NOT green: 1 find(s) not on the looked-at list: 1 ${KEY_KIND}; 1 find(s) on the looked-at list (${LOOKED_AT_FILE}): 1 ${RANDOM_KIND}. tracked files: 5 read`);
  });

  it('with nothing on the list the words are the old ones; with no list handed in every find counts as not on it', () => {
    expect(secretsEnd({ finds: [off], parts, held: held({ off: [off] }) }).text).toBe(`NOT green: 1 find(s): 1 ${KEY_KIND}. tracked files: 5 read`);
    expect(secretsEnd({ finds: [on], parts })).toEqual({ green: false, text: `NOT green: 1 find(s): 1 ${RANDOM_KIND}. tracked files: 5 read` });
    expect(secretsEnd({ finds: [], parts, held: held({}) }).text).toBe('green: nothing found that has the shape of a key, a token or a password. tracked files: 5 read');
  });

  it('an entry that matched nothing, one that could not be held and one not held are said, and do not turn the run', () => {
    const got = secretsEnd({ finds: [on], parts, held: held({ on: [on], idle: ['a'], broken: ['b', 'c'], notHeld: 3 }) });
    expect(got.green).toBe(true);
    expect(got.text).toContain('; 1 entry of the list matched no find any longer; 2 built entries of the list could not be held against the source; 3 entries of the list not held against a search of their own part (the history, a built folder), which was not asked.');
  });

  it('a fault of the list itself keeps the run red; a file that could not be read does too', () => {
    const faulty = secretsEnd({ finds: [on], parts, held: held({ on: [on] }), listFaults: ['history entry 2 names no row'] });
    expect(faulty.green).toBe(false);
    expect(faulty.text).toContain('NOT green: no find that is not on the looked-at list; 1 find(s) on the looked-at list');
    expect(faulty.text).toContain('; 1 fault(s) of the looked-at list.');
    const unread = secretsEnd({ finds: [on], parts: [{ ...parts[0], unread: 1 }], held: held({ on: [on] }) });
    expect(unread.green).toBe(false);
    expect(unread.text).toContain('NOT green: 1 file(s) could not be read; no find that is not on the looked-at list');
  });
});

describe('the command with a list, on a made-up tree with its own store, in a folder outside this tree', () => {
  const root = mkdtempSync(join(tmpdir(), 'secrets-list-test-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ['tools/secrets.mjs', 'tools/lib/secrets-core.mjs', 'tools/lib/config.mjs', 'tools/lib/record.mjs']) cpSync(rootPath(file), join(root, file), { recursive: true });
  const git = (...args) => {
    const got = spawnSync('git', ['-c', 'user.name=A Builder', '-c', 'user.email=builder@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf8' });
    if (got.status !== 0) throw new Error(`git ${args[0]}: ${got.stderr}`);
    return got.stdout.trim();
  };
  const put = (path, data) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), data); };
  const run = (...flags) => spawnSync(process.execPath, [join(root, 'tools', 'secrets.mjs'), ...flags], { cwd: root, encoding: 'utf8' });
  const record = () => JSON.parse(readFileSync(join(root, 'out/work/secrets/record.json'), 'utf8'));
  const putList = (list) => put(LOOKED_AT_FILE, typeof list === 'string' ? list : JSON.stringify(list));

  // commit one holds one made-up thing in a.txt, row 3, and two in one row of b.txt, row 2; commit two takes them out
  const a = random(); const b1 = random(); const b2 = random(); const other = random(); const ofSource = random(); const stray = random();
  const textA = `the plan\nrow two\nvalue = "${a}"\n`;
  git('init', '-q', '-b', 'main');
  put('.gitignore', 'out/\ntools/\nsite/\nnode_modules/\n');
  put('notes/a.txt', textA);
  put('notes/b.txt', `row one\nleft = "${b1}" right = "${b2}"\n`);
  put('src/main.ts', 'export const world = 1;\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'the first landing');
  const first = git('rev-parse', 'HEAD');
  const blobOfA = git('rev-parse', 'HEAD:notes/a.txt');
  const blobOfB = git('rev-parse', 'HEAD:notes/b.txt');
  put('notes/a.txt', 'the plan\nrow two\n');
  put('notes/b.txt', 'row one\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'the values are out');
  const everyPiece = [a, b1, b2, other, ofSource, stray].flatMap((thing) => piecesOf(thing));
  const holdsNoThing = (got) => { for (const piece of everyPiece) { expect(got.stdout).not.toContain(piece); expect(got.stderr).not.toContain(piece); expect(JSON.stringify(record())).not.toContain(piece); } };
  const entryA = { blob: blobOfA, row: 3, kind: RANDOM_KIND, ...SAID };
  const entryB = { blob: blobOfB, row: 2, kind: RANDOM_KIND, ...SAID };
  const whereA = `history, notes/a.txt (blob ${blobOfA}, first in commit ${first})`;
  const whereB = `history, notes/b.txt (blob ${blobOfB}, first in commit ${first})`;
  const END_READ = 'tracked files: 4 read; files of the history (6 in all the commits the store holds, 4 of them the tracked files already searched): 2 read; commit messages: 2 read';

  it('no list: the three finds of the history keep the run red, as before', () => {
    const got = run('--history');
    expect(got.status).toBe(1);
    expect(got.stdout.trim().split('\n').sort()).toEqual([`${whereA}:3: ${RANDOM_KIND}`, `${whereB}:2: ${RANDOM_KIND}`, `${whereB}:2: ${RANDOM_KIND}`, `secrets: NOT green: 3 find(s): 3 ${RANDOM_KIND}. ${END_READ}`].sort());
  });

  it('a list that names two of the three: two on it, one not on it, each named; the run stays red', () => {
    putList({ history: [entryA, entryB] });
    const got = run('--history');
    expect(got.status).toBe(1);
    const rows = got.stdout.trim().split('\n');
    expect(rows.slice(0, 3).sort()).toEqual([
      `${whereA}:3: ${RANDOM_KIND} (on the looked-at list: history entry 1 (blob ${blobOfA}, row 3, ${RANDOM_KIND}))`,
      `${whereB}:2: ${RANDOM_KIND} (on the looked-at list: history entry 2 (blob ${blobOfB}, row 2, ${RANDOM_KIND}))`,
      `${whereB}:2: ${RANDOM_KIND}`,
    ].sort());
    expect(rows[3]).toBe(`secrets: NOT green: 1 find(s) not on the looked-at list: 1 ${RANDOM_KIND}; 2 find(s) on the looked-at list (${LOOKED_AT_FILE}): 2 ${RANDOM_KIND}. ${END_READ}`);
    expect(record().lookedAt).toMatchObject({ file: LOOKED_AT_FILE, entries: { history: 2, built: 0 }, on: 2, notOn: 1, idle: [], faults: [] });
    expect(record().finds.map((f) => f.listed !== null).sort()).toEqual([false, true, true]);
    expect(record().green).toBe(false);
    holdsNoThing(got);
  });

  it('a list that names all three: green, ends with 0, every find still printed and counted as on the list', () => {
    putList({ history: [entryA, entryB, entryB] });
    const got = run('--history');
    expect(got.status).toBe(0);
    const rows = got.stdout.trim().split('\n');
    expect(rows.length).toBe(4);
    expect(rows.slice(0, 3).every((row) => row.includes('(on the looked-at list: history entry '))).toBe(true);
    expect(rows[3]).toBe(`secrets: green: no find that is not on the looked-at list; 3 find(s) on the looked-at list (${LOOKED_AT_FILE}): 3 ${RANDOM_KIND}. ${END_READ}`);
    expect(record()).toMatchObject({ green: true, lookedAt: { on: 3, notOn: 0 } });
    holdsNoThing(got);
  });

  it('an entry of another row, of another kind or of another file lets nothing through, and is named as matching nothing', () => {
    for (const [wrong, name] of [[{ ...entryA, row: 2 }, `blob ${blobOfA}, row 2, ${RANDOM_KIND}`], [{ ...entryA, kind: KEY_KIND }, `blob ${blobOfA}, row 3, ${KEY_KIND}`], [{ ...entryA, blob: blobA }, `blob ${blobA}, row 3, ${RANDOM_KIND}`]]) {
      putList({ history: [wrong, entryB, entryB] });
      const got = run('--history');
      expect(got.status, name).toBe(1);
      expect(got.stdout, name).toContain(`\n${whereA}:3: ${RANDOM_KIND}\n`.slice(1));
      expect(got.stdout, name).toContain(`looked-at list, matches no find any longer: history entry 1 (${name})\n`);
      expect(got.stdout, name).toContain(`NOT green: 1 find(s) not on the looked-at list: 1 ${RANDOM_KIND}; 2 find(s) on the looked-at list (${LOOKED_AT_FILE}): 2 ${RANDOM_KIND}; 1 entry of the list matched no find any longer.`);
      expect(record().lookedAt.idle, name).toEqual([`history entry 1 (${name})`]);
    }
  });

  it('an entry that matches nothing any longer is named and does not turn a green run; without --history it is not held, and that is said', () => {
    putList({ history: [entryA, entryB, entryB, { ...entryA, blob: blobB }] });
    const got = run('--history');
    expect(got.status).toBe(0);
    expect(got.stdout).toContain(`looked-at list, matches no find any longer: history entry 4 (blob ${blobB}, row 3, ${RANDOM_KIND})\n`);
    expect(got.stdout).toContain('; 1 entry of the list matched no find any longer. ');
    const plain = run();
    expect(plain.status).toBe(0);
    expect(plain.stdout.trim()).toBe('secrets: green: nothing found that has the shape of a key, a token or a password; 4 entries of the list not held against a search of their own part (the history, a built folder), which was not asked. tracked files: 4 read');
  });

  it('a tracked file with the bytes of a listed blob is on the list by that blob; one changed letter and it is not', () => {
    putList({ history: [entryA] });
    put('notes/a.txt', textA);
    const same = run();
    expect(same.status).toBe(0);
    expect(same.stdout.trim().split('\n')).toEqual([
      `notes/a.txt:3: ${RANDOM_KIND} (on the looked-at list: history entry 1 (blob ${blobOfA}, row 3, ${RANDOM_KIND}))`,
      `secrets: green: no find that is not on the looked-at list; 1 find(s) on the looked-at list (${LOOKED_AT_FILE}): 1 ${RANDOM_KIND}. tracked files: 4 read`,
    ]);
    put('notes/a.txt', textA.replace('the plan', 'the plaN'));
    const moved = run();
    expect(moved.status).toBe(1);
    expect(moved.stdout.trim().split('\n')[0]).toBe(`notes/a.txt:3: ${RANDOM_KIND}`);
    holdsNoThing(moved);
    git('checkout', '-q', '--', 'notes/a.txt');
  });

  it('a list that cannot be read, or holds an entry that cannot, keeps the run red and is told', () => {
    putList('{ not json');
    const broken = run();
    expect(broken.status).toBe(1);
    expect(broken.stdout.trim().split('\n')).toEqual([`looked-at list, fault: ${LOOKED_AT_FILE} cannot be read as JSON`, 'secrets: NOT green: nothing found that has the shape of a key, a token or a password; 1 fault(s) of the looked-at list. tracked files: 4 read']);
    putList({ history: [{ ...entryA, blob: blobOfA.slice(0, 12) }] });
    const short = run();
    expect(short.status).toBe(1);
    expect(short.stdout).toContain(`looked-at list, fault: history entry 1 (blob ${blobOfA.slice(0, 12)}, row 3, ${RANDOM_KIND}) does not name its file by a whole blob id (40 hex digits)\n`);
    putList({ history: [{ ...entryA, why: `it reads ${stray}` }] });
    const letters = run();
    expect(letters.status).toBe(1);
    expect(letters.stdout).toContain('no entry holds a letter of a find');
    holdsNoThing(letters);
  });

  describe('a built folder', () => {
    const source = `// the decoder\nconst wasm = "${ofSource}";\nexport default wasm;\n`;
    const entry = { package: 'decoder', version: '1.2.3', file: 'lib/code.js', sha256: sha256(source), row: 2, kind: RANDOM_KIND, ...SAID };
    const lock = (version) => put('package-lock.json', `${JSON.stringify({ name: 'made-up', lockfileVersion: 3, packages: { '': { name: 'made-up' }, 'node_modules/decoder': { version } } })}\n`);
    const fresh = () => {
      rmSync(join(root, 'site'), { recursive: true, force: true });
      put('node_modules/decoder/lib/code.js', source);
      put('site/index.html', '<script src="./assets/app-1a2b.js"></script>\n');
      put('site/assets/app-1a2b.js', `const a=1,w='${ofSource}';export{w as default};\n`);
      lock('1.2.3');
      git('add', 'package-lock.json');
      putList({ built: [entry] });
    };
    const END_BUILT = 'tracked files: 5 read; files of site: 2 read';
    const NAME = `built entry 1 (decoder 1.2.3, lib/code.js, row 2, ${RANDOM_KIND})`;

    it('a find whose piece stands in the entry\'s row of the source file, as node_modules holds it, is on the list: green', () => {
      fresh();
      const got = run('--built', 'site');
      expect(got.stdout.trim().split('\n')).toEqual([
        `site/assets/app-1a2b.js:1: ${RANDOM_KIND} (on the looked-at list: ${NAME})`,
        `secrets: green: no find that is not on the looked-at list; 1 find(s) on the looked-at list (${LOOKED_AT_FILE}): 1 ${RANDOM_KIND}. ${END_BUILT}`,
      ]);
      expect(got.status).toBe(0);
      expect(JSON.stringify(record())).not.toContain('heldBy');
      holdsNoThing(got);
    });

    it('the entry is tied to the source, not to the built file\'s name: the same piece in a file of another name is still on it', () => {
      fresh();
      renameSync(join(root, 'site/assets/app-1a2b.js'), join(root, 'site/assets/world-9z8y.js'));
      const got = run('--built', 'site');
      expect(got.status).toBe(0);
      expect(got.stdout).toContain(`site/assets/world-9z8y.js:1: ${RANDOM_KIND} (on the looked-at list: ${NAME})\n`);
    });

    it('a find of the built folder that the source does not hold is not on the list, and keeps the run red; so does a second find where one entry stands', () => {
      fresh();
      put('site/assets/more.js', `const k='${other}';\n`);
      const got = run('--built', 'site');
      expect(got.status).toBe(1);
      expect(got.stdout.trim().split('\n')).toEqual([
        `site/assets/app-1a2b.js:1: ${RANDOM_KIND} (on the looked-at list: ${NAME})`,
        `site/assets/more.js:1: ${RANDOM_KIND}`,
        `secrets: NOT green: 1 find(s) not on the looked-at list: 1 ${RANDOM_KIND}; 1 find(s) on the looked-at list (${LOOKED_AT_FILE}): 1 ${RANDOM_KIND}. tracked files: 5 read; files of site: 3 read`,
      ]);
      put('site/assets/more.js', `const k='${ofSource}';\n`);
      const twice = run('--built', 'site');
      expect(twice.status).toBe(1);
      expect(twice.stdout).toContain(`NOT green: 1 find(s) not on the looked-at list: 1 ${RANDOM_KIND}; 1 find(s) on the looked-at list`);
      holdsNoThing(twice);
    });

    it('the piece in another row of the source than the entry names: not on the list', () => {
      fresh();
      putList({ built: [{ ...entry, row: 1 }] });
      const got = run('--built', 'site');
      expect(got.status).toBe(1);
      expect(got.stdout).toContain(`site/assets/app-1a2b.js:1: ${RANDOM_KIND}\n`);
      expect(got.stdout).toContain(`looked-at list, matches no find any longer: built entry 1 (decoder 1.2.3, lib/code.js, row 1, ${RANDOM_KIND})\n`);
    });

    it('the lock file holds another version, or the source file has another checksum, or is gone: the entry lets nothing through, and is named with why', () => {
      fresh();
      lock('1.2.4');
      const version = run('--built', 'site');
      expect(version.status).toBe(1);
      expect(version.stdout.trim().split('\n')).toEqual([
        `site/assets/app-1a2b.js:1: ${RANDOM_KIND}`,
        `looked-at list, cannot be held against its source: ${NAME}: the lock file holds decoder 1.2.4, and the entry names 1.2.3`,
        `secrets: NOT green: 1 find(s): 1 ${RANDOM_KIND}; 1 built entry of the list could not be held against the source. ${END_BUILT}`,
      ]);
      fresh();
      put('node_modules/decoder/lib/code.js', `${source}// a row more\n`);
      const sum = run('--built', 'site');
      expect(sum.status).toBe(1);
      expect(sum.stdout).toContain(`looked-at list, cannot be held against its source: ${NAME}: lib/code.js of decoder does not have the entry's sha256\n`);
      fresh();
      rmSync(join(root, 'node_modules/decoder/lib/code.js'));
      const gone = run('--built', 'site');
      expect(gone.status).toBe(1);
      expect(gone.stdout).toContain(`looked-at list, cannot be held against its source: ${NAME}: no file lib/code.js of decoder can be read on this machine\n`);
      fresh();
      rmSync(join(root, 'package-lock.json'));
      git('rm', '-q', '--cached', 'package-lock.json');
      const noLock = run('--built', 'site');
      expect(noLock.status).toBe(1);
      expect(noLock.stdout).toContain(`${NAME}: the lock file holds decoder not at all, and the entry names 1.2.3\n`);
      holdsNoThing(noLock);
    });

    it('a built entry lets no find of a tracked file or of the history through, and without --built it is not held', () => {
      fresh();
      put('notes/c.txt', `w = "${ofSource}"\n`);
      git('add', 'notes/c.txt');
      const got = run('--built', 'site');
      expect(got.status).toBe(1);
      expect(got.stdout).toContain(`notes/c.txt:1: ${RANDOM_KIND}\n`);
      expect(got.stdout).toContain(`site/assets/app-1a2b.js:1: ${RANDOM_KIND} (on the looked-at list: ${NAME})\n`);
      const plain = run();
      expect(plain.status).toBe(1);
      expect(plain.stdout).toContain('; 1 entry of the list not held against a search of its own part (the history, a built folder), which was not asked.');
      git('rm', '-q', '-f', '--cached', 'notes/c.txt');
      rmSync(join(root, 'notes/c.txt'));
    });
  });
});

describe('the list of this tree', () => {
  const text = readFileSync(rootPath(LOOKED_AT_FILE), 'utf8');
  const list = lookedAtList(text);

  it('is read with no fault, and holds nothing that the search finds; nor does this file', () => {
    expect(list.faults).toEqual([]);
    expect(findsIn(text)).toEqual([]);
    expect(findsIn(readFileSync(rootPath('tests/tools/secrets-looked-at.test.mjs'), 'utf8'))).toEqual([]);
    const json = JSON.parse(text);
    expect(list.history.length).toBe(json.history.length);
    expect(list.built.length).toBe(json.built.length);
  });

  it('its first entries: 20 sums cut short and 12 rows of process lists in the history, 8 pieces of the mesh decoder in the built site', () => {
    const byRuling = (point) => list.history.filter((e) => e.ruledBy === `the lead, ruling GC-3, point ${point}`);
    expect(byRuling(8).length).toBeGreaterThanOrEqual(20);
    expect(byRuling(7).length).toBe(12);
    expect(new Set(byRuling(7).map((e) => e.blob)).size).toBe(3);
    expect(list.built.filter((e) => e.package === 'three' && e.file === 'examples/jsm/libs/meshopt_decoder.module.js').length).toBe(8);
    for (const e of [...list.history, ...list.built]) expect(KIND_NAMES).toContain(e.kind);
  });

  it('every built entry names its package at the version the lock file holds', () => {
    const lock = JSON.parse(readFileSync(rootPath('package-lock.json'), 'utf8'));
    for (const e of list.built) expect(lock.packages[`node_modules/${e.package}`]?.version, e.name).toBe(e.version);
  });
});
