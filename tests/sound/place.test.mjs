// Tests of the placing (pipeline/sound/lib/place.mjs; `npm run sound -- --place` and `--pack --placeholders`): the
// lead's terms of Dec 11, 2026, 11:10 and 11:52 AM MT, as the deputy's notes n4180, n4182 and n4184 brought them.
// Every sound here is a tone made by sums, in a private tree of the test that is a git repo in a scratch folder. No
// file of the private sound repo is read, nothing is placed by a test, and there is no network, no call, no clock.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLACEHOLDER, PLACING_HOLD, indexFaults, placingFaults, runPack, MB } from '../../pipeline/sound/lib/pack.mjs';
import {
  ALLOW_COLUMNS, ALLOW_LIST_PATH, NEVER_STAMPED, STAMP, STAMP_FILE,
  allowFaults, headOfTree, neverStampedIn, parseAllowList, readPlacing, runPlace, stampFaults, strangersInShip,
} from '../../pipeline/sound/lib/place.mjs';
import { packCommand, placeCommand } from '../../pipeline/sound/sound.mjs';
import { readPackIndex } from '../../src/capture/cue-sound.ts';
import { config, cues, fileDir, workDir } from './helpers.mjs';
import { FIVE, filesOf, git, placeWorld, portsOf, sha256, tone } from './place-world.mjs';

const place = (w, over = {}) => runPlace({ config: w.config, cues: w.cues, rows: w.rows, recordOf: w.recordOf, allow: w.allow, allowSha256: w.allowSha256, privateDir: w.privateDir, sourceDir: w.sourceDir, shipDir: w.shipDir, write: true, ...over });
const stampOf = (w) => JSON.parse(readFileSync(join(w.shipDir, STAMP_FILE), 'utf8'));
const PLACED = ['T01.1', 'T02.1', 'T03.1', 'T05.1'];

