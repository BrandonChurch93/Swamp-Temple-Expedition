// The search for a key, a token or a password (kit/09-QA-GAUNTLET.md, The public repository: "No key, token or
// password in any tracked file or in the history of this build: search for key-shaped strings (`sk_` followed by
// letters and digits) and for long random strings.").
// Every string searched for here is MADE at run time, by a seeded maker, out of pieces that are no key by themselves:
// no row of this file, and no file of the tree, holds anything that has the shape of a real key. The last tests hold
// that of this file itself. None of the made strings opens anything anywhere.
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { KINDS, KIND_NAMES, RANDOM, TEXT_PROBE_BYTES, countsByKind, findLine, findsIn, isText, secretsAsk, secretsEnd } from '../../tools/lib/secrets-core.mjs';

// A seeded maker: the same strings on every run and on every machine.
const maker = (seed) => {
  let state = seed;
  const next = () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
  return (letters, length) => Array.from({ length }, () => letters[Math.floor(next() * letters.length)]).join('');
};
const SMALL = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const CAPITALS = SMALL.toUpperCase();
const BASE62 = CAPITALS + SMALL + DIGITS;
const BASE64 = `${BASE62}+/`;
const BASE64URL = `${BASE62}-_`;
const BASE36 = SMALL + DIGITS;
const HEX = `${DIGITS}abcdef`;
const make = maker(20261214);

// Each kind, with a maker of one made-up thing of that kind: [the row it stands in, the thing itself].
const join2 = (...pieces) => pieces.join('');
const MADE = {
  'key that begins sk_': () => { const thing = join2('sk', '_', make(BASE62, 32)); return [`ELEVEN = ${thing}`, thing]; },
  'key that begins sk-': () => { const thing = join2('sk', '-', 'proj', '-', make(BASE62, 40)); return [`the key: ${thing}`, thing]; },
  'private key block': () => { const thing = join2('-----', 'BEGIN ', 'RSA ', 'PRIVATE ', 'KEY', '-----'); return [thing, thing]; },
  'GitHub token': () => { const thing = join2('gh', 'p', '_', make(BASE62, 36)); return [`push with ${thing} then`, thing]; },
  'npm token': () => { const thing = join2('npm', '_', make(BASE62, 36)); return [`//registry/:_authToken=${thing}`, thing]; },
  'AWS access key id': () => { const thing = join2('AK', 'IA', make(CAPITALS + DIGITS, 16)); return [`id ${thing}`, thing]; },
  'Google API key': () => { const thing = join2('AI', 'za', make(BASE64URL, 35)); return [`?key=${thing}`, thing]; },
  'Slack token': () => { const thing = join2('xo', 'xb', '-', make(DIGITS, 12), '-', make(BASE62, 24)); return [`slack ${thing}`, thing]; },
  'web token (JWT)': () => { const thing = join2('ey', 'J', make(BASE64URL, 20), '.', 'ey', 'J', make(BASE64URL, 40), '.', make(BASE64URL, 43)); return [`cookie: ${thing}`, thing]; },
  'bearer token': () => { const thing = make(BASE36, 26); return [join2('Authorization: ', 'Bearer', ' ', thing), thing]; },
  'address with a password': () => { const thing = make(BASE36, 12); return [join2('https', '://', 'brandon', ':', thing, '@', 'example.com/x'), thing]; },
  'password or key set in the text': () => { const thing = join2(make(SMALL, 5), make(DIGITS, 3), make(SMALL, 4)); return [join2('const pass', 'word', ' = ', '"', thing, '";'), thing]; },
  'long random string': () => { const thing = make(BASE62, 48); return [`const value = "${thing}";`, thing]; },
};
const piecesOf = (thing, length = 8) => Array.from({ length: Math.max(1, thing.length - length + 1) }, (_, i) => thing.slice(i, i + length));

describe('what is searched', () => {
  it('a file is text where no zero byte stands in its first part, and only its first part is looked at', () => {
    expect(isText(Buffer.from('a row of words\n'))).toBe(true);
    expect(isText(Buffer.alloc(0))).toBe(true);
    expect(isText(Buffer.from([0x67, 0x6c, 0x54, 0x46, 0x00, 0x01]))).toBe(false);
    const late = Buffer.alloc(TEXT_PROBE_BYTES + 1, 0x61);
    late[TEXT_PROBE_BYTES] = 0;
    expect(isText(late)).toBe(true);
    late[TEXT_PROBE_BYTES - 1] = 0;
    expect(isText(late)).toBe(false);
  });

  it('the kinds are the thirteen named, the long random string last, and every one has a made-up thing here', () => {
    expect(KIND_NAMES).toEqual(Object.keys(MADE));
    expect(KIND_NAMES).toHaveLength(13);
    expect(KIND_NAMES.at(-1)).toBe('long random string');
    expect(KINDS.map((k) => k.kind)).toEqual(KIND_NAMES);
  });

  it('the numbers of the long random string are the ones written', () => {
    expect(RANDOM).toEqual({ minLength: 32, maxLength: 256, minBitsMixed: 4, minBitsHex: 3.2, maxSameClass: 0.62, maxSameClassOneCase: 0.78, wordByShareFrom: 8, wordFrom: 4, nameFrom: 16, minCamelShare: 0.6, sumLengths: [32, 40, 64, 128] });
    expect(Object.isFrozen(RANDOM)).toBe(true);
  });
});

