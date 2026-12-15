// The live voice through the first whole take (src/sound/live.ts, voice.ts, of-walk.ts), against the made-up output
// that only writes down what is asked of it. The take is played here in node, once, by the performer; after each of
// its ticks the voice is handed what the page would be handed (the state after the tick and what happened in it).
// Nothing is drawn and no sound is made. What is held:
//   what is asked is what the sums give, tick for tick, through the whole walk;
//   every sound that is started is ended, the loops among them, and nothing is left sounding after the last tick;
//   the beds follow the lead's ruling of Dec 14, 2026, 3:57 PM MT: A06 at the landing and from the state
//   escape.flight on, at the boat's place of the tick; A08 where the walker stands outside; A13 while the walk says
//   his head is under;
//   the beds of the escape follow his ruling SB-12 of the same day, row 12: each at the states the walk's own bed
//   rows give it, A19 from the last look back to the last tick;
//   the placed beds sound (the same ruling, rows 7 to 10): each voice by its own name at a place its rule gives, two
//   voices of one bed half the file apart, and no placed bed is left out for want of a place;
//   in the escape a room's floor counts as water from the tick the level stands over it, and is never water there
//   before;
//   with the live trim the power sum of the gains stands at no tick over the ceiling (the lead's ruling SB-14 of
//   Dec 14, 2026, point 9): the number of the trim is tied to this take.
//   the trim the take asks is worked out and printed; the config's is not under it, and not deeper than it by more
//   than the slack `mix.live.trimSlackDb` (his words SB-15, row 4, and SB-16, row 4): made anew by
//   `npm test -- tests/apart-sound/live-whole.test.ts -t "the take asks"`.
//   the walk writes into no state it has made (the reader's small row (d); the lead's word SB-37, point 4 (i)): every
//   state of the take is frozen whole as it is made (../sound/frozen.ts), so a write into one of them stops the take
//   where it is written, with the key's name, before any case here is asked.
//   no tick names either of two faults of the voice (the reader's small rows (f) and (g); the lead's ruling SB-39,
//   point 3): more sounds that may not give way than the config allows at once, and a set-back with a cause the
//   config does not have (../sound/two-faults.ts).
//   the life of the swamp sounds (the lead's ruling SB-40, point 7): the voice of the walk is handed the places of the
//   list (src/sound/life-places.json), and every sound of life of the take begins while the walker stands in an area
//   its place is heard from, with a cue of its place. How many begin, and where, is printed and not pinned.
//   on the way back out none begins (the lead's ruling SB-43, point 4, L1): while the walk's unit is the escape no
//   sound of life begins at any tick of the take.
// The counts are printed, not pinned: the walk and its cues are other builders', and may change.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import type { Performer } from '../../src/perform/performer.ts';
import type { TickEvent, WorldState } from '../../src/walk/contract.ts';
import { floorUnderWater } from '../../src/sound/faces.ts';
import { LiveVoice } from '../../src/sound/live.ts';
import { BEDS } from '../../src/sound/beds.ts';
import { NO_SOUND } from '../../src/sound/life.ts';
import { gainOf } from '../../src/sound/mixing.ts';
import { runsAtOfWalk, voiceTickOf, voiceWorldOf } from '../../src/sound/of-walk.ts';
import { placeAt } from '../../src/sound/places.ts';
import { BOAT_STATES, isOutside } from '../../src/sound/triggers.ts';
import { voiceAfter, voiceStart, type VoiceKept } from '../../src/sound/voice.ts';
import { Frozen } from '../sound/frozen.ts';
import { HighestSum, Written, heldTo } from '../sound/live-output.ts';
import { ofTheTwo } from '../sound/two-faults.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NO_CLOCK = 0;
const STREAM = 'sound/voice';
const world = worldOf(ROOT);
const voiceWorld = voiceWorldOf(world);
const out = new Written();
/** What each tick came to, as far as the tests below read it. */
interface Row { head: readonly number[]; tick: number; at: string; unit: string; room?: string; beds: string[]; headUnder: boolean; outside: boolean; lit: boolean; boat: boolean; floor: string | null; levelYM: number | null; atTheEnd: boolean; voices: { id: string; cue: string; place: readonly number[] | null; offsetSeconds: number; levelDb: number }[]; cues: string[] }
const rows: Row[] = [];
const faults = new Map<string, number>();
/** The faults of the two kinds the kept takes are held free of (../sound/two-faults.ts), each whole, with its tick. */
const namedOfTheTwo: string[] = [];
/** Every state of the take, frozen whole as it is made; and how often a tick gave back the state it began from. */
const frozen = new Frozen();
let sameState = 0;
let atEnd = 0;
let cueEvents = 0;
let allCues = 0;
let started: string[] = [];
let ended: string[] = [];
let loops: string[] = [];
/** The name a sound of life begins with (src/sound/life.ts: life, its place, its number at the place). */
const LIFE = 'life/';
/** The sounds of life begun through the take: each with its cue, its place, the tick it began at and the area the walker stood in at that tick. */
const lifeBegun = new Map<string, { cue: string; place: string; tick: number; stoodIn: string }>();
/** How many sounds gave way over the whole take, and the most the sums asked at one tick. */
let gaveWay = 0;
let mostAsked = 0;
/** The highest sum at one tick of the gains of all sounds asked at once (the lead's ruling SB-12, row 6). */
/** The ceiling the limiter holds the device's end under (`mix.truePeakMaxDb`), as a factor. */
const CEILING = gainOf(voiceWorld.numbers.limiter.ceilingDb);
const highest = new HighestSum(CEILING);

