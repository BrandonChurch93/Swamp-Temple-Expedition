// What sounds after a tick (src/sound/voice.ts): the sums of the live voice, on made-up ticks. What is held, each
// against the sums of the other files of src/sound called here with the same numbers, so that the voice adds no
// rule of the mix:
//   the beds are the table's for the unit, with the words they wait for (A08 outside, A13 head under, A06 at the
//   boat); a bed everywhere has no place and the same share in both channels; a bed at a place is heard from the
//   head; a placed bed with no place ruled and none handed in is left out and named;
//   a placed bed with ruled places (src/sound/places.ts, the lead's ruling SB-12 of Dec 14, 2026) has a voice of its
//   own name for each place of the unit, heard from the head; of two voices of one bed at once the second stands
//   half the file further on and keeps that; through a cross-over the voices of the unit left go out and those of
//   the unit entered come in; a third at once is named;
//   the beds of the escape run by the walk's own rows where they are handed in (the same ruling, row 12), After at
//   its end among them; A13 sounds while the head is under in the crossing as in the flooded room;
//   at the edge of two units the beds cross over by the law of beds.ts, from the edge on, done one width further;
//   a cue of the walk is one sound from its tick to the end of its file at the speed drawn for it, with its files
//   in turn; the same seed gives the same sounds, another seed others;
//   a set-back plays its cause's cue at the head, the world's sound drops and comes back from the return on, and the
//   two cues of the set-back are not under the drop;
//   under the water, what is above the surface is muffled and the bed under the water is not;
//   the room is the room of the state where the row has one, else the unit's; in the escape its floor counts as
//   water from the tick the level stands over it; a room with no faces has no ring and is named.
//   a cue the walk gives with no place is heard all round, at the head, and is not placed (the lead's word, Dec 14,
//   2026); no more sounds are asked at once than the config's `mix.voicesAtOnce`: past it the cue with the lowest
//   gain as heard at that tick gives way, is ended, is not brought back and is named in what is handed back; a bed
//   and the set-back's own sounds never give way (the lead's ruling, Dec 14, 2026).
// The numbers are the config's own, read here; a cue's length and a room's box are the test's.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import type { Pose, TickEvent, Vec3 } from '../../src/walk/contract.ts';
import { BEDS, bedShares, bedsFor, crossAt } from '../../src/sound/beds.ts';
import { keepsOf, roomFaces, type Closing, type RoomFaceRows } from '../../src/sound/faces.ts';
import { NO_SOUND, lifePlays } from '../../src/sound/life.ts';
import { placeAt, placedVoices, type PlaceArea, type PlacedVoice, type RuledPlace } from '../../src/sound/places.ts';
import { bedDb, dbOf, gainOf, heardPlay, roomOf, sidesOf, variationOf } from '../../src/sound/mixing.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';
import { worldDropDb } from '../../src/sound/setback.ts';
import { bedHolds } from '../../src/sound/triggers.ts';
import { voiceAfter, voiceStart, type Ask, type CueRow, type VoiceKept, type VoiceTick, type VoiceWorld, type Voiced } from '../../src/sound/voice.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const numbers = soundNumbers(JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')));
const NEAR = 9;
/** A level as the factor a device makes of it: the level less the live trim (`mix.live.trimDb`, the lead's ruling SB-14 of Dec 14, 2026). */
const factorOf = (levelDb: number): number => gainOf(levelDb - numbers.live.trimDb);
const TICK = 1 / 60;
const SEED = 7;
const PASSED = 'W99';
const BED_SECONDS = 30;
const SHOT_SECONDS = [0.5, 0.75];

const cues = new Map<string, CueRow>([
  ...BEDS.map((b): [string, CueRow] => [b.id, { id: b.id, loop: true, seconds: [BED_SECONDS] }]),
  ['S01', { id: 'S01', loop: false, seconds: SHOT_SECONDS }],
  ['S02', { id: 'S02', loop: false, seconds: [2] }],
  [PASSED, { id: PASSED, loop: false, seconds: [1] }],
  ...Object.values(numbers.setBackCues.causes).map((id): [string, CueRow] => [id, { id, loop: false, seconds: [1.5] }]),
  [numbers.setBackCues.returnCue, { id: numbers.setBackCues.returnCue, loop: false, seconds: [1.25] }],
]);

/** A closed stone room of 10 by 4 by 6, and the same with water for a floor. */
const BOX = { min: [0, 0, 0] as Vec3, max: [10, 4, 6] as Vec3 };
const shell = (floor: string): Closing[] => [
  { area: 'a', name: 'floor', kind: floor, box: { min: [0, -1, 0], max: [10, 0, 6] } }, { area: 'a', name: 'roof', kind: 'ceiling', box: { min: [0, 4, 0], max: [10, 5, 6] } },
  { area: 'a', name: 'w', kind: 'wall', box: { min: [-1, 0, 0], max: [0, 4, 6] } }, { area: 'a', name: 'e', kind: 'wall', box: { min: [10, 0, 0], max: [11, 4, 6] } },
  { area: 'a', name: 'n', kind: 'wall', box: { min: [0, 0, -1], max: [10, 4, 0] } }, { area: 'a', name: 's', kind: 'wall', box: { min: [0, 0, 6], max: [10, 4, 7] } },
];
const rowsOf = (unit: string, floor: string): RoomFaceRows => roomFaces([{ unit, box: BOX }], shell(floor), () => null).rooms[0];
const faces = new Map<string, RoomFaceRows>([['logrun', rowsOf('logrun', 'floor')], ['flooded', rowsOf('flooded', 'water')], ['landing', rowsOf('landing', 'water')]]);

// The states at which the beds of the escape run, as the walk's rows give them (tests/sound/triggers.test.ts holds
// them against the walk's own table): three up to the gap, the rumble up to the last look back, After from it.
const BEFORE_GAP = ['escape.altar', 'escape.heart', 'escape.roots', 'escape.logrun'];
const AFTER_GAP = ['escape.forecourt', 'escape.flight', 'escape.boat'];
const RUNS_AT = new Map<string, Set<string>>([
  ['A15', new Set(BEFORE_GAP)], ['A16', new Set(BEFORE_GAP)], ['A18', new Set(BEFORE_GAP)], ['A17', new Set([...BEFORE_GAP, ...AFTER_GAP])], ['A19', new Set(['escape.away'])],
]);
const world: VoiceWorld = { tickSeconds: TICK, numbers, beds: BEDS, cues, faces, floorYM: new Map([['logrun', 0], ['flooded', -2]]), placed: new Map(), runsAt: RUNS_AT, life: [] };

const AHEAD: Pose = { p: [0, 1.6, 0], q: [0, 0, 0, 1] };
const tickOf = (tick: number, over: Partial<VoiceTick> = {}): VoiceTick => ({
  tick, head: AHEAD, feet: [0, 0, 0], stands: { at: 'landing.dock', unit: 'landing' }, headUnder: false, waterYM: null, flashTicks: 0, events: [], places: {}, lantern: null, levelYM: null, ...over,
});
const stream = () => new Stream(SEED, 'sound/voice');
/** A run of ticks through the sums, from the start. */
const run = (ticks: VoiceTick[], seed = SEED, of: VoiceWorld = world): Voiced[] => {
  const s = new Stream(seed, 'sound/voice');
  let kept: VoiceKept = voiceStart();
  return ticks.map((t) => { const v = voiceAfter(of, kept, t, s); kept = v.kept; return v; });
};
const bedsOf = (v: Voiced): string[] => v.asks.filter((a) => a.id.startsWith('bed/')).map((a) => a.cue);
const askOf = (v: Voiced, id: string): Ask => {
  const ask = v.asks.find((a) => a.id === id);
  if (!ask) throw new Error(`no sound ${id} is asked; asked: ${v.asks.map((a) => a.id).join(', ')}`);
  return ask;
};
const cue = (id: string, p?: Vec3): TickEvent => (p ? { kind: 'cue', cue: id, from: 'test', p } : { kind: 'cue', cue: id, from: 'test' });