describe('each kind is found, and named by its kind and its row alone', () => {
  for (const kind of Object.keys(MADE)) {
    it(`${kind}: found on its row, by its name, and nothing of it comes out`, () => {
      const [row, thing] = MADE[kind]();
      const text = `# a file\nwords before\n${row}\nwords after\n`;
      const finds = findsIn(text);
      expect(finds).toEqual([{ row: 3, kind }]);
      // a find holds its row and its kind, and no other thing
      expect(Object.keys(finds[0]).sort()).toEqual(['kind', 'row']);
      const said = `${JSON.stringify(finds)}\n${findLine('some/file.txt', finds[0])}\n${countsByKind(finds)}\n${secretsEnd({ finds, parts: [{ name: 'tracked files', read: 1 }] }).text}`;
      for (const piece of piecesOf(thing)) expect(said).not.toContain(piece);
      expect(findLine('some/file.txt', finds[0])).toBe(`some/file.txt:3: ${kind}`);
    });
  }

  it('a place of a row is given to the first kind that finds it; two things in one row are two finds', () => {
    const [first] = MADE['key that begins sk_']();
    const [second] = MADE['long random string']();
    expect(findsIn(`${first} and ${second}`)).toEqual([{ row: 1, kind: 'key that begins sk_' }, { row: 1, kind: 'long random string' }]);
    const [a] = MADE['long random string']();
    const [b] = MADE['long random string']();
    expect(findsIn(`${a}\n\n${b} ${a}\n`)).toEqual([{ row: 1, kind: 'long random string' }, { row: 3, kind: 'long random string' }, { row: 3, kind: 'long random string' }]);
  });

  it('a key that stands at the end of a path or of an address of words is found: the words are cut away, the key stays', () => {
    const key = make(BASE62, 40);
    expect(findsIn(`fetch("https://example.com/files/store/${key}")`)).toEqual([{ row: 1, kind: 'long random string' }]);
    expect(findsIn(`open /home/user/workspace/notes/${key}/readme`)).toEqual([{ row: 1, kind: 'long random string' }]);
    // many words before a key of the least length: judged with its words, it would read as words
    expect(findsIn(`open /home/user/workspace/expedition/planning/shared/${make(BASE62, 32)}`)).toEqual([{ row: 1, kind: 'long random string' }]);
  });

  it('a password set to a plain word, to a path of the web or to nothing is not found; one with letters and digits is', () => {
    const name = join2('pass', 'word');
    expect(findsIn(`const ${name} = "secret";`)).toEqual([]);
    expect(findsIn(`const ${name} = "";`)).toEqual([]);
    expect(findsIn(`const ${name} = "correcthorsebatterystaple";`)).toEqual([]);
    expect(findsIn(`const ${name} = process.env.STORE;`)).toEqual([]);
    expect(findsIn(`${join2('to', 'ken')}: "https://example.com/a1"`)).toEqual([]);
    expect(findsIn(`${join2('to', 'ken')}: "${make(SMALL, 8)}${make(DIGITS, 4)}"`)).toEqual([{ row: 1, kind: 'password or key set in the text' }]);
    // the limit that is said: a written value of fewer than twelve letters is not found
    expect(findsIn(`${join2('to', 'ken')}: "${make(SMALL, 7)}${make(DIGITS, 4)}"`)).toEqual([]);
    // an id of five groups is no key by its shape; set to a name that says token, it is found by that name
    const id = [8, 4, 4, 4, 12].map((n) => make(HEX, n)).join('-');
    expect(findsIn(`command ${id} ran`)).toEqual([]);
    expect(findsIn(`${join2('to', 'ken')} = "${id}"`)).toEqual([{ row: 1, kind: 'password or key set in the text' }]);
  });
});

