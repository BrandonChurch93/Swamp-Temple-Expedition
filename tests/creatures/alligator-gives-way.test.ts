// The alligator gives way to a walker in the water or on the way down, and to no other (kit/addenda/013, rules 1,
// 2 and 4): the animal's side of the First, the Second and the Fifth test, on lists of free walkers.
//
// The lists here are the creatures' own, driven by hand, until the walk's one module of lists stands (the lead's
// note of Dec 3, 2026, 8:03 PM MT); they then give place to it. Each list is driven once in the world as built
// and its inputs kept, tick by tick; the other worlds (the alligator left out, never giving way, solid, coming up
// beside a standing walker) are played with the same inputs.
//   the pass       from the broken end, walking and running, at starts a fixed time apart from the pass's first
//                  tick to its end: down the middle of the way and on along the path until the feet are dry; down
//                  each edge of the way, from its foot straight at the nearest point of the animal's line, and a
//                  stand there; and three that run to where the path crosses its line and stand there.
//   the crossing   three that leave the path, come into the shallows beside the end of its line and wade at the
//                  line as it glides there, and stand; three that wade onto the end of its line where it lies
//                  with its eyes shining, stand and wade back.
// First: at no tick does a shown alligator meet the walker. Second: with the alligator left out the same inputs
// move the walker the same way, tick for tick. Fifth: at the tick an alligator comes to be shown, no walker in the
// water is nearer to it than creatures.alligator.build.giveWayM. Each is shown once failing on the addendum's
// broken copy. The Fourth and the performer's whole walk are in ./alligator-gives-way-take.part.ts.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { MovingShape, System, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { inside } from '../../src/walk/geometry.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allStates } from '../../src/walk/table.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { passNow } from '../../src/creatures/alligator/pass.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, onLine, piecesOf, shows, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { alligatorSystem, alligatorSystemWith, givesWayToNone, givesWayToWet, type Cause } from '../../src/creatures/alligator/system.ts';
import { animalClearM, readSkin, skinClearM } from '../../src/creatures/alligator/touch.ts';
import { wayDown, wetOf } from '../../src/creatures/alligator/wet.ts';
import { ROOT, sources } from './hall.ts';

/** The world with this alligator in the place of the built one, or with none. */
function worldWith(alligator: System<AlligatorSlot> | null): World {
  return makeWorld(sources, gatherSystems().flatMap((s) => (s.name !== ALLIGATOR ? [s] : alligator === null ? [] : [alligator as System])));
}

const real = worldWith(alligatorSystem);
const n = alligatorNumbers(real);
const skin = readSkin(new Uint8Array(readFileSync(resolve(ROOT, modelFile(real)))));
const halfM = sources.config.walk.bodyWidthM / 2;
const seed = sources.config.seed;
const preset = `setback.${n.states.pass}`;
const ticksOf = (seconds: number): number => Math.round(seconds / real.tickSeconds);

/**
 * The tests' own: how far apart the starts of the pass's lists lie, down the middle and down the edges, and how
 * long a walker stands, in seconds (the addendum has 0.25 and 30; the starts here are a wider net, kept short for
 * `npm test`, until the walk's lists stand); how near a place counts as reached, in metres; how far out from the
 * middle of the way an edge list goes, as a share of half its width; how many ticks without a step nearer end a
 * stretch; how long an edge list stands on its line, and how long after the animal has come to rest a walker
 * starts at it, in seconds; the most ticks of a list; how long the whole may take, in ms.
 */
const OWN = { middleEveryS: 3, edgeEveryS: 1, standS: 30, reachedM: 0.05, edgeShare: 0.8, stuckTicks: 90, onLineS: 2, afterRestS: 1, capTicks: 6000, wholeMs: 1500000 } as const;

