// A sound at a cue (the deputy's note n3798 of Dec 10, 2026, piece 4). Until now a cue set off in a tick was kept
// in the run and nothing on the page heard it. kit/12-SOUND.md, 10. Where the sound files live: the live world
// loads packs (several sounds in one file) with an index that names each sound's start and length; no generated
// sound stands at an address by itself; where no pack stands the world is silent, and that is no failure.
//
// What is read here, by name:
//   - the engine's `readPackIndex` of src/capture/cue-sound.ts: the pack index as text, in the one form the packer
//     writes (the tools' mail 183 and the deputy's note n4122 of Dec 11, 2026: the index names its `sampleRate`;
//     packs, each a file and its sounds; a sound names its cue, its `start` in whole frames of that rate and its
//     length in `seconds`), read strictly; a slice starts at `start` over `sampleRate`; no index at all is a silent
//     world and no fault;
//   - the engine's `CueSounds` of the same file: after a tick it is handed what happened in it and answers the
//     slices to play, one for each cue the index names, the takes of one cue in turn;
//   - the engine's `WorldRun.eventsAt(tick)` of src/capture/world.ts: what happened in one tick.
// No page, no device, no sound file, nothing played: no file is placed and none is read.
import { describe, expect, it } from 'vitest';
import { CueSounds, PACKS_ADDRESS, readPackIndex } from '../../src/capture/cue-sound.ts';
import { WorldRun, type WorldSeam } from '../../src/capture/world.ts';

/** An index in the form of audio/packs.json, with every key the packer writes: two packs, one cue with two takes, a loop among the shots. Typed here, no file read. */
const index = () => ({
  sampleRate: 48000,
  packs: [
    {
      file: 'pack-01.flac', channels: 1, frames: 120000, bytes: 1000, sha256: 'a'.repeat(64),
      sounds: [
        { id: 'E07.1', cue: 'E07', type: 'shot', start: 0, length: 60000, seconds: 1.25 },
        { id: 'S01.1', cue: 'S01', type: 'shot', start: 72000, length: 19200, seconds: 0.4 },
        { id: 'S01.2', cue: 'S01', type: 'shot', start: 96000, length: 24000, seconds: 0.5 },
      ],
    },
    {
      file: 'pack-02.flac', channels: 1, frames: 1560000, bytes: 2000, sha256: 'b'.repeat(64),
      sounds: [
        { id: 'A01.1', cue: 'A01', type: 'loop', start: 0, length: 1440000, seconds: 30 },
        { id: 'U03.1', cue: 'U03', type: 'shot', start: 1464000, length: 96000, seconds: 2 },
      ],
    },
  ],
});
const cue = (id: string) => ({ kind: 'cue', cue: id, from: 'a test' });

