// The numbers of the world's sound as the config holds them (config/showcase.json, `mix` and `sampler.card`) and as
// the code reads them (src/sound/numbers.ts, pipeline/sound/lib/sampler.mjs). What is held:
//   every key the reading names stands in the config, and each new one has a note beside it that says it is the
//   build's starting number and gives its ground; the two shares that come from a published table name the table,
//   its address and the band taken;
//   the reading gives each pure file of src/sound its numbers in the shape it asks for, and the pure files take them;
//   a key that is missing is refused with its path, never filled in;
//   the drop of the world's sound at a set-back takes `danger.flashSeconds`, and `mix.setBack` holds no second key;
//   the reading holds no number of its own, and the sampler's one object is the config's block and nothing else.
// Nobody in the build can hear: these are starting numbers, kept by measurement and settled by Brandon's ear.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { bedsFor, bedShares, crossAt, BED_ASKS } from '../../src/sound/beds.ts';
import { lifePlays } from '../../src/sound/life.ts';
import { mechanismPlays } from '../../src/sound/loops.ts';
import { bedDb, distanceDb, forceOf, heardPlay, muffleHz, roomOf, variationOf } from '../../src/sound/mixing.ts';
import { SOUND_PATHS, soundNumbers } from '../../src/sound/numbers.ts';
import { setBackPlays, worldDropDb } from '../../src/sound/setback.ts';
// @ts-expect-error a plain module of the pipeline, with no types of its own
import { SHAPE, shapeOf } from '../../pipeline/sound/lib/sampler.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');
const TEXT = readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8');
const config = JSON.parse(TEXT) as Record<string, any>;
const copy = (): Record<string, any> => JSON.parse(TEXT);
const at = (root: unknown, path: string): unknown => path.split('.').reduce((v: any, part) => (v !== null && typeof v === 'object' ? v[part] : undefined), root);
const STARTING = "The build's starting number (addendum 005, rule 23)";

/** The keys added for the world's sound on Dec 14, 2026, each with the block that holds it. */
const NEW_KEYS: [block: string, key: string][] = [
  ['mix.distance', 'nearM'], ['mix.distance', 'rolloff'], ['mix.distance', 'farM'],
  ['mix.room', 'speedOfSoundMs'], ['mix.room', 'sabine'], ['mix.room', 'absorptionStone'], ['mix.room', 'absorptionWater'], ['mix.room', 'absorptionOpen'],
  ['mix', 'bedCrossM'],
  ['mix.force', 'quietSpeedMs'], ['mix.force', 'fullSpeedMs'], ['mix.force', 'quietDb'],
  ['mix.mechanism', 'joinSeconds'], ['mix.mechanism', 'stillSeconds'],
  ['mix.setBack', 'dropDb'], ['mix.setBack', 'returnSeconds'],
];