type XZ = [number, number];
/** One stretch of a list: stand for so many ticks; stand until the list is so many ticks long; or go to a place. */
type Leg = { waitTicks: number } | { tillTick: number } | { to: XZ; run?: boolean };
interface List { name: string; group: 'pass' | 'crossing'; inputs: TickInputs[] }
interface Seen {
  ticks: number;
  /** The least of the skin of the shown animals from the walker's body, with its tick; null where none was ever shown near. */
  least: { clearM: number; tick: number } | null;
  /** The ticks at which a shown animal met the walker. */
  met: number[];
  /** Each time an animal came to be shown with the walker in the water: the tick and how far its skin was from him. */
  cameUp: { tick: number; clearM: number }[];
  /** The first tick he was on the way down, and in the water. */
  firstDown: number | null;
  firstWet: number | null;
  /** The ticks at which an animal gave way, and the tick it was first no longer shown after that. */
  gaveTicks: number;
  /** The most its depth changed in one tick, and whether it ever went back along its line. */
  mostDeepM: number;
  wentBack: boolean;
  lastBeat: number;
  feet: Vec3[];
}

const still = stillInputs(real);

/** The inputs that move a walker along the ground from where he stands toward a place, as he faces now. */
function toward(state: WorldState, to: XZ, run: boolean): TickInputs {
  const dx = to[0] - state.walker.feet[0];
  const dz = to[1] - state.walker.feet[2];
  const len = Math.hypot(dx, dz) || 1;
  const yaw = (state.walker.rig.yawDeg * Math.PI) / 180;
  // Forward of a rig turned by yaw to the left is (-sin, -cos) along x and z; right of it is (cos, -sin).
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  return { ...still, move: { forward: (dx * fx + dz * fz) / len, right: (dx * -fz + dz * fx) / len, run } };
}

function watch(world: World, state: WorldState, was: AlligatorSlot | null, seen: Seen): AlligatorSlot | null {
  seen.ticks += 1;
  seen.feet.push([state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]]);
  const wet = wetOf(world, state.walker);
  if (wet.onWayDown && seen.firstDown === null) seen.firstDown = state.tick;
  if (wet.inWater && seen.firstWet === null) seen.firstWet = state.tick;
  if (!(ALLIGATOR in state.slots)) return null;
  const clearM = skinClearM(world, state, skin);
  if (clearM !== null && (seen.least === null || clearM < seen.least.clearM)) seen.least = { clearM, tick: state.tick };
  if (clearM !== null && clearM <= 0) seen.met.push(state.tick);
  const slot = slotOf<AlligatorSlot>(state, ALLIGATOR);
  seen.lastBeat = slot.beat;
  slot.animals.forEach((a, k) => {
    const before = was?.animals[k];
    if (a.gave !== undefined) seen.gaveTicks += 1;
    if (before !== undefined && was?.beat === slot.beat) {
      seen.mostDeepM = Math.max(seen.mostDeepM, Math.abs(a.deepM - before.deepM));
      if (a.alongM < before.alongM) seen.wentBack = true;
    }
    if (shows(a, n) && !(before !== undefined && shows(before, n)) && wet.inWater) {
      seen.cameUp.push({ tick: state.tick, clearM: animalClearM(skin, a, n, state.walker.feet, state.walker.head.p[1], halfM) });
    }
  });
  return slot;
}

const fresh = (): Seen => ({ ticks: 0, least: null, met: [], cameUp: [], firstDown: null, firstWet: null, gaveTicks: 0, mostDeepM: 0, wentBack: false, lastBeat: -1, feet: [] });
const slotIn = (state: WorldState): AlligatorSlot | null => (ALLIGATOR in state.slots ? slotOf<AlligatorSlot>(state, ALLIGATOR) : null);

/** A walker who has stood for so many ticks where the preset puts him: the state, the alligator's part of it and what was watched. */
interface Stood { ticks: number; state: WorldState; was: AlligatorSlot | null; seen: Seen }
const stoodIn = new Map<World, Stood[]>();
/**
 * One stepped take of a world in which the walker stands where the preset puts him, shared by its lists (the lead's
 * note n2550 of Dec 4, 2026, point 7): every list begins by standing so for its own count of ticks, and the state
 * and what was watched after so many still ticks are the same in every list of that world. Kept at the counts
 * that were asked for; another count is stepped on from the nearest kept before it. A list is handed a copy of
 * what was watched, and goes on from there.
 */