describe('the allow list as text', () => {
  const w = placeWorld();

  it('reads its head, its repo and one line a take, with the ship sum of a take mended at the head beside it', () => {
    expect(ALLOW_LIST_PATH).toBe('audio/ALLOW-LIST.csv');
    expect(ALLOW_COLUMNS).toEqual(['ledger_row', 'cue', 'take', 'sha256', 'ship_sha256']);
    expect(w.allow.faults).toEqual([]);
    expect(w.allow.head).toBe(w.head);
    expect(w.allow.repo).toBe('a-private-repo-of-the-test');
    expect(w.allow.rows.map((r) => r.take)).toEqual(FIVE.map((s) => s.id));
    expect(w.allow.rows.map((r) => r.row)).toEqual([1, 2, 3, 4, 5]);
    expect(w.allow.rows.filter((r) => r.shipSha256 !== null).map((r) => r.take)).toEqual(['T05.1']);
    expect(allowFaults(w.allow, w.rows)).toEqual([]);
  });

  const cases = [
    ['no head', (t) => t.replace(/^# head: .*\n/m, ''), 'names no head of the private sound repo'],
    ['a head that is no head', (t) => t.replace(/^# head: .*$/m, '# head: main'), 'names no head of the private sound repo'],
    ['no repo', (t) => t.replace(/^# repo: .*\n/m, ''), 'names no repo'],
    ['other columns', (t) => t.replace(ALLOW_COLUMNS.join(','), 'take,sha256'), 'line of columns'],
    ['a sum that is no sum', (t) => t.replace(/^1,T01,T01\.1,[0-9a-f]{64},/m, '1,T01,T01.1,abc,'), '`sha256` is 64 hex digits'],
    ['a take named twice', (t) => `${t}${t.split('\n').find((l) => l.startsWith('1,T01,'))}\n`, 'names the take T01.1 twice'],
    ['a take that is not its cue\'s', (t) => t.replace('1,T01,T01.1', '1,T02,T01.1'), 'is no take of the cue'],
    ['a row that is no row', (t) => t.replace('1,T01,T01.1', '0,T01,T01.1'), 'whole number from 1'],
    ['a cell too few', (t) => t.replace(/^2,T02,T02\.1,([0-9a-f]{64}),$/m, '2,T02,T02.1,$1'), 'has 4 cells, not 5'],
  ];
  it.each(cases)('is no list to place by with %s, and nothing is placed by it', (_name, change, words) => {
    const allow = parseAllowList(change(w.allowText));
    expect(allow.faults.join('\n')).toContain(words);
    const fresh = placeWorld();
    const before = filesOf(fresh.dir);
    const res = place(fresh, { allow: { ...parseAllowList(change(fresh.allowText)) } });
    expect(res.ok).toBe(false);
    expect(res.refusal).toContain('the allow list is not one to place by');
    expect(filesOf(fresh.dir)).toEqual(before);
  });

  it('a take set at a row of the ledger that holds another is a fault', () => {
    const moved = parseAllowList(w.allowText.replace('1,T01,T01.1', '3,T01,T01.1'));
    expect(allowFaults(moved, w.rows).join('\n')).toContain('sets T01.1 at row 3 of the ledger, which holds "T03.1"');
  });
});

describe('the placing: a copy, never a move, and only of a hash on the list', () => {
  it('a dry run reads and sums every file and writes nothing', () => {
    const w = placeWorld();
    const before = filesOf(w.dir);
    const res = place(w, { write: false });
    expect(res).toMatchObject({ ok: true, written: false });
    expect(res.placed.map((p) => p.take)).toEqual(PLACED);
    expect(filesOf(w.dir)).toEqual(before);
    expect(git(w.privateDir, 'status', '--porcelain')).toBe('');
  });

  it('with write: each take copied byte for byte, the takes as bought untouched and still there, the mended copy left as it is', () => {
    const w = placeWorld();
    const sourceBefore = filesOf(w.sourceDir);
    const mendedBefore = sha256(readFileSync(join(w.shipDir, 'T05.1.wav')));
    const res = place(w);
    expect(res).toMatchObject({ ok: true, written: true });
    // Never a move: every take as bought lies where it lay, with the bytes it had; git sees no change in a file it knew.
    expect(filesOf(w.sourceDir)).toEqual(sourceBefore);
    expect(git(w.privateDir, 'status', '--porcelain').split('\n').filter((l) => !l.startsWith('??'))).toEqual([]);
    expect(git(w.privateDir, 'rev-parse', 'HEAD')).toBe(w.head);
    for (const id of ['T01.1', 'T02.1', 'T03.1']) expect(readFileSync(join(w.shipDir, `${id}.wav`)).equals(readFileSync(join(w.sourceDir, `${id}.wav`)))).toBe(true);
    expect(sha256(readFileSync(join(w.shipDir, 'T05.1.wav')))).toBe(mendedBefore);
    expect(res.placed.map((p) => [p.take, p.copied])).toEqual([['T01.1', true], ['T02.1', true], ['T03.1', true], ['T05.1', false]]);
    // What ship holds now: the three copies, the mended file, the stamp, and the folder that was there.
    expect(readdirSync(w.shipDir).sort()).toEqual([STAMP_FILE, 'T01.1.wav', 'T02.1.wav', 'T03.1.wav', 'T05.1.wav', 'model-test']);
  });

  it('stamps every placed take a placeholder, traced to its row of the ledger and its sum on the list; unfixed where it is the take as bought', () => {
    const w = placeWorld();
    place(w);
    const stamp = stampOf(w);
    expect(stamp.head).toBe(w.head);
    expect(stamp.allowList).toBe(ALLOW_LIST_PATH);
    expect(stamp.allowListSha256).toBe(w.allowSha256);
    expect(stamp.placed.map((p) => p.take)).toEqual(PLACED);
    for (const p of stamp.placed) {
      const onList = w.allow.rows.find((r) => r.take === p.take);
      expect(p.status).toBe('placeholder');
      expect(p.row).toBe(onList.row);
      expect(String(w.rows[p.row - 1].cue_file)).toBe(p.take);
      expect(p.sourceSha256).toBe(onList.sha256);
      expect(p.sourceSha256).toBe(sha256(readFileSync(join(w.sourceDir, `${p.take}.wav`))));
      expect(p.shipSha256).toBe(sha256(readFileSync(join(w.shipDir, p.file))));
      expect(p.fix).toBe(p.take === 'T05.1' ? 'mended before the placing' : 'unfixed');
      if (p.fix === 'unfixed') expect(p.shipSha256).toBe(p.sourceSha256);
    }
    expect(stampFaults(stamp, w.allow)).toEqual([]);
    expect(neverStampedIn(stamp)).toBe(null);
  });

  it('a take that fails the machine checks of its cue in one channel is not placed: its cue stays silent, listed with its row and the reason', () => {
    const w = placeWorld();
    const res = place(w);
    expect(res.notPlaced).toEqual([{ take: 'T04.1', cue: 'T04', row: 4, why: expect.stringContaining('it fails the machine checks of its cue') }]);
    expect(res.notPlaced[0].why).toContain('its cue stays silent');
    expect(existsSync(join(w.shipDir, 'T04.1.wav'))).toBe(false);
    expect(stampOf(w).notPlaced).toEqual(res.notPlaced);
  });

  it('what else lies in ship is refused by its name and left as it lies', () => {
    const w = placeWorld();
    writeFileSync(join(w.shipDir, 'T77.1.wav'), tone({ seconds: 0.5 }));
    const stray = sha256(readFileSync(join(w.shipDir, 'T77.1.wav')));
    const res = place(w);
    expect(res.refused.map((r) => r.name)).toEqual(['T77.1.wav', 'model-test']);
    expect(res.refused[0].why).toContain('it goes in no pack');
    expect(sha256(readFileSync(join(w.shipDir, 'T77.1.wav')))).toBe(stray);
    expect(strangersInShip(w.shipDir, PLACED).map((r) => r.name)).toEqual(['T77.1.wav', 'model-test']);
  });

  it('a second run copies nothing, writes over nothing and leaves the same bytes', () => {
    const w = placeWorld();
    place(w);
    const after = filesOf(w.dir);
    const again = place(w);
    expect(again).toMatchObject({ ok: true, written: true });
    expect(again.placed.every((p) => p.copied === false)).toBe(true);
    expect(filesOf(w.dir)).toEqual(after);
  });
});

describe('what the placing refuses, with nothing written', () => {
  const refused = (prepare, over = {}) => {
    const w = placeWorld();
    prepare(w);
    const before = filesOf(w.dir);
    const res = place(w, over(w));
    expect(res.ok).toBe(false);
    expect(filesOf(w.dir)).toEqual(before);
    return res.refusal;
  };
  const none = () => ({});

  it('a hash off the list: a take whose bytes are not the bytes the list holds for it', () => {
    const words = refused((w) => writeFileSync(join(w.sourceDir, 'T02.1.wav'), tone({ type: 'loop', seconds: 2, hz: [120, 180] })), none);
    expect(words).toContain('which is not on the allow list for it: a hash off the list is never placed');
    expect(words).toContain('T02.1');
  });

  it('a hash off the list: a take the list does not name is placed nowhere, and one it names that the ledger does not let through stops the run', () => {
    const w = placeWorld();
    const short = parseAllowList(w.allowText.split('\n').filter((l) => !l.startsWith('3,T03,')).join('\n'));
    const res = place(w, { allow: short });
    expect(res.placed.map((p) => p.take)).toEqual(['T01.1', 'T02.1', 'T05.1']);
    expect(res.notPlaced.find((n) => n.take === 'T03.1').why).toBe('it is not on the allow list');
    expect(existsSync(join(w.shipDir, 'T03.1.wav'))).toBe(false);

    const words = refused(() => {}, (x) => ({ rows: x.rows.map((r) => (r.cue_file === 'T01.1' ? { ...r, outcome: 'refused' } : r)) }));
    expect(words).toContain('the ledger and the records do not let into a pack: T01.1');
  });

  it('a private tree whose head is not the head the list names', () => {
    const words = refused((w) => { writeFileSync(join(w.privateDir, 'README.md'), 'one commit more\n'); git(w.privateDir, 'add', '-A'); git(w.privateDir, 'commit', '-q', '-m', 'one more'); }, none);
    expect(words).toContain('and the allow list names');
    expect(words).toContain('nothing is placed from another tree');
    expect(refused(() => {}, () => ({ headOf: () => null }))).toContain('stands at the head that cannot be read');
    expect(refused(() => {}, (w) => ({ privateDir: join(w.dir, 'not-there') }))).toContain('the private sound repo is not at its path');
    expect(headOfTree(join(placeWorld().dir, 'not-there'))).toBe(null);
  });

  it('a file in ship that is not the take as bought and that the list does not know: nothing is written over', () => {
    const words = refused((w) => writeFileSync(join(w.shipDir, 'T01.1.wav'), tone({ seconds: 1, hz: [200, 300] })), none);
    expect(words).toContain('a file of T01.1 stands in ship that is not the take as it was bought');
    expect(words).toContain('nothing is written over');
  });

  it('a mended copy in ship that has not the sum the list holds for it, or is not there', () => {
    expect(refused((w) => writeFileSync(join(w.shipDir, 'T05.1.wav'), tone({ seconds: 0.5, hz: [551, 701] })), none)).toContain('is not the sum the allow list holds for its mended copy');
    const w = placeWorld();
    const short = parseAllowList(w.allowText.replace(/^(1,T01,T01\.1,[0-9a-f]{64}),$/m, `$1,${'a'.repeat(64)}`));
    expect(place(w, { allow: short }).refusal).toContain('holds a mended copy of T01.1 in ship, and no file stands there');
  });

  it('a stamp in ship that is not the one the run makes: nothing is written over', () => {
    const words = refused((w) => writeFileSync(join(w.shipDir, STAMP_FILE), '{ "placed": [] }\n'), none);
    expect(words).toContain('a stamp stands in ship');
  });
});

describe('the stamp cannot say approved or final', () => {
  it('its words are constants that nothing reaches, and a flag of any name changes nothing', () => {
    expect(STAMP).toEqual({ status: 'placeholder', unfixed: 'unfixed', mended: 'mended before the placing' });
    expect(Object.isFrozen(STAMP)).toBe(true);
    expect(NEVER_STAMPED).toEqual(['approved', 'final', 'passed', 'complete']);
    expect(PLACEHOLDER).toBe(STAMP.status);
    const plain = placeWorld();
    const loud = placeWorld();
    const a = portsOf(plain);
    const b = portsOf(loud);
    expect(placeCommand({ place: true, write: true }, plain.config, plain.cues, a.ports).exitCode).toBe(0);
    const flags = { place: true, write: true, approved: true, final: true, status: 'approved', stamp: 'final', fix: 'approved', passed: true, complete: true };
    expect(placeCommand(flags, loud.config, loud.cues, b.ports).exitCode).toBe(0);
    const text = readFileSync(join(loud.shipDir, STAMP_FILE), 'utf8');
    expect(text.replaceAll(loud.head, 'HEAD')).toBe(readFileSync(join(plain.shipDir, STAMP_FILE), 'utf8').replaceAll(plain.head, 'HEAD').replaceAll(plain.allowSha256, loud.allowSha256));
    for (const word of NEVER_STAMPED) expect(text.toLowerCase()).not.toContain(word);
    expect(new Set(JSON.parse(text).placed.map((p) => p.status))).toEqual(new Set(['placeholder']));
  });

  const changes = [
    ['a status of approved', (s) => { s.placed[0].status = 'approved'; }, 'holds the word "approved"'],
    ['a status of final', (s) => { s.placed[0].status = 'final'; }, 'holds the word "final"'],
    ['a status of passed', (s) => { s.placed[1].status = 'passed'; }, 'holds the word "passed"'],
    ['a status of complete', (s) => { s.placed[1].status = 'Complete'; }, 'holds the word "complete"'],
    ['a fix of approved', (s) => { s.placed[0].fix = 'approved'; }, 'holds the word "approved"'],
    ['a key of its own that says approved', (s) => { s.placed[0].approved = true; }, 'holds the word "approved"'],
    ['a line at its top that says final', (s) => { s.note = 'the final placing'; }, 'holds the word "final"'],
    ['any other status', (s) => { s.placed[0].status = 'chosen'; }, 'a placed take is a "placeholder" and nothing else'],
    ['a take that is not on the list', (s) => { s.placed[0].take = 'T99.1'; }, 'is not on the allow list'],
    ['a sum as bought that is not the list\'s', (s) => { s.placed[0].sourceSha256 = 'b'.repeat(64); }, 'a hash off the list is never placed'],
    ['a sum in ship that is not the list\'s', (s) => { s.placed[0].shipSha256 = 'b'.repeat(64); }, 'is not the one the allow list gives'],
    ['another row', (s) => { s.placed[0].row = 9; }, 'the allow list has it at row 1'],
    ['another head', (s) => { s.head = 'c'.repeat(40); }, 'and the allow list names'],
  ];
  it.each(changes)('a stamp with %s is refused: by its reading, by the reader of the packer, and by the command, which then writes nothing', (_name, change, words) => {
    const w = placeWorld();
    place(w);
    const stamp = stampOf(w);
    change(stamp);
    expect(stampFaults(stamp, w.allow).join('\n')).toContain(words);
    writeFileSync(join(w.shipDir, STAMP_FILE), `${JSON.stringify(stamp, null, 2)}\n`);
    const read = readPlacing({ shipDir: w.shipDir, allow: w.allow, allowSha256: w.allowSha256 });
    expect(read.ok).toBe(false);
    expect(read.refusal).toContain(words);
    const before = filesOf(w.dir);
    const { lines, ports } = portsOf(w);
    expect(packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 1, held: false });
    expect(lines.at(-2)).toContain('STOPPED: the stamp in ship is not one to pack by');
    expect(lines.at(-1)).toBe('Nothing was written.');
    expect(filesOf(w.dir)).toEqual(before);
    // The placing itself does not write over it either.
    expect(place(w).refusal).toContain('a stamp stands in ship');
  });

  it('the reason a take was not placed is no stamp on a take: a check named in it is not read as one', () => {
    expect(neverStampedIn({ placed: [], notPlaced: [{ take: 'T04.1', why: 'the final second is not as loud as the first' }] })).toBe(null);
    expect(neverStampedIn({ placed: [{ status: 'placeholder', sourceSha256: 'f'.repeat(64) }] })).toBe(null);
    expect(neverStampedIn({ placed: [{ status: 'Approved by nobody' }] })).toBe('approved');
  });
});

describe('the command, npm run sound -- --place', () => {
  it('is dry by default, writes with --write, and is stopped where the code or the list is not on main', () => {
    const w = placeWorld();
    const before = filesOf(w.dir);
    const dry = portsOf(w);
    expect(placeCommand({ place: true }, w.config, w.cues, dry.ports).exitCode).toBe(0);
    expect(dry.lines[0]).toContain('no call is made, no credit is spent and no address is opened');
    expect(dry.lines.at(-1)).toBe('A dry run: every file was read and summed and nothing was written. Add --write to copy and to stamp.');
    expect(dry.lines.filter((l) => l.startsWith('PLACEHOLDER: ')).length).toBe(4);
    expect(dry.lines.find((l) => l.startsWith('SILENT: '))).toContain('row 4, T04.1');
    expect(dry.lines.find((l) => l.startsWith('REFUSED: '))).toContain('sfx/ship/model-test');
    expect(filesOf(w.dir)).toEqual(before);

    const stopped = portsOf(w, { code: { ok: false, why: 'the code is not on main' } });
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, stopped.ports).exitCode).toBe(2);
    expect(stopped.lines.slice(-2)).toEqual(['STOPPED: the code is not on main', 'Nothing was written.']);
    expect(filesOf(w.dir)).toEqual(before);

    const noList = portsOf(w, { allowText: null });
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, noList.ports).exitCode).toBe(2);
    expect(noList.lines.at(-2)).toContain('the allow list is not there (audio/ALLOW-LIST.csv)');
    expect(filesOf(w.dir)).toEqual(before);

    const kept = portsOf(w);
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, kept.ports).exitCode).toBe(0);
    expect(kept.lines.at(-1)).toBe(`The stamp is written: sfx/ship/${STAMP_FILE}. Nothing is in the public repo and nothing was pushed.`);
    expect(kept.lines.at(-2)).toBe('4 takes are placed as placeholders, 3 of them by a copy of this run; 1 stay silent; 1 other entries of ship refused by name.');
  });

  it('on this repo\'s own list, ledger and records, with a private tree that is not there: it stops and writes nothing', () => {
    const lines = [];
    const res = placeCommand({ place: true }, config, cues, { say: (l) => lines.push(l), privateDir: join(placeWorld().dir, 'no-private-tree') });
    expect(res.exitCode).toBe(1);
    expect(lines[1]).toMatch(/^The allow list \(audio\/ALLOW-LIST\.csv, SHA-256 [0-9a-f]{64}\): 57 takes, at the head [0-9a-f]{40} of Swamp-Temple-Expedition-Sound\.$/);
    expect(lines.at(-2)).toContain('STOPPED: the private sound repo is not at its path');
    expect(lines.at(-1)).toBe('Nothing was written.');
  });
});