describe('the keys of the world\'s sound in the config', () => {
  it('every key the reading names stands in the config', () => {
    for (const path of SOUND_PATHS) expect(at(config, path), path).not.toBeUndefined();
    expect([...SOUND_PATHS]).toEqual([...SOUND_PATHS].sort());
    expect(new Set(SOUND_PATHS).size).toBe(SOUND_PATHS.length);
  });

  it('each new key is a number with a note beside it that says it is the build\'s starting number and gives its ground', () => {
    for (const [block, key] of NEW_KEYS) {
      const holder = at(config, block) as Record<string, unknown>;
      expect(typeof holder[key], `${block}.${key}`).toBe('number');
      const note = String(holder[`${key}Note`] ?? '');
      expect(note.startsWith(STARTING), `${block}.${key}Note`).toBe(true);
      // The ground: words after the opening, a sentence of its own.
      expect(note.length - STARTING.length, `${block}.${key}Note`).toBeGreaterThan(40);
      expect(SOUND_PATHS, `${block}.${key}`).toContain(`${block}.${key}`);
    }
    // The new blocks hold those keys, their notes, one note of their own, and nothing else.
    for (const block of ['mix.distance', 'mix.room', 'mix.force', 'mix.mechanism', 'mix.setBack']) {
      const keys = NEW_KEYS.filter(([b]) => b === block).map(([, k]) => k);
      expect(Object.keys(at(config, block) as object).sort(), block).toEqual([...keys, ...keys.map((k) => `${k}Note`), 'note'].sort());
      expect(String((at(config, block) as { note: string }).note).length, block).toBeGreaterThan(40);
    }
  });

  it('the two shares from a published table name the table, its address and the band taken', () => {
    for (const key of ['absorptionStone', 'absorptionWater']) {
      const note = String(config.mix.room[`${key}Note`]);
      expect(note, key).toMatch(/https:\/\/[^\s,]+/);
      expect(note, key).toContain('taken at the 1 kHz octave band');
      expect(note, key).toMatch(/from the row [A-Z][a-z]+/);
      // The number of the key stands in the row the note quotes.
      expect(note, key).toContain(`, ${config.mix.room[key]},`);
    }
    for (const key of ['absorptionStone', 'absorptionWater', 'absorptionOpen']) {
      expect(config.mix.room[key], key).toBeGreaterThan(0);
      expect(config.mix.room[key], key).toBeLessThanOrEqual(1);
    }
    expect(config.mix.room.absorptionOpen).toBe(1);
  });

  it('the drop at a set-back takes danger.flashSeconds: mix.setBack holds no second key for it', () => {
    expect(Object.keys(config.mix.setBack)).not.toContain('dropSeconds');
    expect(soundNumbers(config).setBack.dropSeconds).toBe(config.danger.flashSeconds);
    const longer = copy();
    longer.danger.flashSeconds = 0.75;
    expect(soundNumbers(longer).setBack.dropSeconds).toBe(0.75);
  });

  // The lead's ruling SB-41 of Dec 14, 2026, point 2: "In config/showcase.json set mix.lifeGapSeconds.min to 20 and mix.lifeGapSeconds.max to 60, those two numbers, and one row of the note beside them that says: starting numbers of the lead's ruling SB-40 of Dec 14, 2026, set by count and not judged by ear, in the place of the planner's 4 and 20."
  // The note beside them is read here as the block's own note, which holds the planner's row on the key: no key is added, and the keys that stood before stand as they stood (the case below).
  it('mix.lifeGapSeconds is the lead\'s two starting numbers, 20 and 60, and the block\'s note says in one row, behind the planner\'s row on the key, whose they are and that no ear judged them', () => {
    expect(config.mix.lifeGapSeconds).toEqual({ min: 20, max: 60 });
    expect(soundNumbers(config).lifeGap).toEqual({ min: 20, max: 60 });
    const note = String(config.mix.note);
    const planners = 'lifeGapSeconds is the least and the most time between two sounds of life in one place, picked by seed.';
    const leads = "The 20 and the 60 of lifeGapSeconds are starting numbers of the lead's ruling SB-40 of Dec 14, 2026, set by count and not judged by ear, in the place of the planner's 4 and 20.";
    expect(note.split(leads).length - 1).toBe(1);
    expect(note).toContain(`${planners} ${leads} variation is the most`);
    // The note begins as it began: what reads a note by its first letters finds the same.
    expect(note.startsWith("Starting numbers, the planner's (Dec 1, 2026). Nobody in the build can hear:")).toBe(true);
  });

  it('the keys that stood before stand as they stood, with mix.note last of the block', () => {
    expect(Object.keys(config.mix).slice(0, 9)).toEqual(['programLufs', 'truePeakMaxDb', 'bedsBelowEventsDb', 'soundUnderMusicDb', 'lifeGapSeconds', 'variation', 'rooms', 'roomsNote', 'muffle']);
    expect(Object.keys(config.mix).at(-1)).toBe('note');
    expect(String(config.mix.note)).toContain("settled by Brandon's ear at Review stop 3");
  });
});

