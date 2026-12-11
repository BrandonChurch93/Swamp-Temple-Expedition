// A sound at a cue (kit/12-SOUND.md, 10. Where the sound files live). The live world loads packs: several sounds
// in one file, with an index that names each sound's start and length (audio/packs.json, text, inside the code).
// No generated sound stands at an address by itself, so nothing here names a file of one sound. Where the repo
// holds no index the world is silent, and that is no failure. The index is read in the one form the packer writes
// (pipeline/sound: the tools' mail 183 and the deputy's note n4122 of Dec 11, 2026): it names the `sampleRate` its
// frames count in, and a sound's `start` is a whole count of those frames. This file holds only the rule: which slice
// of which pack a cue plays. A loop is played once, as a shot is: when a loop ends is no rule of this file yet. It reads no device and no file and plays nothing, so it runs in node as it runs on the page
// (./interface.ts hands the page what happened in a tick; ../main.ts asks this file and ./cue-voice.ts plays).

/** Where the packs stand on the site: a relative address under the page, where the build copies them (public/audio/). */
export const PACKS_ADDRESS = 'audio/';

/** One slice of a pack to play: the cue it is, the pack's file under PACKS_ADDRESS, where it starts (the index's `start` over its `sampleRate`) and how long it is. */
export interface CuePlay {
  cue: string;
  file: string;
  startSeconds: number;
  seconds: number;
}

/** A pack's file is a plain name of its own: no folder, no address, nothing that leads out of the packs. */
const FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Reads the pack index strictly: { sampleRate, packs: [{ file, sounds: [{ cue, start, seconds }] }] }, where
 * `sampleRate` is a whole number over 0 and `start` a whole count of frames at that rate, 0 or more. The other keys
 * the packer writes (a pack's channels, frames, bytes and sum; a sound's id, type and length) are passed by.
 * Answers the slices of each cue, in the index's order (a cue with several takes has several). No index
 * (undefined, null) is a silent world: no slices. A wrong index is an Error in plain words; the caller says it
 * and plays nothing.
 */
export function readPackIndex(raw: unknown): Map<string, CuePlay[]> {
  const slices = new Map<string, CuePlay[]>();
  if (raw === undefined || raw === null) return slices;
  if (!isRecord(raw) || !Array.isArray(raw.packs)) throw new Error('The pack index (audio/packs.json) is not an object with a list `packs`.');
  const { sampleRate } = raw;
  if (typeof sampleRate !== 'number' || !Number.isInteger(sampleRate) || sampleRate <= 0) throw new Error(`The pack index (audio/packs.json) names no rate its frames count in: \`sampleRate\` is a whole number over 0; got ${JSON.stringify(sampleRate)}.`);
  const files = new Set<string>();
  raw.packs.forEach((pack: unknown, at: number) => {
    if (!isRecord(pack) || typeof pack.file !== 'string' || !FILE.test(pack.file)) {
      throw new Error(`Pack ${at} of audio/packs.json names no file of its own under ${PACKS_ADDRESS}: \`file\` is a plain file name, with no folder and no address; got ${JSON.stringify(isRecord(pack) ? pack.file : pack)}.`);
    }
    const file = pack.file;
    if (files.has(file)) throw new Error(`audio/packs.json names the pack ${file} twice.`);
    files.add(file);
    if (!Array.isArray(pack.sounds)) throw new Error(`The pack ${file} of audio/packs.json has no list \`sounds\`.`);
    if (pack.sounds.length < 2) throw new Error(`The pack ${file} of audio/packs.json holds one sound alone, or none: a pack holds several (kit/12-SOUND.md, 10).`);
    pack.sounds.forEach((sound: unknown, n: number) => {
      const where = `Sound ${n} of the pack ${file} of audio/packs.json`;
      if (!isRecord(sound)) throw new Error(`${where} is not an object.`);
      if (typeof sound.cue !== 'string' || sound.cue === '') throw new Error(`${where} names no cue: \`cue\` is an id of sound/cues.json.`);
      const { start, seconds } = sound;
      if (typeof start !== 'number' || !Number.isInteger(start) || start < 0) throw new Error(`${where} (${sound.cue}): \`start\` is a whole count of frames, 0 or more; got ${JSON.stringify(start)}.`);
      if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) throw new Error(`${where} (${sound.cue}): \`seconds\` is a number over 0; got ${JSON.stringify(seconds)}.`);
      const list = slices.get(sound.cue) ?? [];
      list.push({ cue: sound.cue, file, startSeconds: start / sampleRate, seconds });
      slices.set(sound.cue, list);
    });
  });
  return slices;
}

export class CueSounds {
  /** How many times each cue was played: its takes are given in turn, by count and by no chance. */
  private played = new Map<string, number>();

  constructor(private readonly slices: ReadonlyMap<string, readonly CuePlay[]>) {}

  /** True where no cue has a slice: nothing is ever played. */
  get silent(): boolean {
    return this.slices.size === 0;
  }

  /** After a tick: the slices to play for what happened in it. Only a cue plays, and only one the index names. */
  after(events: readonly unknown[]): CuePlay[] {
    const out: CuePlay[] = [];
    for (const event of events) {
      if (!isRecord(event) || event.kind !== 'cue' || typeof event.cue !== 'string') continue;
      const takes = this.slices.get(event.cue);
      if (!takes || takes.length === 0) continue;
      const count = this.played.get(event.cue) ?? 0;
      this.played.set(event.cue, count + 1);
      out.push({ ...takes[count % takes.length] });
    }
    return out;
  }
}
