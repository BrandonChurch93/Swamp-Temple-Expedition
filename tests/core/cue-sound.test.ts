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
import { existsSync, readFileSync } from 'node:fs';
import { cueVoice } from '../../src/capture/cue-voice.ts';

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

// A tree with no index (the lead's condition of Dec 11, 2026, 7:37 PM MT, in the deputy's note n4249, point 1: "A
// tree with no index is still tested silent, by a fixture or at the loader; name the case."). The page case of the
// world's sound (tests/core/page.test.mjs, part world.sound) stands on the repo's own index now, so this one holds
// the tree that has none, at the loader: the lines of src/main.ts that take the index into the page and wire a cue
// to the voice (src/capture/cue-voice.ts), with the real reader, the real `CueSounds` and the real voice. The
// browser's two doors are counted here in their place: `fetch`, by which alone a pack is asked for, and
// `AudioContext`, by which alone anything is played. No page is opened and no sound file is read or placed.
describe('the loader of the page in a tree with no index', () => {
  it('finds nothing where no index lies and makes a silent world of it: whatever happens, no address under audio/ is asked for and nothing is played; the same loader with an index asks for a pack once and plays its slices', async () => {
    // What the build hands the loader where no file lies at the place it looks: nothing at all, and no fault.
    expect(existsSync(new URL('../../audio/no-index-lies-here.json', import.meta.url))).toBe(false);
    const none = import.meta.glob('../../audio/no-index-lies-here.json', { eager: true, import: 'default' }) as Record<string, unknown>;
    expect(Object.keys(none)).toEqual([]);
    expect(Object.values(none)[0]).toBeUndefined();
    // The same asking finds a file that does lie in the tree: the nothing above is the tree's, not the asking's.
    const some = import.meta.glob('../../sound/cues.json', { eager: true, import: 'default' }) as Record<string, unknown>;
    expect(Object.keys(some)).toEqual(['../../sound/cues.json']);
    // The loader's own lines, as src/main.ts holds them, each once and in this order: the index is taken where it
    // lies; a world the build calls silent has no voice; the first index found is read (none: undefined); a world
    // with no slice has no voice; the one voice of the page; and nothing is handed to it but the slices of a tick.
    const main = readFileSync(new URL('../../src/main.ts', import.meta.url), 'utf8');
    const lines = [
      "const packIndexes = import.meta.glob('../audio/packs.json', { eager: true, import: 'default' }) as Record<string, unknown>;",
      '  if (page.silentWorld) return undefined;',
      '    sounds = new CueSounds(readPackIndex(Object.values(packIndexes)[0]));',
      '  if (sounds.silent) return undefined;',
      '  const play = cueVoice(PACKS_ADDRESS, (text) => console.warn(`showcase: ${text}`));',
      '    for (const slice of sounds.after(events)) play(slice);',
    ];
    const places = lines.map((line) => main.indexOf(`\n${line}\n`));
    for (const line of lines) expect(main.split(`\n${line}\n`).length - 1, line).toBe(1);
    expect(places).toEqual([...places].sort((a, b) => a - b));
    // The page's first script has no other door to a sound: one voice, and no asking and no playing of its own.
    expect(main.split('cueVoice(').length - 1).toBe(1);
    expect(main.split('PACKS_ADDRESS').length - 1).toBe(2);
    expect(main).not.toMatch(/\bfetch\(|AudioContext|new Audio\b|<audio/);

    // The two doors, counted. Both are put back as they were, whatever the case finds.
    const asked: string[] = [];
    const played: [number, number][] = [];
    let contexts = 0;
    const said: string[] = [];
    const doors = globalThis as unknown as { fetch: unknown; AudioContext: unknown };
    const before = { fetch: doors.fetch, AudioContext: doors.AudioContext };
    doors.fetch = (address: unknown) => {
      asked.push(String(address));
      return Promise.resolve({ ok: true, status: 200, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) });
    };
    doors.AudioContext = class {
      state = 'running';
      destination = {};
      constructor() { contexts += 1; }
      decodeAudioData(): Promise<object> { return Promise.resolve({}); }
      createBufferSource(): object {
        return { buffer: null, connect: () => undefined, start: (_when: number, from: number, seconds: number) => { played.push([from, seconds]); } };
      }
    };
    /** The loader, as those lines make it: what a tick's events are handed to, or nothing in a silent world. */
    const loader = (found: Record<string, unknown>): ((events: readonly unknown[]) => void) | undefined => {
      const sounds = new CueSounds(readPackIndex(Object.values(found)[0]));
      if (sounds.silent) return undefined;
      const play = cueVoice(PACKS_ADDRESS, (text) => said.push(text));
      return (events) => {
        for (const slice of sounds.after(events)) play(slice);
      };
    };
    const settled = async (): Promise<void> => { for (let n = 0; n < 4; n += 1) await new Promise((done) => setTimeout(done, 0)); };
    try {
      // No index: the loader hands the walk nothing to tell, so nothing of a tick ever reaches a voice.
      expect(loader(none)).toBeUndefined();
      // And were the voice wired all the same, with every cue of the sound list happening, twice over, among other
      // things that happen: no slice, so no address is asked for and nothing is played.
      const cues = (JSON.parse(readFileSync(new URL('../../sound/cues.json', import.meta.url), 'utf8')) as { cues: { id: string }[] }).cues.map((one) => one.id);
      expect(cues.length).toBeGreaterThan(100);
      const silent = new CueSounds(readPackIndex(Object.values(none)[0]));
      const voice = cueVoice(PACKS_ADDRESS, (text) => said.push(text));
      const happened = [...cues.map(cue), { kind: 'step' }, { kind: 'setBack', cue: cues[0] }, ...cues.map(cue)];
      for (const slice of silent.after(happened)) voice(slice);
      await settled();
      expect(asked).toEqual([]);
      expect([contexts, played.length, said.length]).toEqual([0, 0, 0]);
      // The same loader on an index: it asks, once for a pack, under audio/, and plays the slice of each cue. So the
      // counting above counts.
      const tell = loader({ '../audio/packs.json': index() });
      expect(tell).toBeDefined();
      tell!([cue('E07'), cue('S01'), cue('S01'), { kind: 'step' }]);
      await settled();
      expect(asked).toEqual([`${PACKS_ADDRESS}pack-01.flac`]);
      expect(asked.every((address) => address.startsWith('audio/'))).toBe(true);
      expect([contexts, said.length]).toEqual([1, 0]);
      expect(played).toEqual([[0, 1.25], [1.5, 0.4], [2, 0.5]]);
    } finally {
      doors.fetch = before.fetch;
      doors.AudioContext = before.AudioContext;
    }
  });
});