describe('the reading of the numbers', () => {
  const n = soundNumbers(config);

  it('gives every number as the config has it, moved by the config and by nothing else', () => {
    expect(n.distance).toEqual({ nearM: config.mix.distance.nearM, rolloff: config.mix.distance.rolloff, farM: config.mix.distance.farM });
    expect(n.room).toEqual({ speedOfSoundMs: config.mix.room.speedOfSoundMs, sabine: config.mix.room.sabine });
    expect(n.absorption).toEqual({ stone: config.mix.room.absorptionStone, water: config.mix.room.absorptionWater, open: config.mix.room.absorptionOpen });
    expect(n.muffle).toEqual({ shutDoorHz: config.mix.muffle.shutDoorHz, underWaterHz: config.mix.muffle.underWaterHz });
    expect(n.variation).toEqual(config.mix.variation);
    expect(n.force).toEqual({ quietSpeedMs: config.mix.force.quietSpeedMs, fullSpeedMs: config.mix.force.fullSpeedMs, quietDb: config.mix.force.quietDb });
    expect(n.beds).toEqual({ bedsBelowEventsDb: config.mix.bedsBelowEventsDb });
    expect(n.bedCross).toEqual({ crossM: config.mix.bedCrossM });
    expect(n.lifeGap).toEqual(config.mix.lifeGapSeconds);
    expect(n.mechanism).toEqual({ stillSeconds: config.mix.mechanism.stillSeconds, joinSeconds: config.mix.mechanism.joinSeconds });
    expect(n.setBack).toEqual({ dropDb: config.mix.setBack.dropDb, dropSeconds: config.danger.flashSeconds, returnSeconds: config.mix.setBack.returnSeconds });
    // Each number of the config moves its number of the reading: every one is put up by 1 and read again.
    for (const path of SOUND_PATHS.filter((p) => typeof at(config, p) === 'number')) {
      const moved = copy();
      const parts = path.split('.');
      const holder = at(moved, parts.slice(0, -1).join('.')) as Record<string, number>;
      holder[parts.at(-1)!] += 1;
      expect(JSON.stringify(soundNumbers(moved)), path).not.toBe(JSON.stringify(n));
    }
  });

  // The lead's ruling of Dec 14, 2026, 4:34 PM MT, point 6: "yes to the key mix.voicesAtOnce, starting number 24, with its note (the note says: not measured on a device)."
  it('mix.voicesAtOnce is a whole number over 0, given as the config has it, with a note that says it is not measured on a device, which gain is compared, and where what gave way is counted', () => {
    expect(Number.isInteger(config.mix.voicesAtOnce)).toBe(true);
    expect(config.mix.voicesAtOnce).toBeGreaterThan(0);
    expect(n.voices).toEqual({ atOnce: config.mix.voicesAtOnce });
    const note = String(config.mix.voicesAtOnceNote);
    expect(note.startsWith("The build's starting number (the lead's ruling of Dec 14, 2026)")).toBe(true);
    for (const words of ['not measured on a device', 'the gain compared is the gain as heard at that tick, after distance', 'it is counted in what the voice hands back', 'A bed never gives way', 'is not brought back']) expect(note, words).toContain(words);
    // The tail of the block from setBack on: the two keys stand behind the block of the set-back; behind them the block of the live guard (the lead's ruling SB-14 of Dec 14, 2026), then the note of the whole block. This check holds that tail and nothing ahead of setBack: a key ahead of it is not seen here (the ruled list mix.heardAllRound stands there and has a case of its own).
    const keys = Object.keys(config.mix);
    expect(keys.slice(keys.indexOf('setBack'))).toEqual(['setBack', 'voicesAtOnce', 'voicesAtOnceNote', 'live', 'note']);
  });

  // The lead's ruling SB-14 of Dec 14, 2026, point 9: "the key mix.live.trimDb at 7.03 dB as the starting number, marked where your record says it as worked out and not heard".
  it('mix.live.trimDb is a number of 0 or more, given as the config has it, with a note that says it is worked out and not heard, from what, and which case holds it', () => {
    expect(typeof config.mix.live.trimDb).toBe('number');
    expect(config.mix.live.trimDb).toBeGreaterThanOrEqual(0);
    expect(n.live).toEqual({ trimDb: config.mix.live.trimDb });
    const note = String(config.mix.live.trimDbNote);
    expect(note.startsWith("The build's starting number (the lead's ruling SB-14 of Dec 14, 2026), worked out and not heard")).toBe(true);
    for (const words of ['the power bound of the kept take', 'the ceiling mix.truePeakMaxDb', 'tests/apart-sound/live-whole.test.ts', 'if that reads red the number is worked out again', 'When packs exist the true sum of the samples is read through the take']) expect(note, words).toContain(words);
    expect(String(config.mix.live.note)).toContain('No one has heard these numbers');
    // The ceiling the note names stands in the config, under full scale.
    expect(config.mix.truePeakMaxDb).toBeLessThan(0);
    // The block holds the trim and its note, the trim's slack and its note (his ruling SB-16, row 4), the limiter's two numbers with a note each (point 10 of the same ruling), and one note of its own, and nothing else.
    expect(Object.keys(config.mix.live)).toEqual(['trimDb', 'trimDbNote', 'trimSlackDb', 'trimSlackDbNote', 'lookAheadSeconds', 'lookAheadSecondsNote', 'releaseSeconds', 'releaseSecondsNote', 'note']);
  });

  // The lead's ruling SB-16 of Dec 14, 2026, row 4: "The slack comes from a new key, mix.live.trimSlackDb, at 1 dB. Its note says that the number is a starting number and has not been heard, and the note must not begin with the 60 letters that collide in tests/core/site.test.mjs."
  it('mix.live.trimSlackDb is a number of 0 or more with a note that says it is a starting number and has not been heard, and which check reads it; the sums and the page do not read it; no note of the block begins as a note that is carried to the page ends', () => {
    expect(typeof config.mix.live.trimSlackDb).toBe('number');
    expect(config.mix.live.trimSlackDb).toBeGreaterThanOrEqual(0);
    const note = String(config.mix.live.trimSlackDbNote);
    for (const words of ['a starting number that has not been heard', '"The slack comes from a new key, mix.live.trimSlackDb, at 1 dB."', 'tests/apart-sound/live-whole.test.ts', 'the sums of the sound and the page do not read it']) expect(note, words).toContain(words);
    // It is the check's number alone: the reading of the sound's numbers does not name it, so it is not carried to the page, and moving it moves nothing the sums are handed.
    expect(SOUND_PATHS).not.toContain('mix.live.trimSlackDb');
    const moved = copy();
    moved.mix.live.trimSlackDb += 1;
    expect(JSON.stringify(soundNumbers(moved))).toBe(JSON.stringify(n));
    // The 60 letters that collided in tests/core/site.test.mjs: notes that are carried to the page END with them, and that test reads a note by its first 60 letters. No note of this block begins with them, nor does any note of the mix's starting numbers any more.
    const COLLIDES = "The build's starting number (addendum 005, rule 23), free to";
    expect(COLLIDES.length).toBe(60);
    for (const [key, value] of Object.entries(config.mix.live)) if (typeof value === 'string') expect(value.slice(0, 60), key).not.toBe(COLLIDES);
    for (const [block, key] of NEW_KEYS) expect(String((at(config, block) as Record<string, unknown>)[`${key}Note`]).slice(0, 60), `${block}.${key}Note`).not.toBe(COLLIDES);
    // Broken: a note that began so would be found.
    expect(`${COLLIDES} tune: a number.`.slice(0, 60)).toBe(COLLIDES);
  });

  // The lead's ruling SB-21 of Dec 14, 2026, point 3: "One ruled list of the cues that are heard all round, E11 its one entry, with a note that names SB-21. Put it where your guard and later the mix can both read it, as added rows only" and "The list grows only by a ruling of mine, one cue at a time."
  it('mix.heardAllRound is the ruled list of the cues heard all round, E11 its one entry, each a row of the sound list, with a note that names the ruling; it stands ahead of the block of the set-back, and the sums and the page do not read it', () => {
    // Pinned whole: a cue enters only with a ruling of the lead, named here beside it.
    expect(config.mix.heardAllRound).toEqual(['E11']);
    const cues = (JSON.parse(readFileSync(resolve(ROOT, 'sound/cues.json'), 'utf8')) as { cues: { id: string; name: string }[] }).cues;
    for (const id of config.mix.heardAllRound as string[]) expect(cues.filter((c) => c.id === id).length, id).toBe(1);
    expect(cues.find((c) => c.id === 'E11')?.name).toBe('Shudder');
    const note = String(config.mix.heardAllRoundNote);
    for (const words of ['SB-21 of Dec 14, 2026, point 3', '"The cue E11, Shudder, is a sound of the whole building: it has no place and is heard all round."', '"The list grows only by a ruling of mine, one cue at a time."', 'tests/apart-sound/take-events.test.ts', 'The sums of the sound and the page do not read it']) expect(note, words).toContain(words);
    expect(note.slice(0, 60)).not.toBe("The build's starting number (addendum 005, rule 23), free to");
    // Its place: behind the block of the mechanisms and ahead of the block of the set-back, so the rows that hold the end of the block (above) stand as they stood.
    const keys = Object.keys(config.mix);
    expect(keys.slice(keys.indexOf('mechanism'), keys.indexOf('setBack') + 1)).toEqual(['mechanism', 'heardAllRound', 'heardAllRoundNote', 'setBack']);
    // The reading of the sound's numbers does not name it, so it is not carried to the page, and a longer list moves nothing the sums are handed.
    expect(SOUND_PATHS).not.toContain('mix.heardAllRound');
    const longer = copy();
    longer.mix.heardAllRound.push('E12');
    expect(JSON.stringify(soundNumbers(longer))).toBe(JSON.stringify(n));
  });

  // The lead's ruling SB-39 of Dec 14, 2026, point 5: "I RULE A STARTING NUMBER, as I ruled the number of voices at once: minus 12 dB, one number for all rooms alike. It is a starting number, not judged by ear by anyone; Brandon sets it by listening later, and the config's note says so in those words. My word to open config/showcase.json is GIVEN for that one key under mix and its note, and for nothing else in that file."
  it('mix.roomRingDb is one number under 0 for all rooms alike, given as the config has it, with a note that says in the lead\'s words that it is a starting number nobody has judged by ear, and how the build reads it; it stands behind the block of the room and ahead of mix.bedCrossM', () => {
    expect(typeof config.mix.roomRingDb).toBe('number');
    expect(config.mix.roomRingDb).toBeLessThan(0);
    expect(n.ring).toEqual({ ringDb: config.mix.roomRingDb });
    expect(SOUND_PATHS).toContain('mix.roomRingDb');
    const note = String(config.mix.roomRingDbNote);
    expect(note.startsWith("The build's starting number (the lead's ruling SB-39 of Dec 14, 2026, point 5: ")).toBe(true);
    for (const words of ['"minus 12 dB, one number for all rooms alike. It is a starting number, not judged by ear by anyone; Brandon sets it by listening later"', 'the same for every room', 'ruled by nobody and heard by nobody', 'the whole ring against the sound by energy', 'src/sound/ring.ts', 'The live trim mix.live.trimDb was worked out without the ring']) expect(note, words).toContain(words);
    expect(note.slice(0, 60)).not.toBe("The build's starting number (addendum 005, rule 23), free to");
    // One number, and no number of a room's own: no row of mix.rooms and no key of the block mix.room holds a level of a ring.
    for (const room of config.mix.rooms as Record<string, unknown>[]) expect(Object.keys(room).filter((key) => /ring/i.test(key)), String(room.unit)).toEqual([]);
    expect(Object.keys(config.mix.room).filter((key) => /ring/i.test(key))).toEqual([]);
    expect(Object.keys(config.mix).filter((key) => /ring/i.test(key))).toEqual(['roomRingDb', 'roomRingDbNote']);
    // Its place: the one key and its note, between the block of the room and the width of the beds' cross-over.
    const keys = Object.keys(config.mix);
    expect(keys.slice(keys.indexOf('room'), keys.indexOf('bedCrossM') + 1)).toEqual(['room', 'roomRingDb', 'roomRingDbNote', 'bedCrossM']);
    // Moving it moves the ring's number of the reading and no other.
    const moved = copy();
    moved.mix.roomRingDb -= 6;
    const { ring, ...rest } = soundNumbers(moved);
    const { ring: _was, ...restWas } = n;
    expect(ring).toEqual({ ringDb: config.mix.roomRingDb - 6 });
    expect(JSON.stringify(rest)).toBe(JSON.stringify(restWas));
  });

  // The lead's ruling SB-14 of Dec 14, 2026, point 10: "Its numbers are config keys: the ceiling is mix.truePeakMaxDb; the look-ahead starts at 5 ms and the letting go at 250 ms, neither heard, marked so."
  it('the limiter takes the ceiling mix.truePeakMaxDb and the look-ahead and the letting go of mix.live, each more than 0, each with a note that says it is not heard', () => {
    expect(n.limiter).toEqual({ ceilingDb: config.mix.truePeakMaxDb, lookAheadSeconds: config.mix.live.lookAheadSeconds, releaseSeconds: config.mix.live.releaseSeconds });
    for (const key of ['lookAheadSeconds', 'releaseSeconds']) {
      expect(typeof config.mix.live[key], key).toBe('number');
      expect(config.mix.live[key], key).toBeGreaterThan(0);
      const note = String(config.mix.live[`${key}Note`]);
      expect(note.startsWith("The build's starting number (the lead's ruling SB-14 of Dec 14, 2026: "), key).toBe(true);
      for (const words of ['not heard', 'in seconds', 'src/sound/limiter.ts']) expect(note, `${key} ${words}`).toContain(words);
    }
    expect(String(config.mix.live.lookAheadSecondsNote)).toContain('"the look-ahead starts at 5 ms"');
    expect(String(config.mix.live.releaseSecondsNote)).toContain('"the letting go at 250 ms"');
    // The letting go is longer than the look-ahead: it turns down faster than it lets go.
    expect(config.mix.live.releaseSeconds).toBeGreaterThan(config.mix.live.lookAheadSeconds);
    for (const path of ['mix.truePeakMaxDb', 'mix.live.lookAheadSeconds', 'mix.live.releaseSeconds']) {
      const cut = copy();
      const parts = path.split('.');
      delete parts.slice(0, -1).reduce((v: any, part) => v[part], cut)[parts[parts.length - 1]];
      expect(() => soundNumbers(cut), path).toThrow(`the config lacks the number \`${path}\``);
    }
  });

  it('gives the rooms as the config has them, a row with no size as a room with none', () => {
    expect(n.rooms.map((r) => r.unit)).toEqual(config.mix.rooms.map((r: { unit: string }) => r.unit));
    for (const [i, room] of n.rooms.entries()) {
      const row = config.mix.rooms[i];
      expect(room.space).toBe(row.space);
      if (row.widthM === undefined) expect(room.size, room.unit).toBeNull();
      else expect(room.size, room.unit).toEqual({ widthM: row.widthM, lengthM: row.lengthM, heightM: row.heightM });
    }
    expect(n.rooms.filter((r) => r.size === null).map((r) => r.unit)).toEqual(['escape']);
  });

  it('gives the cue of every cause of a set-back by the config\'s own words for the cause, and the return\'s cue', () => {
    expect(Object.keys(n.setBackCues.causes)).toEqual(config.danger.causes.map((c: { what: string }) => c.what));
    for (const cause of config.danger.causes) expect(n.setBackCues.causes[cause.what]).toBe(cause.cue);
    expect(n.setBackCues.returnCue).toBe(config.danger.returnCue);
  });

  it('refuses a config that lacks a key, with the key\'s path, and fills nothing in', () => {
    for (const path of SOUND_PATHS) {
      const less = copy();
      const parts = path.split('.');
      delete (at(less, parts.slice(0, -1).join('.')) as Record<string, unknown>)[parts.at(-1)!];
      expect(() => soundNumbers(less), path).toThrow(path);
    }
    const words = copy();
    words.mix.distance.farM = '42';
    expect(() => soundNumbers(words)).toThrow('mix.distance.farM');
    const half = copy();
    delete half.mix.rooms[0].heightM;
    expect(() => soundNumbers(half)).toThrow('mix.rooms.0.heightM');
    const twice = copy();
    twice.danger.causes[1].what = twice.danger.causes[0].what;
    expect(() => soundNumbers(twice)).toThrow(/twice/);
    expect(() => soundNumbers({})).toThrow(/the config lacks/);
    expect(() => soundNumbers(null)).toThrow(/the config lacks/);
  });

  it('the pure files take the numbers as the reading gives them', () => {
    expect(distanceDb(n.distance.nearM, n.distance)).toBe(0);
    expect(distanceDb(n.distance.farM + 1, n.distance)).toBeNull();
    expect(distanceDb(n.distance.farM, n.distance)!).toBeLessThan(0);
    const open = { behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true };
    expect(heardPlay({ p: [0, 1.6, 0], q: [0, 0, 0, 1] }, [0, 1.6, -2 * n.distance.nearM], [0], open, n).levelDb!).toBeLessThan(0);
    expect(muffleHz({ ...open, behindShutDoor: true }, n.muffle)).toBe(config.mix.muffle.shutDoorHz);
    // Every room with a size rings for a time that is a number over 0, whatever its faces are of.
    for (const room of n.rooms.filter((r) => r.size !== null)) {
      for (const face of [n.absorption.stone, n.absorption.water, n.absorption.open]) {
        const rung = roomOf(room.size!, { floor: face, walls: n.absorption.stone, top: n.absorption.open }, n.room);
        expect(rung.ringSeconds, room.unit).toBeGreaterThan(0);
        expect(Number.isFinite(rung.ringSeconds), room.unit).toBe(true);
      }
    }
    // A room of stone and water rings longer than the same room with its top open.
    const flooded = n.rooms.find((r) => r.unit === 'flooded')!.size!;
    expect(roomOf(flooded, { floor: n.absorption.water, walls: n.absorption.stone, top: n.absorption.stone }, n.room).ringSeconds)
      .toBeGreaterThan(roomOf(flooded, { floor: n.absorption.water, walls: n.absorption.stone, top: n.absorption.open }, n.room).ringSeconds);
    const v = variationOf(new Stream(config.seed, 'sound/numbers-test'), n.variation);
    expect(Math.abs(v.pitchCents)).toBeLessThanOrEqual(config.mix.variation.pitchCents);
    expect(forceOf(n.force.fullSpeedMs, 3, n.force).file).toBe(2);
    expect(forceOf(0, 3, n.force).levelDb).toBe(-config.mix.force.quietDb);
    expect(bedDb(0, n.beds)).toBe(-config.mix.bedsBelowEventsDb);
    const none = Object.fromEntries(Object.values(BED_ASKS).map((a) => [a, false]));
    const cross = crossAt(0, n.bedCross);
    expect(cross.share).toBe(0.5);
    expect(bedShares(bedsFor({ unit: 'gate', holds: none }), bedsFor({ unit: 'logrun', holds: none }), cross).length).toBeGreaterThan(0);
    const life = lifePlays(new Stream(config.seed, 'sound/numbers-test'), [{ name: 'somewhere', p: [0, 0, 0], cues: ['L01'] }], n.lifeGap, 0, 600);
    expect(life.length).toBeGreaterThanOrEqual(Math.floor(600 / config.mix.lifeGapSeconds.max) - 1);
    expect(mechanismPlays([{ fromSeconds: 1, toSeconds: 9 }], { startSeconds: 1, loopSeconds: 2 }, n.mechanism).map((p) => p.part)).toEqual(['start', 'loop', 'stop']);
    const cause = config.danger.causes[0].what;
    const setBacks = [{ atSeconds: 10, cause, returnSeconds: 13 }];
    expect(setBackPlays(setBacks, n.setBackCues).map((p) => p.cue)).toEqual([config.danger.causes[0].cue, config.danger.returnCue]);
    expect(worldDropDb(10 + config.danger.flashSeconds, setBacks, n.setBack)).toBe(-config.mix.setBack.dropDb);
    expect(worldDropDb(13 + config.mix.setBack.returnSeconds, setBacks, n.setBack)).toBe(0);
  });

  it('holds no number of its own, opens no file, reads no clock, and reaches for the pure files as types alone', () => {
    const text = readFileSync(resolve(ROOT, 'src/sound/numbers.ts'), 'utf8');
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, '')).join('\n');
    const bare = code.replace(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g, "''");
    expect([...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0])).toEqual([]);
    const imports = [...code.matchAll(/^\s*import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)];
    expect(imports.map((m) => m[2])).toEqual(['./life.ts', './limiter.ts', './loops.ts', './mixing.ts', './setback.ts']);
    for (const m of imports) expect(Boolean(m[1]), m[2]).toBe(true);
    for (const word of [/\bDate\b/, /\bperformance\b/, /Math\.random/, /node:/, /readFile|writeFile/, /\bprocess\b/, /\bwindow\b/, /\bdocument\b/, /\bfetch\b/, /AudioContext/]) expect(code, String(word)).not.toMatch(word);
  });
});

