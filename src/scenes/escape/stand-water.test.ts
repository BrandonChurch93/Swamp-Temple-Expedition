// The water of the escape and the stand after a set-back (./system.ts, `stood`; the lead's rulings EC-22, EC-25 and
// EC-27 of Dec 14, 2026: "THE RULE IS FOR EVERY STAND AFTER A SET-BACK, WHATEVER SET HIM BACK"). In a tick in which
// the walk holds the walker after a set-back (src/walk/state.ts: a flash that runs, or WalkerPart.stands, read from
// the state before the step) the escape's water is not stepped: its height is the height of a tick before. In the
// first tick the walk holds him no more it rises again, at the rise the set-back laid.
//
// Held here on twenty-four stands, each named in a row the second case prints:
// - where: in each of the four rooms, set back by the room's own water; in the hall of roots and in the log run, set
//   back because another unit asked (as ./grit.test.ts asks one); and in those two rooms again, set back a second
//   time so soon after the first that the second lays no flash (WalkerPart.flashApart);
// - both ends of each stand: a push held to the end, and a push let go, who walks when the flash is out; and, as a
//   third, a push let go for good, who stands on: to him the water rises in the first free tick by the rise the
//   set-back laid, to the last bit, in every room. To one who walks in that tick the walk's rule (src/walk/timing.ts,
//   `waterNext`) may hold it under his eyes: MEASURED, in the flooded room the room's own height stands
//   walk.build.escapeWaterHeldBelowEyesM under his eyes already, and the water waits there while he walks.
// The counts of a stand come from the keys danger.flashSeconds, walk.build.setBackRestTicks,
// walk.build.setBackStandSeconds and clock.tickHz of config/showcase.json; no count is typed here.
// The broken copies, each caught: the system as it stood before the rule (told of no stand); one that holds the
// water a tick longer than the walk holds him; one a tick shorter; one that holds through the flash alone. The copy
// that is told the walk's own word is the system itself and shows no fault.
// No page is opened, no picture is read and no sound is made.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { System, TickInputs, WalkerPart, World, WorldState } from '../../walk/contract.ts';
import { moveToward } from '../../walk/drive.ts';
import { escapeWayOf } from '../../walk/escapelists.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../walk/state.ts';
import { SLOW_TEST_MS } from '../../walk/testworld.ts';
import { waterNext } from '../../walk/timing.ts';
import { systems } from '../systems.ts';
import { walkOut } from './event-cues-checks.ts';
import { roomAt, roomsOf, system, UNIT, type EscapeSlot } from './system.ts';
import { alongOf, pointAlong, wayOut } from './way.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const seed = cfg.seed;
const way = wayOut(sources);

// The counts of the stand, from the config's keys and from nowhere else.
const HZ = cfg.clock.tickHz;
/** The ticks of a flash: danger.flashSeconds. A set-back that lays none holds him as long. */
const FLASH = Math.round(cfg.danger.flashSeconds * HZ);
/** The ticks his push is to read at rest before he may walk: walk.build.setBackRestTicks. */
const REST = cfg.walk.build.setBackRestTicks;
/** The ticks after the flash's time that a push never let go is held: walk.build.setBackStandSeconds. */
const OUT = Math.round(cfg.walk.build.setBackStandSeconds * HZ);
/** The stand in ticks: of a push held to the end; of a push let go from the set-back on, who walks when the stand is out; of one let go for good. */
const STAND = { held: FLASH + OUT, 'let go, then given again': Math.max(FLASH, REST), 'let go for good': Math.max(FLASH, REST) } as const;
type End = keyof typeof STAND;
const ENDS = Object.keys(STAND) as End[];
/** How long after the first set-back the second is asked for: he who let go is free by then, and no new flash may be laid yet. */
const SECOND_AFTER = Math.max(FLASH, REST) + REST;

/** A bound of the walk to a room's first set-back, and no count of the rule: MEASURED, the latest comes after 2675 ticks. */
const MOST_TICKS = 20000;

