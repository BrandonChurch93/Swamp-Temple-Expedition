// Two promises of the old hold line, each held here from end to end (the lead, Dec 11, 2026, 6:49 PM MT: "Two
// promises of the old line must still be held by a test: originals of bought takes untouched, edits on copies only;
// nothing off the allow list fetched, placed or packed"; the deputy's note n4225). The cases that held a half of a
// promise before this file stand where they stood and are named in the report; these are added beside them and
// change none. Each runs the two lines of the placing as they are started, `placeCommand` and `packCommand`, on a
// world of tones (./place-world.mjs): no bought take is read, no call is made, no address is opened.
//
// FETCHED, said plainly. Neither line of the placing fetches: tests/sound/no-network.test.mjs holds that. What in
// the sound code does reach out is counted in the last case here, file by file: the paid call (lib/service.mjs,
// by curl; it brings a take that was just bought, by the plan and not by the list, since a take is on no list
// before it is bought); the question of a paid call and of a fix whether the code is the branch's (lib/code.mjs, one fetch of
// this repo, which holds no take); and three fetches of the private sound repo in sound.mjs, on the paths that buy
// and mend, two of them followed by a merge. Such a fetch brings whatever the private repo holds, on the list or
// off it: no code holds it to the list and none could. What is held is what the placing does with a tree so
// changed: nothing. The head is no longer the head the list names; and with the head let by, a take is placed only
// by its name on the list and its bytes by their sum. That is the third case.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { STAMP_FILE } from '../../pipeline/sound/lib/place.mjs';
import { packCommand, placeCommand } from '../../pipeline/sound/placing.mjs';
import { filesOf, git, placeWorld, portsOf, sha256, tone } from './place-world.mjs';
import { vi } from 'vitest';
import { mkdirSync } from 'node:fs';
import { FETCH_NOT_HELD, codeOnBranch, fetchLine, sayFetch } from '../../pipeline/sound/lib/code.mjs';
import { workDir } from './helpers.mjs';

const PLACED = ['T01.1', 'T02.1', 'T03.1', 'T05.1'];
const AS_BOUGHT = ['T01.1', 'T02.1', 'T03.1'];
const weighed = (lines) => lines.filter((l) => l.startsWith('weighed: '));
const names = (list) => list.map((l) => l.split(' ')[0]);
const stopped = (lines) => lines.find((l) => l.startsWith('STOPPED: ')) ?? '';

// What git knows of the private tree: every file it tracks with the sum of its content, the head, and what it sees
// changed or staged among the files it tracks. A take as bought is a file it tracks.
const known = (w) => ({
  tracked: git(w.privateDir, 'ls-files', '-s'),
  head: git(w.privateDir, 'rev-parse', 'HEAD'),
  changed: git(w.privateDir, 'status', '--porcelain').split('\n').filter((l) => l && !l.startsWith('??')),
  staged: git(w.privateDir, 'diff', '--cached', '--name-only'),
});

const run = (command, flags, w, over = {}) => {
  const { lines, ports } = portsOf(w, over);
  return { res: command(flags, w.config, w.cues, ports), lines };
};
const weigh = (w, over) => run(packCommand, { pack: true, placeholders: true, weigh: true }, w, over);
const place = (w, over) => run(placeCommand, { place: true, write: true }, w, over);
const pack = (w, over) => run(packCommand, { pack: true, placeholders: true, write: true }, w, over);