beforeAll(() => {
  const seed = world.sources.config.seed;
  const voice = new LiveVoice(voiceWorld, new Stream(seed, STREAM), out);
  const sums = new Stream(seed, STREAM);
  let kept: VoiceKept = voiceStart();
  let performer: Performer | null = null;
  let seen = 0;
  let waits: WorldState | null = null;
  // The performer writes a tick's events down after it has shown the tick's state (src/perform/performer.ts): so a
  // state waits here until its events are written, and is handed to the voice with them, as the page hands them.
  const hand = (state: WorldState): void => {
    const events = performer!.events.slice(seen) as (TickEvent & { tick: number })[];
    seen = performer!.events.length;
    for (const e of events) if (e.tick !== state.tick) throw new Error(`an event of tick ${e.tick} is handed with the state of tick ${state.tick}`);
    const tick = voiceTickOf(world, state, events);
    const voiced = voice.after(tick);
    const due = voiceAfter(voiceWorld, kept, tick, sums);
    kept = due.kept;
    expect(voiced).toEqual(due);
    heldTo(out, due.asks, due.room, `tick ${tick.tick}`);
    cueEvents += events.filter((e) => e.kind === 'cue').length;
    gaveWay += due.gaveWay.length;
    mostAsked = Math.max(mostAsked, due.asks.length);
    highest.add(tick.tick, tick.stands.unit, due.asks);
    for (const a of due.asks) if (a.id.startsWith(LIFE) && !lifeBegun.has(a.id)) lifeBegun.set(a.id, { cue: a.cue, place: a.id.slice(LIFE.length, a.id.lastIndexOf('/')), tick: tick.tick, stoodIn: tick.stands.room ?? tick.stands.unit });
    for (const f of due.faults) { const kind = f.replace(/tick \d+/, 'tick N'); faults.set(kind, (faults.get(kind) ?? 0) + 1); }
    namedOfTheTwo.push(...due.faults.filter(ofTheTwo));
    rows.push({
      head: tick.head.p, tick: tick.tick, at: tick.stands.at, unit: tick.stands.unit, room: tick.stands.room, beds: due.asks.filter((a) => a.id.startsWith('bed/')).map((a) => a.cue),
      headUnder: tick.headUnder, outside: isOutside(tick.stands), lit: tick.lantern !== null, boat: tick.places.A06 !== undefined, floor: due.room?.floor ?? null, levelYM: tick.levelYM, atTheEnd: due.asks.some((a) => a.id.startsWith('bed/') && a.cue === 'A19'),
      voices: due.asks.filter((a) => a.id.startsWith('bed/')).map((a) => ({ id: a.id, cue: a.cue, place: a.place, offsetSeconds: a.offsetSeconds, levelDb: a.levelDb })), cues: events.flatMap((e) => (e.kind === 'cue' ? [e.cue] : [])),
    });
  };
  const run = perform(world, names(ROOT).wholeTake, seed, (was, _inputs, state) => {
    // Frozen before the next tick is made: the state the tick began from (the first is the one the take was made
    // with) and the state it came to.
    frozen.whole(was);
    frozen.whole(state);
    if (was === state) sameState += 1;
    if (waits !== null) hand(waits);
    waits = state;
  }, (made) => { performer = made; });
  if (waits !== null) hand(waits);
  allCues = run.played.events.filter((e) => e.kind === 'cue').length;
  atEnd = out.sounding.size;
  voice.end();
  started = out.calls.filter((c) => c.what === 'start').map((c) => c.id!);
  ended = out.calls.filter((c) => c.what === 'end').map((c) => c.id!);
  loops = out.calls.filter((c) => c.what === 'start' && c.ask!.loop).map((c) => c.id!);
}, NO_CLOCK);

