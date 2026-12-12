// Tests of the build's copy of the sound packs (./sound-packs.ts; kit/12-SOUND.md, 10; the lead's term of Dec 11,
// 2026, 11:52 AM MT: "Packs only, no piece at an address by itself."). The packs here are a few bytes of text in a
// scratch folder that is removed at the end: no sound, no file of the private sound repo, no network.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copySoundPacks } from './sound-packs.ts';
import { soundStepOfTheBuild } from './sound-packs.ts';

const made: string[] = [];
afterEach(() => { for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true }); });

const sum = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');
const listing = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).sort() : []);

/** A machine of the test: a private folder with two packs, the index that names them, and no public folder yet. */
function machine({ packs = ['pack-01.flac', 'pack-02.flac'], index = true }: { packs?: string[]; index?: boolean } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'sound-packs-test-'));
  made.push(dir);
  const packsDir = join(dir, 'audio', 'private', 'packs');
  const publicAudioDir = join(dir, 'public', 'audio');
  const indexPath = join(dir, 'audio', 'packs.json');
  mkdirSync(packsDir, { recursive: true });
  writeFileSync(join(packsDir, '.gitkeep'), '');
  const entries = packs.map((file) => {
    const bytes = `the bytes of ${file}, which is no sound`;
    writeFileSync(join(packsDir, file), bytes);
    return { file, channels: 1, bytes: Buffer.byteLength(bytes), sha256: sum(bytes), sounds: [] };
  });
  if (index) writeFileSync(indexPath, `${JSON.stringify({ sampleRate: 48000, packs: entries }, null, 2)}\n`);
  const edit = (change: (x: { packs: { file: unknown; bytes: unknown; sha256: unknown }[] }) => void) => { const x = JSON.parse(readFileSync(indexPath, 'utf8')); change(x); writeFileSync(indexPath, JSON.stringify(x)); };
  return { dir, packsDir, publicAudioDir, indexPath, places: { indexPath, packsDir, publicAudioDir }, edit };
}