describe('the first promise: originals of bought takes untouched, edits on copies only', () => {
  it('originals untouched: the weighing, the place line with --write and the pack line with --write leave every take as bought where it lay, with the bytes it had', () => {
    const w = placeWorld();
    const sourceBefore = filesOf(w.sourceDir);
    const knownBefore = known(w);
    const allBefore = filesOf(w.dir);
    expect(names(sourceBefore)).toEqual(['T01.1.wav', 'T02.1.wav', 'T03.1.wav', 'T04.1.wav', 'T05.1.wav']);
    expect(knownBefore.changed).toEqual([]);

    const steps = [
      ['the weighing before the placing', () => weigh(w)],
      ['the place line with --write', () => place(w)],
      ['the weighing after the placing', () => weigh(w)],
      ['the pack line with --write', () => pack(w)],
      ['the place line with --write, a second time', () => place(w)],
    ];
    for (const [name, step] of steps) {
      expect(step().res, name).toMatchObject({ exitCode: 0 });
      // Every take as bought: there, with the bytes it had. Git: the same files with the same content, the same head,
      // nothing changed among them and nothing staged.
      expect(filesOf(w.sourceDir), name).toEqual(sourceBefore);
      expect(known(w), name).toEqual(knownBefore);
    }
    // Nothing that stood was changed or taken away, anywhere in the world: every line of before is a line of after.
    const allAfter = filesOf(w.dir);
    for (const line of allBefore) expect(allAfter, line).toContain(line);
    // What is new is the copies, the stamp, the pack and the index, and nothing else.
    expect(names(allAfter).filter((n) => !names(allBefore).includes(n))).toEqual([
      'private/packs/pack-01.flac',
      `private/sfx/ship/${STAMP_FILE}`,
      ...AS_BOUGHT.map((id) => `private/sfx/ship/${id}.wav`),
      'public-repo/audio/packs.json',
    ].sort());
  });

  it('edits on copies only: the fold and the encoding are in the pack alone; each copy in ship is still the take as bought, and the mended copy is as it was', () => {
    const w = placeWorld();
    const mendedBefore = sha256(readFileSync(join(w.shipDir, 'T05.1.wav')));
    const boughtOfMended = sha256(readFileSync(join(w.sourceDir, 'T05.1.wav')));
    expect(mendedBefore).not.toBe(boughtOfMended);
    expect(place(w).res).toMatchObject({ exitCode: 0 });
    const shipPlaced = filesOf(w.shipDir);
    const first = weigh(w);
    expect(first.res).toMatchObject({ exitCode: 0 });
    expect(weighed(first.lines).length).toBeGreaterThan(0);
    // The weighing encodes, and what it encodes is gone with it: ship as it was, no pack, no index.
    expect(filesOf(w.shipDir)).toEqual(shipPlaced);
    expect(existsSync(w.packsDir)).toBe(false);
    expect(existsSync(w.indexPath)).toBe(false);
    expect(pack(w).res).toMatchObject({ exitCode: 0 });
    // The pack is made: a new file, in a folder of its own, that is none of the takes.
    expect(readdirSync(w.packsDir)).toEqual(['pack-01.flac']);
    const packBytes = readFileSync(join(w.packsDir, 'pack-01.flac'));
    expect(packBytes.length).toBeGreaterThan(0);
    const sums = [...filesOf(w.sourceDir), ...filesOf(w.shipDir)].map((l) => l.split(' ')[1]);
    expect(sums).not.toContain(sha256(packBytes));
    // The packer read ship and wrote in it nothing: a copy is the take as bought, byte for byte, with two channels
    // as it was bought, though the sound of it in the pack is folded to one.
    expect(filesOf(w.shipDir)).toEqual(shipPlaced);
    for (const id of AS_BOUGHT) {
      const copy = readFileSync(join(w.shipDir, `${id}.wav`));
      expect(copy.equals(readFileSync(join(w.sourceDir, `${id}.wav`))), id).toBe(true);
      expect(copy.readUInt16LE(22), id).toBe(2);
    }
    const index = JSON.parse(readFileSync(w.indexPath, 'utf8'));
    expect(index.packs.flatMap((p) => p.sounds).map((s) => s.id)).toEqual(PLACED);
    // The mended copy: the edit that was made before the placing stands in ship, beside the take as bought and not
    // over it, and neither line touched either.
    expect(sha256(readFileSync(join(w.shipDir, 'T05.1.wav')))).toBe(mendedBefore);
    expect(sha256(readFileSync(join(w.sourceDir, 'T05.1.wav')))).toBe(boughtOfMended);
    // And a file in ship is never written over by a take as bought: a copy is made only where no file stands.
    const again = place(w);
    expect(again.res).toMatchObject({ exitCode: 0 });
    expect(filesOf(w.shipDir)).toEqual(shipPlaced);
  });
});