/** Another unit, which asks for a set-back in the ticks the test names (./grit.test.ts asks one so). */
const asks = new Set<number>();
const answers: boolean[] = [];
const tester: System = { name: 'the test', make: () => 0, step: (slot, tick) => { if (asks.has(tick.tick)) answers.push(tick.setBack('the test')); return slot; } };

const worldWith = (escape: System<EscapeSlot>): World => makeWorld(sources, [...systems.map((s) => (s.name === UNIT ? (escape as System) : s)), tester]);
const world = worldWith(system);
const still = stillInputs(world);

const slotIn = (state: WorldState): EscapeSlot => state.slots[UNIT] as EscapeSlot;
/** The walk's own word (src/walk/state.ts, `stands`): the walker of this state is held in the tick that comes. */
const heldBy = (state: WorldState): boolean => state.walker.flashTicks > 0 || state.walker.stands !== undefined;
const unitOf = (state: WorldState): string | undefined => roomsOf(world)[roomAt(world, slotIn(state).at)]?.area.unit;
/** A push along the way out, from where he stands. */
const push = (w: World, state: WorldState): TickInputs => {
  const ahead = pointAlong(way, alongOf(way, state.walker.feet) + cfg.walk.bodyWidthM);
  return { ...still, move: moveToward(w, state, still, [ahead[0], ahead[2]], 1, false) };
};

/**
 * A copy of the escape's system that is told of the stand by `word` in place of the walk's own word. `word` is given
 * the walk's word for this tick, the walk's word for the tick before it (kept by the copy from one step to the next,
 * by the tick's number), and whether a flash runs.
 */
function told(word: (now: boolean, before: boolean, flash: boolean) => boolean): System<EscapeSlot> {
  let seen = { tick: -1, stands: false };
  return {
    ...system,
    step: (slot, tick) => {
      const stands = heldBy(tick.before);
      const stoodBefore = seen.tick === tick.tick - 1 && seen.stands;
      seen = { tick: tick.tick, stands };
      const { stands: mark, ...bare } = tick.before.walker;
      const walker: WalkerPart = word(stands, stoodBefore, tick.before.walker.flashTicks > 0) ? { ...bare, stands: mark ?? { restTicks: 0, outTicks: 0 } } : { ...bare, flashTicks: 0 };
      return system.step(slot, { ...tick, before: { ...tick.before, walker } });
    },
  };
}

/** A place a stand is seen at: the state a tick before the set-back, the inputs of the set-back's own tick, and who sets him back. */
interface Place { name: string; from: WorldState; first: TickInputs; asked: boolean; twice: boolean }

/** The sixteen stands' eight places, walked to once in the world as it is. */
function placesOf(): { places: Place[]; faults: string[] } {
  const places: Place[] = [];
  const faults: string[] = [];
  // In each room: he stands where the room's preset puts him till the room's own water sets him back.
  for (const room of escapeWayOf(world).rooms) {
    let state = makeState(world, seed, room.preset);
    let from: WorldState | null = null;
    for (let n = 0; n < MOST_TICKS && from === null; n += 1) {
      const stepped = stepState(world, state, still);
      if (stepped.events.some((e) => e.kind === 'setBack')) from = state;
      state = stepped.state;
    }
    if (from === null) faults.push(`${room.preset}: the one who stands is never set back`);
    else places.push({ name: `${room.preset}, set back by the room's own water`, from, first: still, asked: false, twice: false });
  }
  // In the hall of roots and in the log run: a plain walk out, and a tick in which the room's water rose under him.
  const walked = walkOut(world, seed);
  for (const unit of ['roots', 'logrun']) {
    const rose = walked.states.map((_, t) => t).filter((t) => t > 0 && unitOf(walked.states[t]) === unit && unitOf(walked.states[t - 1]) === unit && slotIn(walked.states[t]).surfaceYM > slotIn(walked.states[t - 1]).surfaceYM);
    if (rose.length === 0) { faults.push(`${unit}: the water rises in no tick of the walk out there`); continue; }
    const t = rose[Math.floor(rose.length / 2)];
    const at = { from: walked.states[t - 1], first: walked.inputs[t - 1], asked: true };
    places.push({ ...at, name: `${unit}, set back because another unit asked`, twice: false });
    places.push({ ...at, name: `${unit}, set back a second time ${SECOND_AFTER} ticks after the first, with no flash laid`, twice: true });
  }
  return { places, faults };
}