describe('what is not a long random string', () => {
  const none = (row) => expect(findsIn(row)).toEqual([]);
  const one = (row) => expect(findsIn(row)).toEqual([{ row: 1, kind: 'long random string' }]);

  it('a sum of hex digits of a sum\'s own length, small or capital; one digit more or less is found', () => {
    for (const length of RANDOM.sumLengths) {
      none(`sha ${make(HEX, length)} of the file`);
      none(`sha ${make(HEX, length).toUpperCase()} of the file`);
    }
    one(`sha ${make(HEX, 33)} of the file`);
    one(`sha ${make(HEX, 39)} of the file`);
    one(`sha ${make(HEX, 65)} of the file`);
  });

  it('a sum that names a file or a folder: the sum, a sign, and what follows', () => {
    none(`GONE  ${make(HEX, 64)}-1.glb 2048`);
    none(`/opt/binaries/dynamic/${make(HEX, 64)}/bin/tool_exec request`);
    none(`"${make(HEX, 40)}_${make(HEX, 40)}"`);
    // not so where the part beside the sum is itself a long random string
    one(`${make(HEX, 64)}-${make(BASE62, 40)}`);
  });

  it('a sum written with its kind before it, as the lock file and the web write it', () => {
    none(`"integrity": "sha512-${make(BASE64, 86)}=="`);
    none(`sha384-${make(BASE64, 64)}`);
    none(`sha256:${make(BASE64, 43)}`);
    one(`"integrity": "${make(BASE64, 86)}=="`);
  });

  it('an id of five groups of hex digits', () => {
    none(`command ${[8, 4, 4, 4, 12].map((n) => make(HEX, n)).join('-')} ran`);
  });

  it('words: a path, an address, a name with hyphens, a name in camel case, a row of capitals', () => {
    none('/home/user/workspace/ste/tools/lib/secrets-core.mjs and /home/user/workspace/ste/tests/tools/secrets.test.mjs');
    none('https://github.com/BrandonChurch93/Swamp-Temple-Expedition/blob/main/kit/09-QA-GAUNTLET.md');
    none('the-line-of-the-gate-that-reads-the-kept-record-of-the-film-tool-and-its-numbers');
    none('const pixelsNearEdgesWithinRing2BelowTheWaterLineAtDawn = measureTheWholeFrame();');
    none('THE_LONGEST_NAME_OF_A_NUMBER_IN_THE_WHOLE_CONFIG_FILE_OF_THE_BUILD = 7');
    none('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa0000000000000000');
    // names with their numbers, too short each to be a word by itself: neighbours alike, as words have them
    none('kelpbed204-mossrug317-reedway589-fernlow640-pondrim872');
    none('kelp204-moss317-reed589-fern640-pond872-bog');
  });

  it('a run shorter than the least length, and a run longer than the greatest: data laid into a text', () => {
    none(`const value = "${make(BASE62, RANDOM.minLength - 1)}";`);
    one(`const value = "${make(BASE62, RANDOM.minLength + 8)}";`);
    one(`const value = "${make(BASE62, RANDOM.maxLength)}";`);
    none(`url(data:font/woff2;base64,${make(BASE64, RANDOM.maxLength + 1)})`);
  });

  it('a row of fewer than eight letters is not read at all, and a text with no row end is one row', () => {
    expect(findsIn('')).toEqual([]);
    expect(findsIn('a\nb\n\n')).toEqual([]);
    expect(findsIn(make(BASE62, 48))).toEqual([{ row: 1, kind: 'long random string' }]);
  });
});

describe('how much of what is random the search finds: floors, on made-up strings of a seeded maker', () => {
  const rate = (letters, length, count = 400) => {
    const made = maker(length * 7919 + letters.length);
    let found = 0;
    for (let i = 0; i < count; i += 1) if (findsIn(`const value = "${made(letters, length)}";`).some((f) => f.kind === 'long random string')) found += 1;
    return found / count;
  };
  it('letters of both cases and digits, with and without the signs of base64', () => {
    expect(rate(BASE62, 32)).toBeGreaterThanOrEqual(0.95);
    expect(rate(BASE64, 40)).toBeGreaterThanOrEqual(0.9);
    expect(rate(BASE64URL, 40)).toBeGreaterThanOrEqual(0.9);
    expect(rate(BASE64, 64)).toBeGreaterThanOrEqual(0.97);
  });
  it('small letters and digits; hex digits of a length that is no sum\'s', () => {
    expect(rate(BASE36, 40)).toBeGreaterThanOrEqual(0.93);
    expect(rate(HEX, 48)).toBe(1);
    expect(rate(HEX, 86)).toBe(1);
  });
  it('the limit that is said: hex digits alone, of a sum\'s own length and with no name before them, read as a sum', () => {
    expect(rate(HEX, 64)).toBe(0);
    expect(rate(HEX, 40)).toBe(0);
    expect(rate(HEX, 32)).toBe(0);
  });
});