describe('the build\'s copy of the sound packs into public/audio', () => {
  it('copies each pack the index names, byte for byte, and nothing else; the private folder is left as it was', () => {
    const m = machine();
    writeFileSync(join(m.packsDir, 'an-old-pack.flac'), 'a file the index does not name');
    const before = listing(m.packsDir).map((f) => `${f} ${sum(readFileSync(join(m.packsDir, f)))}`);
    const res = copySoundPacks(m.places);
    expect(res).toEqual({ packs: ['pack-01.flac', 'pack-02.flac'], written: ['pack-01.flac', 'pack-02.flac'], silent: null, notNamed: ['an-old-pack.flac'] });
    expect(listing(m.publicAudioDir)).toEqual(['pack-01.flac', 'pack-02.flac']);
    for (const f of res.packs) expect(readFileSync(join(m.publicAudioDir, f)).equals(readFileSync(join(m.packsDir, f)))).toBe(true);
    expect(listing(m.packsDir).map((f) => `${f} ${sum(readFileSync(join(m.packsDir, f)))}`)).toEqual(before);
    // A second build writes nothing again: the packs stand there with the same bytes.
    expect(copySoundPacks(m.places)).toMatchObject({ packs: ['pack-01.flac', 'pack-02.flac'], written: [], silent: null });
  });

  it('a machine with no pack in the private folder, or with no private folder, builds silent: nothing is copied and nothing fails', () => {
    const bare = machine({ packs: [] });
    expect(copySoundPacks(bare.places)).toEqual({ packs: [], written: [], silent: 'no sound packs stand in the private sound repo on this machine', notNamed: [] });
    expect(existsSync(bare.publicAudioDir)).toBe(false);
    const none = machine({ packs: [] });
    rmSync(join(none.dir, 'audio', 'private'), { recursive: true });
    expect(copySoundPacks(none.places).silent).toBe('no sound packs stand in the private sound repo on this machine');
    expect(existsSync(none.publicAudioDir)).toBe(false);
  });

  it('a repo with no index builds silent, though packs stand in the private folder: no pack ships that no index names', () => {
    const m = machine({ index: false });
    expect(copySoundPacks(m.places)).toEqual({ packs: [], written: [], silent: 'the repo holds no pack index', notNamed: [] });
    expect(existsSync(m.publicAudioDir)).toBe(false);
  });

  const stops: [string, (m: ReturnType<typeof machine>) => void, string][] = [
    ['a pack whose bytes are not the bytes the index holds a sum of', (m) => writeFileSync(join(m.packsDir, 'pack-02.flac'), 'the bytes of pack-02.flac, which is no sounD'), 'pack-02.flac has not the sum the index holds for it'],
    ['a pack of another weight', (m) => writeFileSync(join(m.packsDir, 'pack-01.flac'), 'shorter'), 'pack-01.flac weighs 7 bytes'],
    ['a pack of the index that is not there', (m) => { rmSync(join(m.packsDir, 'pack-02.flac')); }, 'the index names pack-02.flac, and no such pack stands'],
    ['an index that does not read', (m) => writeFileSync(m.indexPath, '{ not json'), 'the pack index does not read'],
    ['an index with no list of packs', (m) => writeFileSync(m.indexPath, '{"sampleRate":48000}'), 'is not an object with a list `packs`'],
    ['a pack named with a folder', (m) => m.edit((x) => { x.packs[0].file = '../sfx/ship/A07.1.wav'; }), 'names no plain file of its own'],
    ['a pack named as an address', (m) => m.edit((x) => { x.packs[0].file = 'https://example.invalid/pack-01.flac'; }), 'names no plain file of its own'],
    ['a pack named twice', (m) => m.edit((x) => { x.packs[1] = { ...x.packs[0] }; }), 'names the pack pack-01.flac twice'],
    ['a file in the public folder that the index does not name', (m) => { mkdirSync(m.publicAudioDir, { recursive: true }); writeFileSync(join(m.publicAudioDir, 'A07.1.wav'), 'a piece by itself, as text'); }, 'packs only, no piece at an address by itself'],
  ];
  it.each(stops)('stops the build, with nothing written, on %s', (_name, change, words) => {
    const m = machine();
    change(m);
    const before = listing(m.publicAudioDir);
    expect(() => copySoundPacks(m.places)).toThrow(words);
    expect(listing(m.publicAudioDir)).toEqual(before);
  });

  it('a silent build with a file left in the public folder stops: nothing ships at an address by itself, and nothing is removed', () => {
    const m = machine({ packs: [] });
    mkdirSync(m.publicAudioDir, { recursive: true });
    writeFileSync(join(m.publicAudioDir, 'pack-01.flac'), 'a pack of an older build');
    expect(() => copySoundPacks(m.places)).toThrow('no piece ships at an address by itself');
    expect(listing(m.publicAudioDir)).toEqual(['pack-01.flac']);
  });

  it('a pack of an older build in the public folder, named by the index with other bytes, is written again from the private folder', () => {
    const m = machine();
    mkdirSync(m.publicAudioDir, { recursive: true });
    writeFileSync(join(m.publicAudioDir, 'pack-01.flac'), 'a pack of an older build');
    expect(copySoundPacks(m.places).written).toEqual(['pack-01.flac', 'pack-02.flac']);
    expect(readFileSync(join(m.publicAudioDir, 'pack-01.flac')).equals(readFileSync(join(m.packsDir, 'pack-01.flac')))).toBe(true);
  });
});