describe('the beds of a tick', () => {
  it('are the table\'s for the unit with the words they wait for; a placed one with no place ruled and none handed in is left out and named', () => {
    const tick = tickOf(1, { lantern: [0.3, 1.2, -0.4], places: { A06: [3, -1, 5] } });
    const [v] = run([tick]);
    const due = bedsFor({ unit: 'landing', holds: bedHolds({ stands: tick.stands, headUnder: false, atTheEnd: false }) }).map((b) => b.id);
    expect(due).toContain('A04');
    expect(bedsOf(v)).toEqual(due.filter((id) => id !== 'A04'));
    expect(v.faults).toEqual(['the bed A04 is placed, and no place is handed in for it']);
    expect(bedsOf(v)).toEqual(['A01', 'A02', 'A03', 'A06', 'A07', 'A08']);
  });

  it('a bed everywhere in its area has no place, sits the config\'s dB under a near event, and has the middle\'s share in both channels', () => {
    const [v] = run([tickOf(1)]);
    const a01 = askOf(v, 'bed/A01');
    const level = bedDb(0, numbers.beds);
    expect(a01.place).toBeNull();
    expect(a01.levelDb).toBeCloseTo(level, NEAR);
    expect(a01.gainLeft).toBeCloseTo(factorOf(level) * sidesOf(0).left, NEAR);
    expect(a01.gainRight).toBeCloseTo(a01.gainLeft, NEAR);
    expect([a01.loop, a01.take, a01.rate, a01.muffleHz]).toEqual([true, 0, 1, null]);
  });

  it('a bed stands in its file where the walk\'s own time stands, round the file\'s length', () => {
    const at = Math.round((BED_SECONDS + 2.5) / TICK);
    const [v] = run([tickOf(at)]);
    expect(askOf(v, 'bed/A01').offsetSeconds).toBeCloseTo((at * TICK) % BED_SECONDS, NEAR);
    expect(askOf(v, 'bed/A01').offsetSeconds).toBeCloseTo(2.5, 6);
  });

  it('a bed at a place is heard from the head: the distance\'s level and the two sides of mixing.ts', () => {
    const place: Vec3 = [4, 1.6, -3];
    const [v] = run([tickOf(1, { places: { A06: place } })]);
    const heard = heardPlay(AHEAD, place, [bedDb(0, numbers.beds), 0, 0], { behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true }, numbers);
    const a06 = askOf(v, 'bed/A06');
    expect(a06.place).toEqual(place);
    expect(a06.levelDb).toBeCloseTo(heard.levelDb!, NEAR);
    expect(a06.gainLeft).toBeCloseTo(factorOf(heard.levelDb!) * heard.left, NEAR);
    expect(a06.gainRight).toBeCloseTo(factorOf(heard.levelDb!) * heard.rightSide, NEAR);
    // To the right of a head that looks ahead: more of it in the right channel.
    expect(a06.gainRight).toBeGreaterThan(a06.gainLeft);
  });

  it('a bed past the far distance is not asked for, and that is no fault', () => {
    const [v] = run([tickOf(1, { places: { A06: [0, 0, numbers.distance.farM + 5] } })]);
    expect(bedsOf(v)).not.toContain('A06');
    expect(v.faults.filter((f) => f.includes('A06'))).toEqual([]);
  });

  it('the lantern\'s beds are at the lantern while it lights; where it does not, they are not asked for', () => {
    const lantern: Vec3 = [0.3, 1.2, -0.4];
    const [lit, dark] = [run([tickOf(1, { lantern })])[0], run([tickOf(1)])[0]];
    expect(askOf(lit, 'bed/A07').place).toEqual(lantern);
    expect(askOf(lit, 'bed/A08').place).toEqual(lantern);
    expect(bedsOf(dark)).not.toContain('A07');
    expect(dark.faults.filter((f) => f.includes('A07') || f.includes('A08'))).toEqual([]);
  });

  it('A08 runs outside and not inside; in the escape by the room of the state', () => {
    const lantern: Vec3 = [0.3, 1.2, -0.4];
    const at = (stands: VoiceTick['stands']) => bedsOf(run([tickOf(1, { lantern, stands })])[0]).includes('A08');
    expect(at({ at: 'landing.dock', unit: 'landing' })).toBe(true);
    expect(at({ at: 'logrun.sill', unit: 'logrun' })).toBe(false);
    expect(at({ at: 'escape.roots', unit: 'escape', room: 'roots' })).toBe(false);
    expect(at({ at: 'escape.forecourt', unit: 'escape', room: 'gate' })).toBe(true);
  });

  it('A06 runs in the escape from the flight on, at the place handed in for that tick', () => {
    const before = run([tickOf(1, { stands: { at: 'escape.forecourt', unit: 'escape', room: 'gate' }, places: { A06: [0, -1, 9] } })])[0];
    expect(bedsOf(before)).not.toContain('A06');
    const ticks = ['escape.flight', 'escape.boat', 'escape.away'].map((at, i) => tickOf(i + 1, { stands: { at, unit: 'escape', room: 'causeway' }, places: { A06: [0, -1, 9 + i] } }));
    run(ticks).forEach((v, i) => expect(askOf(v, 'bed/A06').place).toEqual([0, -1, 9 + i]));
  });

  it('A13 sounds while the head is under the water, in the crossing as in the flooded room, and in no other unit', () => {
    const at = (unit: string, headUnder: boolean) => bedsOf(run([tickOf(1, { stands: { at: 'x', unit }, headUnder, waterYM: headUnder ? 2 : null })])[0]).includes('A13');
    for (const unit of ['crossing', 'flooded']) {
      expect(at(unit, true), unit).toBe(true);
      expect(at(unit, false), unit).toBe(false);
    }
    for (const unit of ['landing', 'boardwalk', 'causeway', 'heart']) expect(at(unit, true), unit).toBe(false);
  });
});

describe('the beds of the escape, by the walk\'s own rows', () => {
  const [before, after] = [BEFORE_GAP, AFTER_GAP];
  const byWalk = world;
  const five = (v: Voiced) => bedsOf(v).filter((id) => ['A15', 'A16', 'A17', 'A19'].includes(id));
  const standsAt = (at: string) => ({ at, unit: 'escape', room: 'gate' });

  it('each runs at the states its row gives and at no other: three to the gap, the rumble to the last look back, After from it', () => {
    const walk = [...before, ...after, 'escape.away'];
    const got = run(walk.map((at, i) => tickOf(i + 1, { stands: standsAt(at) })), SEED, byWalk);
    expect(got.map(five)).toEqual([
      ['A15', 'A16', 'A17'], ['A15', 'A16', 'A17'], ['A15', 'A16', 'A17'], ['A15', 'A16', 'A17'],
      ['A17'], ['A17'], ['A17'],
      ['A19'],
    ]);
  });

  it('they begin and end at the tick the state changes, whole, with no cross-over; a cue of the tick starts none of them', () => {
    const got = run([tickOf(1, { stands: standsAt('escape.boat') }), tickOf(2, { stands: standsAt('escape.boat'), events: [cue(PASSED, [0, 0, 5])] }), tickOf(3, { stands: standsAt('escape.away') }), tickOf(4, { stands: standsAt('escape.away') })], SEED, byWalk);
    expect(got.map(five)).toEqual([['A17'], ['A17'], ['A19'], ['A19']]);
    expect(askOf(got[1], 'bed/A17').levelDb).toBeCloseTo(bedDb(0, numbers.beds), NEAR);
    expect(askOf(got[2], 'bed/A19').levelDb).toBeCloseTo(bedDb(0, numbers.beds), NEAR);
    expect(got[2].kept.cross).toBeNull();
  });

  it('needs no memory of the ticks before: a voice begun at a state gives the beds a walk that came there gives', () => {
    for (const at of [...before, ...after, 'escape.away']) {
      const came = run([tickOf(1, { stands: standsAt('escape.altar') }), tickOf(2, { stands: standsAt(at) })], SEED, byWalk)[1];
      const begun = run([tickOf(2, { stands: standsAt(at) })], SEED, byWalk)[0];
      expect(five(begun), at).toEqual(five(came));
    }
  });

  it('a bed whose row is not handed in runs by the unit alone, as before the ruling', () => {
    const [v] = run([tickOf(1, { stands: standsAt('escape.forecourt') })], SEED, { ...world, runsAt: new Map() });
    expect(five(v)).toEqual(['A15', 'A16', 'A17', 'A19']);
    const [part] = run([tickOf(1, { stands: standsAt('escape.forecourt') })], SEED, { ...world, runsAt: new Map([['A19', new Set(['escape.away'])]]) });
    expect(five(part)).toEqual(['A15', 'A16', 'A17']);
  });
});

