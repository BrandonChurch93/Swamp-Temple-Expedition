// The count of the placeholders, pinned. The lead, Dec 11, 2026, 1:24 PM MT, as the deputy's note n4201 brought it:
// "L01.1 stays off, its check as written, no mend now; onto the fault list of sound with the reason. A test pins 56
// placed and 110 silent."
//
// Where the 110 comes from: the sound list holds 166 cues; the allow list holds 57 takes of 57 cues; one of them,
// L01.1, is not placed; 56 cues then have a sound and 166 - 56 = 110 have none.
//
// Whether L01.1 fails its check is a thing of its bytes, which are in the private sound repo and in no test. So the
// pin has three parts: (1) the numbers, held here against the text of this repo; (2) both lines hold their own
// count to the ruling before anything is written, and stop on another: shown here on a tree of the test, whose
// tones are made by sums; (3) the index, once it stands in this repo, is held to the same numbers.
// No file of the private sound repo is read, nothing is placed by a test, and there is no network.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { ALLOW_LIST_PATH, PLACEHOLDERS_RULED, STAMP_FILE, parseAllowList, ruledFault, ruledFor, runPlace } from '../../pipeline/sound/lib/place.mjs';
import { runPack } from '../../pipeline/sound/lib/pack.mjs';
import { packCommand, placeCommand } from '../../pipeline/sound/placing.mjs';
import { config, cues } from './helpers.mjs';
import { filesOf, placeWorld, portsOf } from './place-world.mjs';

// The pin.
const PLACED = 56;
const SILENT = 110;
// The one take of the list that is not placed, with its row of the ledger.
const OFF = Object.freeze({ take: 'L01.1', cue: 'L01', row: 12 });

const listText = readFileSync(rootPath(ALLOW_LIST_PATH), 'utf8');
const allow = parseAllowList(listText);
// The tree of the test places 4 of its 5 takes and leaves 2 of its 6 cues silent (./place-world.mjs).
const rulingOf = (w, over = {}) => ({ allowListSha256: w.allowSha256, placed: 4, silentCues: 2, ...over });

describe('the count of the placeholders: 56 placed, 110 silent', () => {
  it('is the ruling the two lines hold their count to, and it is of the allow list of this repo', () => {
    expect(PLACEHOLDERS_RULED).toEqual({ allowListSha256: createHash('sha256').update(listText).digest('hex'), placed: PLACED, silentCues: SILENT });
    expect(Object.isFrozen(PLACEHOLDERS_RULED)).toBe(true);
    // The lines take no other count for this list: what they hold to is this ruling unless a test hands them its own.
    const lines = readFileSync(rootPath('pipeline/sound/placing.mjs'), 'utf8');
    expect(lines).toContain('const ruledOf = (ports, list) => ruledFor(ports.ruled === undefined ? PLACEHOLDERS_RULED : ports.ruled, list.allowSha256);');
    expect(lines.match(/ruled: ruledOf\(ports, list\)|ruled = ruledOf\(ports, list\)/g)).toHaveLength(2);
    expect(ruledFor(PLACEHOLDERS_RULED, PLACEHOLDERS_RULED.allowListSha256)).toBe(PLACEHOLDERS_RULED);
    expect(ruledFor(PLACEHOLDERS_RULED, 'f'.repeat(64))).toBe(null);
  });

  it('comes from the text of this repo: 57 takes of 57 cues on the list, one of them off, 166 cues on the sound list', () => {
    expect(allow.rows).toHaveLength(57);
    expect(new Set(allow.rows.map((r) => r.cue)).size).toBe(57);
    expect(allow.rows.find((r) => r.take === OFF.take)).toMatchObject({ cue: OFF.cue, row: OFF.row });
    const placed = allow.rows.filter((r) => r.take !== OFF.take);
    expect(placed).toHaveLength(PLACED);
    const ids = cues.cues.map((c) => c.id);
    expect(ids).toHaveLength(166);
    expect(new Set(ids).size).toBe(166);
    for (const r of allow.rows) expect(ids).toContain(r.cue);
    const silent = ids.filter((id) => !placed.some((r) => r.cue === id));
    expect(silent).toHaveLength(SILENT);
    expect(silent).toContain(OFF.cue);
    expect(ids.length - PLACED).toBe(SILENT);
  });

  it('says nothing against a count that is the ruling, and says both counts against another', () => {
    expect(ruledFault(PLACEHOLDERS_RULED, { placed: PLACED, silentCues: SILENT })).toBe(null);
    expect(ruledFault(null, { placed: 1, silentCues: 1 })).toBe(null);
    for (const [placed, silentCues] of [[57, 109], [55, 111], [56, 111], [57, 110], [0, 166]]) {
      const words = ruledFault(PLACEHOLDERS_RULED, { placed, silentCues });
      expect(words).toContain(`${placed} takes would be placed and ${silentCues} cues would stay silent`);
      expect(words).toContain('56 placed and 110 silent');
      expect(words).toContain('nothing is placed or packed by another count');
    }
  });
});