describe('the command, npm run sound -- --pack --placeholders', () => {
  it('--pack alone still holds on a tree where placeholders stand: no file of it is read and nothing is written', () => {
    const w = placeWorld();
    place(w);
    const before = filesOf(w.dir);
    for (const write of [false, true]) {
      const { lines, ports } = portsOf(w);
      expect(packCommand({ pack: true, ...(write ? { write: true } : {}) }, w.config, w.cues, ports)).toMatchObject({ exitCode: write ? 2 : 0, held: true });
      expect(lines.at(-2)).toBe(`HELD: ${PLACING_HOLD}`);
      expect(lines.at(-1)).toBe('No file of the private sound repo was read and nothing was written.');
    }
    expect(filesOf(w.dir)).toEqual(before);
  });

  it('stops where nothing is placed: a ship folder with every file in it and no stamp is not packed', () => {
    const w = placeWorld();
    for (const id of ['T01.1', 'T02.1', 'T03.1']) writeFileSync(join(w.shipDir, `${id}.wav`), readFileSync(join(w.sourceDir, `${id}.wav`)));
    const before = filesOf(w.dir);
    const { lines, ports } = portsOf(w);
    expect(packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 1, held: false });
    expect(lines.at(-2)).toContain('STOPPED: nothing is placed: no stamp stands in ship');
    expect(filesOf(w.dir)).toEqual(before);
  });

  it('packs the placed takes and no other: the index traces each to its row and its sum, calls each a placeholder, and lists what stays silent', () => {
    const w = placeWorld();
    place(w);
    writeFileSync(join(w.shipDir, 'T77.1.wav'), tone({ seconds: 0.5 }));
    const dry = portsOf(w);
    const beforeDry = filesOf(w.dir);
    expect(packCommand({ pack: true, placeholders: true }, w.config, w.cues, dry.ports)).toMatchObject({ exitCode: 0, held: false });
    expect(dry.lines.at(-1)).toContain('A dry run: nothing was encoded and nothing was written.');
    expect(filesOf(w.dir)).toEqual(beforeDry);

    const { lines, ports } = portsOf(w);
    const res = packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports);
    expect(res).toMatchObject({ exitCode: 0, held: false });
    expect(lines.filter((l) => l.startsWith('REFUSED: ')).map((l) => l.split(':')[1].trim())).toEqual(['sfx/ship/T77.1.wav', 'sfx/ship/model-test']);
    expect(lines.find((l) => l.startsWith('SILENT: '))).toContain('row 4, T04.1');
    expect(readdirSync(w.packsDir)).toEqual(['pack-01.flac']);

    const text = readFileSync(w.indexPath, 'utf8');
    const index = JSON.parse(text);
    expect(index.placing).toEqual({ status: 'placeholder', repo: 'a-private-repo-of-the-test', head: w.head, allowList: ALLOW_LIST_PATH, allowListSha256: w.allowSha256 });
    const sounds = index.packs.flatMap((p) => p.sounds);
    expect(sounds.map((s) => s.id)).toEqual(['T01.1', 'T02.1', 'T03.1', 'T05.1']);
    for (const s of sounds) {
      const onList = w.allow.rows.find((r) => r.take === s.id);
      expect(s).toMatchObject({ row: onList.row, takeSha256: onList.sha256, status: 'placeholder', fix: s.id === 'T05.1' ? 'mended before the placing' : 'unfixed' });
      expect(String(w.rows[s.row - 1].cue_file)).toBe(s.id);
    }
    expect(index.silent).toEqual([{ take: 'T04.1', cue: 'T04', row: 4, why: expect.stringContaining('its cue stays silent') }]);
    expect(index.silentCues).toEqual(['T04', 'T09']);
    for (const word of NEVER_STAMPED) expect(text.toLowerCase().replace(/"why": "[^"]*"/g, '')).not.toContain(word);
    expect(indexFaults(index, { limitBytes: w.config.repo.hostedFileMaxMb * MB, takes: PLACED })).toEqual([]);
    expect(placingFaults(index)).toEqual([]);
    // The world's own reader takes the index with what it holds more, and gives a slice for each placed cue alone.
    const slices = readPackIndex(index);
    expect([...slices.keys()].sort()).toEqual(['T01', 'T02', 'T03', 'T05']);
    // Nothing of sound outside the private tree: the public side of the world of the test holds the index alone.
    expect(filesOf(join(w.dir, 'public-repo')).map((l) => l.split(' ')[0])).toEqual(['audio/packs.json']);
    // The takes as bought are as they were.
    expect(git(w.privateDir, 'status', '--porcelain').split('\n').filter((l) => !l.startsWith('??'))).toEqual([]);
  });

  it('a file of ship changed after the placing has a hash off the list: it is not packed and nothing is written', () => {
    const w = placeWorld();
    place(w);
    writeFileSync(join(w.shipDir, 'T03.1.wav'), tone({ seconds: 0.5, hz: [441, 661] }));
    const before = filesOf(w.dir);
    const { lines, ports } = portsOf(w);
    expect(packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 1 });
    expect(lines.at(-2)).toContain('the file of T03.1 in ship has the sum');
    expect(lines.at(-2)).toContain('it changed after the placing');
    expect(lines.at(-1)).toBe('Nothing was written.');
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.indexPath)).toBe(false);
  });

  it('the packer itself holds each file to the sum it was stamped with, and packs no take the ledger does not let through', () => {
    const w = placeWorld();
    place(w);
    const read = readPlacing({ shipDir: w.shipDir, allow: w.allow, allowSha256: w.allowSha256 });
    expect(read.ok).toBe(true);
    const before = filesOf(w.dir);
    const pack = (placed, rows = w.rows) => runPack({
      config: w.config, cues: w.cues, rows, recordOf: w.recordOf, shipDir: w.shipDir, packsDir: w.packsDir, indexPath: w.indexPath, write: true,
      placing: { placed, notPlaced: read.notPlaced, repo: read.stamp.repo, head: read.stamp.head, allowList: ALLOW_LIST_PATH, allowListSha256: w.allowSha256 },
    });
    const other = new Map(read.placed);
    other.set('T01.1', { ...other.get('T01.1'), shipSha256: 'd'.repeat(64) });
    const res = pack(other);
    expect(res.ok).toBe(false);
    expect(res.refusal).toBe('the file of T01.1 in ship has not the sum it was stamped with: a hash off the allow list is never packed');
    const gone = pack(read.placed, w.rows.filter((r) => r.cue_file !== 'T02.1'));
    expect(gone.ok).toBe(false);
    expect(gone.refusal).toContain('the stamp places takes that the ledger and the records do not let into a pack: T02.1');
    expect(pack(new Map()).refusal).toBe('no take is placed: there is nothing to pack');
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.indexPath)).toBe(false);
  });

  it('a stamp made by another allow list than the one the repo holds is not packed by', () => {
    const w = placeWorld();
    place(w);
    const { lines, ports } = portsOf(w, { allowText: w.allowText.replace('# an allow list of the test', '# another allow list') });
    expect(packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 1 });
    expect(lines.at(-2)).toContain('was made by another allow list');
    expect(existsSync(w.indexPath)).toBe(false);
  });

  it('an index of placeholders that says approved or final of itself or of a sound is no index', () => {
    const w = placeWorld();
    place(w);
    const { ports } = portsOf(w);
    packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports);
    const read = () => JSON.parse(readFileSync(w.indexPath, 'utf8'));
    const faultsOf = (change) => { const index = read(); change(index); return placingFaults(index).join('\n'); };
    expect(faultsOf((x) => { x.placing.status = 'approved'; })).toContain('the index\'s own status is "placeholder" and nothing else');
    expect(faultsOf((x) => { x.placing.status = 'approved'; })).toContain('holds the word "approved"');
    expect(faultsOf((x) => { x.packs[0].sounds[0].status = 'final'; })).toContain('holds the word "final"');
    expect(faultsOf((x) => { x.packs[0].sounds[0].fix = 'complete'; })).toContain('holds the word "complete"');
    expect(faultsOf((x) => { x.packs[0].sounds[1].passed = true; })).toContain('holds the word "passed"');
    expect(faultsOf((x) => { delete x.packs[0].sounds[0].row; })).toContain('`row` is its row of the ledger');
    expect(faultsOf((x) => { x.packs[0].sounds[0].takeSha256 = 'abc'; })).toContain('`takeSha256` is 64 hex digits');
    expect(faultsOf((x) => { delete x.placing; })).toContain('it has no `placing`');
  });
});

