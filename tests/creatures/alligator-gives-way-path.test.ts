// The giving way on the path a person walks by the keys: from the set-back point before the water, down off the
// broken end and along the layout's path through the water to the bank beyond, as the walker of
// tests/creatures/live-page.test.mjs goes. That page case stays green on a site whose alligator gives way to no
// one: the animal stops nobody and sets nobody back, and a walker who sets off at once is past before it is near.
// So the giving way is held here, by node, on the same path at a net of starts across the pass, each walked until
// the tick the pass is over for one who stands at the broken end, and a little longer (on this path it is in the
// pass alone that the two come near):
//   as built              at no tick of any start does a shown alligator meet the walker, and it did give way;
//   gives way to no one   the same inputs, tick for tick: at one start at the least the shown animal goes through
//                         him. This is the broken copy, and the reading that is green as built is red on it.
// The wider net (the edges of the way down, a walker who stands on its line, the crossing's lists) is
// tests/creatures/alligator-gives-way.test.ts, a slow file; this one is the quick guard of the plain path.
// NOT held here: the path past the end of the pass (the eye-shine in the shallows), and any other path.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { System, TickInputs, World, WorldState } from '../../src/walk/contract.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allStates } from '../../src/walk/table.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { passNow } from '../../src/creatures/alligator/pass.ts';
import { ALLIGATOR, alligatorNumbers, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { alligatorSystem, alligatorSystemWith, givesWayToNone } from '../../src/creatures/alligator/system.ts';
import { readSkin, skinClearM } from '../../src/creatures/alligator/touch.ts';
import { wetOf } from '../../src/creatures/alligator/wet.ts';
import { ROOT, sources } from './hall.ts';

/** The world with this alligator in the place of the built one. */
function worldWith(alligator: System<AlligatorSlot>): World {
  return makeWorld(sources, gatherSystems().map((s) => (s.name === ALLIGATOR ? (alligator as System) : s)));
}

const real = worldWith(alligatorSystem);
const never = worldWith(alligatorSystemWith(givesWayToNone));
const n = alligatorNumbers(real);
const skin = readSkin(new Uint8Array(readFileSync(resolve(ROOT, modelFile(real)))));
const seed = sources.config.seed;
const preset = `setback.${n.states.pass}`;
const still = stillInputs(real);

/**
 * The tests' own: how far apart the starts lie, and how long a walk goes on after the pass is over, in seconds; how
 * near a point of the path counts as reached, in metres; the most ticks of a walk; how long a case may take, in ms.
 */
const OWN = { everyS: 3, afterS: 2, reachedM: 0.05, capTicks: 6000, caseMs: 120000 } as const;

type XZ = [number, number];
const xz = (p: readonly number[]): XZ => [p[0] as number, p[2] as number];

// The path: the points of the water's area of world/layout.json, then the first two of the next area that has a path.
const units = new Map(allStates(real.table).map((s) => [s.id, s.unit]));
const areas = sources.layout.areas;
const wadeAt = areas.findIndex((a) => a.unit === units.get(n.states.eyes) && a.path.length > 0);
const beyond = areas.slice(wadeAt + 1).find((a) => a.path.length > 0);
const path: XZ[] = wadeAt < 0 || beyond === undefined ? [] : [...(areas[wadeAt] as (typeof areas)[number]).path.map((q) => xz(q.p)), ...beyond.path.slice(0, 2).map((q) => xz(q.p))];

/** The inputs that move a walker along the ground from where he stands toward a place, as he faces now. */
function toward(state: WorldState, to: XZ): TickInputs {
  const dx = to[0] - state.walker.feet[0];
  const dz = to[1] - state.walker.feet[2];
  const len = Math.hypot(dx, dz) || 1;
  const yaw = (state.walker.rig.yawDeg * Math.PI) / 180;
  // Forward of a rig turned by yaw to the left is (-sin, -cos) along x and z; right of it is (cos, -sin).
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  return { ...still, move: { forward: (dx * fx + dz * fz) / len, right: (dx * -fz + dz * fx) / len, run: false } };
}

/** What a walk told: the ticks a shown animal met him, the least its skin was from him, the ticks it gave way, whether he came into the water, where he went. */
interface Seen { met: number[]; leastM: number | null; gaveTicks: number; wet: boolean; feet: XZ[] }
const fresh = (): Seen => ({ met: [], leastM: null, gaveTicks: 0, wet: false, feet: [] });

function watch(world: World, state: WorldState, seen: Seen): void {
  seen.feet.push(xz(state.walker.feet));
  const clearM = skinClearM(world, state, skin);
  if (clearM !== null && (seen.leastM === null || clearM < seen.leastM)) seen.leastM = clearM;
  if (clearM !== null && clearM <= 0) seen.met.push(state.tick);
  if (slotOf<AlligatorSlot>(state, ALLIGATOR).animals.some((a) => a.gave !== undefined)) seen.gaveTicks += 1;
  if (wetOf(world, state.walker).inWater) seen.wet = true;
}

/** From a state in the world as built, a walker who walks the path for so many ticks: his inputs, and what was seen. */
function walk(from: WorldState, ticks: number): { inputs: TickInputs[]; seen: Seen } {
  let state = from;
  const seen = fresh();
  const inputs: TickInputs[] = [];
  let leg = 0;
  while (inputs.length < ticks) {
    while (leg < path.length && Math.hypot((path[leg] as XZ)[0] - state.walker.feet[0], (path[leg] as XZ)[1] - state.walker.feet[2]) <= OWN.reachedM) leg += 1;
    const input = leg < path.length ? toward(state, path[leg] as XZ) : still;
    inputs.push(input);
    state = stepState(real, state, input).state;
    watch(real, state, seen);
  }
  return { inputs, seen };
}

/** The same inputs from a state of another world. */
function replay(world: World, from: WorldState, inputs: readonly TickInputs[]): Seen {
  let state = from;
  const seen = fresh();
  for (const input of inputs) {
    state = stepState(world, state, input).state;
    watch(world, state, seen);
  }
  return seen;
}

/** A walker who stands at the broken end, in a world: his state at each start, and the tick the pass is over with nobody in the water. */
function standing(world: World, every: number): { starts: { wait: number; state: WorldState }[]; passTicks: number } {
  let state = makeState(world, seed, preset);
  const starts: { wait: number; state: WorldState }[] = [];
  let ticks = 0;
  while (passNow(world, state) !== 'over' && ticks < OWN.capTicks) {
    if (ticks % every === 0) starts.push({ wait: ticks, state });
    state = stepState(world, state, still).state;
    ticks += 1;
  }
  return { starts, passTicks: ticks };
}

describe('the alligator gives way on the path a person walks by the keys', () => {
  it('as built no shown alligator meets him at any start; one that gives way to no one goes through him, the same inputs tick for tick', () => {
    expect(path.length).toBeGreaterThan(0);
    const every = Math.round(OWN.everyS / real.tickSeconds);
    const built = standing(real, every);
    const broken = standing(never, every);
    expect(built.passTicks).toBeGreaterThan(0);
    expect(built.passTicks).toBeLessThan(OWN.capTicks);
    expect(built.starts.length).toBeGreaterThan(1);
    // With nobody in the water the two worlds are one: the giving way has no cause.
    expect(broken.passTicks).toBe(built.passTicks);

    const until = built.passTicks + Math.round(OWN.afterS / real.tickSeconds);
    const rows = built.starts.map(({ wait, state }, i) => {
      const walked = walk(state, until - wait);
      return { wait, built: walked.seen, broken: replay(never, (broken.starts[i] as { state: WorldState }).state, walked.inputs), ticks: walked.inputs.length };
    });
    for (const row of rows) {
      const name = `started after ${row.wait} ticks`;
      expect(row.ticks, name).toBeGreaterThan(0);
      // As built: no shown alligator meets him.
      expect(row.built.met, name).toEqual([]);
      // It stops nobody: with or without the giving way he goes the same way, tick for tick.
      expect(row.broken.feet, name).toEqual(row.built.feet);
      expect(row.broken.gaveTicks, name).toBe(0);
    }
    // The path is no empty one: he came into the water.
    expect(rows.filter((row) => row.built.wet).length).toBeGreaterThan(0);
    // It did give way as built, and it was shown and measured: the starts are no empty guard.
    expect(rows.filter((row) => row.built.gaveTicks > 0).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.built.leastM !== null).length).toBeGreaterThan(0);
    // Red on the broken copy: an alligator that gives way to no one goes through him at one start at the least,
    // and at every start it comes no farther from him than the one that gives way.
    expect(rows.filter((row) => row.broken.met.length > 0).length).toBeGreaterThan(0);
    for (const row of rows) if (row.built.leastM !== null && row.broken.leastM !== null) expect(row.broken.leastM, `started after ${row.wait} ticks`).toBeLessThanOrEqual(row.built.leastM + 1e-9);
  }, OWN.caseMs);
});