function stood(world: World, ticks: number, shortBy = 0): Stood {
  let kept = stoodIn.get(world);
  if (kept === undefined) {
    const state = makeState(world, seed, preset);
    kept = [{ ticks: 0, state, was: slotIn(state), seen: fresh() }];
    stoodIn.set(world, kept);
  }
  let from = kept[0];
  for (const k of kept) if (k.ticks <= ticks - shortBy && k.ticks > from.ticks) from = k;
  let { state, was } = from;
  const seen = structuredClone(from.seen);
  // `shortBy`: the broken copy of the test of the standing, a take that hands a list so many ticks fewer than it asked for.
  for (let t = from.ticks; t < ticks - shortBy; t += 1) {
    state = stepState(world, state, still).state;
    was = watch(world, state, was, seen);
  }
  if (from.ticks < ticks && shortBy === 0) kept.push({ ticks, state, was, seen: structuredClone(seen) });
  return { ticks: ticks - shortBy, state, was, seen };
}

/** Drives a walker through the stretches of a list in the world as built, keeps his inputs, and watches. */
function drive(name: string, group: List['group'], legs: Leg[]): { list: List; seen: Seen } {
  // Where the list begins by standing, those ticks are the shared take's, not stepped again.
  const lead = 'waitTicks' in legs[0] ? legs[0].waitTicks : 0;
  const begun = stood(real, lead);
  let state = begun.state;
  let was = begun.was;
  const seen = begun.seen;
  const inputs: TickInputs[] = Array.from({ length: lead }, () => still);
  const step = (input: TickInputs): void => {
    inputs.push(input);
    state = stepState(real, state, input).state;
    was = watch(real, state, was, seen);
  };
  for (const leg of 'waitTicks' in legs[0] ? legs.slice(1) : legs) {
    if ('waitTicks' in leg) { for (let i = 0; i < leg.waitTicks; i += 1) step(still); continue; }
    if ('tillTick' in leg) { while (inputs.length < leg.tillTick) step(still); continue; }
    let best = Infinity;
    let since = 0;
    while (inputs.length < OWN.capTicks) {
      const away = Math.hypot(leg.to[0] - state.walker.feet[0], leg.to[1] - state.walker.feet[2]);
      if (away <= OWN.reachedM) break;
      if (away < best - 1e-6) { best = away; since = 0; } else if ((since += 1) > OWN.stuckTicks) break;
      step(toward(state, leg.to, leg.run === true));
    }
  }
  return { list: { name, group, inputs }, seen };
}

/** Plays the kept inputs of a list in another world, and watches. */
function replay(world: World, list: List): Seen {
  // The ticks the list begins by standing are that world's shared take, not stepped again.
  let lead = 0;
  while (lead < list.inputs.length && list.inputs[lead] === still) lead += 1;
  const begun = stood(world, lead);
  let state = begun.state;
  let was = begun.was;
  const seen = begun.seen;
  for (const input of list.inputs.slice(lead)) {
    state = stepState(world, state, input).state;
    was = watch(world, state, was, seen);
  }
  return seen;
}