describe('what the command is asked, and how it ends', () => {
  it('no flag: the tracked files alone; --built names a folder; --history is a flag', () => {
    expect(secretsAsk({})).toEqual({ built: null, history: false });
    expect(secretsAsk({ built: 'dist' })).toEqual({ built: 'dist', history: false });
    expect(secretsAsk({ history: true, built: 'out/site' })).toEqual({ built: 'out/site', history: true });
    expect(() => secretsAsk({ built: true })).toThrow('--built names no folder');
    expect(() => secretsAsk({ built: '' })).toThrow('--built names no folder');
  });

  it('green only where nothing was found and everything was read; what was not searched is counted in the words', () => {
    const parts = [{ name: 'tracked files', read: 12, notText: 3, tooLarge: 0, unread: 0 }];
    const green = secretsEnd({ finds: [], parts });
    expect(green.green).toBe(true);
    expect(green.text).toBe('green: nothing found that has the shape of a key, a token or a password. tracked files: 12 read, 3 not text and not searched');
    const found = secretsEnd({ finds: [{ row: 1, kind: 'long random string' }, { row: 2, kind: 'key that begins sk_' }, { row: 9, kind: 'long random string' }], parts });
    expect(found.green).toBe(false);
    expect(found.text.startsWith('NOT green: 3 find(s): 1 key that begins sk_, 2 long random string. tracked files: 12 read')).toBe(true);
    const unread = secretsEnd({ finds: [], parts: [{ name: 'tracked files', read: 12, notText: 0, tooLarge: 2, unread: 1 }] });
    expect(unread.green).toBe(false);
    expect(unread.text).toContain('NOT green: nothing found in what was read, and 1 file(s) could not be read');
    expect(unread.text).toContain('2 over the size read and not searched');
    expect(unread.text).toContain('1 could not be read');
    // two parts are both told
    const two = secretsEnd({ finds: [], parts: [{ name: 'tracked files', read: 4 }, { name: 'files of dist', read: 7, notText: 2 }] });
    expect(two.text).toContain('tracked files: 4 read');
    expect(two.text).toContain('files of dist: 7 read, 2 not text and not searched');
  });

  it('the counts by kind stand in the order of the kinds, and read none for none', () => {
    expect(countsByKind([])).toBe('none');
    expect(countsByKind([{ row: 4, kind: 'long random string' }, { row: 1, kind: 'bearer token' }, { row: 2, kind: 'long random string' }])).toBe('1 bearer token, 2 long random string');
  });
});