// The lead, Dec 11, 2026, 1:24 PM MT, as the deputy's note n4201 brought it: "Each build prints one line: pack or no
// pack, pieces, bytes." The step of the build says it whatever the copy found; the plugin hands it the build's own
// way of saying (vite.config.ts, soundPacks).
describe('the one line every build says of sound', () => {
  const piecesInto = (m: ReturnType<typeof machine>, counts: number[]) => {
    const x = JSON.parse(readFileSync(m.indexPath, 'utf8'));
    x.packs.forEach((p: { sounds: unknown[] }, at: number) => { p.sounds = Array.from({ length: counts[at] }, (_, n) => ({ id: `T${at}${n}.1` })); });
    writeFileSync(m.indexPath, `${JSON.stringify(x, null, 2)}\n`);
  };

  it('with packs: PACK, how many pieces the index holds in them, and their bytes; the line is said once', () => {
    const m = machine();
    piecesInto(m, [3, 2]);
    const bytes = ['pack-01.flac', 'pack-02.flac'].reduce((t, f) => t + readFileSync(join(m.packsDir, f)).length, 0);
    const said: string[] = [];
    const res = soundStepOfTheBuild(m.places, (line) => said.push(line));
    expect(res).toEqual({ packs: 2, pieces: 5, bytes, line: said[0] });
    expect(said).toEqual([`sound: 2 PACKS (pack-01.flac, pack-02.flac), 5 pieces, ${bytes} bytes, in public/audio/; 2 written by this build`]);
    expect(listing(m.publicAudioDir)).toEqual(['pack-01.flac', 'pack-02.flac']);
    // A second build: the same line but for what it wrote.
    const again: string[] = [];
    soundStepOfTheBuild(m.places, (line) => again.push(line));
    expect(again).toEqual([`sound: 2 PACKS (pack-01.flac, pack-02.flac), 5 pieces, ${bytes} bytes, in public/audio/; 0 written by this build`]);
  });

  it('with one pack it says PACK, and it names the public folder it is handed', () => {
    const m = machine({ packs: ['pack-01.flac'] });
    piecesInto(m, [56]);
    const bytes = readFileSync(join(m.packsDir, 'pack-01.flac')).length;
    const said: string[] = [];
    soundStepOfTheBuild(m.places, (line) => said.push(line), 'site-public');
    expect(said).toEqual([`sound: 1 PACK (pack-01.flac), 56 pieces, ${bytes} bytes, in site-public/audio/; 1 written by this build`]);
  });

  it('with no pack: NO PACK, 0 pieces, 0 bytes, and why; the line is said once and nothing is copied', () => {
    const bare = machine({ packs: [] });
    const said: string[] = [];
    expect(soundStepOfTheBuild(bare.places, (line) => said.push(line))).toEqual({ packs: 0, pieces: 0, bytes: 0, line: said[0] });
    expect(said).toEqual(['sound: NO PACK, 0 pieces, 0 bytes: no sound packs stand in the private sound repo on this machine; the world of this build is silent']);
    expect(listing(bare.publicAudioDir)).toEqual([]);

    const noIndex = machine({ index: false });
    const saidToo: string[] = [];
    expect(soundStepOfTheBuild(noIndex.places, (line) => saidToo.push(line))).toMatchObject({ packs: 0, pieces: 0, bytes: 0 });
    expect(saidToo).toEqual(['sound: NO PACK, 0 pieces, 0 bytes: the repo holds no pack index; the world of this build is silent']);
    expect(listing(noIndex.publicAudioDir)).toEqual([]);
  });

  it('where the copy stops the build, no line is said: a build that fails says why by failing', () => {
    const m = machine();
    writeFileSync(join(m.packsDir, 'pack-01.flac'), 'other bytes than the index holds a sum of');
    const said: string[] = [];
    expect(() => soundStepOfTheBuild(m.places, (line) => said.push(line))).toThrow(/sound packs: /);
    expect(said).toEqual([]);
    expect(listing(m.publicAudioDir)).toEqual([]);
  });

  it('the plugin of the build says that line and no other, in every build: it hands the step the build\'s own way of saying', () => {
    const text = readFileSync(join(process.cwd(), 'vite.config.ts'), 'utf8');
    const plugin = text.slice(text.indexOf('function soundPacks(): Plugin {'), text.indexOf('export default defineConfig'));
    expect(plugin).toContain('soundStepOfTheBuild({');
    expect(plugin).toContain('}, (line) => this.info(line), PUBLIC_DIR);');
    expect(plugin.match(/this\.(info|warn)\(/g)).toHaveLength(1);
    expect(plugin).not.toContain('if (');
    expect(text).toContain('packedModels(), soundPacks()],');
  });
});