describe('a placed bed with ruled places', () => {
  // A made-up layout: a dock at the landing, two planks at the boardwalk, two kerbs at the causeway, a room, a beam.
  const WATER = -1.2;
  const areas: PlaceArea[] = [
    { unit: 'landing', water_level_y: WATER, floor_y: -0.7, bounds: { min: [-20, -2, 40], max: [20, 16, 90] }, solids: [{ name: 'dock', centre: [4, -0.75, -6], size: [2, 0.1, 4] }] },
    { unit: 'boardwalk', water_level_y: WATER, floor_y: -0.7, bounds: { min: [-12, -2, 38], max: [14, 16, 56] }, solids: [{ name: 'plank 1', centre: [-3, -0.75, -2], size: [2, 0.1, 2] }, { name: 'plank 2', centre: [6, -0.75, -2], size: [2, 0.1, 2] }] },
    { unit: 'causeway', water_level_y: WATER, floor_y: 0, bounds: { min: [-9, -2, 4], max: [9, 16, 22] }, solids: [{ name: 'kerb l', centre: [-1.25, 0.125, 0], size: [0.3, 0.25, 16] }, { name: 'kerb r', centre: [1.25, 0.125, 0], size: [0.3, 0.25, 16] }] },
    { unit: 'logrun', water_level_y: null, floor_y: 0, bounds: { min: [-2, 0, -12], max: [2, 4, 0] }, solids: [{ name: 'beam', centre: [0, 3, -7], size: [2.5, 0.3, 0.5] }] },
    { unit: 'escape', water_level_y: null, floor_y: null, bounds: { min: [-18, -2.5, -52], max: [24, 22, 72] }, solids: [] },
  ];
  const ruled: RuledPlace[] = [
    { bed: 'A04', unit: 'landing', voices: [{ at: 'nearest', solids: ['dock'] }] },
    { bed: 'A04', unit: 'boardwalk', voices: [{ at: 'nearest', solids: ['plank 1', 'plank 2'] }] },
    { bed: 'A04', unit: 'causeway', voices: [{ at: 'nearest', solids: ['kerb l'] }, { at: 'nearest', solids: ['kerb r'] }] },
    { bed: 'A10', unit: 'logrun', voices: [{ at: 'point of the box', along: 1 / 2, across: 1 / 4 }] },
    { bed: 'A11', unit: 'logrun', voices: [{ at: 'middle', solid: 'beam' }] },
    { bed: 'A18', unit: 'escape', voices: [{ at: 'above the head' }] },
  ];
  const byBed = (voices: PlacedVoice[]) => { const m = new Map<string, PlacedVoice[]>(); for (const v of voices) m.set(v.bed, [...(m.get(v.bed) ?? []), v]); return m; };
  const voices = placedVoices(areas, ruled);
  const placedWorld: VoiceWorld = { ...world, placed: byBed(voices) };
  const voiceOf = (id: string) => voices.find((v) => v.id === id)!;
  const heardAt = (place: Vec3, share = 1) => heardPlay(AHEAD, place, [bedDb(0, numbers.beds), dbOf(share), 0], { behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true }, numbers);
  const standsIn = (unit: string) => ({ at: `${unit}.x`, unit });
  /** What is named of the beds; the made-up rooms of these cases have no faces handed in, which is named too and is not the point here. */
  const ofBeds = (v: Voiced) => v.faults.filter((f) => f.startsWith('the bed'));

  it('is asked by the name of its voice, at the place its rule gives from the head, and heard from there: no fault', () => {
    const [v] = run([tickOf(1, { places: { A06: [3, -1, 5] } })], SEED, placedWorld);
    expect(v.faults).toEqual([]);
    const a04 = askOf(v, 'bed/A04/landing');
    // The point of the dock nearest to the head, set to the height of the water's surface.
    expect(a04.place).toEqual([3, WATER, -4]);
    expect(a04.place).toEqual(placeAt(voiceOf('bed/A04/landing').rule, AHEAD.p));
    const heard = heardAt([3, WATER, -4]);
    expect(a04.levelDb).toBeCloseTo(heard.levelDb!, NEAR);
    expect(a04.gainLeft).toBeCloseTo(factorOf(heard.levelDb!) * heard.left, NEAR);
    expect(a04.gainRight).toBeCloseTo(factorOf(heard.levelDb!) * heard.rightSide, NEAR);
    expect(a04.gainRight).toBeGreaterThan(a04.gainLeft);
    expect([a04.cue, a04.loop, a04.take, a04.rate]).toEqual(['A04', true, 0, 1]);
    expect(v.asks.filter((a) => a.id === 'bed/A04')).toEqual([]);
  });

  it('goes with the head: the nearest point of several solids taken together is the nearest of their points', () => {
    const at = (x: number) => askOf(run([tickOf(1, { stands: standsIn('boardwalk'), head: { p: [x, 1.6, 0], q: [0, 0, 0, 1] } })], SEED, placedWorld)[0], 'bed/A04/boardwalk').place;
    expect(at(0)).toEqual([-2, WATER, -1]);
    expect(at(3)).toEqual([5, WATER, -1]);
    expect(at(6)).toEqual([6, WATER, -1]);
  });

  it('two voices of one bed at once: the second stands half the file further on, so that the two are not one sound', () => {
    const at = Math.round(2.5 / TICK);
    const [v] = run([tickOf(at, { stands: standsIn('causeway') })], SEED, placedWorld);
    const [one, two] = [askOf(v, 'bed/A04/causeway/1'), askOf(v, 'bed/A04/causeway/2')];
    expect(one.place).toEqual([-1.1, WATER, 0]);
    expect(two.place).toEqual([1.1, WATER, 0]);
    expect(one.offsetSeconds).toBeCloseTo(2.5, 6);
    expect(two.offsetSeconds).toBeCloseTo(2.5 + BED_SECONDS / 2, 6);
    expect(v.kept.halves).toEqual({ 'bed/A04/causeway/1': 0, 'bed/A04/causeway/2': 1 });
    // Left of the head and right of it, alike in level.
    expect(one.gainLeft).toBeGreaterThan(one.gainRight);
    expect(two.gainRight).toBeGreaterThan(two.gainLeft);
    expect(one.levelDb).toBeCloseTo(two.levelDb, NEAR);
    expect(ofBeds(v)).toEqual([]);
  });

  it('through a cross-over the voices of the unit left go out and those of the unit entered come in; the one that begins second stands at the middle and keeps it when the other has ended', () => {
    const crossM = numbers.bedCross.crossM;
    const STEP = crossM / 6;
    const ticks = [tickOf(1), ...Array.from({ length: 9 }, (_, i) => tickOf(2 + i, { stands: standsIn('boardwalk'), feet: [0, 0, i * STEP] }))];
    const got = run(ticks.map((t) => ({ ...t, places: { A06: [3, -1, 5] as Vec3 } })), SEED, placedWorld);
    const ids = (v: Voiced) => v.asks.filter((a) => a.cue === 'A04').map((a) => a.id);
    expect(ids(got[0])).toEqual(['bed/A04/landing']);
    // At the edge itself the voice entered has no share yet.
    expect(ids(got[1])).toEqual(['bed/A04/landing']);
    for (let i = 1; i < 6; i += 1) {
      const v = got[1 + i];
      const cross = crossAt(i * STEP - crossM / 2, numbers.bedCross);
      expect(ids(v), `step ${i}`).toEqual(['bed/A04/landing', 'bed/A04/boardwalk']);
      expect(askOf(v, 'bed/A04/landing').levelDb, `step ${i}`).toBeCloseTo(heardAt([3, WATER, -4], cross.leaving).levelDb!, NEAR);
      expect(askOf(v, 'bed/A04/boardwalk').levelDb, `step ${i}`).toBeCloseTo(heardAt([-2, WATER, -1], cross.entering).levelDb!, NEAR);
      const seconds = (2 + i) * TICK;
      expect(askOf(v, 'bed/A04/landing').offsetSeconds).toBeCloseTo(seconds, 6);
      expect(askOf(v, 'bed/A04/boardwalk').offsetSeconds).toBeCloseTo(seconds + BED_SECONDS / 2, 6);
      expect(v.kept.halves).toEqual({ 'bed/A04/landing': 0, 'bed/A04/boardwalk': 1 });
    }
    for (const [i, v] of got.slice(7).entries()) {
      expect(ids(v)).toEqual(['bed/A04/boardwalk']);
      expect(askOf(v, 'bed/A04/boardwalk').offsetSeconds).toBeCloseTo((8 + i) * TICK + BED_SECONDS / 2, 6);
      expect(v.kept.halves).toEqual({ 'bed/A04/boardwalk': 1 });
    }
  });

  it('a third voice of one bed at once is named, and its place in the file is not made up', () => {
    const three = placedVoices(areas, [{ bed: 'A04', unit: 'causeway', voices: [{ at: 'nearest', solids: ['kerb l'] }, { at: 'nearest', solids: ['kerb r'] }, { at: 'nearest', solids: ['kerb l', 'kerb r'] }] }]);
    const [v] = run([tickOf(7, { stands: standsIn('causeway') })], SEED, { ...world, placed: byBed(three) });
    expect(ofBeds(v)).toEqual(['the bed A04 has more than 2 voices at once at tick 7: no rule says where in the file bed/A04/causeway/3 stands']);
  });

  it('a voice at a fixed point stays there wherever the head goes; the grit is straight above the head at the top of the box of the room he stands in', () => {
    for (const x of [0, 1.5]) {
      const head: Pose = { p: [x, 1.6, -3], q: [0, 0, 0, 1] };
      const [v] = run([tickOf(1, { stands: standsIn('logrun'), head })], SEED, placedWorld);
      // The room is 4 wide and 12 long: the middle of the long side, a quarter across the short one from the lower face, on the floor.
      expect(askOf(v, 'bed/A10/logrun').place).toEqual([-1, 0, -6]);
      expect(askOf(v, 'bed/A11/logrun').place).toEqual([0, 3, -7]);
      expect(ofBeds(v)).toEqual([]);
      // The room's box is the one its faces were measured on, and not the box of the escape (whose top here is 22).
      const [e] = run([tickOf(1, { stands: { at: 'escape.logrun', unit: 'escape', room: 'logrun' }, head })], SEED, placedWorld);
      expect(askOf(e, 'bed/A18/escape').place).toEqual([x, BOX.max[1], -3]);
      expect(BOX.max[1]).not.toBe(22);
      expect(ofBeds(e)).toEqual([]);
    }
  });

  it('in a room with no box handed in the grit is left out and named, and is set to no height by guess', () => {
    const [e] = run([tickOf(1, { stands: { at: 'escape.roots', unit: 'escape', room: 'roots' } })], SEED, placedWorld);
    expect(faces.has('roots')).toBe(false);
    expect(e.asks.some((a) => a.id === 'bed/A18/escape')).toBe(false);
    expect(ofBeds(e)).toEqual(['the bed A18 is placed at the top of the room of here, and the room of roots has no box handed in: bed/A18/escape is left out']);
  });

  it('a bed with ruled places and none for the unit he stands in is left out and named', () => {
    const only = placedVoices(areas, ruled.filter((r) => r.unit !== 'landing'));
    const [v] = run([tickOf(1, { places: { A06: [3, -1, 5] } })], SEED, { ...world, placed: byBed(only) });
    expect(v.asks.filter((a) => a.cue === 'A04')).toEqual([]);
    expect(v.faults).toEqual(['the bed A04 is placed, and no place is ruled for it in landing']);
  });

  it('never gives way to the bound of voices, and is counted by it as one sound for each voice', () => {
    const [v] = run([tickOf(1, { stands: standsIn('causeway') })], SEED, { ...placedWorld, numbers: { ...numbers, voices: { atOnce: 1 } } });
    expect(v.gaveWay).toEqual([]);
    expect(v.asks.filter((a) => a.cue === 'A04').length).toBe(2);
  });
});