/** What one stand showed. `underEyes`: in its first free tick he walked and the walk's rule held the water under his eyes, so that it could not rise. */
interface Stand { name: string; place: Place; end: End; faults: string[]; row: string; underEyes: boolean }

/** One stand, in a world of the escape's system or of a copy of it: what it shows against the rule. */
function standOf(w: World, place: Place, end: End): Stand {
  const name = `${place.name}, push ${end}`;
  const faults: string[] = [];
  const say = (what: string): void => { faults.push(`${name}: ${what}`); };
  const want = STAND[end];
  const firstAt = place.from.tick + 1;
  const backs = place.twice ? [firstAt, firstAt + SECOND_AFTER] : [firstAt];
  const lastAt = backs[backs.length - 1];
  asks.clear();
  answers.length = 0;
  if (place.asked) for (const t of backs) asks.add(t);
  let state = place.from;
  let latest: number | null = null;
  const laid: number[] = [];
  let stand = 0; let held = 0; let moved = 0; let movedFirst: number | null = null; let counted = 0; let walkedIn = 0;
  let laidLevel = Number.NaN; let laidRise = Number.NaN; let free: number | null = null; let levelFree = Number.NaN; let underEyes = false;
  for (let n = 0; n < SECOND_AFTER + STAND.held + REST && free === null; n += 1) {
    const was = state;
    const tick = was.tick + 1;
    const since = latest === null ? 0 : tick - latest;
    const inputs = tick === firstAt ? place.first : end === 'held' || (end === 'let go, then given again' && since > want) ? push(w, was) : still;
    const stepped = stepState(w, was, inputs);
    state = stepped.state;
    const back = stepped.events.find((e) => e.kind === 'setBack');
    if (back && back.kind === 'setBack') {
      if (!backs.includes(tick)) say(`a set-back that was not looked for, ${tick - firstAt} ticks after the first (${back.by})`);
      latest = tick;
      laid.push(back.flashTicks);
      if (tick === lastAt) {
        const room = roomsOf(w)[slotIn(state).water];
        laidLevel = slotIn(state).surfaceYM;
        laidRise = slotIn(state).riseMps;
        if (room === undefined || laidLevel !== room.fromYM) say(`the set-back laid the water at ${laidLevel}, not at the room's own height ${room?.fromYM}`);
        if (!(laidRise > 0)) say(`the set-back laid a rise of ${laidRise}: a water that never rises shows nothing of the rule`);
      }
    } else if (backs.includes(tick)) say(`no set-back came in the tick it was looked for, ${tick - firstAt} ticks after the first`);
    if (latest === null) break;
    if (heldBy(was)) {
      // A tick in which the walk holds him: the water's height is the height of a tick before, and so is the count of its climb.
      held += 1;
      if (tick > lastAt) stand += 1;
      if (slotIn(state).surfaceYM !== slotIn(was).surfaceYM) { moved += 1; movedFirst ??= since; }
      if (slotIn(state).climbedTicks !== slotIn(was).climbedTicks) counted += 1;
      if (tick > lastAt && (state.walker.feet[0] !== was.walker.feet[0] || state.walker.feet[2] !== was.walker.feet[2])) walkedIn += 1;
      if (tick > lastAt && slotIn(state).riseMps !== laidRise) say(`the rise the set-back laid changed in the stand, ${since} ticks after the set-back`);
    } else if (tick > lastAt) {
      // The first tick the walk holds him no more: he whose push is given walks, and the water rises again, at the rise the set-back laid.
      free = since;
      levelFree = slotIn(state).surfaceYM;
      const levelWas = slotIn(was).surfaceYM;
      const risen = waterNext(w, levelWas, Number.POSITIVE_INFINITY, 0, laidRise, Number.POSITIVE_INFINITY);
      const walks = state.walker.feet[0] !== was.walker.feet[0] || state.walker.feet[2] !== was.walker.feet[2];
      // To one who comes nearer the way out the walk's rule holds the water walk.build.escapeWaterHeldBelowEyesM under his eyes: there it cannot rise.
      underEyes = walks && levelFree === levelWas && risen > state.walker.head.p[1] - cfg.walk.build.escapeWaterHeldBelowEyesM;
      if (!(levelFree > levelWas) && !underEyes) say(`in the first free tick, ${since} ticks after the set-back, the water does not rise (it stands at ${levelFree})`);
      else if (levelFree !== risen && !underEyes) say(`in the first free tick the water rises to ${levelFree}, not to ${risen}, the rise the set-back laid`);
      if (end !== 'let go for good' && !walks) say(`in the first free tick, ${since} ticks after the set-back, he does not walk`);
      if (end === 'let go for good' && walks) say(`in the first free tick, ${since} ticks after the set-back, he who gives no push moves`);
    }
  }
  if (place.asked && (answers.length !== backs.length || answers.includes(false))) say(`the unit that asked was answered ${JSON.stringify(answers)}`);
  if (laid.length > 0 && !(laid[0] > 0)) say('the first set-back laid no flash');
  if (place.twice && laid[1] !== 0) say(`the second set-back laid a flash of ${laid[1]} ticks: it was to lay none`);
  if (stand !== want) say(`the stand lasts ${stand} ticks, not ${want}`);
  if (free !== want + 1) say(`the first free tick is tick ${free} after the set-back, not ${want + 1}`);
  if (moved !== 0) say(`the water's height moved in ${moved} of the ${held} ticks the walk held him, first ${movedFirst} ticks after a set-back`);
  if (counted !== 0) say(`the count of the water's climb moved in ${counted} of the ${held} ticks the walk held him`);
  if (walkedIn !== 0) say(`he moved in ${walkedIn} ticks of the stand`);
  return { name, place, end, faults, underEyes, row: `${name}: flash laid ${JSON.stringify(laid)}; the stand ${stand} ticks; the water moved in ${moved} of ${held} held ticks; laid at ${laidLevel}, rise ${laidRise} m/s; first free tick ${free}, water then ${levelFree}${underEyes ? ' (held under his eyes by the walk\'s rule while he walks)' : ''}` };
}