describe('a sound at a cue', () => {
  it('a world with no index is silent: nothing to play at any cue, and no fault', () => {
    for (const none of [undefined, null]) {
      const sounds = new CueSounds(readPackIndex(none));
      expect(sounds.silent).toBe(true);
      expect(sounds.after([cue('E07'), cue('A01')])).toEqual([]);
    }
    expect(new CueSounds(readPackIndex({ sampleRate: 48000, packs: [] })).silent).toBe(true);
  });

  it('plays the slice of the pack the index names for a cue: the file, the start (its frames over the index\'s rate), the length', () => {
    const sounds = new CueSounds(readPackIndex(index()));
    expect(sounds.silent).toBe(false);
    expect(sounds.after([cue('E07')])).toEqual([{ cue: 'E07', file: 'pack-01.flac', startSeconds: 0, seconds: 1.25 }]);
    expect(sounds.after([cue('U03'), cue('A01')])).toEqual([
      { cue: 'U03', file: 'pack-02.flac', startSeconds: 30.5, seconds: 2 },
      { cue: 'A01', file: 'pack-02.flac', startSeconds: 0, seconds: 30 },
    ]);
    // The start is counted in frames of the index's own rate, whatever that rate is.
    const other = index();
    other.sampleRate = 44100;
    other.packs[0].sounds[1].start = 66150;
    expect(new CueSounds(readPackIndex(other)).after([cue('S01')])).toEqual([{ cue: 'S01', file: 'pack-01.flac', startSeconds: 1.5, seconds: 0.4 }]);
  });

  it('gives the takes of one cue in turn, by count and by no chance', () => {
    const sounds = new CueSounds(readPackIndex(index()));
    const starts = [];
    for (let i = 0; i < 5; i += 1) starts.push(sounds.after([cue('S01')])[0].startSeconds);
    expect(starts).toEqual([1.5, 2, 1.5, 2, 1.5]);
    const again = new CueSounds(readPackIndex(index()));
    expect(again.after([cue('S01'), cue('S01')]).map((p) => p.startSeconds)).toEqual([1.5, 2]);
  });

  it('hears cues alone: no other thing that happened plays, and a cue the index does not name is silent', () => {
    const sounds = new CueSounds(readPackIndex(index()));
    expect(sounds.after([])).toEqual([]);
    expect(sounds.after([{ kind: 'table', event: {} }, { kind: 'setBack', id: 'x', cause: 0 }, null, 'E07', { cue: 'E07' }])).toEqual([]);
    expect(sounds.after([cue('Z99')])).toEqual([]);
    expect(sounds.after([cue('Z99'), { kind: 'table', event: {} }, cue('E07')]).map((p) => p.cue)).toEqual(['E07']);
  });

  it('says a wrong index in plain words, and takes no pack of one sound and no file outside the packs', () => {
    const bad = (change: (i: ReturnType<typeof index>) => unknown): string => {
      const i = index();
      const out = change(i);
      try {
        readPackIndex(out === undefined ? i : out);
      } catch (e) {
        return (e as Error).message;
      }
      return '';
    };
    expect(bad(() => 'packs')).toMatch(/audio\/packs\.json/);
    expect(bad(() => ({ sounds: [] }))).toMatch(/packs/);
    expect(bad((i) => { i.packs[0].sounds[0].start = -1; })).toMatch(/pack-01\.flac.*`start`/);
    expect(bad((i) => { i.packs[0].sounds[1].start = 72000.5; })).toMatch(/pack-01\.flac.*`start`/);
    expect(bad((i) => { i.packs[0].sounds[1].seconds = 0; })).toMatch(/pack-01\.flac.*seconds/);
    expect(bad((i) => { (i.packs[1].sounds[0] as { cue: unknown }).cue = ''; })).toMatch(/pack-02\.flac.*cue/);
    expect(bad((i) => { i.packs[1].sounds.pop(); })).toMatch(/pack-02\.flac.*one sound alone/);
    // The rate the frames count in is the index's own: a whole number over 0, and never guessed.
    for (const rate of [undefined, 0, -48000, 44100.5, '48000']) {
      expect(bad((i) => { (i as { sampleRate: unknown }).sampleRate = rate; })).toMatch(/`sampleRate`/);
    }
    // A sound of the form of Dec 10, with its start in seconds and none in frames, is refused by name.
    expect(bad((i) => { const sound = i.packs[0].sounds[0] as { start?: number; startSeconds?: number }; delete sound.start; sound.startSeconds = 0; })).toMatch(/pack-01\.flac.*`start`/);
    for (const file of ['../pack.flac', 'sfx/pack.flac', '/pack.flac', 'https://x.example/pack.flac', '']) {
      expect(bad((i) => { i.packs[0].file = file; })).toMatch(/file/);
    }
    expect(bad((i) => { i.packs[1].file = 'pack-01.flac'; })).toMatch(/pack-01\.flac.*twice/);
    for (const words of [bad(() => 'packs'), bad((i) => { i.packs[1].sounds.pop(); })]) expect(words).not.toMatch(/game|level|player/i);
  });

  it('names where the packs stand on the site: a relative address under the page, as the build copies them', () => {
    expect(PACKS_ADDRESS).toBe('audio/');
  });

  it('the run hands what happened in one tick, and nothing for a tick in which nothing happened', () => {
    // A seam of two numbers: the state is the tick's count, and every third tick sets off a cue.
    const seam = {
      drawings: [], setBacks: [], presetLacks: () => null, presetBuilt: () => true,
      make: () => 0,
      step: (state: number) => ({ state: state + 1, events: (state + 1) % 3 === 0 ? [cue(`T${state + 1}`)] : [] }),
      still: () => null, read: () => null, picture: () => { throw new Error('nothing is drawn here'); }, plain: (state: number) => ({ state }),
    } as unknown as WorldSeam<number, null>;
    const run = new WorldRun<number, null>(seam, 1, 'start', 60);
    run.goTo(7);
    expect(run.eventsAt(3)).toEqual([cue('T3')]);
    expect(run.eventsAt(6)).toEqual([cue('T6')]);
    for (const tick of [0, 1, 2, 4, 5, 7, 8, 900]) expect(run.eventsAt(tick)).toEqual([]);
    run.drive(null);
    run.drive(null);
    expect(run.tick).toBe(9);
    expect(run.eventsAt(9)).toEqual([cue('T9')]);
    const sounds = new CueSounds(readPackIndex({ sampleRate: 48000, packs: [{ file: 'p.flac', sounds: [{ cue: 'T9', start: 0, seconds: 1 }, { cue: 'T3', start: 48000, seconds: 1 }] }] }));
    expect(sounds.after(run.eventsAt(9))).toEqual([{ cue: 'T9', file: 'p.flac', startSeconds: 0, seconds: 1 }]);
  });
});
