// A sound at a cue (the deputy's note n3798 of Dec 10, 2026, piece 4). Until now a cue set off in a tick was kept
// in the run and nothing on the page heard it. kit/12-SOUND.md, 10. Where the sound files live: the live world
// loads packs (several sounds in one file) with an index that names each sound's start and length; no generated
// sound stands at an address by itself; where no pack stands the world is silent, and that is no failure.
//
// What is read here, by name:
//   - the engine's `readPackIndex` of src/capture/cue-sound.ts: the pack index as text (the form of
//     audio/packs.json: packs, each a file and its sounds; a sound names its cue, its start and its length in
//     seconds), read strictly; no index at all is a silent world and no fault;
//   - the engine's `CueSounds` of the same file: after a tick it is handed what happened in it and answers the
//     slices to play, one for each cue the index names, the takes of one cue in turn;
//   - the engine's `WorldRun.eventsAt(tick)` of src/capture/world.ts: what happened in one tick.
// No page, no device, no sound file, nothing played: no file is placed and none is read.
import { describe, expect, it } from 'vitest';
import { CueSounds, PACKS_ADDRESS, readPackIndex } from '../../src/capture/cue-sound.ts';
import { WorldRun, type WorldSeam } from '../../src/capture/world.ts';

/** An index in the form of audio/packs.json: two packs, one cue with two takes. */
const index = () => ({
  packs: [
    { file: 'pack-01.ogg', sounds: [{ cue: 'E07', startSeconds: 0, seconds: 1.25 }, { cue: 'S01', startSeconds: 1.5, seconds: 0.4 }, { cue: 'S01', startSeconds: 2, seconds: 0.5 }] },
    { file: 'pack-02.ogg', sounds: [{ cue: 'A01', startSeconds: 0, seconds: 30 }, { cue: 'U03', startSeconds: 30.5, seconds: 2 }] },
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
    expect(new CueSounds(readPackIndex({ packs: [] })).silent).toBe(true);
  });

  it('plays the slice of the pack the index names for a cue: the file, the start, the length', () => {
    const sounds = new CueSounds(readPackIndex(index()));
    expect(sounds.silent).toBe(false);
    expect(sounds.after([cue('E07')])).toEqual([{ cue: 'E07', file: 'pack-01.ogg', startSeconds: 0, seconds: 1.25 }]);
    expect(sounds.after([cue('U03'), cue('A01')])).toEqual([
      { cue: 'U03', file: 'pack-02.ogg', startSeconds: 30.5, seconds: 2 },
      { cue: 'A01', file: 'pack-02.ogg', startSeconds: 0, seconds: 30 },
    ]);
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
    expect(bad((i) => { i.packs[0].sounds[0].startSeconds = -1; })).toMatch(/pack-01\.ogg.*startSeconds/);
    expect(bad((i) => { i.packs[0].sounds[1].seconds = 0; })).toMatch(/pack-01\.ogg.*seconds/);
    expect(bad((i) => { (i.packs[1].sounds[0] as { cue: unknown }).cue = ''; })).toMatch(/pack-02\.ogg.*cue/);
    expect(bad((i) => { i.packs[1].sounds.pop(); })).toMatch(/pack-02\.ogg.*one sound alone/);
    for (const file of ['../pack.ogg', 'sfx/pack.ogg', '/pack.ogg', 'https://x.example/pack.ogg', '']) {
      expect(bad((i) => { i.packs[0].file = file; })).toMatch(/file/);
    }
    expect(bad((i) => { i.packs[1].file = 'pack-01.ogg'; })).toMatch(/pack-01\.ogg.*twice/);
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
    const sounds = new CueSounds(readPackIndex({ packs: [{ file: 'p.ogg', sounds: [{ cue: 'T9', startSeconds: 0, seconds: 1 }, { cue: 'T3', startSeconds: 1, seconds: 1 }] }] }));
    expect(sounds.after(run.eventsAt(9))).toEqual([{ cue: 'T9', file: 'p.ogg', startSeconds: 0, seconds: 1 }]);
  });
});