describe('both lines hold their count to the ruling before anything is written', () => {
  it('with the count that was ruled, the place line places and the pack line packs', () => {
    const w = placeWorld();
    const { lines, ports } = portsOf(w, { ruled: rulingOf(w) });
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 0 });
    const res = packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports);
    expect(res).toMatchObject({ exitCode: 0, held: false });
    expect(res.res.index.packs.flatMap((p) => p.sounds)).toHaveLength(4);
    expect(res.res.index.silentCues).toHaveLength(2);
    expect(res.res.silentCues).toEqual(res.res.index.silentCues);
    expect(lines).toContain('4 sounds in 1 pack; 2 cues of the sound list stay silent.');
  });

  const off = [
    ['one more placed', { placed: 5 }],
    ['one fewer placed', { placed: 3 }],
    ['one more silent', { silentCues: 3 }],
    ['one fewer silent', { silentCues: 1 }],
  ];
  it.each(off)('the place line, dry and with --write, stops where the ruling is %s than this tree gives, and writes nothing', (_name, over) => {
    const w = placeWorld();
    const before = filesOf(w.dir);
    for (const write of [false, true]) {
      const { lines, ports } = portsOf(w, { ruled: rulingOf(w, over) });
      const res = placeCommand({ place: true, ...(write ? { write: true } : {}) }, w.config, w.cues, ports);
      expect(res).toMatchObject({ exitCode: 1 });
      expect(lines.find((l) => l.startsWith('STOPPED: '))).toContain('by this tree 4 takes would be placed and 2 cues would stay silent');
      expect(lines.at(-1)).toBe('Nothing was written.');
      expect(lines.some((l) => l.startsWith('PLACEHOLDER: '))).toBe(false);
    }
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(join(w.shipDir, STAMP_FILE))).toBe(false);
  });

  it.each(off)('the pack line, dry, weighing and with --write, stops where the ruling is %s than the placed tree gives, and writes nothing', (_name, over) => {
    const w = placeWorld();
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, portsOf(w, { ruled: rulingOf(w) }).ports)).toMatchObject({ exitCode: 0 });
    const before = filesOf(w.dir);
    for (const flags of [{}, { weigh: true }, { write: true }]) {
      const { lines, ports } = portsOf(w, { ruled: rulingOf(w, over) });
      const res = packCommand({ pack: true, placeholders: true, ...flags }, w.config, w.cues, ports);
      expect(res).toMatchObject({ exitCode: 1, held: false });
      expect(lines.find((l) => l.startsWith('STOPPED: '))).toContain('by this tree 4 takes would be packed and 2 cues would stay silent');
      expect(lines.at(-1)).toBe('Nothing was written.');
      expect(lines.some((l) => l.startsWith('kept: ') || l.startsWith('weighed: '))).toBe(false);
    }
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.packsDir)).toBe(false);
    expect(existsSync(w.indexPath)).toBe(false);
  });

  it('the run of each line stops by itself, whoever calls it: runPlace and runPack with a ruling of another count', () => {
    const w = placeWorld();
    const args = { config: w.config, cues: w.cues, rows: w.rows, recordOf: w.recordOf, allow: w.allow, allowSha256: w.allowSha256, privateDir: w.privateDir, sourceDir: w.sourceDir, shipDir: w.shipDir };
    const before = filesOf(w.dir);
    const stopped = runPlace({ ...args, write: true, ruled: rulingOf(w, { placed: 5 }) });
    expect(stopped.ok).toBe(false);
    expect(stopped.refusal).toContain('the count ruled for this allow list is 5 placed and 2 silent');
    expect(filesOf(w.dir)).toEqual(before);
    const placed = runPlace({ ...args, write: true, ruled: rulingOf(w) });
    expect(placed).toMatchObject({ ok: true, written: true });
    expect(placed.placed).toHaveLength(4);
    expect(placed.silentCues).toEqual(['T04', 'T09']);
    const placing = { placed: new Map(placed.placed.map(({ copied, ...entry }) => [entry.take, entry])), notPlaced: placed.notPlaced, repo: w.allow.repo, head: w.head, allowList: ALLOW_LIST_PATH, allowListSha256: w.allowSha256 };
    const afterPlace = filesOf(w.dir);
    const pack = runPack({ config: w.config, cues: w.cues, rows: w.rows, recordOf: w.recordOf, shipDir: w.shipDir, packsDir: w.packsDir, indexPath: w.indexPath, write: true, placing, ruled: rulingOf(w, { silentCues: 3 }) });
    expect(pack.ok).toBe(false);
    expect(pack.refusal).toContain('the count ruled for this allow list is 4 placed and 3 silent');
    expect(filesOf(w.dir)).toEqual(afterPlace);
  });

  it('a ruling of another list does not hold for this one: the tree of the test is placed by its own list', () => {
    const w = placeWorld();
    expect(ruledFor(PLACEHOLDERS_RULED, w.allowSha256)).toBe(null);
    // No `ruled` handed in: the lines take the ruling of this repo, which is of another list than the test's.
    const { ports } = portsOf(w);
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 0 });
    expect(packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 0, held: false });
  });
});

describe('the index of this repo, once the placing has written it', () => {
  const indexPath = rootPath(config.elevenlabs.sourceRepo.packIndex);

  it('holds 56 sounds, each a placeholder of the list, 110 silent cues, and L01.1 as the one take of the list that stays silent (no index stands before the placing: then there is nothing to hold)', () => {
    expect(config.elevenlabs.sourceRepo.packIndex).toBe('audio/packs.json');
    if (!existsSync(indexPath)) return;
    const index = JSON.parse(readFileSync(indexPath, 'utf8'));
    expect(index.placing).toMatchObject({ status: 'placeholder', allowList: ALLOW_LIST_PATH, allowListSha256: PLACEHOLDERS_RULED.allowListSha256, head: allow.head });
    const sounds = index.packs.flatMap((p) => p.sounds);
    expect(sounds).toHaveLength(PLACED);
    expect(sounds.map((s) => s.id).sort()).toEqual(allow.rows.filter((r) => r.take !== OFF.take).map((r) => r.take).sort());
    for (const s of sounds) expect(s.status).toBe('placeholder');
    expect(index.silentCues).toHaveLength(SILENT);
    expect(index.silentCues).toContain(OFF.cue);
    expect(index.silent.map((s) => [s.take, s.cue, s.row])).toEqual([[OFF.take, OFF.cue, OFF.row]]);
  });
});