const xz = (p: readonly number[]): XZ => [p[0], p[2]];
/** The point of a line of points that is nearest to a place, along the ground. */
function nearestOn(line: Vec3[], at: XZ): XZ {
  let best: XZ = xz(line[0]);
  let least = Infinity;
  for (let i = 0; i + 1 < line.length; i += 1) {
    const a = xz(line[i]), b = xz(line[i + 1]);
    const ab: XZ = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((at[0] - a[0]) * ab[0] + (at[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1])));
    const p: XZ = [a[0] + ab[0] * t, a[1] + ab[1] * t];
    const d = Math.hypot(p[0] - at[0], p[1] - at[1]);
    if (d < least) { least = d; best = p; }
  }
  return best;
}
/** Where two lines of points first cross along the ground, along the first. */
function crossOf(one: XZ[], two: XZ[]): XZ | null {
  for (let i = 0; i + 1 < one.length; i += 1) {
    for (let k = 0; k + 1 < two.length; k += 1) {
      const [p, p2, q, q2] = [one[i], one[i + 1], two[k], two[k + 1]];
      const r: XZ = [p2[0] - p[0], p2[1] - p[1]], s: XZ = [q2[0] - q[0], q2[1] - q[1]];
      const den = r[0] * s[1] - r[1] * s[0];
      if (Math.abs(den) < 1e-12) continue;
      const t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / den;
      const u = ((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [p[0] + r[0] * t, p[1] + r[1] * t];
    }
  }
  return null;
}

// The places of the lists, from world/layout.json and the alligator's numbers.
const units = new Map(allStates(real.table).map((s) => [s.id, s.unit]));
const areas = sources.layout.areas;
const wadeAt = areas.findIndex((a) => a.unit === units.get(n.states.eyes) && a.path.length > 0);
const wadePath: XZ[] = areas[wadeAt].path.map((q) => xz(q.p));
const dryPath: XZ[] = areas.slice(wadeAt + 1).find((a) => a.path.length > 0)!.path.slice(0, 2).map((q) => xz(q.p));
const start: XZ = xz(makeState(real, seed, preset).walker.feet);
const foot = wadePath[0];
const way = n.lines[0];
const tread = wayDown(real)[0].shape;
const edgeM = ((tread.kind === 'box' ? tread.size[0] : 2 * tread.radiusM) / 2) * OWN.edgeShare;
const crossAt = crossOf([start, ...wadePath], way.points.map(xz)) as XZ;
const lineEnd = xz(onLine(way, way.lengthM).p);
const shallows = real.ground.places.find((p) => p.state === n.states.eyes)!.shape;
/** From a place straight toward -z, the first place inside the shallows. */
function intoShallows(from: XZ): XZ {
  for (let z = from[1]; z > from[1] - 4 * n.size[2]; z -= OWN.reachedM) if (inside(shallows, from[0], z - 2 * OWN.reachedM)) return [from[0], z - 4 * OWN.reachedM];
  throw new Error('no shallows under the end of its line');
}

const made: { list: List; seen: Seen }[] = [];
const dry: Seen[] = [];
let passStill = 0;
const eyes = BEATS.indexOf('eyes');

beforeAll(() => {
  // How long the pass is with nobody in the water or on the way down: a walker who stands at the broken end.
  let state = makeState(real, seed, preset);
  while (passNow(real, state) !== 'over' && passStill < OWN.capTicks) { state = stepState(real, state, still).state; passStill += 1; }
  // The starts: from the pass's first tick, so far apart, and one at its end.
  const startsOf = (every: number): number[] => {
    const out: number[] = [];
    for (let wait = 0; wait < passStill; wait += every) out.push(wait);
    return [...out, passStill];
  };
  for (const run of [false, true]) {
    const gait = run ? 'running' : 'walking';
    for (const wait of startsOf(ticksOf(OWN.middleEveryS))) {
      made.push(drive(`the pass, ${gait}, down the middle, after ${wait} ticks`, 'pass', [{ waitTicks: wait }, ...[...wadePath, ...dryPath].map((to) => ({ to, run }))]));
    }
    for (const wait of startsOf(ticksOf(OWN.edgeEveryS))) {
      for (const side of [-1, 1]) {
        const top: XZ = [foot[0] + side * edgeM, start[1]];
        const bottom: XZ = [foot[0] + side * edgeM, foot[1]];
        made.push(drive(`the pass, ${gait}, down the ${side < 0 ? '-x' : '+x'} edge and at its line, after ${wait} ticks`, 'pass', [{ waitTicks: wait }, { to: top, run }, { to: bottom, run }, { to: nearestOn(way.points, bottom), run }, { waitTicks: ticksOf(OWN.onLineS) }]));
      }
    }
  }
  // Three that run to where the path crosses its line, a body's breadth apart along the path, and stand there.
  const along: XZ = [wadePath[1][0] - foot[0], wadePath[1][1] - foot[1]];
  const alongLen = Math.hypot(along[0], along[1]);
  for (const k of [-1, 0, 1]) {
    const at: XZ = [crossAt[0] + (k * 2 * halfM * along[0]) / alongLen, crossAt[1] + (k * 2 * halfM * along[1]) / alongLen];
    made.push(drive(`the pass, standing where the path crosses its line, ${k} breadths on`, 'pass', [{ to: foot, run: true }, { to: at }, { waitTicks: ticksOf(OWN.standS) }]));
  }
  // The crossing: toward the end of its line as it glides there, by way of the shallows beside it.
  for (const k of [0, 1, 2]) {
    const at = xz(onLine(way, way.lengthM - k * 2 * halfM).p);
    made.push(drive(`the crossing, into the shallows beside its line and at its line as it glides, ${k} breadths from the end`, 'crossing', [{ to: foot, run: true }, { to: wadePath[1] }, { to: [lineEnd[0], wadePath[2][1]] }, { to: intoShallows([lineEnd[0], wadePath[2][1]]) }, { to: at }, { waitTicks: ticksOf(OWN.standS) }]));
  }
  // The crossing: onto the end of its line where it lies with its eyes shining, and back.
  const glideTicks = Math.ceil((n.toM.eyes - n.toM.pass) / n.glideTickM) + ticksOf(OWN.afterRestS);
  for (const k of [0, 1, 2]) {
    const at = xz(onLine(way, way.lengthM - k * 2 * halfM).p);
    made.push(drive(`the crossing, onto its line where it lies, ${k} breadths from the end, and back`, 'crossing', [{ to: foot, run: true }, ...wadePath.slice(1).map((to) => ({ to })), { waitTicks: glideTicks }, { to: at }, { waitTicks: ticksOf(OWN.standS) }, { to: wadePath[wadePath.length - 1] }]));
  }
  // The same inputs with the alligator left out of the world.
  const none = worldWith(null);
  for (const { list } of made) dry.push(replay(none, list));
}, OWN.wholeMs);

const named = (part: string): { list: List; seen: Seen } => made.find((m) => m.list.name.includes(part))!;

describe('the alligator gives way to a walker in the water or on the way down', () => {
  it('the lists are what they say: each comes to the way down and into the water, the crossing\'s come to the eye-shine, and the pass\'s starts reach from its first tick to its end', () => {
    expect(passStill).toBeGreaterThan(0);
    expect(passStill).toBeLessThan(OWN.capTicks);
    expect(made.length).toBeGreaterThan(0);
    for (const { list, seen } of made) {
      expect(seen.firstDown, list.name).not.toBeNull();
      expect(seen.firstWet, list.name).not.toBeNull();
      expect(seen.ticks, list.name).toBeLessThan(OWN.capTicks);
      if (list.group === 'crossing') expect(seen.lastBeat, list.name).toBe(eyes);
    }
    const downs = made.filter((m) => m.list.group === 'pass').map((m) => m.seen.firstDown as number);
    expect(Math.max(...downs)).toBeGreaterThan(passStill);
  });

  it('the shared standing: a list that begins by standing is handed the state and the watch of a walker stepped alone from the preset; broken: a standing one tick short is another', () => {
    const alone = (world: World, ticks: number): string => {
      let state = makeState(world, seed, preset);
      let was = slotIn(state);
      const seen = fresh();
      for (let t = 0; t < ticks; t += 1) {
        state = stepState(world, state, still).state;
        was = watch(world, state, was, seen);
      }
      return JSON.stringify([state, was, seen]);
    };
    const shared = (world: World, ticks: number, shortBy = 0): string => {
      const s = stood(world, ticks, shortBy);
      return JSON.stringify([s.state, s.was, s.seen]);
    };
    const every = ticksOf(OWN.middleEveryS);
    // In the world as built (kept from the lists) and in a world made here (from its first tick; on from a kept count; a kept count again).
    for (const world of [real, worldWith(null)]) for (const ticks of [every, 2 * every, every]) expect(shared(world, ticks)).toBe(alone(world, ticks));
    expect(shared(real, 2 * every, 1)).not.toBe(alone(real, 2 * every));
  });

  it('First: in no list does a shown alligator meet the walker; it goes under tick by tick and keeps along its line', () => {
    for (const { list, seen } of made) {
      expect(seen.met, list.name).toEqual([]);
      expect(seen.mostDeepM, list.name).toBeLessThanOrEqual(n.giveTickM + 1e-9);
      expect(seen.wentBack, list.name).toBe(false);
    }
    // It did give way, and it was shown and measured: the lists are no empty guard.
    expect(made.filter((m) => m.seen.gaveTicks > 0).length).toBeGreaterThan(0);
    expect(made.filter((m) => m.seen.least !== null).length).toBeGreaterThan(0);
    // Broken: an alligator that never gives way goes through a walker who stands where the path crosses its line.
    const stands = named('standing where the path crosses its line, 0 breadths');
    expect(replay(worldWith(alligatorSystemWith(givesWayToNone)), stands.list).met.length).toBeGreaterThan(0);
  });

  it('Second: with the alligator left out of the world the same inputs move the walker the same way, tick for tick', () => {
    made.forEach(({ list, seen }, i) => {
      expect(dry[i].feet.length, list.name).toBe(seen.feet.length);
      const off = seen.feet.findIndex((p, t) => p[0] !== dry[i].feet[t][0] || p[1] !== dry[i].feet[t][1] || p[2] !== dry[i].feet[t][2]);
      expect(off, list.name).toBe(-1);
    });
    // Broken: an alligator that is solid to the walker, shown or not, stops him where he wades onto its line.
    const solid: System<AlligatorSlot> = {
      ...alligatorSystem,
      moving: (slot) => ({
        shapes: slot.animals.flatMap((a, k) => piecesOf(a, n).map((piece, i): MovingShape => ({ id: `${ALLIGATOR}/${k}/${i}`, shape: { kind: 'round', centre: piece.p, radiusM: piece.size[0] / 2, heightM: 2 * n.size[2] }, solid: true, touch: false }))),
        waters: [],
        floors: [],
      }),
    };
    const world = worldWith(solid);
    const onto = named('onto its line where it lies, 0 breadths');
    const feet = replay(world, onto.list).feet;
    expect(feet.some((p, t) => p[0] !== onto.seen.feet[t][0] || p[2] !== onto.seen.feet[t][2])).toBe(true);
  });

  it('Fifth: at the tick an alligator comes to be shown, no walker in the water is nearer to it than its number', () => {
    for (const { list, seen } of made) for (const up of seen.cameUp) expect(up.clearM, `${list.name}, tick ${up.tick}`).toBeGreaterThanOrEqual(n.giveWayM);
    // It did come up with a walker in the water: the eye-shine, for a walker who has waded on.
    expect(made.filter((m) => m.seen.cameUp.length > 0).length).toBeGreaterThan(0);
    // Broken: an alligator that has cause only while the walker moves comes up beside one who stands on its line.
    const moving: Cause = (at) => givesWayToWet(at) && at.walker.gait !== 'still';
    const stands = named('onto its line where it lies, 1 breadths');
    const ups = replay(worldWith(alligatorSystemWith(moving)), stands.list).cameUp;
    expect(ups.some((up) => up.clearM < n.giveWayM)).toBe(true);
  });
});
