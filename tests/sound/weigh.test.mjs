// The dry run that weighs (`npm run sound -- --pack --placeholders --weigh`). The lead, Dec 11, 2026, 1:24 PM MT,
// as the deputy's note n4201 brought it: "Before the placing: pack bytes by a dry run".
//
// The plain dry run encodes nothing, so it can say only what a pack weighs at most. This one encodes and proves the
// packs as a writing run does, in a scratch folder that goes with the run, and says their bytes and their sums; it
// keeps nothing. Before the placing it weighs what the place line would place, by that line's own dry run: a take
// not yet copied is read where it was bought. What it says is what the writing run then keeps, byte for byte.
// Every sound here is a tone made by sums, in a tree of the test. There is no network.
import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { STAMP_FILE } from '../../pipeline/sound/lib/place.mjs';
import { packCommand, placeCommand } from '../../pipeline/sound/placing.mjs';
import { filesOf, git, placeWorld, portsOf, sha256 } from './place-world.mjs';

const weighed = (lines) => lines.filter((l) => l.startsWith('weighed: '));
// One call with the system's scratch folder set to a folder of the test's own, so that what the packer leaves in it
// can be seen: it is put back after.
function withScratch(dir, call) {
  const was = process.env.TMPDIR;
  mkdirSync(dir, { recursive: true });
  process.env.TMPDIR = dir;
  try { return call(); } finally { if (was === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = was; }
}
const LAST = 'A dry run that weighs: the packs were encoded and proven in a scratch folder that went with the run. Nothing was kept: no pack, no index, no copy, no stamp.';

describe('the dry run that weighs', () => {
  it('before the placing: says the bytes and the sum of the pack the two lines would make, and writes nothing anywhere', () => {
    const w = placeWorld();
    const before = filesOf(w.dir);
    const scratch = join(w.dir, 'scratch-of-the-run');
    const { lines, ports } = portsOf(w);
    const res = withScratch(scratch, () => packCommand({ pack: true, placeholders: true, weigh: true }, w.config, w.cues, ports));
    expect(res).toMatchObject({ exitCode: 0, held: false });
    expect(res.res).toMatchObject({ ok: true, written: false, weighed: true });
    expect(lines).toContain('NOT PLACED YET: no stamp stands in ship. Weighed as --place would place: 4 takes, 3 of them read where they were bought.');
    expect(lines).toContain('4 sounds in 1 pack; 2 cues of the sound list stay silent.');
    expect(weighed(lines)).toHaveLength(1);
    expect(weighed(lines)[0]).toMatch(/^weighed: pack-01\.flac, \d+ bytes, SHA-256 [0-9a-f]{64}, 4 sounds$/);
    expect(lines.at(-1)).toBe(LAST);
    // Nothing anywhere: the tree of the test as it was, no stamp, no pack, no index, the private tree clean, and the
    // packer's scratch folder gone.
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(join(w.shipDir, STAMP_FILE))).toBe(false);
    expect(existsSync(w.packsDir)).toBe(false);
    expect(existsSync(w.indexPath)).toBe(false);
    expect(git(w.privateDir, 'status', '--porcelain')).toBe('');
    expect(readdirSync(scratch)).toEqual([]);

    // What it said is what the two lines then keep.
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, portsOf(w).ports)).toMatchObject({ exitCode: 0 });
    const kept = portsOf(w);
    expect(packCommand({ pack: true, placeholders: true, write: true }, w.config, w.cues, kept.ports)).toMatchObject({ exitCode: 0, held: false });
    const pack = readFileSync(join(w.packsDir, 'pack-01.flac'));
    expect(weighed(lines)[0]).toBe(`weighed: pack-01.flac, ${statSync(join(w.packsDir, 'pack-01.flac')).size} bytes, SHA-256 ${sha256(pack)}, 4 sounds`);
    expect(lines).toContain(`In all: 1 pack, ${pack.length} bytes.`);
    expect(JSON.parse(readFileSync(w.indexPath, 'utf8'))).toEqual({ ...res.res.index });
  });

  it('after the placing: weighs what stands in ship by its stamp, the same bytes and sum, and again writes nothing', () => {
    const w = placeWorld();
    const first = portsOf(w);
    packCommand({ pack: true, placeholders: true, weigh: true }, w.config, w.cues, first.ports);
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, portsOf(w).ports)).toMatchObject({ exitCode: 0 });
    const before = filesOf(w.dir);
    const { lines, ports } = portsOf(w);
    expect(packCommand({ pack: true, placeholders: true, weigh: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 0, held: false });
    expect(lines.some((l) => l.startsWith('NOT PLACED YET'))).toBe(false);
    expect(weighed(lines)).toEqual(weighed(first.lines));
    expect(lines.at(-1)).toBe(LAST);
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.packsDir)).toBe(false);
    expect(existsSync(w.indexPath)).toBe(false);
  });

  it('keeps nothing, so it does not go with --write: the pair is stopped and nothing is written', () => {
    const w = placeWorld();
    const before = filesOf(w.dir);
    const { lines, ports } = portsOf(w);
    expect(packCommand({ pack: true, placeholders: true, weigh: true, write: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 2, held: false });
    expect(lines.at(-2)).toBe('STOPPED: --weigh keeps nothing and --write keeps: one or the other');
    expect(lines.at(-1)).toBe('Nothing was written.');
    expect(filesOf(w.dir)).toEqual(before);
  });

  it('is no way past the hold: without --placeholders it is held as the plain pack line is, and reads no file of the private tree', () => {
    const w = placeWorld();
    const before = filesOf(w.dir);
    const { lines, ports } = portsOf(w);
    expect(packCommand({ pack: true, weigh: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 0, held: true });
    expect(lines.some((l) => l.startsWith('HELD: '))).toBe(true);
    expect(weighed(lines)).toEqual([]);
    expect(filesOf(w.dir)).toEqual(before);
  });

  it('weighs nothing from a tree the place line would refuse: another head, or a take whose sum is off the list', () => {
    const other = placeWorld();
    const asked = portsOf(other, { headOf: () => 'f'.repeat(40) });
    expect(packCommand({ pack: true, placeholders: true, weigh: true }, other.config, other.cues, asked.ports)).toMatchObject({ exitCode: 1, held: false });
    expect(asked.lines.find((l) => l.startsWith('STOPPED: '))).toContain('nothing is placed from another tree');
    expect(weighed(asked.lines)).toEqual([]);

    const w = placeWorld();
    const { lines, ports } = portsOf(w, { allowText: w.allowText.replace(/^(1,T01,T01\.1,)[0-9a-f]{64}/m, `$1${'0'.repeat(64)}`) });
    expect(packCommand({ pack: true, placeholders: true, weigh: true }, w.config, w.cues, ports)).toMatchObject({ exitCode: 1, held: false });
    expect(lines.find((l) => l.startsWith('STOPPED: '))).toContain('a hash off the list is never placed');
    expect(weighed(lines)).toEqual([]);
    expect(lines.at(-1)).toBe('Nothing was written.');
  });

  it('the plain dry run is as it was: it encodes nothing and says what a pack weighs at most', () => {
    const w = placeWorld();
    expect(placeCommand({ place: true, write: true }, w.config, w.cues, portsOf(w).ports)).toMatchObject({ exitCode: 0 });
    const { lines, ports } = portsOf(w);
    const res = packCommand({ pack: true, placeholders: true }, w.config, w.cues, ports);
    expect(res.res).toMatchObject({ ok: true, written: false });
    expect(res.res.weighed).toBe(undefined);
    expect(res.res.index).toBe(undefined);
    expect(weighed(lines)).toEqual([]);
    expect(lines.some((l) => /^pack-01\.flac: 4 sounds, .* at most /.test(l))).toBe(true);
    expect(lines.at(-1)).toContain('A dry run: nothing was encoded and nothing was written.');
  });
});
