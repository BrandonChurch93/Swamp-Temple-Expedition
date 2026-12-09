// The hold under a low roof (./state.ts, sunkOf; the fault sideroom-1 of kit/FAULTS.md; the lead's rulings of
// Dec 9, 2026, 12:23 AM and 12:43 AM MT): no head stands in the stone of a roof. Under a ceiling of
// world/layout.json the walk lays the head and both hands lower, by place and never by time, and names the amount
// in the state (WalkerPart.sunkM), left out where it is none. A roof stops nobody: the moving never reads the list.
//
// The heads of 1.45, 1.65, 1.85 and 1.95 m, the 0.05 m a tick and the 0.10 m are the ruling's own numbers, in
// words; every place is read from the layout and the ground by code.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { Ceiling, Shape, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { bottomOf, gapTo, inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { SUNK_LEAST_M, floorAt, makeState, makeWorld, stepState, stillInputs, sunkOf } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';
import { walkShape } from '../scenes/logrun/blockout.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, gatherSystems());
const config = sources.config;
const marginM = config.walk.build.lowRoofMarginM;
const roomM = config.engine.cameraNearM;

/** The layout's ceilings that stand still, as the walk reads a solid of the layout: the list the ground is held to. */
const ofLayout: Ceiling[] = sources.layout.areas.flatMap((a) => a.solids.filter((s) => s.kind === 'ceiling' && !s.moves).map((s) => ({ id: `${a.unit ?? a.name}: ${s.name}`, shape: walkShape(s) as Shape })));
/** The world with the layout's ceilings as its list, whatever the ground hands in: the rule is tried on these. */
const roofed: World = { ...world, ground: { ...world.ground, ceilings: ofLayout } };
/** The same world with no list: what the walk made before the hold. */
const bare: World = { ...world, ground: (({ ceilings: _none, ...rest }) => rest)(world.ground) };

const roofOf = (unit: string, name: string): Ceiling => {
  const found = ofLayout.filter((c) => c.id === `${unit}: ${name}`);
  if (found.length !== 1) throw new Error(`The layout has not one still ceiling "${name}" in ${unit}.`);
  return found[0];
};
const floorOf = (id: string): Shape => {
  const found = world.ground.floors.filter((f) => f.id === id);
  if (found.length !== 1) throw new Error(`The ground has not one floor "${id}".`);
  return found[0].shape;
};
const STEP_M = 0.05;
/** How far the plan of a shape reaches from its centre at most. */
const reachOf = (s: Shape): number => (s.kind === 'box' ? Math.hypot(s.size[0], s.size[2]) / 2 : s.radiusM);
/**
 * The point of a floor's own top that lies nearest a roof's plan (inside it where the two overlap), on a lattice
 * laid about the roof; and how far outside the plan it lies. Null where the floor has no point within the margin.
 */
function nearest(floor: Shape, roof: Shape): { x: number; z: number; outM: number } | null {
  const top = topOf(floor);
  const r = reachOf(roof) + marginM;
  if (Math.hypot(floor.centre[0] - roof.centre[0], floor.centre[2] - roof.centre[2]) > r + reachOf(floor)) return null;
  let best: { x: number; z: number; outM: number } | null = null;
  for (let x = roof.centre[0] - r; x <= roof.centre[0] + r; x += STEP_M) for (let z = roof.centre[2] - r; z <= roof.centre[2] + r; z += STEP_M) {
    if (!inside(floor, x, z) || floorAt(world.ground, x, z) !== top) continue;
    const outM = gapTo(roof, x, z);
    if (outM >= marginM) continue;
    if (!best || outM < best.outM) best = { x, z, outM };
  }
  return best;
}
/** The same, of a floor that must have such a point. */
function nearestOf(floor: Shape, roof: Shape): { x: number; z: number; outM: number } {
  const at = nearest(floor, roof);
  if (!at) throw new Error('The floor has no point of its own top within the margin of the roof.');
  return at;
}
/**
 * The walker of a unit's preset, stood upright on a point of the ground, after one still tick with a head of a
 * height (and, in a headset, leant by so much in x and z). The state he starts from is the one a world with no list
 * makes, whichever world steps him: so two worlds are held against each other from the same state.
 */