const found = placesOf();
/** Every stand of the file in a world of `escape`, and the names of those that show a fault. */
function standsOf(escape: System<EscapeSlot>): { stands: Stand[]; caught: string[]; faults: string[] } {
  const w = escape === system ? world : worldWith(escape);
  const stands = found.places.flatMap((place) => ENDS.map((end) => standOf(w, place, end)));
  return { stands, caught: stands.filter((s) => s.faults.length > 0).map((s) => s.name), faults: stands.flatMap((s) => s.faults) };
}
/** How many stands the file holds: every room by its own water, the hall and the log run each with a flash and without, at every end. */
const STANDS = (roomsOf(world).length + 4) * ENDS.length;
const names = (keep: (place: Place, end: End) => boolean): string[] => found.places.flatMap((place) => ENDS.filter((end) => keep(place, end)).map((end) => `${place.name}, push ${end}`));

describe('the water of the escape and the stand after a set-back', () => {
  it('the counts of the stand are the config\'s, and the places are found: four rooms by their own water, the hall and the log run by another unit, with a flash and without', () => {
    expect([FLASH, REST, OUT].every((n) => Number.isInteger(n) && n >= 1)).toBe(true);
    // A second set-back lays no flash only while the floor under the flash still counts (WalkerPart.flashApart).
    expect(SECOND_AFTER).toBeLessThan(Math.round(cfg.walk.build.flashApartSeconds * HZ));
    expect(found.faults).toEqual([]);
    expect(found.places.map((p) => p.name)).toEqual([
      ...escapeWayOf(world).rooms.map((room) => `${room.preset}, set back by the room's own water`),
      ...['roots', 'logrun'].flatMap((unit) => [`${unit}, set back because another unit asked`, `${unit}, set back a second time ${SECOND_AFTER} ticks after the first, with no flash laid`]),
    ]);
    // The four rooms, each by its own water; and nobody is held already where a stand is to begin.
    expect(found.places.filter((p) => !p.asked).map((p) => slotIn(p.from).water)).toEqual(roomsOf(world).map((_, i) => i));
    expect(found.places.filter((p) => heldBy(p.from)).map((p) => p.name)).toEqual([]);
    expect(found.places.filter((p) => p.asked).map((p) => unitOf(p.from))).toEqual(['roots', 'roots', 'logrun', 'logrun']);
  });

  it('in every tick the walk holds him after a set-back the water\'s height is the height of a tick before; in the first free tick he walks and the water rises again, at the rise the set-back laid', { timeout: SLOW_TEST_MS }, () => {
    const { stands, faults } = standsOf(system);
    console.log(stands.map((s) => s.row).join('\n'));
    expect(faults).toEqual([]);
    expect(stands.length).toBe(STANDS);
    // To the one who stands on, the water rose in the first free tick in every place: the walk's rule held it under no eyes of his.
    expect(stands.filter((s) => s.end === 'let go for good' && s.underEyes).map((s) => s.name)).toEqual([]);
    // The copy that is told the walk's own word is the system itself.
    expect(standsOf(told((now) => now)).faults).toEqual([]);
  });

  it('fails on a broken copy: the system as it stood before the rule, told of no stand', { timeout: SLOW_TEST_MS }, () => {
    const { stands, caught } = standsOf(told(() => false));
    expect(stands.length).toBe(STANDS);
    expect(caught).toEqual(names(() => true));
    for (const s of stands) expect(s.faults.some((f) => f.includes('the water\'s height moved in')), s.name).toBe(true);
    // Every tick of every last stand is lost: the stand of a push held, or of a push let go.
    for (const s of stands.filter((x) => !x.place.twice)) expect(s.faults.some((f) => f.includes(`the water's height moved in ${STAND[s.end]} of the ${STAND[s.end]} ticks the walk held him`)), s.name).toBe(true);
  });

  it('fails on a broken copy: one that holds the water a tick longer than the walk holds him', { timeout: SLOW_TEST_MS }, () => {
    const { stands, caught } = standsOf(told((now, before) => now || before));
    expect(stands.length).toBe(STANDS);
    // It is caught on every stand but those in whose first free tick the walk's own rule holds the water under the eyes of one who walks: there the system itself shows no rise.
    const under = standsOf(system).stands.filter((s) => s.underEyes).map((s) => s.name);
    expect(caught).toEqual(names(() => true).filter((name) => !under.includes(name)));
    expect(names((_place, end) => end === 'let go for good').every((name) => caught.includes(name))).toBe(true);
    // The one fault of each: in the first tick the walk holds him no more the water still stands.
    for (const s of stands.filter((x) => x.faults.length > 0)) {
      expect(s.faults.length, s.name).toBe(1);
      expect(s.faults[0], s.name).toContain(`${s.name}: in the first free tick, ${STAND[s.end] + 1} ticks after the set-back, the water does not rise`);
    }
  });

  it('fails on a broken copy: one that holds the water a tick shorter than the walk holds him', { timeout: SLOW_TEST_MS }, () => {
    const { stands, caught } = standsOf(told((now, before) => now && before));
    expect(stands.length).toBe(STANDS);
    expect(caught).toEqual(names(() => true));
    // The one tick that is lost is the first of a stand, the tick after a set-back.
    for (const s of stands) expect(s.faults.some((f) => f.includes('the water\'s height moved in ') && f.endsWith('first 1 ticks after a set-back')), s.name).toBe(true);
  });

  it('fails on a broken copy: one that holds the water through the flash alone', { timeout: SLOW_TEST_MS }, () => {
    const { stands, caught } = standsOf(told((_now, _before, flash) => flash));
    expect(stands.length).toBe(STANDS);
    // It is caught wherever the walk holds him longer than a flash runs: on every push that is held, and after the
    // set-back that laid no flash on either push. Where the push was let go under a flash the stand is the flash's time.
    expect(caught).toEqual(names((place, end) => end === 'held' || place.twice));
    for (const s of stands.filter((x) => x.faults.length > 0)) expect(s.faults.some((f) => f.includes('the water\'s height moved in')), s.name).toBe(true);
  });
});
