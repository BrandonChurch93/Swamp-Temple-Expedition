// The ring of a hand, wherever a hand meets water (the lead's rulings HR-3 and HR-4 of Dec 14, 2026): the act of
// the hand drawn through the water holds in every state of the table, and the waters' shapes alone say where a
// hand meets a surface (src/scenes/water.ts); the walk bears a ring at the act's place (src/walk/marks.ts). Held
// here, on the site itself with every system: from the boat of the landing and from the deck of the boardwalk,
// states the areas' list of wet states does not name, a hand drawn through the water under them gives one act and
// one ring; where no water lies within a hand's reach, at the log run's first stand and in the hall of roots,
// none; and over every state of the walk a ring arises where the hand's point lies under a water, and only there.
// A water is a water of the ground, or one that a system moves as it stood at the tick before (the rooms of the
// escape): the scenes read both, and so does the reckoning of this file, by the shapes and by nothing of the
// scenes' own.
// Broken copies run by hand on Dec 14, 2026, each failed a test here: the act's row holding in the areas' wet
// states alone; the scenes asking only the first water of the ground; a ring born for a hand over the surface;
// the scenes asking only the end of the hand's way; the scenes asking no water that a system moves.
import { describe, expect, it } from 'vitest';
import { UNIT as BOARDWALK } from '../../src/scenes/boardwalk/system.ts';
import { UNIT as LANDING } from '../../src/scenes/landing/system.ts';
import { UNIT as LOGRUN } from '../../src/scenes/logrun/system.ts';
import { UNIT as ROOTS } from '../../src/scenes/roots/system.ts';
import { handThroughOf, handThroughRow } from '../../src/scenes/water.ts';
import type { Shape, TickEvent, Vec3, WorldState } from '../../src/walk/contract.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { WALKER_SLOT, handActRow, type WalkerRing, type WalkerWater } from '../../src/walk/marks.ts';
import { movingOf } from '../../src/walk/state.ts';
import { allStates, wetStatesOf } from '../../src/walk/table.ts';
import { handAt, refusedIn, stateIn, tableIn, tick, wayStates, world } from './checks.ts';

const cfg = world.sources.config;
const b = handThroughOf(world);
const row = handThroughRow(world);
const ROW = handActRow(world) as string;
const STRENGTH = cfg.walk.handRingStrength;
const states = allStates(world.table);
/** The areas' list of the states that stand in water (the lead's ruling HR-6 of Dec 14, 2026): no gate of the act. */
const WET = wetStatesOf(world.sources);
const unitOf = new Map(states.map((s) => [s.id, s.unit]));
const ground = world.ground.waters;
/** How far the hand goes in a tick when it is drawn on: twice the speed the build asks. */
const fast = 2 * b.mps * world.tickSeconds;
/** How far under a surface the hand is laid, in metres: the test's own. */
const UNDER_M = 0.05;
/** An arm's length: the farthest a desktop hand is reached out (engine.desktopHandFarM). */
const reach = (cfg as unknown as { engine: { desktopHandFarM: number } }).engine.desktopHandFarM;

/** The waters of a state as the scenes read them at the tick after it: the ground's, and those a system moves. */
const watersAt = (state: WorldState): { shape: Shape }[] => [...ground, ...movingOf(world, state).flatMap((m) => m.moving.waters)];
/** The top of the highest water a point lies under, by the shapes alone; null where it lies under none. */
function topOver(waters: readonly { shape: Shape }[], p: Vec3): number | null {
  const tops = waters.filter((w) => inside(w.shape, p[0], p[2]) && topOf(w.shape) > p[1]).map((w) => topOf(w.shape));
  return tops.length ? Math.max(...tops) : null;
}
const handRings = (state: WorldState): readonly WalkerRing[] => (state.slots[WALKER_SLOT] as WalkerWater | undefined)?.handRings ?? [];