describe('the cross-over at the edge of two units', () => {
  const crossM = numbers.bedCross.crossM;
  const STEP = crossM / 6;
  // He walks on along z from the tick the unit changes.
  const ticks = [tickOf(1, { stands: { at: 'heart.freed', unit: 'heart' } }), ...Array.from({ length: 9 }, (_, i) => tickOf(2 + i, { stands: { at: 'escape.heart', unit: 'escape', room: 'heart' }, feet: [0, 0, i * STEP] }))];
  const got = run(ticks);

  it('begins at the tick the unit of the state changes, with the beds of the unit left still whole and those of the unit entered at nothing', () => {
    expect(bedsOf(got[0])).toEqual(['A09', 'A14']);
    // At the edge itself: the share of the entering beds is 0, so they are not yet asked for.
    expect(bedsOf(got[1])).toEqual(['A09', 'A14']);
    expect(askOf(got[1], 'bed/A09').levelDb).toBeCloseTo(bedDb(0, numbers.beds), NEAR);
    expect(got[1].kept.cross).toEqual({ from: 'heart', feet: [0, 0, 0] });
  });

  it('goes by the law of beds.ts with how far his feet have gone from the edge, less half the width', () => {
    for (let i = 1; i < 6; i += 1) {
      const v = got[1 + i];
      const cross = crossAt(i * STEP - crossM / 2, numbers.bedCross);
      const stands = ticks[1 + i].stands;
      const holds = bedHolds({ stands, headUnder: false, atTheEnd: false });
      const shares = bedShares(bedsFor({ unit: 'heart', holds }), bedsFor({ unit: 'escape', holds }), cross).filter((s) => !['A07', 'A10', 'A18'].includes(s.id));
      // Left out of what is asked: the lantern's bed (no lantern lights in this run) and the two placed beds with no place handed in.
      expect(bedsOf(v), `step ${i}`).toEqual(shares.map((s) => s.id));
      for (const s of shares) expect(askOf(v, `bed/${s.id}`).levelDb, `step ${i} ${s.id}`).toBeCloseTo(bedDb(0, numbers.beds) + dbOf(s.share), NEAR);
      // By equal power: a bed going out and one coming in, squared, sum to one whole bed.
      expect(gainOf(dbOf(cross.leaving)) ** 2 + gainOf(dbOf(cross.entering)) ** 2).toBeCloseTo(1, NEAR);
    }
  });

  it('is done one width on: only the beds of the unit entered are left, whole, and nothing of the cross-over is kept', () => {
    for (const v of got.slice(7)) {
      expect(bedsOf(v)).toEqual(['A15', 'A16', 'A17']);
      expect(askOf(v, 'bed/A15').levelDb).toBeCloseTo(bedDb(0, numbers.beds), NEAR);
      expect(v.kept.cross).toBeNull();
    }
  });

  it('a bed of both units runs on whole, with no dip', () => {
    const lantern: Vec3 = [0, 1.6, 0];
    const both = run(ticks.map((t) => ({ ...t, lantern, head: { p: [0, 1.6, 0], q: [0, 0, 0, 1] } })));
    const levels = both.map((v) => askOf(v, 'bed/A07').levelDb);
    for (const level of levels) expect(level).toBeCloseTo(levels[0], NEAR);
  });
});