describe('the second promise: nothing off the allow list fetched, placed or packed', () => {
  // What a fetch and a merge in the private tree bring: a commit more, with a take the list does not name (a second
  // take of a cue of the list) and, where `rebought`, other bytes for a take the list does name.
  const arrived = (w, { rebought = false } = {}) => {
    writeFileSync(join(w.sourceDir, 'T01.2.wav'), tone({ seconds: 1, hz: [260, 390] }));
    if (rebought) writeFileSync(join(w.sourceDir, 'T02.1.wav'), tone({ type: 'loop', seconds: 2, hz: [120, 180] }));
    git(w.privateDir, 'add', '-A');
    git(w.privateDir, 'commit', '-q', '-m', 'takes that came after the list was made');
    expect(git(w.privateDir, 'rev-parse', 'HEAD')).not.toBe(w.head);
    expect(git(w.privateDir, 'status', '--porcelain')).toBe('');
  };

  it('a take that came into the private tree after the list was made, as a fetch and a merge bring one, is not placed, not weighed and not packed: the tree is not at the head the list names', () => {
    const w = placeWorld();
    arrived(w, { rebought: true });
    const before = filesOf(w.dir);
    for (const [name, step] of [['the place line with --write', place], ['the weighing', weigh]]) {
      const { res, lines } = step(w);
      expect(res, name).toMatchObject({ exitCode: 1 });
      expect(stopped(lines), name).toContain('nothing is placed from another tree');
      expect(weighed(lines), name).toEqual([]);
      expect(lines.at(-1), name).toBe('Nothing was written.');
      expect(filesOf(w.dir), name).toEqual(before);
    }
    // Nothing is placed, so nothing is packed: the pack line finds no stamp, makes no pack and no index.
    const packed = pack(w);
    expect(packed.res.exitCode).not.toBe(0);
    expect(packed.lines.at(-1)).toBe('Nothing was written.');
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.packsDir)).toBe(false);
    expect(existsSync(w.indexPath)).toBe(false);
    expect(existsSync(join(w.shipDir, STAMP_FILE))).toBe(false);
  });

  it('and with the head let by, the list still holds each take: other bytes for a take it names stop the run, and a take it does not name, in the ledger or not, goes nowhere', () => {
    // The head is said to be the list's, as if that bar were not there. Other bytes under a name of the list: stopped.
    const one = placeWorld();
    arrived(one, { rebought: true });
    const before = filesOf(one.dir);
    const asIfAtTheHead = { headOf: () => one.head };
    for (const [name, step] of [['the place line with --write', place], ['the weighing', weigh]]) {
      const { res, lines } = step(one, asIfAtTheHead);
      expect(res, name).toMatchObject({ exitCode: 1 });
      expect(stopped(lines), name).toContain('a hash off the list is never placed');
      expect(stopped(lines), name).toContain('T02.1');
      expect(weighed(lines), name).toEqual([]);
      expect(filesOf(one.dir), name).toEqual(before);
    }

    // A take the list does not name, alone: the run goes on with the takes of the list and the stranger is copied
    // nowhere, stamped nowhere, weighed nowhere and is in no pack.
    const two = placeWorld();
    arrived(two);
    const stranger = sha256(readFileSync(join(two.sourceDir, 'T01.2.wav')));
    const let2 = { headOf: () => two.head };
    const weighedFirst = weigh(two, let2);
    expect(weighedFirst.res).toMatchObject({ exitCode: 0 });
    expect(weighedFirst.lines.join('\n')).not.toContain('T01.2');
    expect(place(two, let2).res).toMatchObject({ exitCode: 0 });
    expect(readdirSync(two.shipDir).sort()).toEqual([STAMP_FILE, 'T01.1.wav', 'T02.1.wav', 'T03.1.wav', 'T05.1.wav', 'model-test']);
    const stampText = readFileSync(join(two.shipDir, STAMP_FILE), 'utf8');
    expect(stampText).not.toContain('T01.2');
    expect(stampText).not.toContain(stranger);
    // Laid in ship by hand, it is refused by its name and is in no pack; the index names the four of the list alone.
    writeFileSync(join(two.shipDir, 'T01.2.wav'), readFileSync(join(two.sourceDir, 'T01.2.wav')));
    const packed = pack(two, let2);
    expect(packed.res).toMatchObject({ exitCode: 0 });
    expect(packed.lines.filter((l) => l.startsWith('REFUSED: ')).map((l) => l.split(':')[1].trim())).toContain('sfx/ship/T01.2.wav');
    const text = readFileSync(two.indexPath, 'utf8');
    const index = JSON.parse(text);
    expect(index.packs.flatMap((p) => p.sounds).map((s) => s.id)).toEqual(PLACED);
    expect(text).not.toContain('T01.2');
    expect(text).not.toContain(stranger);
    // Every sound of the index has the sum the list holds for its take: nothing in the pack is off the list.
    for (const s of index.packs.flatMap((p) => p.sounds)) expect(two.allow.rows.find((r) => r.take === s.id).sha256, s.id).toBe(s.takeSha256);

    // A take the ledger holds kept, with its file as bought in the tree at the head, that the list does not name: by
    // the same three lines it is not weighed, not placed and not packed, and the others are.
    const three = placeWorld();
    const short = { allowText: three.allowText.split('\n').filter((l) => !l.startsWith('3,T03,')).join('\n') };
    expect(short.allowText).not.toContain('T03.1');
    expect(three.rows.some((r) => r.cue_file === 'T03.1')).toBe(true);
    expect(existsSync(join(three.sourceDir, 'T03.1.wav'))).toBe(true);
    const offTheList = sha256(readFileSync(join(three.sourceDir, 'T03.1.wav')));
    const w3 = weigh(three, short);
    expect(w3.res).toMatchObject({ exitCode: 0 });
    expect(weighed(w3.lines).join('\n')).not.toContain('T03.1');
    expect(place(three, short).res).toMatchObject({ exitCode: 0 });
    expect(readdirSync(three.shipDir).sort()).toEqual([STAMP_FILE, 'T01.1.wav', 'T02.1.wav', 'T05.1.wav', 'model-test']);
    const stamp3 = JSON.parse(readFileSync(join(three.shipDir, STAMP_FILE), 'utf8'));
    expect(stamp3.placed.map((p) => p.take)).toEqual(['T01.1', 'T02.1', 'T05.1']);
    expect(stamp3.notPlaced.find((n) => n.take === 'T03.1').why).toBe('it is not on the allow list');
    expect(pack(three, short).res).toMatchObject({ exitCode: 0 });
    const text3 = readFileSync(three.indexPath, 'utf8');
    expect(JSON.parse(text3).packs.flatMap((p) => p.sounds).map((s) => s.id)).toEqual(['T01.1', 'T02.1', 'T05.1']);
    expect(text3).not.toContain(offTheList);
    expect(JSON.parse(text3).silent.find((n) => n.take === 'T03.1').why).toContain('it is not on the allow list');
  });

  it('fetched: what reaches out in the sound code stands in three files that neither line of the placing loads, counted here; no other file fetches, clones, pulls or names an address', () => {
    const dir = rootPath('pipeline', 'sound');
    const files = ['mix.mjs', 'placing.mjs', 'sound.mjs', ...readdirSync(join(dir, 'lib')).filter((n) => n.endsWith('.mjs')).sort().map((n) => `lib/${n}`)];
    expect(readdirSync(dir).sort()).toEqual(['lib', 'mix.mjs', 'placing.mjs', 'sound.mjs']);
    expect(readdirSync(join(dir, 'lib')).every((n) => n.endsWith('.mjs') && statSync(join(dir, 'lib', n)).isFile())).toBe(true);
    // The code of each file, without its lines of comment.
    const code = new Map(files.map((f) => [f, readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join('\n')]));
    const count = (re) => Object.fromEntries([...code].map(([f, text]) => [f, [...text.matchAll(re)].length]).filter(([, n]) => n > 0));
    // git fetch: three of the private sound repo, in sound.mjs, and one of this repo, in lib/code.mjs.
    expect(count(/'fetch'/g)).toEqual({ 'sound.mjs': 3, 'lib/code.mjs': 1 });
    expect(count(/\['fetch', 'origin'\]/g)).toEqual({ 'sound.mjs': 3, 'lib/code.mjs': 1 });
    // The merges that follow a fetch of the private repo, and every push: in sound.mjs alone.
    expect(count(/\['merge', '--no-edit', '@\{u\}'\]/g)).toEqual({ 'sound.mjs': 2 });
    expect(count(/'merge'/g)).toEqual({ 'sound.mjs': 2 });
    expect(count(/'push'/g)).toEqual({ 'sound.mjs': 5 });
    // No other word of git that brings files from elsewhere, in any file.
    expect(count(/'(clone|pull|ls-remote|submodule|archive|bundle|remote)'/g)).toEqual({});
    // An address: the service's, in the one file that calls it, by the one program it starts for that (curl, through
    // the wrapper of the credential). No file opens an address of its own in node.
    expect(count(/https?:\/\//g)).toEqual({ 'lib/service.mjs': 1 });
    expect(count(/'(curl|wget|ssh|scp|rsync|nc)'/g)).toEqual({ 'lib/service.mjs': 1 });
    expect(code.get('lib/service.mjs')).toContain("'--', 'curl', '-sS', '-X', method, `${HOST}${path}`");
    expect(count(/\bfetch\s*\(|\bglobalThis\.fetch\b|node:https?'|node:net'|node:tls'|node:http2'|node:dgram'|node:dns'|\bWebSocket\b/g)).toEqual({});
    // The two lines of the placing and the files they are made of hold none of it.
    for (const f of ['placing.mjs', 'lib/place.mjs', 'lib/pack.mjs', 'lib/onmain.mjs']) {
      expect(code.get(f), f).not.toMatch(/'fetch'|'merge'|'push'|'clone'|'pull'|'curl'|https?:\/\/|\bfetch\s*\(/);
      expect(code.get(f), f).not.toMatch(/from '\.\.?\/(lib\/)?(service|buy|code)\.mjs'|from '\.\/sound\.mjs'|from '\.\.\/sound\.mjs'/);
    }
  });
});

// FETCHED IS NOT HELD, and the tool says so (the lead, Dec 11, 2026, 7:37 PM MT: "Fetched goes on the end list; until
// mended the tool says that promise is not held"; the deputy's note n4250). Nothing here binds a fetch to the list:
// that is a mend owed. What is held here is that the tool says it wherever it fetches: no line of the sound code
// asks git for a fetch without the line said on the line before it, and the line says these words. The tool
// started by hand, behind the trap, is in tests/sound/words.test.mjs ("npm run sound, where it fetches").
describe('fetched is not held to the allow list, and the tool says so wherever it fetches', () => {
  it('no line of the sound code fetches without the line said on the line before it: three of the private sound repo in sound.mjs, one of this repo in lib/code.mjs', () => {
    const dir = rootPath('pipeline', 'sound');
    const files = ['mix.mjs', 'placing.mjs', 'sound.mjs', ...readdirSync(join(dir, 'lib')).filter((n) => n.endsWith('.mjs')).sort().map((n) => `lib/${n}`)];
    const sites = [];
    for (const file of files) {
      const lines = readFileSync(join(dir, file), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/^\s*(\/\/|\/\*|\*)/.test(line) || !/'fetch'/.test(line)) return;
        sites.push({ file, before: lines[i - 1].trim() });
      });
    }
    expect(sites).toEqual([
      { file: 'sound.mjs', before: "sayFetch('the private sound repo');" },
      { file: 'sound.mjs', before: "sayFetch('the private sound repo');" },
      { file: 'sound.mjs', before: "sayFetch('the private sound repo');" },
      { file: 'lib/code.mjs', before: "sayFetch('this repo');" },
    ]);
  });

  it('the line, word for word: what the fetch brings is not bound to the allow list; that promise is not held; what is fetched is never placed or packed unless the list names it', () => {
    expect(FETCH_NOT_HELD).toBe('what this fetch brings is not bound to the allow list: that promise is not held; what is fetched is never placed or packed unless the list names it');
    expect(fetchLine('the private sound repo')).toBe(`FETCHING from the private sound repo: ${FETCH_NOT_HELD}`);
    expect(fetchLine('this repo')).toBe(`FETCHING from this repo: ${FETCH_NOT_HELD}`);
    expect(fetchLine('this repo').split('\n')).toHaveLength(1);
    const said = [];
    sayFetch('the private sound repo', (line) => said.push(line));
    expect(said).toEqual([fetchLine('the private sound repo')]);
  });

  it('the question whether the sound code is the branch\'s says the line each time it is asked, and before git is asked for the fetch', () => {
    // A repo of the test with no origin at all: the fetch fails on this machine and reaches nothing.
    const root = join(workDir(), 'repo');
    mkdirSync(root);
    git(root, 'init', '-q');
    const said = [];
    const spy = vi.spyOn(console, 'log').mockImplementation((line) => { said.push(line); });
    let first;
    let second;
    try {
      first = codeOnBranch({ root, branch: 'main' });
      second = codeOnBranch({ root, branch: 'main' });
    } finally {
      spy.mockRestore();
    }
    expect(said).toEqual([fetchLine('this repo'), fetchLine('this repo')]);
    expect(first.ok).toBe(false);
    expect(first.why).toContain('the fetch of this repo failed');
    expect(second.ok).toBe(false);
    // A question that names no branch asks no fetch and says no line.
    const quiet = [];
    const spy2 = vi.spyOn(console, 'log').mockImplementation((line) => { quiet.push(line); });
    try {
      expect(codeOnBranch({ root, branch: '' }).ok).toBe(false);
    } finally {
      spy2.mockRestore();
    }
    expect(quiet).toEqual([]);
  });
});