interface Drawn {
  /** How many acts the three ticks said, the places their cues gave, and how many reports were refused. */
  acts: number; cues: Vec3[]; refused: number;
  /** The rings of hands the walk bears after the three ticks. */
  rings: readonly WalkerRing[];
  /** The tick of the three that said the act (0, 1 or 2; -1 where none did), the state before it and after it, and where the hand was asked to be in it. */
  said: number; before: WorldState | null; saidAfter: WorldState | null; at: Vec3 | null;
  from: Vec3; to: Vec3; after: WorldState;
  /** The state before each of the three ticks, and the hand's own place after each, as the state has it. */
  befores: WorldState[]; hands: Vec3[];
}
/**
 * The motion: a hand laid at a point and rested there two ticks, then drawn on along x for one tick, fast. What the
 * three ticks said, and the rings the walk bears after them. Where the walker stands still the act is said in the
 * third tick, as the hand is drawn on. Where a floor carries him on (the boat of the landing as it glides in), the
 * hand that rests at its place in the water is left behind by his body, and that is its own going against him
 * (src/scenes/hands.ts): there the act is said in the second tick, at the place where the hand rests.
 */
function drawnAt(start: WorldState, p: Vec3): Drawn {
  const to: Vec3 = [p[0] + fast, p[1], p[2]];
  const asked: Vec3[] = [p, p, to];
  let now = start;
  const out: Drawn = { acts: 0, cues: [], refused: 0, rings: [], said: -1, before: null, saidAfter: null, at: null, from: p, to, after: start, befores: [], hands: [] };
  asked.forEach((q, i) => {
    const events: TickEvent[] = [];
    const before = now;
    out.befores.push(before);
    now = tick(now, handAt(now, 'main', q), events);
    out.hands.push(now.walker.hands.main.p);
    const acts = events.filter((e) => e.kind === 'table' && e.act === ROW).length;
    if (acts > 0 && out.said < 0) Object.assign(out, { said: i, before, saidAfter: now, at: q });
    out.acts += acts;
    out.cues.push(...events.flatMap((e) => (e.kind === 'cue' && e.from === ROW && e.p ? [e.p] : [])));
    out.refused += refusedIn(events).length;
  });
  return { ...out, rings: handRings(now), after: now };
}
/** The nearest point of the plan about his feet, on a grid of 0.1 m out to the reach, that lies in a water of the ground: the place and the water's top. */
function nearestWater(feet: Vec3): { x: number; z: number; top: number; farM: number } | null {
  let best: { x: number; z: number; top: number; farM: number } | null = null;
  for (let i = -10; i <= 10; i += 1) for (let k = -10; k <= 10; k += 1) {
    const [dx, dz] = [(i * reach) / 10, (k * reach) / 10];
    const farM = Math.hypot(dx, dz);
    if (farM > reach + 1e-9 || (best !== null && farM >= best.farM)) continue;
    const tops = ground.filter((w) => inside(w.shape, feet[0] + dx + fast / 2, feet[2] + dz)).map((w) => topOf(w.shape));
    if (tops.length) best = { x: feet[0] + dx, z: feet[2] + dz, top: Math.max(...tops), farM };
  }
  return best;
}

