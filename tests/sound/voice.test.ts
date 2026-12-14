// What sounds after a tick (src/sound/voice.ts): the sums of the live voice, on made-up ticks. What is held, each
// against the sums of the other files of src/sound called here with the same numbers, so that the voice adds no
// rule of the mix:
//   the beds are the table's for the unit, with the words they wait for (A08 outside, A13 head under, A06 at the
//   boat, A19 at its end, in both orders); a bed everywhere has no place and the same share in both channels; a bed
//   at a place is heard from the head; a placed bed with no place handed in is left out and named;
//   at the edge of two units the beds cross over by the law of beds.ts, from the edge on, done one width further;
//   a cue of the walk is one sound from its tick to the end of its file at the speed drawn for it, with its files
//   in turn; the same seed gives the same sounds, another seed others;
//   a set-back plays its cause's cue at the head, the world's sound drops and comes back from the return on, and the
//   two cues of the set-back are not under the drop;
//   under the water, what is above the surface is muffled and the bed under the water is not;
//   the room is the room of the state where the row has one, else the unit's; in the escape its floor counts as
//   water from the tick the level stands over it; a room with no faces has no ring and is named.
// The numbers are the config's own, read here; a cue's length and a room's box are the test's.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import type { Pose, TickEvent, Vec3 } from '../../src/walk/contract.ts';
import { BEDS, bedShares, bedsFor, crossAt } from '../../src/sound/beds.ts';
import { keepsOf, roomFaces, type Closing, type RoomFaceRows } from '../../src/sound/faces.ts';
import { lifePlays } from '../../src/sound/life.ts';
import { bedDb, dbOf, gainOf, heardPlay, roomOf, sidesOf, variationOf } from '../../src/sound/mixing.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';
import { worldDropDb } from '../../src/sound/setback.ts';
import { bedHolds } from '../../src/sound/triggers.ts';
import { voiceAfter, voiceStart, type Ask, type CueRow, type VoiceKept, type VoiceTick, type VoiceWorld, type Voiced } from '../../src/sound/voice.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const numbers = soundNumbers(JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')));
const NEAR = 9;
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

const world: VoiceWorld = { tickSeconds: TICK, numbers, beds: BEDS, cues, faces, floorYM: new Map([['logrun', 0], ['flooded', -2]]), passedCue: PASSED, life: [] };

const AHEAD: Pose = { p: [0, 1.6, 0], q: [0, 0, 0, 1] };
const tickOf = (tick: number, over: Partial<VoiceTick> = {}): VoiceTick => ({
  tick, head: AHEAD, feet: [0, 0, 0], stands: { at: 'landing.dock', unit: 'landing' }, headUnder: false, waterYM: null, flashTicks: 0, events: [], places: {}, lantern: null, levelYM: null, ...over,
});
const stream = () => new Stream(SEED, 'sound/voice');
/** A run of ticks through the sums, from the start. */
const run = (ticks: VoiceTick[], seed = SEED): Voiced[] => {
  const s = new Stream(seed, 'sound/voice');
  let kept: VoiceKept = voiceStart();
  return ticks.map((t) => { const v = voiceAfter(world, kept, t, s); kept = v.kept; return v; });
};
const bedsOf = (v: Voiced): string[] => v.asks.filter((a) => a.id.startsWith('bed/')).map((a) => a.cue);
const askOf = (v: Voiced, id: string): Ask => {
  const ask = v.asks.find((a) => a.id === id);
  if (!ask) throw new Error(`no sound ${id} is asked; asked: ${v.asks.map((a) => a.id).join(', ')}`);
  return ask;
};
const cue = (id: string, p?: Vec3): TickEvent => (p ? { kind: 'cue', cue: id, from: 'test', p } : { kind: 'cue', cue: id, from: 'test' });

describe('the beds of a tick', () => {
  it('are the table\'s for the unit with the words they wait for; a placed one with no place handed in is left out and named', () => {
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
    expect(a01.gainLeft).toBeCloseTo(gainOf(level) * sidesOf(0).left, NEAR);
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
    expect(a06.gainLeft).toBeCloseTo(gainOf(heard.levelDb!) * heard.left, NEAR);
    expect(a06.gainRight).toBeCloseTo(gainOf(heard.levelDb!) * heard.rightSide, NEAR);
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

  it('A19, the wave first: it starts at the tick of the cue of the wave that has passed the boat and holds to the end', () => {
    const boat = { at: 'escape.boat', unit: 'escape', room: 'crossing' };
    const away = { at: 'escape.away', unit: 'escape', room: 'crossing' };
    const got = run([tickOf(1, { stands: boat }), tickOf(2, { stands: boat, events: [cue(PASSED, [0, 0, 5])] }), tickOf(3, { stands: boat }), tickOf(4, { stands: away }), tickOf(5, { stands: away })]);
    expect(got.map((v) => bedsOf(v).includes('A19'))).toEqual([false, true, true, true, true]);
    expect(got.map((v) => v.kept.atTheEnd)).toEqual([false, true, true, true, true]);
  });

  it('A19, the state first: a walk that reaches escape.away before the wave has passed starts it there, and holds to the end', () => {
    const boat = { at: 'escape.boat', unit: 'escape', room: 'crossing' };
    const away = { at: 'escape.away', unit: 'escape', room: 'crossing' };
    const got = run([tickOf(1, { stands: boat }), tickOf(2, { stands: away }), tickOf(3, { stands: away, events: [cue(PASSED, [0, 0, 5])] }), tickOf(4, { stands: away })]);
    expect(got.map((v) => bedsOf(v).includes('A19'))).toEqual([false, true, true, true]);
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

  it('a cue that is a bed, a cue with no place, and a cue that is no row of the list are named and not played', () => {
    const [v] = run([tickOf(4, { stands: logrun, events: [cue('A01', place), cue('S01'), cue('Z99', place)] })]);
    expect(v.asks.filter((a) => !a.id.startsWith('bed/'))).toEqual([]);
    expect(v.faults.filter((f) => f.includes('tick 4'))).toEqual([
      'the cue A01 of tick 4 is a bed: a bed runs by the table of beds, and no cue starts it',
      'the cue S01 of tick 4 has no place',
      'the cue Z99 of tick 4 is no row of the sound list with a file',
    ]);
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