describe('a cue of the walk', () => {
  const place: Vec3 = [2, 1, -6];
  const logrun = { at: 'logrun.sill', unit: 'logrun' };

  it('is one sound from its tick to the end of its file at the speed drawn for it, at its place, heard from the head', () => {
    const last = Math.ceil((SHOT_SECONDS[0] * 2) / TICK);
    const ticks = Array.from({ length: last }, (_, i) => tickOf(i + 1, { stands: logrun, events: i === 2 ? [cue('S01', place)] : [] }));
    const got = run(ticks);
    const id = 'cue/3/0';
    const shift = variationOf(stream().fork(id), numbers.variation);
    const sounding = got.map((v) => v.asks.some((a) => a.id === id));
    const first = sounding.indexOf(true);
    const ends = sounding.lastIndexOf(true);
    expect(first).toBe(2);
    expect(sounding.slice(first, ends + 1).every(Boolean)).toBe(true);
    // It sounds while the walk's time is before its start and its length at that speed.
    const untilSeconds = 3 * TICK + SHOT_SECONDS[0] / shift.rate;
    expect((ends + 1) * TICK).toBeLessThan(untilSeconds);
    expect((ends + 2) * TICK).toBeGreaterThanOrEqual(untilSeconds);
    const ask = askOf(got[2], id);
    const heard = heardPlay(AHEAD, place, [shift.levelDb, 0], { behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true }, numbers);
    expect([ask.cue, ask.take, ask.loop, ask.offsetSeconds]).toEqual(['S01', 0, false, 0]);
    expect(ask.rate).toBe(shift.rate);
    expect(ask.levelDb).toBeCloseTo(heard.levelDb!, NEAR);
    expect(ask.place).toEqual(place);
    // Where it stands in its file goes on with the walk's time, at its speed.
    expect(askOf(got[8], id).offsetSeconds).toBeCloseTo(6 * TICK * shift.rate, NEAR);
  });

  it('the files of a cue are given in turn, by count; two cues of one tick are two sounds', () => {
    const got = run([
      tickOf(1, { stands: logrun, events: [cue('S01', place), cue('S01', place)] }),
      tickOf(2, { stands: logrun, events: [{ kind: 'touch', system: 'x', shape: 'y' }, cue('S01', place)] }),
    ]);
    expect(got[0].asks.filter((a) => a.cue === 'S01').map((a) => [a.id, a.take])).toEqual([['cue/1/0', 0], ['cue/1/1', 1]]);
    expect(askOf(got[1], 'cue/2/0').take).toBe(0);
    expect(got[1].kept.played.S01).toBe(3);
  });

  it('the same seed gives the same sounds; another seed gives another speed', () => {
    const ticks = [tickOf(1, { stands: logrun, events: [cue('S02', place)] }), tickOf(2, { stands: logrun })];
    expect(JSON.stringify(run(ticks))).toBe(JSON.stringify(run(ticks)));
    expect(askOf(run(ticks, SEED + 1)[0], 'cue/1/0').rate).not.toBe(askOf(run(ticks)[0], 'cue/1/0').rate);
  });

  it('a cue that is a bed and a cue that is no row of the list are named and not played', () => {
    const [v] = run([tickOf(4, { stands: logrun, events: [cue('A01', place), cue('Z99', place)] })]);
    expect(v.asks.filter((a) => !a.id.startsWith('bed/'))).toEqual([]);
    expect(v.faults.filter((f) => f.includes('tick 4'))).toEqual([
      'the cue A01 of tick 4 is a bed: a bed runs by the table of beds, and no cue starts it',
      'the cue Z99 of tick 4 is no row of the sound list with a file',
    ]);
  });

  // The lead's word of Dec 14, 2026, 4:37 PM MT: "a cue that the walk gives with no place (the contract allows it ...) is heard all round and is not placed."
  it('a cue the walk gives with no place is heard all round and is not placed: at the head, both sides alike, wherever the head turns and goes, and that is no fault', () => {
    const turned: Pose = { p: [4, 1.2, -9], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
    const got = run([
      tickOf(4, { stands: logrun, events: [cue('S02')] }),
      tickOf(5, { stands: logrun, head: turned }),
    ]);
    const id = 'cue/4/0';
    const shift = variationOf(stream().fork(id), numbers.variation);
    for (const v of got) {
      const ask = askOf(v, id);
      expect(ask.place).toBeNull();
      // Alike as the sums of the two sides give them for straight ahead (their last digit is the sines' own).
      expect(ask.gainLeft).toBeCloseTo(ask.gainRight, NEAR);
      // No distance takes anything from it: its level is its own shift, as at the head.
      expect(ask.levelDb).toBeCloseTo(heardPlay(AHEAD, AHEAD.p, [shift.levelDb, 0], { behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true }, numbers).levelDb!, NEAR);
      expect(ask.gainLeft).toBeCloseTo(factorOf(ask.levelDb) * sidesOf(0).left, NEAR);
      expect(v.faults.filter((f) => f.includes('cue'))).toEqual([]);
    }
    expect([askOf(got[0], id).cue, askOf(got[0], id).loop, askOf(got[0], id).offsetSeconds]).toEqual(['S02', false, 0]);
    expect(askOf(got[1], id).offsetSeconds).toBeCloseTo(TICK * shift.rate, NEAR);
    // It is of the world's sound: a cue with a place beside it is one more sound, and the two are told apart by the place alone.
    const [both] = run([tickOf(4, { stands: logrun, events: [cue('S02'), cue('S02', place)] })]);
    expect([askOf(both, 'cue/4/0').place, askOf(both, 'cue/4/1').place]).toEqual([null, place]);
  });

  it('a cue past the far distance is not asked for while it is that far, and is again when the head has come near', () => {
    const far: Vec3 = [0, 1.6, -(numbers.distance.farM + 1)];
    const got = run([tickOf(1, { stands: logrun, events: [cue('S02', far)] }), tickOf(2, { stands: logrun, head: { p: [0, 1.6, -(numbers.distance.farM - 1)], q: [0, 0, 0, 1] } })]);
    expect(got[0].asks.some((a) => a.id === 'cue/1/0')).toBe(false);
    expect(got[1].asks.some((a) => a.id === 'cue/1/0')).toBe(true);
  });
});

describe('a set-back', () => {
  const causes = Object.keys(numbers.setBackCues.causes);
  const CAUSE = 1;
  const flash = 6;
  const logrun = { at: 'logrun.logs1', unit: 'logrun' };
  const setBack: TickEvent = { kind: 'setBack', id: 'o', cause: CAUSE, point: [0, 0, 0], by: 'test', flashSeconds: flash * TICK, flashTicks: flash };
  const back = Math.ceil(numbers.setBack.returnSeconds / TICK);
  const ticks = [
    tickOf(1, { stands: logrun }),
    ...Array.from({ length: flash + back + 3 }, (_, i) => tickOf(2 + i, { stands: logrun, flashTicks: Math.max(0, flash - i), events: i === 0 ? [setBack, cue('S02', [0, 1.6, -2])] : [] })),
  ];
  const got = run(ticks);
  const returnTick = 2 + flash;

  it('plays the cause\'s cue at the head at its tick, and the return\'s cue at the tick the flash has run out', () => {
    const cause = askOf(got[1], 'set-back/2');
    expect(cause.cue).toBe(numbers.setBackCues.causes[causes[CAUSE]]);
    expect(cause.place).toBeNull();
    expect(cause.gainLeft).toBeCloseTo(cause.gainRight, NEAR);
    expect(got.findIndex((v) => v.asks.some((a) => a.id.startsWith('return/')))).toBe(returnTick - 1);
    expect(askOf(got[returnTick - 1], `return/${returnTick}`).cue).toBe(numbers.setBackCues.returnCue);
  });

  it('the world\'s sound stands as far down as setback.ts gives for the time: the beds and the cues of the walk', () => {
    const whole = bedDb(0, numbers.beds);
    expect(askOf(got[0], 'bed/A09').levelDb).toBeCloseTo(whole, NEAR);
    const downs = got.map((v, i) => worldDropDb(ticks[i].tick * TICK, [{ atSeconds: 2 * TICK, cause: causes[CAUSE], returnSeconds: ticks[i].tick >= returnTick ? returnTick * TICK : null }], numbers.setBack));
    got.forEach((v, i) => expect(askOf(v, 'bed/A09').levelDb, `tick ${ticks[i].tick}`).toBeCloseTo(whole + downs[i], NEAR));
    expect(Math.min(...downs)).toBeLessThan(0);
    // The cue of the walk that came with it is under the same drop: against itself one tick on, the drop's difference.
    const [a, b] = [askOf(got[2], 'cue/2/0'), askOf(got[3], 'cue/2/0')];
    expect(b.levelDb - a.levelDb).toBeCloseTo(downs[3] - downs[2], NEAR);
  });

  it('the two cues of the set-back are not under the drop: their level holds while the world\'s goes down', () => {
    const levels = got.slice(1, flash).map((v) => askOf(v, 'set-back/2').levelDb);
    for (const level of levels) expect(level).toBeCloseTo(levels[0], NEAR);
  });

  it('from the return the world comes back, and when it is back the set-back is kept no more', () => {
    const last = got[got.length - 1];
    expect(askOf(last, 'bed/A09').levelDb).toBeCloseTo(bedDb(0, numbers.beds), NEAR);
    expect(last.kept.setBacks).toEqual([]);
    expect(got[returnTick].kept.setBacks.length).toBe(1);
  });

  it('a set-back whose cause the config does not have is named and plays nothing', () => {
    const [v] = run([tickOf(1, { stands: logrun, flashTicks: 3, events: [{ ...setBack, cause: causes.length }] })]);
    expect(v.faults).toContain(`the set-back of tick 1 has the cause ${causes.length}, which the config does not have`);
    expect(v.asks.some((a) => a.id.startsWith('set-back/'))).toBe(false);
  });
});

describe('under the water', () => {
  const flooded = { at: 'flooded.under', unit: 'flooded' };
  const under = tickOf(1, { stands: flooded, headUnder: true, waterYM: 2, head: { p: [0, 1.6, 0], q: [0, 0, 0, 1] }, lantern: [0, 2.4, 0], events: [cue('S02', [0, 0.5, -1]), cue('S02', [0, 3, -1])] });
  const [v] = run([under]);

  it('the bed under the water runs and is not muffled; the beds of the room above it are', () => {
    expect(bedsOf(v)).toContain('A13');
    expect(askOf(v, 'bed/A13').muffleHz).toBeNull();
    expect(askOf(v, 'bed/A12').muffleHz).toBe(numbers.muffle.underWaterHz);
    expect(askOf(v, 'bed/A09').muffleHz).toBe(numbers.muffle.underWaterHz);
  });

  it('a sound at a place is muffled where the place is above the surface he is under, and not where it is under it too', () => {
    expect(askOf(v, 'bed/A07').muffleHz).toBe(numbers.muffle.underWaterHz);
    expect(askOf(v, 'cue/1/0').muffleHz).toBeNull();
    expect(askOf(v, 'cue/1/1').muffleHz).toBe(numbers.muffle.underWaterHz);
  });

  it('with the head above, nothing is muffled and the bed under the water does not run', () => {
    const [above] = run([{ ...under, headUnder: false }]);
    expect(bedsOf(above)).not.toContain('A13');
    for (const ask of above.asks) expect(ask.muffleHz, ask.id).toBeNull();
  });
});

describe('the room of a tick', () => {
  const ring = (unit: string, floor: 'stone' | 'water') => roomOf({ widthM: 10, lengthM: 6, heightM: 4 }, keepsOf(faces.get(unit)!, numbers.absorption, floor), numbers.room);

  it('is the unit\'s, of the box its faces were measured on, with what mixing.ts gives for it', () => {
    const [v] = run([tickOf(1, { stands: { at: 'logrun.sill', unit: 'logrun' } })]);
    const room = ring('logrun', 'stone');
    expect(v.room).toEqual({ unit: 'logrun', floor: 'stone', ringSeconds: room.ringSeconds, firstEchoSeconds: room.firstEchoSeconds });
  });

  it('is the room of the state where the row has one', () => {
    const [v] = run([tickOf(1, { stands: { at: 'escape.flooded', unit: 'escape', room: 'flooded' } })]);
    expect(v.room?.unit).toBe('flooded');
    expect(v.room?.floor).toBe('water');
  });

  it('in the escape the floor counts as water from the tick the level stands over it; the sides and the top stay', () => {
    const stands = { at: 'escape.logrun', unit: 'escape', room: 'logrun' };
    const got = run([tickOf(1, { stands, levelYM: null }), tickOf(2, { stands, levelYM: -0.2 }), tickOf(3, { stands, levelYM: 0 }), tickOf(4, { stands, levelYM: 0.05 }), tickOf(5, { stands, levelYM: 0.4 })]);
    expect(got.map((v) => v.room?.floor)).toEqual(['stone', 'stone', 'stone', 'water', 'water']);
    expect(got[3].room?.ringSeconds).toBe(ring('logrun', 'water').ringSeconds);
    expect(got[3].room?.ringSeconds).not.toBe(got[0].room?.ringSeconds);
    expect(got[3].room?.firstEchoSeconds).toBe(got[0].room?.firstEchoSeconds);
  });

  it('on the way in the same level changes nothing: the floor is as the room has it', () => {
    const [v] = run([tickOf(1, { stands: { at: 'logrun.sill', unit: 'logrun' }, levelYM: 0.4 })]);
    expect(v.room?.floor).toBe('stone');
  });

  it('a room with no faces handed in has no ring, and is named', () => {
    const [v] = run([tickOf(1, { stands: { at: 'roots.far', unit: 'roots' } })]);
    expect(v.room).toBeNull();
    expect(v.faults).toContain('the room of roots has no faces handed in: no ring is given');
  });
});

describe('life', () => {
  it('with places handed in, each play comes at the tick its time has come, at its place; with none, nothing', () => {
    const life = [{ name: 'reeds', p: [3, 0, -4] as Vec3, cues: ['S02'] }];
    const withLife: VoiceWorld = { ...world, life };
    const span = Math.ceil((numbers.lifeGap.max * 2) / TICK);
    const due = lifePlays(stream(), life, numbers.lifeGap, 0, span * TICK);
    expect(due.length).toBeGreaterThan(0);
    const s = stream();
    let kept = voiceStart();
    const started = new Map<string, number>();
    for (let t = 1; t <= span + 1; t += 1) {
      const v = voiceAfter(withLife, kept, tickOf(t), s);
      kept = v.kept;
      for (const a of v.asks) if (!a.id.startsWith('bed/') && !started.has(a.id)) { started.set(a.id, t); expect(a.place).toEqual(life[0].p); }
    }
    expect([...started.keys()]).toEqual(due.map((p) => p.streamName));
    // Each starts at the first tick at or after its time.
    due.forEach((p) => expect(started.get(p.streamName)! * TICK - p.seconds, p.streamName).toBeGreaterThan(0));
    due.forEach((p) => expect(started.get(p.streamName)! * TICK - p.seconds, p.streamName).toBeLessThanOrEqual(TICK + 1e-9));
    expect(run(Array.from({ length: 5 }, (_, i) => tickOf(i + 1))).every((v) => v.asks.every((a) => a.id.startsWith('bed/')))).toBe(true);
  });

  // The lead's ruling SB-40 of Dec 14, 2026, point 7 (b): "a place may sound only while the walker stands in its own
  // area or in an area the layout joins to it. A sound that has begun plays to its end."
  const REEDS: Vec3 = [3, 0, -4];
  const landing = { at: 'landing.dock', unit: 'landing' };
  const boardwalk = { at: 'boardwalk.bend', unit: 'boardwalk' };
  const gate = { at: 'gate.court', unit: 'gate' };
  const lifeSpan = Math.ceil((numbers.lifeGap.max * 6) / TICK);
  /** The ticks at which each sound of life is asked, by its id, where the walker stands as `standsAt` says for each tick. */
  const askedAt = (life: VoiceWorld['life'], standsAt: (t: number) => VoiceTick['stands'], ticks = lifeSpan): { at: Map<string, number[]>; faults: string[]; turns: Record<string, number> } => {
    const s = stream();
    let kept = voiceStart();
    const at = new Map<string, number[]>();
    const faults: string[] = [];
    for (let t = 1; t <= ticks; t += 1) {
      const v = voiceAfter({ ...world, life }, kept, tickOf(t, { stands: standsAt(t) }), s);
      kept = v.kept;
      for (const a of v.asks) if (a.id.startsWith('life/')) at.set(a.id, [...(at.get(a.id) ?? []), t]);
      faults.push(...v.faults);
    }
    return { at, faults, turns: kept.played };
  };
  /** The tick at which a play of life begins: the first at or after its time. */
  const beginsAt = (seconds: number): number => Math.max(1, Math.ceil(seconds / TICK - 1e-9));

  it('a place that says where it is heard from sounds only while the walker stands in one of those areas; where he stands elsewhere its time passes in silence and no fault is named; a place that says nothing of it sounds wherever he stands', () => {
    const heard = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['landing', 'boardwalk'] }];
    const due = lifePlays(stream(), heard, numbers.lifeGap, 0, lifeSpan * TICK);
    expect(due.length).toBeGreaterThanOrEqual(6);
    const names = due.map((play) => play.streamName);
    // In its own area, and in the other it is heard from: every one of its times sounds.
    expect([...askedAt(heard, () => landing).at.keys()]).toEqual(names);
    expect([...askedAt(heard, () => boardwalk).at.keys()]).toEqual(names);
    // In an area it is not heard from: none, and the faults are those of the same walk with no place of life at all.
    const away = askedAt(heard, () => gate);
    expect([...away.at.keys()]).toEqual([]);
    expect(away.faults).toEqual(askedAt([], () => gate).faults);
    // The same place with no word of where it is heard from sounds there as anywhere.
    expect([...askedAt([{ name: 'reeds', p: REEDS, cues: ['S02'] }], () => gate).at.keys()]).toEqual(names);
    // Half the walk in the area and half out of it: the times of the first half sound, those of the second do not, and none is put off.
    const turn = beginsAt(due[Math.floor(due.length / 2)].seconds);
    const half = askedAt(heard, (t) => (t < turn ? landing : gate));
    expect([...half.at.keys()]).toEqual(due.filter((play) => beginsAt(play.seconds) < turn).map((play) => play.streamName));
    expect(half.at.size).toBeGreaterThan(0);
    expect(half.at.size).toBeLessThan(due.length);
    for (const play of due) if (half.at.has(play.streamName)) expect(half.at.get(play.streamName)![0], play.streamName).toBe(beginsAt(play.seconds));
  });

  // Turned with the lead's ruling SB-43 of Dec 15, 2026, point 4, L1 (his word SB-45, point 1): this case showed the
  // room on a state of the escape, and held that on the way back out a place is heard from the room he runs through.
  // On the way back out no sound of life begins now; the room is shown on a state of another unit that has one.
  it('the area he stands in is the room of his state where the row has one, else his unit: at a state of the gate whose room is the causeway a place is heard from the room, not from the unit; on the way back out, in a world that names the escape, it is heard from neither', () => {
    const through = { at: 'gate.backCauseway', unit: 'gate', room: 'causeway' };
    const ofRoom = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['causeway'] }];
    const ofUnit = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['gate'] }];
    const due = lifePlays(stream(), ofRoom, numbers.lifeGap, 0, lifeSpan * TICK).map((play) => play.streamName);
    expect(due.length).toBeGreaterThan(0);
    expect([...askedAt(ofRoom, () => through).at.keys()]).toEqual(due);
    expect([...askedAt(ofUnit, () => through).at.keys()]).toEqual([]);
    // The same two places on the way back out, and one heard from the unit of the escape itself: none begins.
    const ofEscape = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['escape'] }];
    for (const life of [ofRoom, ofUnit, ofEscape]) expect([...askedWith(SILENT, life, () => back).at.keys()]).toEqual([]);
  });

  it('a sound of life that has begun plays to its end, though the walker has stepped out of every area it is heard from', () => {
    const heard = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['landing'] }];
    const first = lifePlays(stream(), heard, numbers.lifeGap, 0, lifeSpan * TICK)[0];
    const begins = beginsAt(first.seconds);
    const ticks = begins + Math.ceil(4 / TICK);
    const stays = askedAt(heard, () => landing, ticks).at.get(first.streamName)!;
    // He stands in the area at the tick it begins and is out of it from the next tick on.
    const leaves = askedAt(heard, (t) => (t <= begins ? landing : gate), ticks).at.get(first.streamName)!;
    expect(stays[0]).toBe(begins);
    // Its file is 2 s long at its own speed: it is asked at every tick of that length, well past the tick he left at.
    expect(stays.length).toBeGreaterThan(Math.floor(1 / TICK));
    expect(stays).toEqual(Array.from({ length: stays.length }, (_, i) => begins + i));
    expect(leaves).toEqual(stays);
    // Had he been out of the area one tick sooner, it would not have begun.
    expect(askedAt(heard, (t) => (t < begins ? landing : gate), ticks).at.has(first.streamName)).toBe(false);
  });

  // The lead's ruling SB-62 of Dec 15, 2026, point 3 (b): for a sound of life what the case of S01 above holds for a
  // cue of the walk ('is one sound from its tick to the end of its file at the speed drawn for it'): the last tick it
  // is asked at lies before its end, and the tick after does not. Its end is the time of the tick it begins at and
  // its list's length over the speed drawn for it, the speed drawn from the voice's stream under the sound's own name.
  it('a sound of life is asked for in exactly the least whole count of ticks that covers its list\'s length at the speed drawn for it: at every tick from the one it begins at, the last of them before its end, and the tick after is not', () => {
    const heard = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['landing'] }];
    const first = lifePlays(stream(), heard, numbers.lifeGap, 0, lifeSpan * TICK)[0];
    const begins = beginsAt(first.seconds);
    const asked = askedAt(heard, () => landing, begins + Math.ceil(4 / TICK)).at.get(first.streamName)!;
    const shift = variationOf(stream().fork(first.streamName), numbers.variation);
    const lengthSeconds = cues.get('S02')!.seconds[0] / shift.rate;
    const untilSeconds = begins * TICK + lengthSeconds;
    expect(asked).toEqual(Array.from({ length: asked.length }, (_, i) => begins + i));
    const last = asked[asked.length - 1];
    expect(last * TICK).toBeLessThan(untilSeconds);
    expect((last + 1) * TICK).toBeGreaterThanOrEqual(untilSeconds);
    expect(asked.length).toBe(Math.ceil(lengthSeconds / TICK));
  });

  // The lead's ruling SB-43 of Dec 15, 2026, point 4, L1: "while the walk's unit is the escape, no sound of life
  // begins; one that began before plays on to its end." The voice is handed the units that is true of (`noLifeIn`).
  const SILENT = ['escape'];
  const back = { at: 'escape.flight', unit: 'escape', room: 'causeway' };
  /** As `askedAt`, of a world that names the units no sound of life begins in. */
  const askedWith = (noLifeIn: readonly string[], life: VoiceWorld['life'], standsAt: (t: number) => VoiceTick['stands'], ticks = lifeSpan): { at: Map<string, number[]>; faults: string[] } => {
    const s = stream();
    let kept = voiceStart();
    const at = new Map<string, number[]>();
    const faults: string[] = [];
    for (let t = 1; t <= ticks; t += 1) {
      const v = voiceAfter({ ...world, life, noLifeIn }, kept, tickOf(t, { stands: standsAt(t) }), s);
      kept = v.kept;
      for (const a of v.asks) if (a.id.startsWith('life/')) at.set(a.id, [...(at.get(a.id) ?? []), t]);
      faults.push(...v.faults);
    }
    return { at, faults };
  };

  it('in a unit the world names for it no sound of life begins, whatever room the state has and wherever the place is heard from: its times pass in silence, none is put off and no fault is named; it is the unit that is read, not the room; in every other unit, and in a world that names none, the places sound as before', () => {
    const anywhere = [{ name: 'reeds', p: REEDS, cues: ['S02'] }];
    const ofRoom = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['causeway'] }];
    const ofUnit = [{ name: 'reeds', p: REEDS, cues: ['S02'], heardFrom: ['escape', 'causeway'] }];
    const due = lifePlays(stream(), anywhere, numbers.lifeGap, 0, lifeSpan * TICK);
    const names = due.map((play) => play.streamName);
    expect(names.length).toBeGreaterThanOrEqual(6);
    // A state of another unit with the same room: the room is no part of the rule.
    const court = { at: 'gate.backCauseway', unit: 'gate', room: 'causeway' };
    for (const life of [anywhere, ofRoom, ofUnit]) {
      const there = askedWith(SILENT, life, () => back);
      expect([...there.at.keys()]).toEqual([]);
      expect(there.faults).toEqual(askedWith(SILENT, [], () => back).faults);
      expect([...askedWith(SILENT, life, () => court).at.keys()]).toEqual(names);
      // A world that names no such unit, or has no word of it: as before.
      expect([...askedWith([], life, () => back).at.keys()]).toEqual(names);
      expect([...askedAt(life, () => back).at.keys()]).toEqual(names);
    }
    // A state of another unit whose room bears the name: it sounds.
    expect([...askedWith(SILENT, anywhere, () => ({ at: 'gate.court', unit: 'gate', room: 'escape' })).at.keys()]).toEqual(names);
    // A third of the walk before the unit, a third in it, a third after: the times of the first and the last third
    // sound, each at its own tick, those of the middle do not, and none is put off to the walk after it.
    const from = beginsAt(due[Math.floor(due.length / 3)].seconds);
    const until = beginsAt(due[Math.floor((due.length * 2) / 3)].seconds);
    const through = askedWith(SILENT, anywhere, (t) => (t >= from && t < until ? back : gate));
    const outside = due.filter((play) => beginsAt(play.seconds) < from || beginsAt(play.seconds) >= until);
    expect([...through.at.keys()]).toEqual(outside.map((play) => play.streamName));
    expect(outside.length).toBeGreaterThan(0);
    expect(outside.length).toBeLessThan(due.length);
    expect(outside.some((play) => beginsAt(play.seconds) >= until)).toBe(true);
    for (const play of outside) expect(through.at.get(play.streamName)![0], play.streamName).toBe(beginsAt(play.seconds));
  });

  it('a sound of life that began before the walk came into such a unit plays on to its end through it', () => {
    const anywhere = [{ name: 'reeds', p: REEDS, cues: ['S02'] }];
    const first = lifePlays(stream(), anywhere, numbers.lifeGap, 0, lifeSpan * TICK)[0];
    const begins = beginsAt(first.seconds);
    const ticks = begins + Math.ceil(4 / TICK);
    const stays = askedWith(SILENT, anywhere, () => gate, ticks).at.get(first.streamName)!;
    // The walk is in another unit at the tick it begins and in the unit of the rule from the next tick on.
    const enters = askedWith(SILENT, anywhere, (t) => (t <= begins ? gate : back), ticks).at.get(first.streamName)!;
    expect(stays[0]).toBe(begins);
    expect(stays.length).toBeGreaterThan(Math.floor(1 / TICK));
    expect(stays).toEqual(Array.from({ length: stays.length }, (_, i) => begins + i));
    expect(enters).toEqual(stays);
    // Had the walk been in that unit one tick sooner, it would not have begun.
    expect(askedWith(SILENT, anywhere, (t) => (t < begins ? gate : back), ticks).at.has(first.streamName)).toBe(false);
  });

  it('a silent lot starts nothing: no sound is asked, no fault is named and no file takes its turn; beside a lot with a cue, only the times that drew the cue sound', () => {
    const silent = askedAt([{ name: 'reeds', p: REEDS, cues: [NO_SOUND] }], () => landing);
    const none = askedAt([], () => landing);
    expect([...silent.at.keys()]).toEqual([]);
    expect(silent.faults).toEqual(none.faults);
    expect(silent.turns).toEqual(none.turns);
    const mixed = [{ name: 'reeds', p: REEDS, cues: [NO_SOUND, 'S02', NO_SOUND] }];
    const due = lifePlays(stream(), mixed, numbers.lifeGap, 0, lifeSpan * TICK);
    const sounding = due.filter((play) => play.cue === 'S02');
    expect(sounding.length).toBeGreaterThan(0);
    expect(sounding.length).toBeLessThan(due.length);
    expect(due.every((play) => play.cue === 'S02' || play.cue === NO_SOUND)).toBe(true);
    const got = askedAt(mixed, () => landing);
    expect([...got.at.keys()]).toEqual(sounding.map((play) => play.streamName));
    expect(got.faults).toEqual(none.faults);
    expect(got.turns).toEqual({ ...none.turns, S02: sounding.length });
  });
});