describe('the ring of a hand, wherever a hand meets water', () => {
  it('the act\'s row holds in every state of the table, and the states that stand in water are a list of the areas\' own that names neither the boat\'s state nor the deck\'s', () => {
    expect(row).toBeDefined();
    expect(row?.id).toBe(ROW);
    expect(row?.holds).toBe('every state');
    expect(Array.isArray(WET)).toBe(true);
    expect(WET.length).toBeGreaterThan(0);
    expect(WET.length).toBeLessThan(states.length);
    for (const unit of [LANDING, BOARDWALK]) expect(WET, unit).not.toContain(stateIn(unit, states.find((s) => s.unit === unit)!.id).walker.table.at);
  });

  it('from the boat and from the deck: his feet dry over the water, a hand laid under its surface and drawn on gives one act and one ring, at the surface over the hand, in the tick of the act', () => {
    for (const unit of [LANDING, BOARDWALK]) {
      const first = states.find((s) => s.unit === unit)!.id;
      const start = stateIn(unit, first);
      const feet = start.walker.feet;
      expect(start.walker.table.at, unit).toBe(first);
      expect(WET, unit).not.toContain(first);
      // He stands dry: in no water, his soles over the surface of the water that lies under them.
      expect(start.walker.waterYM, unit).toBeNull();
      const at = nearestWater(feet);
      expect(at, unit).not.toBeNull();
      const water = at as { x: number; z: number; top: number; farM: number };
      expect(water.farM, unit).toBe(0);
      expect(water.top, unit).toBeLessThan(feet[1]);
      const got = drawnAt(start, [water.x, water.top - UNDER_M, water.z]);
      expect(got.acts, unit).toBe(1);
      expect(got.refused, unit).toBe(0);
      expect(got.cues.length, unit).toBe(row?.cues.length);
      // The place: the surface over the hand where it was in the tick of the act. On the deck he stands still, and that is the tick the hand is drawn on.
      const hand = got.at as Vec3;
      const carried = (got.before as WorldState).walker.feet.some((v, k) => v !== (got.saidAfter as WorldState).walker.feet[k]);
      expect(got.said, unit).toBe(carried ? 1 : 2);
      if (unit === BOARDWALK) expect(carried).toBe(false);
      for (const p of got.cues) [hand[0], water.top, hand[2]].forEach((v, k) => expect(p[k], unit).toBeCloseTo(v, 9));
      expect(got.after.walker.waterYM, unit).toBeNull();
      expect(got.after.walker.table.at, unit).toBe(first);
      expect(got.rings, unit).toEqual([{ unit, at: got.cues[0], bornTick: (got.saidAfter as WorldState).tick, strength: STRENGTH }]);
      // The hand over the surface, as fast: nothing.
      const over = drawnAt(start, [water.x, water.top + UNDER_M, water.z]);
      expect([over.acts, over.cues.length, over.refused, over.rings.length], unit).toEqual([0, 0, 0, 0]);
    }
  });

  it('where no water lies within a hand\'s reach, at the log run\'s first stand and in the hall of roots, the same motion gives no act, no cue, no refusal and no ring', () => {
    const low = Math.min(...ground.map((w) => topOf(w.shape))) - UNDER_M;
    for (const unit of [LOGRUN, ROOTS]) {
      const first = states.find((s) => s.unit === unit)!.id;
      const start = stateIn(unit, first);
      const feet = start.walker.feet;
      expect(WET, unit).not.toContain(first);
      expect(nearestWater(feet), unit).toBeNull();
      expect(movingOf(world, start).flatMap((m) => m.moving.waters), unit).toEqual([]);
      // The hand at the end of his reach on four sides and at his feet, under the level of every water's top: only the plan keeps it out of one.
      for (const [dx, dz] of [[0, 0], [reach - fast, 0], [-reach, 0], [0, reach], [0, -reach]]) {
        const got = drawnAt(start, [feet[0] + dx, low, feet[2] + dz]);
        expect([got.acts, got.cues.length, got.refused, got.rings.length], `${unit}: ${dx}, ${dz}`).toEqual([0, 0, 0, 0]);
        expect(Object.hasOwn(got.after.slots, WALKER_SLOT), unit).toBe(false);
      }
    }
  });

  it('over every state of the walk: a ring arises where the hand lies under a water at both ends of its way, at that water\'s top, and nowhere else', () => {
    const low = Math.min(...ground.map((w) => topOf(w.shape))) - UNDER_M;
    let [withRing, without, dryStatesWithRing, moved] = [0, 0, 0, 0];
    const units = new Set<string>();
    const way = wayStates();
    let offWay = 0;
    for (const s of states) {
      // A state the outline stands in is made as the outline comes to it. A state it never stands in (a way back, a
      // wrong turn) is made of the table's walker in the first state of its unit on the way, with the state's id set:
      // the test's own making, so that the table is asked in that state too.
      const onWay = way.includes(s.id);
      if (!onWay) offWay += 1;
      const start = stateIn(s.unit, onWay ? s.id : { ...tableIn(way.find((id) => unitOf.get(id) === s.unit) as string), at: s.id });
      expect(start.walker.table.at).toBe(s.id);
      const feet = start.walker.feet;
      // The places of the hand: a grid about his feet out to his reach, under the level of every water's top, so that
      // the plan alone says whether it lies in one; and where a water of the ground lies within reach, a hand's
      // breadth over its surface as well.
      const places: Vec3[] = [];
      for (const dx of [-reach, -reach / 2, 0, reach / 2, reach]) for (const dz of [-reach, 0, reach]) places.push([feet[0] + dx, low, feet[2] + dz]);
      const near = nearestWater(feet);
      if (near !== null) places.push([near.x, near.top + UNDER_M, near.z]);
      let rings = 0;
      for (const p of places) {
        const got = drawnAt(start, p);
        const where = `${s.id}: hand at ${p.map((v) => v.toFixed(2)).join(', ')}`;
        // By the shapes alone, in the waters as they stood before each tick (a system may move one), and by the hand's
        // place as the state has it after the tick (where his rig stands lower than he was asked to reach from, the
        // hand lies lower than the place asked): the hand misses where it lies under no water in any of the three
        // ticks; it meets where, in the tick it is drawn on, it lies under a water at both ends of its way.
        const tops = got.befores.map((before, i) => topOver(watersAt(before), got.hands[i]));
        const misses = tops.every((top) => top === null);
        const meets = tops[2] !== null && topOver(watersAt(got.befores[2]), got.hands[1]) !== null;
        expect(got.refused, where).toBe(0);
        expect(got.acts, where).toBeLessThanOrEqual(1);
        expect(got.rings.length, where).toBe(got.acts);
        if (meets) expect(got.acts, where).toBe(1);
        if (misses) expect(got.acts, where).toBe(0);
        if (got.acts === 0) { without += 1; continue; }
        withRing += 1;
        rings += 1;
        // The ring: in plan where the hand was asked to be in the tick of the act, at the top of the water the hand lay under there, by the waters as they stood before that tick.
        const hand = got.at as Vec3;
        const waters = watersAt(got.before as WorldState);
        const top = topOver(waters, [hand[0], got.hands[got.said][1], hand[2]]);
        expect(top, where).not.toBeNull();
        const ring = got.rings[0];
        [hand[0], top as number, hand[2]].forEach((v, k) => expect(ring.at[k], where).toBeCloseTo(v, 9));
        expect(ring.bornTick, where).toBe((got.saidAfter as WorldState).tick);
        expect(ring.strength, where).toBe(STRENGTH);
        expect(ring.unit, where).toBe(s.unit);
        // Where no system moves a water there, it is a water of the ground that the hand's point meets.
        if (waters.length === ground.length) expect(topOver(ground, [hand[0], got.hands[got.said][1], hand[2]]), where).toBe(top);
        else moved += 1;
      }
      if (rings > 0) { units.add(s.unit); if (!WET.includes(s.id)) dryStatesWithRing += 1; }
    }
    // The case is no empty one: rings arose and did not arise, in more units than one, and in states the areas' list does not name.
    expect(withRing).toBeGreaterThan(states.length);
    expect(without).toBeGreaterThan(states.length);
    expect(units.size).toBeGreaterThan(4);
    expect(dryStatesWithRing).toBeGreaterThan(0);
    console.log(`HAND-RINGS over every state: ${states.length} states, ${offWay} of them off the outline's way; hands drawn ${withRing + without}; with a ring ${withRing}, without ${without}; units with a ring ${[...units].join(', ')}; states off the areas' list with a ring ${dryStatesWithRing}; rings where a system moves a water ${moved}`);
  }, 60000);
});
