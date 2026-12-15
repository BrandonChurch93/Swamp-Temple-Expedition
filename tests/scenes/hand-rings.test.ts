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
// And the hand's way against the water (the lead's ruling HR-9 of Dec 14, 2026; src/scenes/water.ts): on the
// landing's ride a hand held still against his body under the surface says its acts, and one held at one place of
// the world says none; the first tick of a state, with no kept place, says nothing; and a set-back, which places
// him, gives a hand that is still under a surface before and after it no act and no ring. The world of the set-back
// is the test's own: a flat floor under water at the point of the table's first set-back, the scenes' system of the
// waters, and one system that asks for the set-back when the other hand closes.
// Broken copies of that, run by hand the same day, each failed a test here: the hand's way taken from the tick
// before as the state has it; the kept places not set at a set-back; a tick with no kept place taking the state's.
// On a floor that carries him the way is the hand's own move and the floor's carry together (the lead's ruling HR-11
// of the same day): on the ride an act is said at each tick at which the hand is free again and the carry of the
// tick before was at the build's speed or over, and at no other; a hand moved forward slower than the build's speed
// on a boat slower than it is said where the two together reach it, and one moved back at the boat's speed is not.
// Broken copies of that, run by hand the same day, each failed a test here: a hand said once and never again; the
// hand's way taken from the tick before as the state has it.
// Broken copies run by hand on Dec 14, 2026, each failed a test here: the act's row holding in the areas' wet
// states alone; the scenes asking only the first water of the ground; a ring born for a hand over the surface;
// the scenes asking only the end of the hand's way; the scenes asking no water that a system moves.
import { describe, expect, it } from 'vitest';
import { UNIT as BOARDWALK } from '../../src/scenes/boardwalk/system.ts';
import { UNIT as LANDING } from '../../src/scenes/landing/system.ts';
import { UNIT as LOGRUN } from '../../src/scenes/logrun/system.ts';
import { UNIT as ROOTS } from '../../src/scenes/roots/system.ts';
import { handThroughOf, handThroughRow, NAME as WATERS, system as waters, type WatersSlot } from '../../src/scenes/water.ts';
import type { Shape, System, TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { WALKER_SLOT, handActRow, type WalkerRing, type WalkerWater } from '../../src/walk/marks.ts';
import { makeState, makeWorld, movingOf, setBackPresets, stepState, stillInputs } from '../../src/walk/state.ts';
import { allStates, wetStatesOf } from '../../src/walk/table.ts';
import { flatFloor } from '../../src/walk/testworld.ts';
import { handAt, refusedIn, SEED, sources, stateIn, tableIn, tick, wayStates, world } from './checks.ts';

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
 * three ticks said, and the rings the walk bears after them. The act is said in the third tick, as the hand is
 * drawn on: where the walker stands still, and where a floor carries him on (the boat of the landing as it glides
 * in), since a hand that rests at its place of the world while his body is carried past says nothing (the lead's
 * ruling HR-9 of Dec 14, 2026).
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
      // The place: the surface over the hand where it was in the tick of the act, the tick the hand is drawn on. On the deck he stands still; the boat carries him.
      const hand = got.at as Vec3;
      const carried = (got.before as WorldState).walker.feet.some((v, k) => v !== (got.saidAfter as WorldState).walker.feet[k]);
      expect(got.said, unit).toBe(2);
      expect(carried, unit).toBe(unit === LANDING);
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

  it('on the landing\'s ride a hand held still against his body under the surface says its acts, each with a ring, as a hand drawn through still water at the boat\'s speed; a hand held at one place of the world says none', () => {
    const start = makeState(world, SEED, LANDING);
    const feet = start.walker.feet;
    const top = Math.max(...ground.filter((w) => inside(w.shape, feet[0], feet[2])).map((w) => topOf(w.shape)));
    expect(start.walker.waterYM).toBeNull();
    // The hand a forearm to his side, under the surface.
    const p: Vec3 = [feet[0], top - UNDER_M, feet[2] + 0.3];
    const again = Math.max(1, Math.round(b.againSeconds / world.tickSeconds));
    const ride = (inputsOf: (state: WorldState) => TickInputs) => {
      let now = start;
      const [said, born, carried]: [number[], number[], number[]] = [[], [], []];
      let [ticks, carriedM, offM, lastCarried] = [0, 0, 0, -1];
      // The ride: until the boat has carried him no further for a second, two thousand ticks at most.
      while (ticks < 2000 && ticks - lastCarried <= Math.round(1 / world.tickSeconds)) {
        const events: TickEvent[] = [];
        const before = now;
        now = tick(now, inputsOf(now), events);
        const step = Math.hypot(now.walker.feet[0] - before.walker.feet[0], now.walker.feet[2] - before.walker.feet[2]);
        carried.push(step);
        if (step > 0) { lastCarried = ticks; carriedM += step; }
        // How far the hand stands from the point, over what the floor carried him in this tick after the hand was laid.
        offM = Math.max(offM, Math.hypot(...[0, 1, 2].map((k) => now.walker.hands.main.p[k] - p[k])) - step);
        // The hand lies under the water all the way.
        expect(topOver(ground, now.walker.hands.main.p), `tick ${ticks}`).toBe(top);
        for (const e of events) if (e.kind === 'table' && e.act === ROW) said.push(ticks);
        expect(refusedIn(events), `tick ${ticks}`).toEqual([]);
        for (const r of handRings(now)) if (r.bornTick === now.tick) born.push(ticks);
        ticks += 1;
      }
      return { ticks: lastCarried + 1, carriedM, offM, said, born, carried };
    };
    // Still against his body: the same inputs at every tick, the hand's place against his rig as at the first.
    const first = handAt(start, 'main', p);
    const still = ride(() => first);
    expect(still.carriedM).toBeGreaterThan(1);
    expect(still.offM).toBeGreaterThan(1);
    expect(still.said.length).toBeGreaterThan(0);
    // None at the first tick, which has no kept place; the same hand not again before the build's time; a ring born with each act.
    expect(still.said[0]).toBeGreaterThan(0);
    still.said.forEach((t, i) => { if (i > 0) expect(t - still.said[i - 1]).toBeGreaterThanOrEqual(again); });
    expect(still.born).toEqual(still.said);
    // And as many as the ride gives (the lead's ruling HR-11 of Dec 14, 2026): an act at each tick at which the hand is free again
    // and the floor's carry of the tick before was at the build's speed or over; none where that carry was under it.
    const due: number[] = [];
    let [freeAndUnder, last] = [0, -again];
    for (let t = 1; t < still.carried.length; t += 1) {
      if (t - last < again) continue;
      if (still.carried[t - 1] / world.tickSeconds >= b.mps) { due.push(t); last = t; } else if (still.carried[t - 1] > 0) freeAndUnder += 1;
    }
    expect(still.said).toEqual(due);
    expect(due.length).toBeGreaterThan(1);
    expect(freeAndUnder).toBeGreaterThan(0);
    // At one place of the world: the hand asked to the same point at every tick, as the state then stands.
    const held = ride((state) => handAt(state, 'main', p));
    expect(held.carriedM).toBeCloseTo(still.carriedM, 9);
    expect(held.offM).toBeLessThan(1e-9);
    expect(held.said).toEqual([]);
    expect(held.born).toEqual([]);
    console.log(`HAND-RINGS on the landing's ride: ${still.ticks} ticks, carried ${still.carriedM.toFixed(2)} m; a hand still against his body: ${still.said.length} acts, the first at tick ${still.said[0]} (counted from 0), at ticks ${still.said.join(', ')}; a hand at one place of the world: ${held.said.length} acts`);
  });

  it('on a floor that carries him the hand\'s own move and the floor\'s carry are one way: moved forward slower than the build\'s speed on a boat slower than it, the hand is said where the two together reach it; moved back at the boat\'s speed it says nothing', () => {
    const start = makeState(world, SEED, LANDING);
    const feet = start.walker.feet;
    const top = Math.max(...ground.filter((w) => inside(w.shape, feet[0], feet[2])).map((w) => topOf(w.shape)));
    const p: Vec3 = [feet[0], top - UNDER_M, feet[2] + 0.3];
    const first = handAt(start, 'main', p);
    const dt = world.tickSeconds;
    const again = Math.max(1, Math.round(b.againSeconds / dt));
    const acts = (events: readonly TickEvent[]) => events.filter((e) => e.kind === 'table' && e.act === ROW).length;
    /** A tick from a state with the hand still against his body, or moved against his body by `m` metres along the floor's last carry. */
    const stepped = (from: WorldState, carry: readonly number[], m: number | null) => {
      const events: TickEvent[] = [];
      const hand = from.walker.hands.main.p;
      const far = Math.hypot(carry[0], carry[2]);
      const after = tick(from, m === null ? first : handAt(from, 'main', [hand[0] + (m * carry[0]) / far, hand[1], hand[2] + (m * carry[2]) / far]), events);
      expect(topOver(ground, after.walker.hands.main.p)).toBe(top);
      return { after, acts: acts(events), carry: [0, 1, 2].map((k) => after.walker.feet[k] - from.walker.feet[k]) };
    };
    // Back at the boat's speed, while the boat is fast: at the second tick of the ride, the first with a kept place.
    const one = stepped(start, [1, 0, 0], null);
    const fastMps = Math.hypot(one.carry[0], one.carry[2]) / dt;
    expect(fastMps).toBeGreaterThanOrEqual(b.mps);
    const back = { still: stepped(one.after, one.carry, null).acts, moved: stepped(one.after, one.carry, -fastMps * dt).acts };
    // Forward, once the boat is slow: he rides on, the hand still against his body, to the first tick at which the hand is free and the floor's carry of the tick before is under the build's speed.
    let [now, carry, free] = [one.after, one.carry, 0];
    let ticks = 1;
    const slowMps = () => Math.hypot(carry[0], carry[2]) / dt;
    while (ticks < 2000 && !(free >= again && slowMps() > 0 && slowMps() < b.mps)) {
      const s = stepped(now, carry, null);
      free = s.acts > 0 ? 1 : free + 1;
      [now, carry] = [s.after, s.carry];
      ticks += 1;
    }
    // The hand's own move: half the build's speed, which by itself is not said, and with the carry is.
    const ownMps = b.mps / 2;
    expect(slowMps()).toBeGreaterThan(0);
    expect(slowMps()).toBeLessThan(b.mps);
    expect(slowMps() + ownMps).toBeGreaterThanOrEqual(b.mps);
    const forward = { still: stepped(now, carry, null).acts, moved: stepped(now, carry, ownMps * dt).acts };
    expect({ back, forward }).toEqual({ back: { still: 1, moved: 0 }, forward: { still: 0, moved: 1 } });
    console.log(`HAND-RINGS on a floor that carries him: at tick 1 the boat's carry ${fastMps.toFixed(4)} m/s, the hand moved back at that speed: ${back.moved} acts (still: ${back.still}); at tick ${ticks} the boat's carry ${slowMps().toFixed(4)} m/s and the hand moved forward at ${ownMps.toFixed(4)} m/s, together ${(slowMps() + ownMps).toFixed(4)} against the build's ${b.mps}: ${forward.moved} acts (still: ${forward.still})`);
  });

  it('the first tick of a state, with no kept place, says nothing, and the next says the act', () => {
    const first = states.find((s) => s.unit === BOARDWALK)!.id;
    const start = stateIn(BOARDWALK, first);
    const water = nearestWater(start.walker.feet) as { x: number; z: number; top: number; farM: number };
    const p: Vec3 = [water.x, water.top - UNDER_M, water.z];
    // The hand laid under the surface and rested there; then the waters' slot as it is made, with no kept place.
    let rested = tick(start, handAt(start, 'main', p), []);
    rested = tick(rested, handAt(rested, 'main', p), []);
    const slot = rested.slots[WATERS] as WatersSlot;
    expect(slot.shown).toBeDefined();
    const made = waters.make({ world, seed: SEED, preset: BOARDWALK, table: rested.walker.table, walker: rested.walker, stream: () => { throw new Error('no stream is asked'); } });
    expect(Object.hasOwn(made, 'shown')).toBe(false);
    const bare: WorldState = { ...rested, slots: { ...rested.slots, [WATERS]: made } };
    const drawn = (from: WorldState, lengths: number) => { const events: TickEvent[] = []; const after = tick(from, handAt(from, 'main', [p[0] + lengths * fast, p[1], p[2]]), events); return { after, acts: events.filter((e) => e.kind === 'table' && e.act === ROW).length }; };
    // With the kept place the hand drawn on is said at once; without it not, and at the tick after.
    expect(drawn(rested, 1).acts).toBe(1);
    const one = drawn(bare, 1);
    expect(one.acts).toBe(0);
    expect(handRings(one.after)).toEqual([]);
    expect((one.after.slots[WATERS] as WatersSlot).shown).toBeDefined();
    expect(drawn(one.after, 2).acts).toBe(1);
  });

  it('a set-back places him and moves him nowhere: a hand still under a surface before and after it says no act and leaves no ring', () => {
    // The test's own world: a flat floor under a metre of water at the point of the table's first set-back, the scenes' system of the waters, and one system that asks for the set-back when the other hand closes.
    const DEEP_M = 1;
    const SIDE_M = 400;
    const { name: preset, row: back } = setBackPresets(world)[0];
    const at: Vec3 = [back.point[0], back.point[1], back.point[2]];
    const site: System<{ idle: true }> = {
      name: 'site',
      ground: () => ({ ...flatFloor({ x: at[0], y: at[1], z: at[2] }, SIDE_M), waters: [{ id: 'test water', shape: { kind: 'box', centre: [at[0], at[1] + DEEP_M / 2, at[2]], size: [SIDE_M, DEEP_M, SIDE_M], turnYDeg: 0 } }] }),
      make: () => ({ idle: true }),
      step: (slot, t) => { if (t.gripped.other) t.setBack('the test'); return slot; },
    };
    const own: World = makeWorld(sources, [site, waters as System]);
    const still = stillInputs(own);
    // The hand hangs half way down in the water, still against his body, while he wades on for a second.
    const hangs = (move: number, grip = false): TickInputs => ({ ...still, hands: { ...still.hands, main: { p: [0.2, DEEP_M / 2, -0.3], q: still.hands.main.q } }, move: { forward: move, right: 0, run: false }, grip: { main: false, other: grip } });
    let now = makeState(own, SEED, preset);
    const acts = (events: readonly TickEvent[]) => events.filter((e) => e.kind === 'table' && e.act === handActRow(own)).length;
    let said = 0;
    for (let i = 0; i < Math.round(1 / own.tickSeconds); i += 1) { const s = stepState(own, now, hangs(1)); said += acts(s.events); now = s.state; }
    const gone = now;
    expect(Math.hypot(gone.walker.feet[0] - at[0], gone.walker.feet[2] - at[2])).toBeGreaterThan(0.3);
    expect(topOver(own.ground.waters, gone.walker.hands.main.p)).not.toBeNull();
    // The tick of the set-back: he is put on the point, his hand under the surface there as before.
    const put = stepState(own, gone, hangs(1, true));
    expect(put.events.some((e) => e.kind === 'setBack')).toBe(true);
    expect(put.state.walker.feet[0]).toBeCloseTo(at[0], 9);
    expect(put.state.walker.feet[2]).toBeCloseTo(at[2], 9);
    expect(topOver(own.ground.waters, put.state.walker.hands.main.p)).not.toBeNull();
    // The hand was placed further in one tick than the build's speed asks of a hand drawn through.
    expect(Math.hypot(...[0, 1, 2].map((k) => put.state.walker.hands.main.p[k] - gone.walker.hands.main.p[k])) / own.tickSeconds).toBeGreaterThan(b.mps);
    said += acts(put.events);
    now = put.state;
    for (let i = 0; i < 5; i += 1) { const s = stepState(own, now, hangs(0)); said += acts(s.events); now = s.state; }
    expect(said).toBe(0);
    expect(handRings(now)).toEqual([]);
    // The places kept at the set-back are his hands' at the point.
    expect((put.state.slots[WATERS] as WatersSlot).shown?.main).toEqual(put.state.walker.hands.main.p);
  });

  it('over every state of the walk: a ring arises where the hand lies under a water at both ends of its way, at that water\'s top, and nowhere else', () => {
    const low = Math.min(...ground.map((w) => topOf(w.shape))) - UNDER_M;
    let [withRing, without, dryStatesWithRing, moved] = [0, 0, 0, 0];
    const units = new Set<string>();
    const way = wayStates();
    let [offWay, madeWithRing] = [0, 0];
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
      if (rings > 0) { units.add(s.unit); if (!WET.includes(s.id)) dryStatesWithRing += 1; if (!onWay) madeWithRing += 1; }
    }
    // The case is no empty one: rings arose and did not arise, in more units than one, and in states the areas' list does not name.
    expect(withRing).toBeGreaterThan(states.length);
    expect(without).toBeGreaterThan(states.length);
    expect(units.size).toBeGreaterThan(4);
    expect(dryStatesWithRing).toBeGreaterThan(0);
    console.log(`HAND-RINGS over every state: ${states.length} states, ${offWay} of them off the outline's way and made by the test, ${madeWithRing} of those with a ring; hands drawn ${withRing + without}; with a ring ${withRing}, without ${without}; units with a ring ${[...units].join(', ')}; states off the areas' list with a ring ${dryStatesWithRing}; rings where a system moves a water ${moved}`);
  }, 60000);
});