// The lead's ruling of Dec 14, 2026, 4:34 PM MT, point 6: the key `mix.voicesAtOnce`; "the gain compared is the gain
// as heard at that tick, after distance; and what gave way is counted in what the voice hands back".
describe('the bound of voices', () => {
  const logrun = { at: 'logrun.sill', unit: 'logrun' };
  const near: Vec3 = [0, 1.6, -1];
  const mid: Vec3 = [0, 1.6, -3];
  const far: Vec3 = [0, 1.6, -(numbers.distance.farM - 1)];
  const beds = run([tickOf(1, { stands: logrun })])[0].asks.length;
  /** The same world with another number of voices at once; `flat`: with no shift drawn, so that two cues at one place are alike. */
  const bound = (atOnce: number, flat = false): VoiceWorld => ({ ...world, numbers: { ...numbers, voices: { atOnce }, variation: flat ? { pitchCents: 0, levelDb: 0 } : numbers.variation } });
  const runIn = (w: VoiceWorld, ticks: VoiceTick[]): Voiced[] => {
    const s = new Stream(SEED, 'sound/voice');
    let kept: VoiceKept = voiceStart();
    return ticks.map((t) => { const v = voiceAfter(w, kept, t, s); kept = v.kept; return v; });
  };
  const cuesOf = (v: Voiced): string[] => v.asks.filter((a) => a.id.startsWith('cue/')).map((a) => a.id);
  const quietest = (v: Voiced): string => v.asks.filter((a) => a.id.startsWith('cue/')).reduce((least, a) => (a.levelDb < least.levelDb ? a : least)).id;

  it('the number is the config\'s, and under it nothing gives way: what the voice hands back names none', () => {
    expect(numbers.voices.atOnce).toBeGreaterThan(beds + 3);
    const got = run([tickOf(1, { stands: logrun, events: [cue('S02', near), cue('S02', mid), cue('S02', far)] }), tickOf(2, { stands: logrun })]);
    for (const v of got) {
      expect(v.gaveWay).toEqual([]);
      expect(cuesOf(v)).toEqual(['cue/1/0', 'cue/1/1', 'cue/1/2']);
    }
    // Exactly at the number nothing gives way either.
    expect(runIn(bound(beds + 3), [tickOf(1, { stands: logrun, events: [cue('S02', near), cue('S02', mid), cue('S02', far)] })])[0].gaveWay).toEqual([]);
  });

  it('one cue more than the number: the cue with the lowest gain as it is heard at that tick, after distance, gives way, the new one among them', () => {
    // Two sound; a third comes that is the farthest of the three: it is the new one that gives way, at its own tick.
    const first = [tickOf(1, { stands: logrun, events: [cue('S02', near), cue('S02', mid)] }), tickOf(2, { stands: logrun, events: [cue('S02', far)] }), tickOf(3, { stands: logrun })];
    const free = runIn(bound(beds + 3), first);
    expect(quietest(free[1])).toBe('cue/2/0');
    const got = runIn(bound(beds + 2), first);
    expect(got[0].gaveWay).toEqual([]);
    expect(got[1].gaveWay).toEqual(['cue/2/0']);
    expect(cuesOf(got[1])).toEqual(['cue/1/0', 'cue/1/1']);
    expect(got[1].asks.length).toBe(beds + 2);
    expect(got[2].gaveWay).toEqual([]);
    // Two sound, the farther of them far off; a third comes near: the one that sounded gives way, and the new one sounds.
    const second = [tickOf(1, { stands: logrun, events: [cue('S02', near), cue('S02', far)] }), tickOf(2, { stands: logrun, events: [cue('S02', mid)] })];
    expect(quietest(runIn(bound(beds + 3), second)[1])).toBe('cue/1/1');
    const other = runIn(bound(beds + 2), second);
    expect(other[1].gaveWay).toEqual(['cue/1/1']);
    expect(cuesOf(other[1])).toEqual(['cue/1/0', 'cue/2/0']);
  });

  it('the gain compared is the gain at that tick: a cue that was the nearest when it began gives way once the head has gone far from it', () => {
    const behind: Vec3 = [0, 1.6, numbers.distance.farM / 2];
    const away: Pose = { p: [0, 1.6, numbers.distance.farM - 2], q: [0, 0, 0, 1] };
    const beside: Vec3 = [0, 1.6, numbers.distance.farM - 3];
    const ticks = [tickOf(1, { stands: logrun, events: [cue('S02', near), cue('S02', behind)] }), tickOf(2, { stands: logrun, head: away, events: [cue('S02', beside)] })];
    const free = runIn(bound(beds + 3), ticks);
    // At the first tick the cue at `near` is the loudest of the two; at the second, heard from where the head has gone, it is the quietest of the three.
    expect(askOf(free[0], 'cue/1/0').levelDb).toBeGreaterThan(askOf(free[0], 'cue/1/1').levelDb);
    expect(quietest(free[1])).toBe('cue/1/0');
    expect(runIn(bound(beds + 2), ticks)[1].gaveWay).toEqual(['cue/1/0']);
  });

  it('of two alike, the one started earlier gives way; of two alike of one tick, the first of the tick', () => {
    const apart = runIn(bound(beds + 1, true), [tickOf(1, { stands: logrun, events: [cue('S02', mid)] }), tickOf(2, { stands: logrun, events: [cue('S02', mid)] })]);
    expect(apart[1].gaveWay).toEqual(['cue/1/0']);
    expect(cuesOf(apart[1])).toEqual(['cue/2/0']);
    const alike = runIn(bound(beds + 3, true), [tickOf(1, { stands: logrun, events: [cue('S02', mid), cue('S02', mid)] })])[0];
    expect(askOf(alike, 'cue/1/0').levelDb).toBe(askOf(alike, 'cue/1/1').levelDb);
    const together = runIn(bound(beds + 1, true), [tickOf(1, { stands: logrun, events: [cue('S02', mid), cue('S02', mid)] })]);
    expect(together[0].gaveWay).toEqual(['cue/1/0']);
    // Three past the number at one tick: as many give way as are past it, and each is named once.
    const three = runIn(bound(beds + 1, true), [tickOf(1, { stands: logrun, events: [cue('S02', mid), cue('S02', mid), cue('S02', near), cue('S02', mid)] })]);
    expect(three[0].gaveWay).toEqual(['cue/1/0', 'cue/1/1', 'cue/1/3']);
    expect(cuesOf(three[0])).toEqual(['cue/1/2']);
  });

  it('what gave way is ended and is not brought back: it is asked for at no later tick, though there is room again long before its file would have run out', () => {
    // Two short sounds near and a long one far: the long one gives way; the short ones end; the long one stays away.
    const length = Math.ceil(1.5 / TICK);
    const ticks = Array.from({ length }, (_, i) => tickOf(i + 1, { stands: logrun, events: i === 0 ? [cue('S01', near), cue('S01', mid), cue('S02', far)] : [] }));
    const free = runIn(bound(beds + 3), ticks);
    const got = runIn(bound(beds + 2), ticks);
    expect(got[0].gaveWay).toEqual(['cue/1/2']);
    expect(got[0].kept.shots.map((x) => x.id)).toEqual(['cue/1/0', 'cue/1/1']);
    // Left to itself it would still sound at the last tick, when the two short ones are long over.
    expect(cuesOf(free[length - 1])).toEqual(['cue/1/2']);
    expect(cuesOf(got[length - 1])).toEqual([]);
    expect(got.flatMap((v) => v.gaveWay)).toEqual(['cue/1/2']);
    expect(got.every((v) => !v.asks.some((a) => a.id === 'cue/1/2'))).toBe(true);
    // The count of its file went on as if it had played: the next cue of that row takes the next file in turn.
    expect(got[0].kept.played).toEqual(free[0].kept.played);
  });

  it('a bed never gives way, nor do the set-back\'s own sounds: a cue of the world gives way before them, and where they alone pass the number that is named and all of them sound', () => {
    const flash = Math.round(numbers.setBack.dropSeconds / TICK);
    const setBack: TickEvent = { kind: 'setBack', id: 'o', cause: 0, point: [0, 0, 0], by: 'test', flashSeconds: flash * TICK, flashTicks: flash };
    const ticks = [tickOf(1, { stands: logrun, flashTicks: flash, events: [setBack, cue('S02', near)] })];
    const got = runIn(bound(beds + 1), ticks)[0];
    expect(got.gaveWay).toEqual(['cue/1/0']);
    expect(got.asks.filter((a) => !a.id.startsWith('bed/')).map((a) => a.id)).toEqual(['set-back/1']);
    expect(got.asks.length).toBe(beds + 1);
    expect(got.faults.filter((f) => f.includes('at once'))).toEqual([]);
    // One fewer than the beds and the set-back's sound: nothing of them gives way, and the fault says so.
    const tight = runIn(bound(beds), ticks)[0];
    expect(tight.gaveWay).toEqual(['cue/1/0']);
    expect(tight.asks.length).toBe(beds + 1);
    expect(tight.asks.filter((a) => a.id.startsWith('bed/')).length).toBe(beds);
    expect(tight.faults.filter((f) => f.includes('at once'))).toEqual(['more sounds that may not give way are asked at tick 1 than the config allows at once']);
    const bedsAlone = runIn(bound(beds - 1), [tickOf(1, { stands: logrun })])[0];
    expect(bedsAlone.gaveWay).toEqual([]);
    expect(bedsAlone.asks.length).toBe(beds);
  });

  it('a cue that is not heard at a tick, past the far distance, is not counted and does not give way', () => {
    const beyond: Vec3 = [0, 1.6, -(numbers.distance.farM + 1)];
    const got = runIn(bound(beds + 2), [tickOf(1, { stands: logrun, events: [cue('S02', near), cue('S02', mid), cue('S02', beyond)] })])[0];
    expect(got.gaveWay).toEqual([]);
    expect(cuesOf(got)).toEqual(['cue/1/0', 'cue/1/1']);
    expect(got.kept.shots.map((x) => x.id)).toEqual(['cue/1/0', 'cue/1/1', 'cue/1/2']);
  });
});