function stoodAt(w: World, unit: string, x: number, z: number, headM: number, lean: readonly [number, number] = [0, 0]): WorldState {
  const y = floorAt(w.ground, x, z);
  if (y === null) throw new Error(`No floor at ${x}, ${z}.`);
  const at = makeState(bare, config.seed, unit);
  const still = stillInputs(w);
  const lay = (pose: { p: Vec3; q: typeof still.head.q }, rise: number): typeof pose => ({ p: [x + pose.p[0], y + rise, z + pose.p[2]], q: pose.q });
  const here: WorldState = { ...at, walker: { ...at.walker, rig: { p: [x, y, z], yawDeg: 0 }, feet: [x, y, z], head: lay({ p: [0, 0, 0], q: still.head.q }, headM), hands: { main: lay(still.hands.main, still.hands.main.p[1]), other: lay(still.hands.other, still.hands.other.p[1]) } } };
  const inputs: TickInputs = { ...still, head: { p: [lean[0], headM, lean[1]], q: still.head.q } };
  return stepState(w, here, inputs).state;
}

const SIDE = roofOf('sideroom', 'Side passage roof');
const HEART = roofOf('heart', 'Passage roof');
/** A head lowered: half the height of the head that just fits under the side passage's roof on its landing. */
const LOW_M = (bottomOf(SIDE.shape) - roomM - topOf(floorOf('Side passage landing'))) / 2;

