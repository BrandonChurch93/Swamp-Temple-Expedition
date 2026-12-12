// The build's copy of the sound packs (kit/12-SOUND.md, 10. Where the sound files live): "Packs are built from
// `audio/private/sfx/ship/` and copied into `public/audio/` at build time; `public/audio/` is ignored by the public
// repo too. The live address is deployed from the lead's workspace, so it carries them." And: "A deploy made from
// the public repo alone builds a silent world, and that is not a startup failure."
//
// The lead's terms of Dec 11, 2026, 11:52 AM MT (the deputy's note n4180): "Packs only, no piece at an address by
// itself." So what is copied is a pack that the index names (audio/packs.json, text of the public repo), with the
// bytes the index holds a sum of, and nothing else: no take, no file of ship, no file of the packs' folder that
// the index does not name. The folder it copies into holds nothing but those packs, or the build stops.
//
// It runs in the build alone and opens no address: it reads two folders of this machine and writes into one.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** A pack's file is a plain name of its own: no folder and no address (as the world's reader takes it). */
const PACK_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export interface SoundPacksCopied {
  /** The packs that stand in the public folder after the run, by name: each one the index names, with its sum. */
  packs: string[];
  /** Of those, the ones this run wrote; the others stood there already with the same bytes. */
  written: string[];
  /** Why nothing was copied, where nothing was: the world of this build is silent. Null where packs were copied. */
  silent: string | null;
  /** Files of the packs' folder that the index does not name: they are not copied. */
  notNamed: string[];
}

export interface SoundPacksPlaces {
  /** The index, text of the public repo. */
  indexPath: string;
  /** The folder of the private sound repo that holds the packs. */
  packsDir: string;
  /** The folder of the site's public files the packs are copied into. */
  publicAudioDir: string;
}

/** What the one line of a build says of sound. */
export interface SoundOfTheBuild {
  /** How many packs the site of this build carries: 0 is a silent world. */
  packs: number;
  /** How many pieces those packs hold, by the index. */
  pieces: number;
  /** What those packs weigh together, in bytes. */
  bytes: number;
  /** The line itself. */
  line: string;
}

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const visible = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith('.')).sort() : []);

/**
 * Copies the packs the index names from the private folder into the public one. Where the repo holds no index, or
 * no pack stands in the private folder, it copies nothing and says why: that build is silent and it is no failure.
 * Where packs stand, everything must agree or it throws, and so stops the build, having written nothing: every
 * pack of the index is there with the weight and the sum the index holds, and the public folder holds no other file.
 */
export function copySoundPacks({ indexPath, packsDir, publicAudioDir }: SoundPacksPlaces): SoundPacksCopied {
  const strays = (named: Set<string>): string[] => visible(publicAudioDir).filter((f) => !named.has(f));
  const none = (silent: string): SoundPacksCopied => {
    // A silent build ships no sound: a file left in the public folder would stand at an address by itself.
    const left = strays(new Set());
    if (left.length > 0) throw new Error(`sound packs: ${silent}, and files stand in the public audio folder (${left.join(', ')}): no piece ships at an address by itself. Nothing is removed here.`);
    return { packs: [], written: [], silent, notNamed: [] };
  };
  const inPrivate = visible(packsDir);
  if (inPrivate.length === 0) return none('no sound packs stand in the private sound repo on this machine');
  if (!existsSync(indexPath)) return none('the repo holds no pack index');

  let index: unknown;
  try { index = JSON.parse(readFileSync(indexPath, 'utf8')); } catch (e) { throw new Error(`sound packs: the pack index does not read: ${(e as Error).message}`); }
  const packs = (index as { packs?: unknown } | null)?.packs;
  if (!Array.isArray(packs)) throw new Error('sound packs: the pack index is not an object with a list `packs`');
  const named = new Set<string>();
  const copies: { file: string; bytes: Buffer }[] = [];
  for (const [at, pack] of packs.entries()) {
    const { file, sha256: sum, bytes } = (pack ?? {}) as { file?: unknown; sha256?: unknown; bytes?: unknown };
    if (typeof file !== 'string' || !PACK_FILE.test(file)) throw new Error(`sound packs: pack ${at} of the index names no plain file of its own: got ${JSON.stringify(file)}`);
    if (named.has(file)) throw new Error(`sound packs: the index names the pack ${file} twice`);
    named.add(file);
    const from = join(packsDir, file);
    if (!existsSync(from)) throw new Error(`sound packs: the index names ${file}, and no such pack stands in the private sound repo on this machine`);
    const data = readFileSync(from);
    if (data.length !== bytes) throw new Error(`sound packs: ${file} weighs ${data.length} bytes, and the index holds ${JSON.stringify(bytes)}`);
    if (sha256(data) !== sum) throw new Error(`sound packs: ${file} has not the sum the index holds for it: it is not copied`);
    copies.push({ file, bytes: data });
  }
  const left = strays(named);
  if (left.length > 0) throw new Error(`sound packs: files stand in the public audio folder that the index does not name (${left.join(', ')}): packs only, no piece at an address by itself. Nothing is removed here.`);

  // Everything agrees: only now is anything written.
  mkdirSync(publicAudioDir, { recursive: true });
  const written: string[] = [];
  for (const copy of copies) {
    const to = join(publicAudioDir, copy.file);
    if (existsSync(to) && sha256(readFileSync(to)) === sha256(copy.bytes)) continue;
    copyFileSync(join(packsDir, copy.file), to);
    written.push(copy.file);
  }
  return { packs: [...named].sort(), written, silent: null, notNamed: inPrivate.filter((f) => !named.has(f)) };
}

/**
 * What a build says of sound, in one line, whether it carries a pack or none: pack or no pack, the pieces in the
 * packs, and their bytes (the lead, Dec 11, 2026, 1:24 PM MT, as the deputy's note n4201 brought it: "Each build
 * prints one line: pack or no pack, pieces, bytes."). The pieces and the bytes are read from the index for the
 * packs that were copied, whose weight the copy held to it; a silent build has none of either.
 */
export function soundOfTheBuild(copied: SoundPacksCopied, indexPath: string, publicName = 'public'): SoundOfTheBuild {
  if (copied.silent !== null) {
    return { packs: 0, pieces: 0, bytes: 0, line: `sound: NO PACK, 0 pieces, 0 bytes: ${copied.silent}; the world of this build is silent` };
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as { packs: { file: string; bytes: number; sounds?: unknown }[] };
  const named = index.packs.filter((p) => copied.packs.includes(p.file));
  const pieces = named.reduce((t, p) => t + (Array.isArray(p.sounds) ? p.sounds.length : 0), 0);
  const bytes = named.reduce((t, p) => t + p.bytes, 0);
  const packs = copied.packs.length;
  return {
    packs, pieces, bytes,
    line: `sound: ${packs} ${packs === 1 ? 'PACK' : 'PACKS'} (${copied.packs.join(', ')}), ${pieces} pieces, ${bytes} bytes, in ${publicName}/audio/; ${copied.written.length} written by this build${copied.notNamed.length > 0 ? `; not named by the index and not copied: ${copied.notNamed.join(', ')}` : ''}`,
  };
}

/** The build's step for sound: the copy, then the one line, said whatever the copy found. It throws where the copy does. */
export function soundStepOfTheBuild(places: SoundPacksPlaces, say: (line: string) => void, publicName = 'public'): SoundOfTheBuild {
  const said = soundOfTheBuild(copySoundPacks(places), places.indexPath, publicName);
  say(said.line);
  return said;
}