// The lead's ruling SB-14 of Dec 14, 2026, points 8 and 9: a fixed trim, the key `mix.live.trimDb`, taken in the sums.
describe('the live trim', () => {
  const logrun = { at: 'logrun.run', unit: 'logrun' };
  const trimmed = (trimDb: number): VoiceWorld => ({ ...world, numbers: { ...numbers, live: { trimDb } } });
  const ticks = (): VoiceTick[] => [
    tickOf(1, { stands: logrun, events: [cue('S02', [1, 1.6, -1]), cue('S01', [-3, 1, -4]), cue('S02')] }),
    tickOf(2, { stands: logrun, head: { p: [2, 1.5, -3], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] }, events: [cue('S01', [0, 1, -20])] }),
    tickOf(3, { stands: { at: 'landing.dock', unit: 'landing' } }),
  ];

  it('turns the two factors of every sound down by the config\'s dB, beds and cues alike, and moves nothing else of it', () => {
    const none = run(ticks(), SEED, trimmed(0));
    for (const trimDb of [numbers.live.trimDb, 3, 12.5]) {
      const got = run(ticks(), SEED, trimmed(trimDb));
      const factor = gainOf(-trimDb);
      for (const [i, v] of got.entries()) {
        expect(v.asks.map((a) => a.id)).toEqual(none[i].asks.map((a) => a.id));
        expect(v.asks.length).toBeGreaterThan(3);
        for (const [j, ask] of v.asks.entries()) {
          const plain = none[i].asks[j];
          expect(ask.gainLeft, ask.id).toBeCloseTo(plain.gainLeft * factor, NEAR);
          expect(ask.gainRight, ask.id).toBeCloseTo(plain.gainRight * factor, NEAR);
          // All else is as with no trim: the level is the mix's and does not carry it.
          expect({ ...ask, gainLeft: 0, gainRight: 0 }, ask.id).toEqual({ ...plain, gainLeft: 0, gainRight: 0 });
        }
        expect(v.room).toEqual(none[i].room);
        expect(v.faults).toEqual(none[i].faults);
      }
    }
    // With no trim a factor is the level's own, as it was before the ruling.
    const a09 = askOf(none[0], 'bed/A09');
    expect(a09.place).toBeNull();
    expect(a09.gainLeft).toBeCloseTo(gainOf(a09.levelDb) * sidesOf(0).left, NEAR);
    // The config's trim is over 0: the sums of the page turn every sound down.
    expect(numbers.live.trimDb).toBeGreaterThan(0);
  });

  it('does not change which cue gives way to the bound of voices', () => {
    const beds = run([tickOf(1, { stands: logrun })])[0].asks.length;
    const of = (trimDb: number): Voiced[] => run(ticks(), SEED, { ...trimmed(trimDb), numbers: { ...numbers, live: { trimDb }, voices: { atOnce: beds + 2 } } });
    const none = of(0);
    expect(none.flatMap((v) => v.gaveWay).length).toBeGreaterThan(0);
    for (const trimDb of [numbers.live.trimDb, 12.5]) expect(of(trimDb).map((v) => v.gaveWay)).toEqual(none.map((v) => v.gaveWay));
  });

  it('a trim under 0, which would turn the sounds up, is refused, and one that is no number', () => {
    expect(() => voiceAfter(trimmed(-0.5), voiceStart(), tickOf(1), stream())).toThrow(/the live trim/);
    expect(() => voiceAfter(trimmed(Number.NaN), voiceStart(), tickOf(1), stream())).toThrow(/the live trim/);
    expect(() => voiceAfter(trimmed(0), voiceStart(), tickOf(1), stream())).not.toThrow();
  });
});

describe('what is handed in', () => {
  it('a world with no length of a tick is refused', () => {
    expect(() => voiceAfter({ ...world, tickSeconds: 0 }, voiceStart(), tickOf(1), stream())).toThrow(/length of a tick/);
  });

  it('what is kept is plain data, and the sums change nothing of what they were handed', () => {
    const kept = voiceStart();
    const before = JSON.stringify(kept);
    const tick = tickOf(1, { events: [cue('S01', [0, 1, -1])] });
    const frozen = JSON.stringify(tick);
    const v = voiceAfter(world, kept, tick, stream());
    expect(JSON.stringify(kept)).toBe(before);
    expect(JSON.stringify(tick)).toBe(frozen);
    expect(JSON.parse(JSON.stringify(v.kept))).toEqual(v.kept);
  });
});