describe('the live voice through the first whole take', () => {
  it('the walk came to its end, and the voice was asked at every tick of it', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.map((r) => r.tick)).toEqual(rows.map((_, i) => i + 1));
    expect(rows[rows.length - 1].at).toBe(BOAT_STATES[BOAT_STATES.length - 1]);
  });

  it('every cue event of the take was handed to the voice, each with the state of its own tick', () => {
    expect(allCues).toBeGreaterThan(0);
    expect(cueEvents).toBe(allCues);
  });

  it('every sound that is started is ended, the loops among them, as often as it was started; nothing is left sounding after the last tick', () => {
    expect(atEnd).toBeGreaterThan(0);
    expect(out.sounding.size).toBe(0);
    expect(out.roomNow).toBeNull();
    expect([...ended].sort()).toEqual([...started].sort());
    expect(loops.length).toBeGreaterThan(0);
    for (const id of loops) expect(ended, id).toContain(id);
  });

  it('A06 runs at the landing and from the state escape.flight on, wherever a boat\'s place is within hearing, and in no other state of the escape', () => {
    const escape = rows.filter((r) => r.unit === 'escape');
    for (const r of escape.filter((x) => !BOAT_STATES.includes(x.at))) expect(r.beds, `tick ${r.tick}`).not.toContain('A06');
    for (const at of BOAT_STATES) expect(escape.some((r) => r.at === at && r.beds.includes('A06')), at).toBe(true);
    const away = escape.filter((r) => r.at === BOAT_STATES[BOAT_STATES.length - 1]);
    for (const r of away) expect(r.beds, `tick ${r.tick}`).toContain('A06');
    for (const r of rows.filter((x) => x.unit === 'landing')) expect(r.boat, `tick ${r.tick}`).toBe(true);
    expect(rows[0].beds).toContain('A06');
  });

  it('A08 runs where the walker stands outside and the lantern lights, and at no tick where he stands inside once the cross-over is done', () => {
    let inside = 0;
    rows.forEach((r, i) => {
      if (r.outside && r.lit) expect(r.beds, `tick ${r.tick}`).toContain('A08');
      // Inside for a second and more: no cross-over is still running.
      const settled = i >= 60 && rows.slice(i - 60, i + 1).every((x) => !x.outside);
      if (settled) { inside += 1; expect(r.beds, `tick ${r.tick}`).not.toContain('A08'); }
    });
    expect(inside).toBeGreaterThan(0);
    // In the escape he comes outside again, and it runs again.
    expect(rows.some((r) => r.unit === 'escape' && r.outside && r.beds.includes('A08'))).toBe(true);
  });

  it('A13 runs at every tick the walk says his head is under, in the two units the table gives it', () => {
    const under = rows.filter((r) => r.headUnder);
    expect(under.length).toBeGreaterThan(0);
    for (const r of under.filter((x) => x.unit === 'crossing' || x.unit === 'flooded')) expect(r.beds, `tick ${r.tick}`).toContain('A13');
    // With the head up, and no cross-over, it does not run: nowhere in the first ticks of the walk.
    expect(rows.slice(0, 60).some((r) => r.beds.includes('A13'))).toBe(false);
  });

  it('A19 starts once, in the escape, and holds from there to the last tick', () => {
    const first = rows.findIndex((r) => r.atTheEnd);
    expect(first).toBeGreaterThan(0);
    expect(rows[first].unit).toBe('escape');
    for (const r of rows.slice(first)) { expect(r.atTheEnd, `tick ${r.tick}`).toBe(true); expect(r.beds, `tick ${r.tick}`).toContain('A19'); }
    for (const r of rows.slice(0, first)) expect(r.beds, `tick ${r.tick}`).not.toContain('A19');
    // By the walk's own row: from the first tick of the state the last look back leads to.
    expect(rows[first].at).toBe(BOAT_STATES[BOAT_STATES.length - 1]);
    expect(rows[first - 1].at).not.toBe(rows[first].at);
  });

  // The lead's ruling SB-12 of Dec 14, 2026, row 12: "by the walk, not by the unit alone".
  it('the walk\'s table has a row for each of the five beds of the escape, and each bed is asked at the states its row gives and at no other', () => {
    const { runsAt, noRow } = runsAtOfWalk(world, BEDS);
    expect(noRow).toEqual([]);
    expect([...runsAt.keys()].sort()).toEqual(['A15', 'A16', 'A17', 'A18', 'A19']);
    expect(voiceWorld.runsAt).toEqual(runsAt);
    for (const [bed, states] of runsAt) {
      const first = rows.findIndex((r) => r.beds.includes(bed));
      expect(first, bed).toBeGreaterThan(0);
      for (const r of rows) if (r.beds.includes(bed)) expect(states.has(r.at), `${bed} at tick ${r.tick}, ${r.at}`).toBe(true);
      // From its first tick on it runs at every tick of its states (the grit where its place is within hearing).
      if (bed !== 'A18') for (const r of rows.slice(first)) expect(r.beds.includes(bed), `${bed} at tick ${r.tick}, ${r.at}`).toBe(states.has(r.at));
    }
    // The three end together at the gap, a tick before the first state after it; the rumble runs on to the tick before the last look back.
    const last = (bed: string) => rows.filter((r) => r.beds.includes(bed)).pop()!;
    for (const bed of ['A15', 'A16']) expect(rows[last(bed).tick].at, bed).toBe('escape.forecourt');
    expect(last('A15').at).not.toBe('escape.forecourt');
    expect(rows[last('A17').tick].at).toBe(BOAT_STATES[BOAT_STATES.length - 1]);
  });

  // The same ruling, rows 7 to 10: the places are starting places, not heard.
  it('the placed beds sound: each voice by its own name at the place its rule gives for the head of that tick, and none is left out for want of a place', () => {
    const placed = [...voiceWorld.placed.values()].flat();
    expect([...voiceWorld.placed.keys()].sort()).toEqual(['A04', 'A10', 'A11', 'A18']);
    const byId = new Map(placed.map((v) => [v.id, v]));
    const asked = new Set<string>();
    for (const r of rows) for (const v of r.voices.filter((x) => voiceWorld.placed.has(x.cue))) {
      const voice = byId.get(v.id);
      expect(voice, `${v.id} at tick ${r.tick}`).toBeDefined();
      expect(voice!.bed).toBe(v.cue);
      expect(v.place, `${v.id} at tick ${r.tick}`).not.toBeNull();
      asked.add(v.id);
    }
    // Every bed of the four sounds in the take, and A04 by each of its four voices.
    for (const bed of voiceWorld.placed.keys()) expect([...asked].some((id) => id.startsWith(`bed/${bed}/`)), bed).toBe(true);
    expect([...asked].filter((id) => id.startsWith('bed/A04/')).sort()).toEqual(['bed/A04/boardwalk', 'bed/A04/causeway/1', 'bed/A04/causeway/2', 'bed/A04/landing']);
    for (const kind of faults.keys()) expect(kind).not.toMatch(/is placed|more than 2 voices/);
  });

  it('a voice at a fixed point is asked at one place through the take; the two voices of the causeway stand half the file apart at every tick both sound', () => {
    const places = new Map<string, Set<string>>();
    for (const r of rows) for (const v of r.voices) if (/^bed\/A1[01]\//.test(v.id)) places.set(v.id, (places.get(v.id) ?? new Set()).add(JSON.stringify(v.place)));
    expect(places.size).toBeGreaterThan(1);
    for (const [id, at] of places) {
      expect(at.size, id).toBe(1);
      const rule = [...voiceWorld.placed.values()].flat().find((v) => v.id === id)!.rule;
      expect(JSON.parse([...at][0])).toEqual(placeAt(rule, [0, 0, 0]));
    }
    const seconds = voiceWorld.cues.get('A04')!.seconds[0];
    let both = 0;
    for (const r of rows) {
      const [one, two] = ['bed/A04/causeway/1', 'bed/A04/causeway/2'].map((id) => r.voices.find((v) => v.id === id));
      if (!one || !two) continue;
      both += 1;
      const apart = (((two.offsetSeconds - one.offsetSeconds) % seconds) + seconds) % seconds;
      expect(apart, `tick ${r.tick}`).toBeCloseTo(seconds / 2, 6);
    }
    expect(both).toBeGreaterThan(0);
  });

  // The lead's ruling SB-13 of Dec 14, 2026, point 5: "A18 stands at the top of the box of the room the stretch runs through".
  it('the grit (A18) stands straight above the head at the top of the box of the room the stretch runs through, at every tick it is asked; its level by room is printed, not pinned', () => {
    const byRoom = new Map<string, { ticks: number; topYM: number; least: number; most: number; nearM: number; farM: number }>();
    for (const r of rows) {
      const grit = r.voices.find((v) => v.id === 'bed/A18/escape');
      if (!grit) continue;
      expect(r.room, `tick ${r.tick}`).toBeDefined();
      const top = voiceWorld.faces.get(r.room!)!.box.max[1];
      expect(grit.place, `tick ${r.tick}, ${r.at}`).toEqual([r.head[0], top, r.head[2]]);
      const up = top - r.head[1];
      const was = byRoom.get(r.room!) ?? { ticks: 0, topYM: top, least: Infinity, most: -Infinity, nearM: Infinity, farM: -Infinity };
      byRoom.set(r.room!, { ticks: was.ticks + 1, topYM: top, least: Math.min(was.least, grit.levelDb), most: Math.max(was.most, grit.levelDb), nearM: Math.min(was.nearM, up), farM: Math.max(was.farM, up) });
    }
    expect(byRoom.size).toBeGreaterThan(1);
    // The rooms differ in height, and the grit with them: it is no longer at one height through the escape.
    expect(new Set([...byRoom.values()].map((v) => v.topYM)).size).toBeGreaterThan(1);
    const all = [...byRoom.values()];
    console.log([
      `A18 THROUGH THE WHOLE TAKE, at the top of the box of the room of the tick: asked at ${all.reduce((n, v) => n + v.ticks, 0)} ticks; level from ${Math.min(...all.map((v) => v.least)).toFixed(1)} to ${Math.max(...all.map((v) => v.most)).toFixed(1)} dB`,
      ...[...byRoom].map(([room, v]) => `  ${room}: top of the box at ${v.topYM} m, ${v.ticks} ticks, ${v.nearM.toFixed(2)} to ${v.farM.toFixed(2)} m over the head, level from ${v.least.toFixed(1)} to ${v.most.toFixed(1)} dB`),
    ].join('\n'));
  });

  it('in the escape a room\'s floor counts as water at every tick the level stands over it, and is as the room has it before', () => {
    let wet = 0;
    for (const r of rows.filter((x) => x.unit === 'escape' && x.room !== undefined && x.floor !== null)) {
      const floorYM = voiceWorld.floorYM.get(r.room!);
      if (floorYM === undefined) continue;
      const own = voiceWorld.faces.get(r.room!)!.faces.find((f) => f.face === 'floor')!.is;
      const under = floorUnderWater(r.levelYM, floorYM);
      expect(r.floor, `tick ${r.tick}`).toBe(under ? 'water' : own);
      if (under && own !== 'water') wet += 1;
    }
    expect(wet).toBeGreaterThan(0);
  });

  // The lead's ruling of Dec 14, 2026, 4:34 PM MT, point 6: "what gave way is counted in what the voice hands back, with a test that holds the count at 0 for the kept takes."
  it('nothing gives way through the whole take: the count of what gave way is 0, and no more sounds are asked at once than the config allows', () => {
    expect(gaveWay).toBe(0);
    expect(mostAsked).toBeGreaterThan(0);
    expect(mostAsked).toBeLessThanOrEqual(voiceWorld.numbers.voices.atOnce);
  });

  // The lead's ruling SB-39 of Dec 14, 2026, point 3 (the reader's small rows (f) and (g)): "through the two kept takes no tick names either fault." The two wordings, and the made rows that show the voice names each in them: ../sound/two-faults.ts and ../sound/live.test.ts.
  it('no tick of the whole take names more sounds that may not give way than the config allows at once, and none names a set-back with a cause the config does not have', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(namedOfTheTwo).toEqual([]);
  });

  // The lead's ruling SB-12 of Dec 14, 2026, row 6: "through each kept take, the highest sum at one tick of the gains as heard of all sounds asked at once, every source taken at full scale, in decibels against full scale, with its tick and unit."
  it('the highest sum at one tick of the gains of all sounds asked at once is measured and printed through the whole take; it is held by no bound', () => {
    expect(highest.ticks).toBe(rows.length);
    expect(highest.highest).not.toBeNull();
    expect(highest.highest!.sum).toBeGreaterThan(0);
    expect(Number.isFinite(highest.highest!.sum)).toBe(true);
    expect(rows[highest.highest!.tick - 1].unit).toBe(highest.highest!.unit);
    console.log(highest.row('the first whole take'));
  });

  // The lead's ruling SB-14 of Dec 14, 2026, point 9: "One case in node ties the number to the measure: with the trim, the power sum through the kept take stands at no tick over the ceiling. If the take or the sums change so that it does, the case reads red and the number is worked out again; the case is not changed to pass."
  it('with the live trim (`mix.live.trimDb`) the power sum of the gains stands at no tick of the whole take over the ceiling (`mix.truePeakMaxDb`)', () => {
    expect(CEILING).toBeGreaterThan(0);
    expect(CEILING).toBeLessThan(1);
    expect(voiceWorld.numbers.live.trimDb).toBeGreaterThan(0);
    expect(highest.ticks).toBe(rows.length);
    expect(highest.highestPower).not.toBeNull();
    expect(highest.highestPower!.sum).toBeLessThanOrEqual(CEILING);
    expect(highest.powerOverCeiling).toBe(0);
    // The plain sum, every source at full scale and all risen together, may stand over it: there the limiter may work. Printed, not pinned.
    expect(highest.overCeiling).toBeGreaterThanOrEqual(highest.over);
    console.log(`THE LIVE TRIM, the first whole take: ${voiceWorld.numbers.live.trimDb} dB; the power sum stands ${(20 * Math.log10(CEILING / highest.highestPower!.sum)).toFixed(4)} dB under the ceiling at its highest; by the plain bound the limiter may work at ${highest.overCeiling} of ${highest.ticks} ticks, by ${(20 * Math.log10(highest.highest!.sum / CEILING)).toFixed(2)} dB at most`);
  });

  // The lead's word SB-15 of Dec 14, 2026, row 4: "The trim is a number of one take. It is worked out again, by your script and not by hand, whenever the whole take's length moves."
  // HOW THE TRIM IS MADE ANEW: this case works it out and prints it, by `npm test -- tests/apart-sound/live-whole.test.ts -t "the take asks"`.
  // The number the take asks is the smallest of two places with which the power sum stands at no tick over the ceiling: the trim the sums ran
  // with, and by how far the highest power sum then stands from the ceiling (a trim turns every gain alike, so the two add up in dB).
  // His ruling SB-16 of the same day, row 4: "Keep a guard both ways, but not to the hundredth in the deep direction. It reads red where the
  // config's trim is deeper than the take asks by more than a slack. The slack comes from a new key, mix.live.trimSlackDb, at 1 dB."
  // So: where the take asks more than the config has, by however little, this reads red, as the ruled case above does; where the config's
  // trim is deeper than the take asks by more than the slack, this reads red, which the ruled case cannot. It is an added case; the ruled one is as it was.
  it('the live trim the take asks, worked out here and printed: the config\'s (`mix.live.trimDb`) is not under it, and is not deeper than it by more than the slack (`mix.live.trimSlackDb`); else this reads red and names the number', () => {
    const has = voiceWorld.numbers.live.trimDb;
    const slack = (world.sources.config as unknown as { mix: { live: { trimSlackDb: number } } }).mix.live.trimSlackDb;
    expect(typeof slack).toBe('number');
    expect(slack).toBeGreaterThanOrEqual(0);
    const asked = (powerSum: number, trimDb: number): number => Number((Math.ceil((trimDb + 20 * Math.log10(powerSum / CEILING)) * 100 - 1e-6) / 100).toFixed(2));
    /** In hundredths of a dB, so that no rounding of a sum decides. */
    const reads = (asks: number, trimDb: number, slackDb: number): 'holds' | 'the trim is too little' | 'the trim is too deep' => {
      const deeper = Math.round(trimDb * 100) - Math.round(asks * 100);
      return deeper < 0 ? 'the trim is too little' : deeper > Math.round(slackDb * 100) ? 'the trim is too deep' : 'holds';
    };
    const asks = asked(highest.highestPower!.sum, has);
    console.log(`THE LIVE TRIM THE TAKE ASKS: ${asks.toFixed(2)} dB (the config has ${has}, and a slack of ${slack} dB in the deep direction); ${rows.length} ticks; the highest power sum at tick ${highest.highestPower!.tick} in the unit ${highest.highestPower!.unit}`);
    expect(reads(asks, has, slack), `the take asks a live trim of ${asks.toFixed(2)} dB and config/showcase.json has mix.live.trimDb ${has}, with a slack of ${slack} dB: the take has moved, set the key to ${asks.toFixed(2)}`).toBe('holds');
    // The working out, on numbers known beforehand: a power sum at the ceiling asks what the trim is; 1 dB over it asks 1 dB more; a hair over asks the next hundredth; under it, less.
    expect(asked(CEILING, 7.03)).toBe(7.03);
    expect(asked(CEILING * gainOf(1), 7.03)).toBe(8.03);
    expect(asked(CEILING * gainOf(0.0001), 7.03)).toBe(7.04);
    expect(asked(CEILING * gainOf(-0.0003), 7.03)).toBe(7.03);
    expect(asked(CEILING * gainOf(-0.0101), 7.03)).toBe(7.02);
    expect(asked(CEILING * gainOf(-2), 7.03)).toBe(5.03);
    // The reading, on numbers known beforehand: a hundredth too little is red; deeper by the slack itself holds, by a hundredth more is red; with no slack a hundredth too deep is red.
    expect(reads(7.03, 7.03, 1)).toBe('holds');
    expect(reads(7.04, 7.03, 1)).toBe('the trim is too little');
    expect(reads(8.5, 7.03, 1)).toBe('the trim is too little');
    expect(reads(6.5, 7.03, 1)).toBe('holds');
    expect(reads(6.03, 7.03, 1)).toBe('holds');
    expect(reads(6.02, 7.03, 1)).toBe('the trim is too deep');
    expect(reads(5.03, 7.03, 1)).toBe('the trim is too deep');
    expect(reads(7.03, 7.03, 0)).toBe('holds');
    expect(reads(7.02, 7.03, 0)).toBe('the trim is too deep');
  });

  it('the walk makes a new state at every tick of the whole take and writes into none it has made: each was frozen whole as it was made, and everything a state reaches is an object or an array, which the freezing holds', () => {
    // A write would have thrown where it was written and stopped the take: that it came to its end is the first case.
    expect(sameState).toBe(0);
    expect(frozen.strange).toEqual([]);
    // A state shares with the one before what its tick did not touch, and makes anew at least itself.
    expect(frozen.objects).toBeGreaterThan(rows.length);
    console.log(`the whole take: ${rows.length} ticks, ${frozen.objects} objects and arrays frozen, none written into`);
  });

  it('the life of the swamp sounds through the whole take: the voice is handed the fifteen places of the list, and every sound of life begins while the walker stands in an area its place is heard from, with a cue of its place; how many begin in each area is printed, not pinned', () => {
    expect(voiceWorld.life).toHaveLength(15);
    expect(lifeBegun.size).toBeGreaterThan(0);
    const begun = new Map<string, number>();
    for (const [id, sound] of lifeBegun) {
      const place = voiceWorld.life.find((p) => p.name === sound.place);
      expect(place, id).toBeDefined();
      expect(place!.heardFrom, `${id} at tick ${sound.tick}`).toContain(sound.stoodIn);
      expect(place!.cues.filter((cue) => cue !== NO_SOUND), id).toContain(sound.cue);
      begun.set(sound.stoodIn, (begun.get(sound.stoodIn) ?? 0) + 1);
    }
    const stood = new Map<string, number>();
    for (const r of rows) stood.set(r.room ?? r.unit, (stood.get(r.room ?? r.unit) ?? 0) + 1);
    const byCue = new Map<string, number>();
    for (const sound of lifeBegun.values()) byCue.set(sound.cue, (byCue.get(sound.cue) ?? 0) + 1);
    console.log([
      `THE LIFE OF THE SWAMP, the first whole take: ${lifeBegun.size} sounds of life begun, by cue: ${[...byCue].sort().map(([cue, n]) => `${cue} ${n}`).join(', ')}`,
      `  by the area stood in (begun, seconds stood there, seconds a beginning): ${[...stood].map(([area, ticks]) => { const n = begun.get(area) ?? 0; const s = ticks * world.tickSeconds; return `${area} ${n}, ${s.toFixed(1)}, ${n === 0 ? 'none' : (s / n).toFixed(1)}`; }).join('; ')}`,
    ].join('\n'));
  });

  // The lead's ruling SB-43 of Dec 15, 2026, point 4, L1: "while the walk's unit is the escape, no sound of life
  // begins; one that began before plays on to its end."
  it('while the walk\'s unit is the escape no sound of life begins: the voice is handed that unit, the take stands in it for more than a minute, in rooms the places of the list are heard from, and not one sound of life begins at a tick of it; how many begin by the unit is printed, not pinned', () => {
    expect(voiceWorld.noLifeIn).toEqual(['escape']);
    const unitAt = new Map(rows.map((r) => [r.tick, r.unit]));
    const inEscape = rows.filter((r) => r.unit === 'escape');
    expect(inEscape.length * world.tickSeconds).toBeGreaterThan(60);
    const heard = new Set(voiceWorld.life.flatMap((place) => place.heardFrom ?? []));
    expect(inEscape.filter((r) => r.room !== undefined && heard.has(r.room)).length * world.tickSeconds).toBeGreaterThan(60);
    const byUnit = new Map<string, number>();
    for (const sound of lifeBegun.values()) byUnit.set(unitAt.get(sound.tick)!, (byUnit.get(unitAt.get(sound.tick)!) ?? 0) + 1);
    const there = [...lifeBegun].filter(([, sound]) => unitAt.get(sound.tick) === 'escape').map(([id, sound]) => `${id} at tick ${sound.tick} (${sound.cue}, room ${sound.stoodIn})`);
    expect(there).toEqual([]);
    console.log(`THE LIFE OF THE SWAMP, by the walk's unit at the beginning: ${[...byUnit].map(([unit, n]) => `${unit} ${n}`).join(', ')}; the escape: ${inEscape.length} ticks, ${(inEscape.length * world.tickSeconds).toFixed(1)} s, from tick ${inEscape[0].tick}, none`);
  });

  it('the counts, printed and not pinned', () => {
    const calls = (what: string) => out.calls.filter((c) => c.what === what).length;
    const end = rows.findIndex((r) => r.atTheEnd);
    // The row of the walk's table that says the wave has passed the boat: told to the lead beside the tick A19 begins at.
    const passed = world.table.areas.flatMap((a) => a.mechanisms).filter((m) => m.changes.startsWith('the wave has passed the boat')).flatMap((m) => m.cues);
    const voices = new Map<string, { first: number; last: number; low: number; high: number }>();
    for (const r of rows) for (const v of r.voices.filter((x) => voiceWorld.placed.has(x.cue))) {
      const s = voices.get(v.id);
      if (s) { s.last = r.tick; s.low = Math.min(s.low, v.levelDb); s.high = Math.max(s.high, v.levelDb); } else voices.set(v.id, { first: r.tick, last: r.tick, low: v.levelDb, high: v.levelDb });
    }
    const spans = new Map<string, [number, number]>();
    for (const r of rows) for (const id of r.beds) { const s = spans.get(id); if (s) s[1] = r.tick; else spans.set(id, [r.tick, r.tick]); }
    console.log([
      `THE LIVE VOICE, the first whole take: ${rows.length} ticks, ${allCues} cue events; asked: start ${calls('start')}, set ${calls('set')}, end ${calls('end')}, room ${calls('room')}; loops started ${loops.length}; the most at once ${out.most} of ${voiceWorld.numbers.voices.atOnce} allowed; gave way ${gaveWay}; sounding at the last tick ${atEnd}, after the end ${out.sounding.size}`,
      `  A19 from tick ${rows[end].tick} at ${rows[end].at}; the cue of the wave that has passed the boat (${passed.join(', ')}) at tick ${rows.find((r) => r.cues.some((c) => passed.includes(c)))?.tick ?? 'none'}`,
      `  placed voices, first and last tick asked, lowest and highest level in dB: ${[...voices].map(([id, v]) => `${id} ${v.first}-${v.last} (${v.low.toFixed(1)} to ${v.high.toFixed(1)})`).join(', ')}`,
      `  beds, first and last tick asked: ${[...spans].map(([id, [a, b]]) => `${id} ${a}-${b}`).join(', ')}`,
      ...[...faults].map(([kind, ticks]) => `  left out, ${ticks} ticks: ${kind}`),
    ].join('\n'));
    expect(calls('start')).toBe(calls('end'));
  });
});