describe('the worlds of these tests (tests/sound/place-world.mjs; the deputy\'s note n4208 of Dec 11, 2026)', () => {
  it('two worlds laid out alike are two repos apart with one head and the same files, and a change in one is in no other', () => {
    const one = placeWorld();
    const two = placeWorld();
    expect(one.dir).not.toBe(two.dir);
    expect(one.privateDir.startsWith(one.dir)).toBe(true);
    expect(two.privateDir.startsWith(two.dir)).toBe(true);
    expect(one.head).toBe(two.head);
    const laidOut = filesOf(two.privateDir);
    const said = JSON.stringify([two.cues, two.rows, two.config]);
    for (const w of [one, two]) {
      expect(existsSync(join(w.privateDir, '.git', 'HEAD'))).toBe(true);
      expect(filesOf(w.privateDir)).toEqual(laidOut);
      expect(JSON.stringify([w.cues, w.rows, w.config])).toBe(said);
    }
    expect(laidOut.length).toBe(FIVE.length + 2);
    // One test changes all it was handed: a take, the head, the list of cues, the rows, the config.
    writeFileSync(join(one.sourceDir, 'T01.1.wav'), tone({ seconds: 0.25 }));
    git(one.privateDir, 'commit', '-q', '-am', 'a change of one test');
    expect(headOfTree(one.privateDir)).not.toBe(one.head);
    one.cues.cues.pop();
    one.rows[0].outcome = 'changed by one test';
    one.rows.pop();
    one.config.changedByOneTest = true;
    // The world beside it, and one laid out after the change, are as they were laid out.
    const three = placeWorld();
    expect(three.dir).not.toBe(one.dir);
    expect(three.dir).not.toBe(two.dir);
    for (const w of [two, three]) {
      expect(headOfTree(w.privateDir)).toBe(one.head);
      expect(git(w.privateDir, 'status', '--porcelain')).toBe('');
      expect(filesOf(w.privateDir)).toEqual(laidOut);
      expect(JSON.stringify([w.cues, w.rows, w.config])).toBe(said);
      expect(w.allowText).toBe(one.allowText);
    }
  });

  it('a world of another list of sounds is another tree, with its own head and its own list', () => {
    const five = placeWorld();
    const lone = placeWorld([{ id: 'T01.1', seconds: 0.5 }]);
    expect(lone.head).not.toBe(five.head);
    expect(headOfTree(lone.privateDir)).toBe(lone.head);
    expect(headOfTree(five.privateDir)).toBe(five.head);
    expect(filesOf(lone.privateDir).map((f) => f.split(' ')[0])).toEqual(['sfx/ship/model-test/a-clip.txt', 'sfx/source/T01.1.wav']);
    expect(lone.rows.map((r) => r.cue_file)).toEqual(['T01.1']);
    expect(lone.allow.head).toBe(lone.head);
    expect(placeWorld([{ id: 'T01.1', seconds: 0.5 }]).head).toBe(lone.head);
    expect(placeWorld().head).toBe(five.head);
  });

  // The folder such a tree is laid out in (helpers.mjs, fileDir): asked for in a test, it outlives the test.
  const asked = {};
  it('a folder for the file, asked for in a test, is a scratch folder like any other', () => {
    asked.forTheFile = fileDir();
    asked.forTheTest = workDir();
    expect(existsSync(asked.forTheFile)).toBe(true);
    expect(existsSync(asked.forTheTest)).toBe(true);
    expect(asked.forTheFile.split('/').at(-1).slice(0, 11)).toBe(asked.forTheTest.split('/').at(-1).slice(0, 11));
    // A folder asked for after it is the test's own again.
    asked.after = workDir();
  });

  it('and stands in the next test, when the folders of the test that asked are gone', () => {
    expect(existsSync(asked.forTheFile)).toBe(true);
    expect(existsSync(asked.forTheTest)).toBe(false);
    expect(existsSync(asked.after)).toBe(false);
  });
});