describe('the numbers of the sampler\'s cards', () => {
  it('the tool\'s one object is the config\'s block sampler.card, key for key, and cannot be changed by one who reads it', () => {
    expect(SHAPE).toEqual(config.sampler.card);
    expect(shapeOf(config)).toEqual(config.sampler.card);
    expect(Object.isFrozen(SHAPE)).toBe(true);
    expect(Object.isFrozen(SHAPE.proof)).toBe(true);
    expect(Object.isFrozen(SHAPE.paint.ground)).toBe(true);
    expect(Object.keys(config.sampler).sort()).toEqual(['card', 'note']);
    expect(String(config.sampler.note)).toContain(STARTING.replace('The build', 'the build'));
    for (const key of Object.keys(config.sampler.card)) expect(String(config.sampler.note), key).toContain(key);
  });

  it('the block holds the margin inside the lead\'s bound of a twentieth, the bound of the widths as it was drawn in, and no bit rate of the sound', () => {
    expect(config.sampler.card.marginFraction).toBeGreaterThan(1 / 20);
    expect(config.sampler.card.proof.widthToleranceOfSize).toBeLessThanOrEqual(0.3);
    expect(JSON.stringify(config.sampler)).not.toMatch(/kbps|bitRate/i);
    expect(String(config.sampler.note)).toContain('The bit rate of the sound has no key');
  });

  it('moves with the config and refuses a block that lacks a key, with the key\'s path', () => {
    const moved = copy();
    moved.sampler.card.timing.leadSeconds = 2.5;
    moved.sampler.card.paint.ink = [1, 2, 3];
    expect(shapeOf(moved).timing.leadSeconds).toBe(2.5);
    expect(shapeOf(moved).paint.ink).toEqual([1, 2, 3]);
    const paths: string[] = [];
    const walk = (v: unknown, path: string) => {
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) for (const [k, inner] of Object.entries(v)) walk(inner, `${path}.${k}`);
      else paths.push(path);
    };
    walk(config.sampler.card, 'sampler.card');
    expect(paths.length).toBe(27);
    for (const path of paths) {
      const less = copy();
      const parts = path.split('.');
      delete (at(less, parts.slice(0, -1).join('.')) as Record<string, unknown>)[parts.at(-1)!];
      expect(() => shapeOf(less), path).toThrow(path);
    }
    const noBlock = copy();
    delete noBlock.sampler;
    expect(() => shapeOf(noBlock)).toThrow('sampler.card');
    const odd = copy();
    odd.sampler.card.paint.ground = [16, 20, 300];
    expect(() => shapeOf(odd)).toThrow('sampler.card.paint.ground');
  });

  it('the tool writes none of the card\'s numbers itself: its text holds the keys with what each is, and no value', () => {
    const text = readFileSync(resolve(ROOT, 'pipeline/sound/lib/sampler.mjs'), 'utf8');
    expect(text).toContain('export const SHAPE = shapeOf(readConfig());');
    const from = text.indexOf('const CARD_KEYS = Object.freeze({');
    const to = text.indexOf('export const SHAPE = shapeOf(readConfig());');
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const block = text.slice(from, to).split('\n').filter((l) => !/^\s*(\/\/|\/?\*)/.test(l)).join('\n');
    // Between the table of keys and the reading of the config: 3 (a colour has three numbers), 0 and 255 (their range), and no other number.
    expect([...new Set([...block.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]))].sort()).toEqual(['0', '255', '3']);
  });
});