describe('the command, on a made-up tree with its own store, in a folder outside this tree', () => {
  // The tool reads the tree it stands in, so it is copied, with the three files it reads, into a made-up tree.
  const root = mkdtempSync(join(tmpdir(), 'secrets-test-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ['tools/secrets.mjs', 'tools/lib/secrets-core.mjs', 'tools/lib/config.mjs', 'tools/lib/record.mjs']) cpSync(rootPath(file), join(root, file), { recursive: true });
  const git = (...args) => {
    const got = spawnSync('git', ['-c', 'user.name=A Builder', '-c', 'user.email=builder@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf8' });
    if (got.status !== 0) throw new Error(`git ${args[0]}: ${got.stderr}`);
    return got.stdout.trim();
  };
  const put = (path, data) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), data); };
  const run = (...flags) => spawnSync(process.execPath, [join(root, 'tools', 'secrets.mjs'), ...flags], { cwd: root, encoding: 'utf8' });
  const record = () => readFileSync(join(root, 'out/work/secrets/record.json'), 'utf8');
  const linesFile = () => readFileSync(join(root, 'out/work/secrets/lines.txt'), 'utf8');

  // commit one holds a made-up key in a tracked text, and in a model that is no text; commit two takes both out
  // again, and its message holds another made-up thing
  const [keyRow, key] = MADE['key that begins sk_']();
  const [bearerRow, bearer] = MADE['bearer token']();
  const [randomRow, random] = MADE['long random string']();
  git('init', '-q', '-b', 'main');
  put('.gitignore', 'out/\ntools/\nsite/\n');
  put('notes/plan.txt', `the plan\nrow two\n${keyRow}\n`);
  put('models/urn.glb', Buffer.concat([Buffer.from([0x67, 0x6c, 0x54, 0x46, 0, 0, 0, 2]), Buffer.from(key)]));
  put('src/main.ts', 'export const world = 1;\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'the first landing');
  const first = git('rev-parse', 'HEAD');
  const blob = git('rev-parse', 'HEAD:notes/plan.txt');
  put('notes/plan.txt', 'the plan\nrow two\nthe key is kept elsewhere\n');
  put('models/urn.glb', Buffer.concat([Buffer.from([0x67, 0x6c, 0x54, 0x46, 0, 0, 0, 2]), Buffer.from('an urn with no key in it')]));
  git('add', '-A');
  git('commit', '-q', '-m', `the key is out\n\nsent once more with\n${bearerRow}`);
  const second = git('rev-parse', 'HEAD');
  const everyPiece = [...piecesOf(key), ...piecesOf(bearer), ...piecesOf(random)];
  const holdsNoThing = (text) => { for (const piece of everyPiece) expect(text).not.toContain(piece); };

  it('the tree as it lies: green, ends with 0; the file that is not text is counted and not searched', () => {
    const got = run();
    expect(got.stdout.trim()).toBe('secrets: green: nothing found that has the shape of a key, a token or a password. tracked files: 3 read, 1 not text and not searched');
    expect(got.status).toBe(0);
    expect(JSON.parse(record()).green).toBe(true);
    expect(JSON.parse(record()).finds).toEqual([]);
  });

  it('with the history: the key that was taken out is found, by its file, its whole blob, its first commit and its row; the message too', () => {
    const got = run('--history');
    expect(got.status).toBe(1);
    const rows = got.stdout.trim().split('\n');
    expect(rows).toEqual([
      `history, notes/plan.txt (blob ${blob}, first in commit ${first}):3: key that begins sk_`,
      `history, the message of commit ${second}:4: bearer token`,
      expect.stringMatching(/^secrets: NOT green: 2 find\(s\): 1 key that begins sk_, 1 bearer token\. tracked files: 3 read, 1 not text and not searched; files of the history \(6 in all the commits the store holds, 4 of them the tracked files already searched\): 1 read, 1 not text and not searched; commit messages: 2 read$/),
    ]);
    holdsNoThing(got.stdout); holdsNoThing(got.stderr); holdsNoThing(record()); holdsNoThing(linesFile());
    const kept = JSON.parse(record());
    expect(kept.green).toBe(false);
    expect(kept.kinds).toBe('1 key that begins sk_, 1 bearer token');
    expect(kept.finds.map((f) => [f.where, f.row, f.kind])).toEqual([
      [`history, notes/plan.txt (blob ${blob}, first in commit ${first})`, 3, 'key that begins sk_'],
      [`history, the message of commit ${second}`, 4, 'bearer token'],
    ]);
    expect(linesFile()).toBe(got.stdout);
  });

  it('a built folder: its files are searched too, each find by its file under the folder; a folder that is none ends with 1', () => {
    put('site/index.html', '<script src="./assets/app.js"></script>\n');
    put('site/assets/app.js', `const a = 1;\n${randomRow}\n`);
    const got = run('--built', 'site');
    expect(got.status).toBe(1);
    expect(got.stdout.trim().split('\n')).toEqual([
      'site/assets/app.js:2: long random string',
      'secrets: NOT green: 1 find(s): 1 long random string. tracked files: 3 read, 1 not text and not searched; files of site: 2 read',
    ]);
    holdsNoThing(got.stdout); holdsNoThing(record());
    const none = run('--built', 'no-such-folder');
    expect(none.status).toBe(1);
    expect(none.stderr.trim()).toBe('secrets: no-such-folder is no folder');
    const bare = run('--built');
    expect(bare.status).toBe(1);
    expect(bare.stderr).toContain('--built names no folder');
  });

  it('a tracked file that is gone from the disk is told and keeps the end from green', () => {
    rmSync(join(root, 'src/main.ts'));
    const got = run();
    expect(got.status).toBe(1);
    expect(got.stdout).toContain('src/main.ts: could not be read');
    expect(got.stdout).toContain('NOT green: nothing found in what was read, and 1 file(s) could not be read');
    git('checkout', '-q', '--', 'src/main.ts');
  });
});

describe('the files of this search hold nothing that the search finds', () => {
  for (const file of ['tools/secrets.mjs', 'tools/lib/secrets-core.mjs', 'tests/tools/secrets.test.mjs', 'package.json']) {
    it(`${file}`, () => {
      expect(findsIn(readFileSync(rootPath(file), 'utf8'))).toEqual([]);
    });
  }

  it('package.json names the command, and its second name with the history', () => {
    const scripts = JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts;
    expect(scripts.secrets).toBe('node tools/secrets.mjs');
    expect(scripts['secrets-history']).toBe('node tools/secrets.mjs --history');
  });
});