describe('the hold under a low roof', () => {
  it('the ground holds the layout\'s ceilings, each once, and no ceiling is a solid of the ground', () => {
    expect(ofLayout.length).toBeGreaterThan(0);
    const key = (s: Shape): string => JSON.stringify(s);
    expect((world.ground.ceilings ?? []).map((c) => key(c.shape)).sort()).toEqual(ofLayout.map((c) => key(c.shape)).sort());
    expect(new Set((world.ground.ceilings ?? []).map((c) => c.id)).size).toBe(ofLayout.length);
    const solids = new Set(world.ground.solids.map((s) => key(s.shape)));
    expect(ofLayout.filter((c) => solids.has(key(c.shape)))).toEqual([]);
  });

  it('a roof stops nobody: with the list and without it he walks the same way, tick for tick, upright and with his head lowered', () => {
    for (const headM of [config.walk.eyeHeightM, LOW_M]) {
      let a = makeState(roofed, config.seed, 'sideroom');
      let b = makeState(bare, config.seed, 'sideroom');
      let held = 0;
      let was: number | null = null;
      let wasY = a.walker.rig.p[1];
      for (let n = 0; n < 4 * config.clock.tickHz; n += 1) {
        const still = stillInputs(world);
        const inputs: TickInputs = { ...still, head: { p: [0, headM, 0], q: still.head.q }, move: { forward: n % 120 < 60 ? 1 : -1, right: n % 90 < 45 ? 0.3 : -0.3, run: n % 2 === 0 }, turnDeg: n % 40 === 0 ? 30 : 0 };
        a = stepState(roofed, a, inputs).state;
        b = stepState(bare, b, inputs).state;
        expect(a.walker.rig, `tick ${n}`).toEqual(b.walker.rig);
        expect(a.walker.feet, `tick ${n}`).toEqual(b.walker.feet);
        expect(a.walker.gait).toBe(b.walker.gait);
        if (a.walker.sunkM !== undefined) held += 1;
        // What the hold changes is the height of the head and of both hands, by the one amount, and nothing else of him.
        const sunk = a.walker.sunkM ?? 0;
        // On one floor no tick of this walk moves the eyes by more than the 0.05 m, at a walk and at a run.
        if (was !== null && a.walker.rig.p[1] === wasY) expect(Math.abs(sunk - was), `tick ${n}`).toBeLessThanOrEqual(0.05);
        was = sunk;
        wasY = a.walker.rig.p[1];
        expect(a.walker.head.p[1]).toBeCloseTo(b.walker.head.p[1] - sunk, 12);
        expect(a.walker.hands.main.p[1]).toBeCloseTo(b.walker.hands.main.p[1] - sunk, 12);
        expect(a.walker.hands.other.p[1]).toBeCloseTo(b.walker.hands.other.p[1] - sunk, 12);
        expect([a.walker.head.p[0], a.walker.head.p[2], a.walker.head.q]).toEqual([b.walker.head.p[0], b.walker.head.p[2], b.walker.head.q]);
      }
      // The upright head was held on the way; the lowered one never: a head that is low enough already is not touched.
      if (headM === config.walk.eyeHeightM) expect(held).toBeGreaterThan(0);
      else expect(held).toBe(0);
    }
  });

  it('no head stands in the stone: under every roof of the list the held head stands the eye\'s room under the underside, and the rig stays his point on the floor', () => {
    const at = nearestOf(floorOf('Side passage landing'), SIDE.shape);
    expect(at.outM).toBe(0);
    for (const headM of [1.65, 1.85]) {
      const w = stoodAt(roofed, 'sideroom', at.x, at.z, headM).walker;
      const plain = stoodAt(bare, 'sideroom', at.x, at.z, headM).walker;
      expect(w.sunkM).toBeCloseTo(plain.head.p[1] - bottomOf(SIDE.shape) + roomM, 12);
      expect(w.head.p[1]).toBeCloseTo(bottomOf(SIDE.shape) - roomM, 12);
      expect(w.rig).toEqual(plain.rig);
      expect(w.feet).toEqual(plain.feet);
      expect(plain.sunkM).toBeUndefined();
    }
    // The preset of the side room stands him under that roof: his eyes are held under it there too.
    const preset = makeState(roofed, config.seed, 'sideroom').walker;
    expect(preset.head.p[1]).toBeLessThanOrEqual(bottomOf(SIDE.shape) - roomM + 1e-12);
    expect(preset.sunkM).toBeGreaterThan(0);
  });

  it('an amount that is nothing by the numbers is none in the state: at each edge the field is left out and the state is the bytes it was', () => {
    const edges: [string, string, Ceiling, string, number][] = [
      ['heart', 'Chamber paving', HEART, 'the heart\'s Passage', 1.85],
      ['sideroom', 'Side passage step up 4', SIDE, 'step up 4', 1.85],
      ['sideroom', 'Side passage step up 5', SIDE, 'step up 5', 1.65],
      ['sideroom', 'Side passage landing', SIDE, 'the landing', 1.45],
      ['sideroom', 'Side passage step up 6', SIDE, 'step up 6', 1.45],
      ['sideroom', 'Cell floor', SIDE, 'the Cell floor', 1.45],
    ];
    for (const [unit, floor, roof, name, headM] of edges) {
      const at = nearestOf(floorOf(floor), roof.shape);
      expect(at.outM, name).toBeLessThan(marginM);
      // By the sum the head stands exactly the eye's room under the underside: what is left is the last bits alone.
      const sum = topOf(floorOf(floor)) + headM - bottomOf(roof.shape) + roomM;
      expect(Math.abs(sum), name).toBeLessThan(SUNK_LEAST_M / 1000);
      expect(sunkOf(roofed, [at.x, topOf(floorOf(floor)) + headM, at.z], topOf(floorOf(floor))), name).toBe(0);
      const held = stoodAt(roofed, unit, at.x, at.z, headM);
      expect('sunkM' in held.walker, name).toBe(false);
      expect(JSON.stringify(held), name).toBe(JSON.stringify(stoodAt(bare, unit, at.x, at.z, headM)));
    }
    // Just over the least amount it is named, just under it not: the least amount is the only step, and it is that small.
    const at = nearestOf(floorOf('Side passage landing'), SIDE.shape);
    const top = topOf(floorOf('Side passage landing'));
    const under = bottomOf(SIDE.shape);
    expect(sunkOf(roofed, [at.x, under - roomM + SUNK_LEAST_M * 1.5, at.z], top)).toBeCloseTo(SUNK_LEAST_M * 1.5, 12);
    expect(sunkOf(roofed, [at.x, under - roomM + SUNK_LEAST_M * 0.5, at.z], top)).toBe(0);
  });

  it('one rule under every roof: a head of 1.95 m in the heart\'s Passage is held by the 0.10 m it is over, and by no more', () => {
    const at = nearestOf(floorOf('Chamber paving'), HEART.shape);
    expect(at.outM).toBe(0);
    const w = stoodAt(roofed, 'heart', at.x, at.z, 1.95).walker;
    expect(w.sunkM).toBeCloseTo(0.10, 9);
    expect(w.head.p[1]).toBeCloseTo(bottomOf(HEART.shape) - roomM, 12);
  });

  it('by place, not by time: whole under the roof\'s plan, sloping to nothing over the margin, read at the head\'s place and not at the rig\'s', () => {
    // The roof's west edge, by the layout, and a line of the cell's floor that crosses it: the strip of the cell's
    // floor between the raised slab and the cell's north side, which lies inside the roof's reach in z.
    const cell = floorOf('Cell floor') as Shape & { size: Vec3 };
    const slab = floorOf('Raised slab') as Shape & { size: Vec3 };
    const roof = SIDE.shape as Shape & { size: Vec3 };
    const edgeX = roof.centre[0] - roof.size[0] / 2;
    const z = (slab.centre[2] + slab.size[2] / 2 + cell.centre[2] + cell.size[2] / 2) / 2;
    const top = topOf(cell);
    for (const out of [0, 0.5, 0.8, 0.9, 1, 1.6]) expect(floorAt(world.ground, edgeX - marginM * out, z), `${out}`).toBeCloseTo(top, 9);
    expect(gapTo(roof, edgeX - marginM / 2, z)).toBeCloseTo(marginM / 2, 12);
    const headY = top + 1.85;
    const whole = headY - bottomOf(roof) + roomM;
    expect(whole).toBeGreaterThan(0.05);
    expect(sunkOf(roofed, [edgeX + 0.1, headY, z], top)).toBeCloseTo(whole, 12);
    expect(sunkOf(roofed, [edgeX, headY, z], top)).toBeCloseTo(whole, 12);
    expect(sunkOf(roofed, [edgeX - marginM / 2, headY, z], top)).toBeCloseTo(whole / 2, 12);
    expect(sunkOf(roofed, [edgeX - marginM * 0.9, headY, z], top)).toBeCloseTo(whole * 0.1, 12);
    expect(sunkOf(roofed, [edgeX - marginM, headY, z], top)).toBe(0);
    expect(sunkOf(roofed, [edgeX - marginM - 1, headY, z], top)).toBe(0);
    // The same place and the same head a second later: the same amount. Nothing of it is eased in time.
    const one = stoodAt(roofed, 'sideroom', edgeX - marginM / 2, z, 1.85);
    expect(one.walker.sunkM).toBeCloseTo(whole / 2, 12);
    expect(one.walker.head.p[1]).toBeCloseTo(headY - whole / 2, 12);
    let later = one;
    for (let n = 0; n < config.clock.tickHz; n += 1) later = stepState(roofed, later, { ...stillInputs(roofed), head: { p: [0, 1.85, 0], q: stillInputs(roofed).head.q } }).state;
    expect(later.walker.sunkM).toBe(one.walker.sunkM);
    expect(later.walker.head.p).toEqual(one.walker.head.p);
    // A wearer who leans: his rig stays, his head goes nearer the roof or further from it, and the amount is the one
    // of the head's place, not the one of the rig's.
    // On the raised slab, on the passage's own middle line, clear of both jambs.
    const rigX = edgeX - marginM * 0.6;
    const zLean = roof.centre[2];
    for (const dx of [-0.2, 0, 0.2]) expect(floorAt(world.ground, rigX + dx, zLean)).toBe(topOf(slab));
    const amounts: number[] = [];
    for (const lean of [[0.2, 0], [-0.2, 0]] as const) {
      const leant = stoodAt(roofed, 'sideroom', rigX, zLean, 1.85, lean).walker;
      const plain = stoodAt(bare, 'sideroom', rigX, zLean, 1.85, lean).walker;
      expect(leant.rig).toEqual(plain.rig);
      expect(leant.rig.p[0]).toBeCloseTo(rigX, 12);
      expect(Math.abs(plain.head.p[0] - rigX)).toBeCloseTo(0.2, 12);
      const here = sunkOf(roofed, plain.head.p, plain.rig.p[1]);
      const atRig = sunkOf(roofed, [plain.rig.p[0], plain.head.p[1], plain.rig.p[2]], plain.rig.p[1]);
      expect(leant.sunkM ?? 0).toBeCloseTo(here, 12);
      expect(Math.abs(here - atRig)).toBeGreaterThan(0.05);
      expect(leant.head.p[1]).toBeCloseTo(plain.head.p[1] - here, 12);
      amounts.push(here);
    }
    expect(amounts[0]).toBeGreaterThan(amounts[1] + 0.1);
  });

  it('no tick moves the eyes over 0.05 m at the walk\'s top speed for a head of 1.85 m, beside any roof of the list', () => {
    const perTickM = Math.max(config.walk.walkSpeedMps, config.walk.runSpeedMps) / config.clock.tickHz;
    // By the sum, for every floor that has a point within the margin of a roof over it: the whole amount over the margin, a tick's way long.
    let worst = 0;
    let pairs = 0;
    for (const c of ofLayout) for (const f of world.ground.floors) {
      const top = topOf(f.shape);
      const under = bottomOf(c.shape);
      if (!(under > top)) continue;
      const whole = top + 1.85 - under + roomM;
      if (whole < SUNK_LEAST_M) continue;
      if (!nearest(f.shape, c.shape)) continue;
      pairs += 1;
      worst = Math.max(worst, (whole * perTickM) / marginM);
    }
    expect(pairs).toBeGreaterThan(0);
    expect(worst).toBeGreaterThan(0.04);
    expect(worst).toBeLessThanOrEqual(0.05);
    // And by place, along the highest floor beside the side passage's roof (the raised slab): places a tick's way apart
    // at the top speed, straight toward the roof's edge and under it, never differ by more in the height of the eyes.
    const slab = floorOf('Raised slab') as Shape & { size: Vec3 };
    const roof = SIDE.shape as Shape & { size: Vec3 };
    const edgeX = roof.centre[0] - roof.size[0] / 2;
    const z = slab.centre[2];
    let most = 0;
    let before: number | null = null;
    let ends: number[] = [];
    for (let x = edgeX - marginM - 2 * perTickM; x <= slab.centre[0] + slab.size[0] / 2 - 1e-9; x += perTickM) {
      expect(floorAt(world.ground, x, z)).toBe(topOf(slab));
      const eyes = stoodAt(roofed, 'sideroom', x, z, 1.85).walker.head.p[1];
      if (before !== null) most = Math.max(most, Math.abs(eyes - before));
      before = eyes;
      ends = [ends[0] ?? eyes, eyes];
    }
    expect(ends[0]).toBeCloseTo(topOf(slab) + 1.85, 12);
    expect(ends[1]).toBeCloseTo(bottomOf(roof) - roomM, 12);
    expect(most).toBeGreaterThan(0.04);
    expect(most).toBeLessThanOrEqual(0.05);
  });
});
