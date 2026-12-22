// The cues the walk gives of itself (./steps.ts; the lead's rulings of Dec 4, 2026, 5:00 AM MT): one step cue for
// every walk.stepLengthM of ground the walker covers, of the row the surface under him picks, and one cue each
// time his head goes under a water and each time it comes up. These tests step the ticks themselves on a ground
// of the test's own: a flat floor that names a ground kind or none, and water that stands on it or that a system
// raises and lowers. The last test lists every floor of the site that names no kind yet.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { GroundKind, Moving, System, TickEvent, Vec3, World } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import type { WalkSources } from './sources.ts';
import { makeState, makeWorld, movingOf, presetPlace, setBackPresets, stepState, stillInputs } from './state.ts';
import { GROUND_KINDS, HEAD_CUES, HEAD_VERBS, STEP_VERB, SURFACES, headUnder, surfaceOf } from './steps.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS, flatFloor } from './testworld.ts';
import { inside, topOf } from './geometry.ts';
import { floorAt } from './state.ts';
import { floorUnder, stepOf } from './steps.ts';
import { speedInWaterMps } from './timing.ts';
import { awayFrom, moveToward, REACHED_M } from './drive.ts';
import { buildOf } from '../scenes/area.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
/** The test's own sizes: the floor's side in metres, and the seconds a walker of a test keeps going. */
const SIDE_M = 400;
const GOES_SECONDS = 6;
const full = cfg.walk.build.wadeFullDepthM;
const band = cfg.walk.headUnderBandM;

/** The id of a cue of the sound list, by its name there. */
const cue = (name: string): string => sources.cues.find((c) => c.name === name)!.id;
const cueOf = (surface: (typeof SURFACES)[number]['id']): string => cue(SURFACES.find((s) => s.id === surface)!.cue);
type Cue = Extract<TickEvent, { kind: 'cue' }>;

/** A world of one flat floor that names `ground`, with water `depthM` deep standing on it (none at 0), or water of a height a tick gives. */
function worldOf(from: WalkSources, ground: GroundKind | undefined, depthM: number | ((tick: number) => number)): World {
  const water = (deep: number) => (deep > 0 ? [{ id: 'test water', shape: { kind: 'box' as const, centre: [base.p[0], base.p[1] + deep / 2, base.p[2]] as Vec3, size: [SIDE_M, deep, SIDE_M] as Vec3, turnYDeg: 0 } }] : []);
  const site: System<{ idle: true }> = {
    name: 'site',
    ground: () => {
      const g = flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M);
      return { ...g, floors: g.floors.map((f) => (ground === undefined ? f : { ...f, ground })), waters: typeof depthM === 'number' ? water(depthM) : [] };
    },
    make: () => ({ idle: true }),
    step: (slot) => slot,
    moving: (_slot, tick): Moving => ({ shapes: [], floors: [], waters: typeof depthM === 'number' ? [] : water(depthM(tick)) }),
  };
  return makeWorld(from, [site]);
}

/** A walker who keeps going forward: the cues of every tick, and the ground his feet covered by the end of each. */
function goes(world: World, ticks: number, run = false): { cues: { tick: number; e: Cue; feet: readonly number[] }[]; wayM: number[]; trodM: number[] } {
  const still = stillInputs(world);
  let state = makeState(world, cfg.seed, PRESET);
  const out = { cues: [] as { tick: number; e: Cue; feet: readonly number[] }[], wayM: [] as number[], trodM: [] as number[] };
  let way = 0;
  for (let t = 0; t < ticks; t += 1) {
    const stepped = stepState(world, state, { ...still, move: { forward: 1, right: 0, run } });
    way += Math.hypot(stepped.state.walker.feet[0] - state.walker.feet[0], stepped.state.walker.feet[2] - state.walker.feet[2]);
    out.wayM.push(way);
    out.trodM.push(stepped.state.walker.trodM ?? 0);
    for (const e of stepped.events) if (e.kind === 'cue') out.cues.push({ tick: t, e, feet: stepped.state.walker.feet });
    state = stepped.state;
  }
  return out;
}
const stepRow = (world: World): string => world.table.free.find((f) => f.verb === STEP_VERB)!.id;
const steps = (world: World, g: ReturnType<typeof goes>) => g.cues.filter((c) => c.e.from === stepRow(world));

describe('the steps of the walker: one cue for every step length of ground he covers', () => {
  const ticks = GOES_SECONDS * hz;

  for (const run of [false, true]) {
    it(`${run ? 'running' : 'walking'}: a cue falls each time the ground covered reaches walk.stepLengthM, from the place of his feet at that tick`, () => {
      const world = worldOf(sources, 'stone', 0);
      const g = goes(world, ticks, run);
      const fell = steps(world, g);
      const speed = run ? cfg.walk.runSpeedMps : cfg.walk.walkSpeedMps;
      expect(g.wayM[ticks - 1]).toBeCloseTo(speed * GOES_SECONDS, 6);
      // As many steps as whole step lengths in the way he went; what is over is held for the next.
      expect(fell.length).toBe(Math.floor(g.wayM[ticks - 1] / cfg.walk.stepLengthM + 1e-9));
      expect(fell.length).toBeGreaterThan(3);
      fell.forEach((c, i) => {
        // The step of number i + 1 falls in the first tick whose way has reached i + 1 step lengths.
        expect(g.wayM[c.tick] + 1e-9, `step ${i}`).toBeGreaterThanOrEqual((i + 1) * cfg.walk.stepLengthM);
        expect(c.tick === 0 ? 0 : g.wayM[c.tick - 1], `step ${i}`).toBeLessThan((i + 1) * cfg.walk.stepLengthM + 1e-9);
        expect(c.e.p, `step ${i}`).toEqual([c.feet[0], c.feet[1], c.feet[2]]);
      });
      for (let t = 0; t < ticks; t += 1) expect(g.trodM[t], `tick ${t}`).toBeLessThan(cfg.walk.stepLengthM);
    });
  }

  it('a walker who stands gives no step cue, and a turn of the head covers no ground', () => {
    const world = worldOf(sources, 'stone', 0);
    const still = stillInputs(world);
    let state = makeState(world, cfg.seed, PRESET);
    for (let t = 0; t < hz; t += 1) {
      const stepped = stepState(world, state, { ...still, turnDeg: 1 });
      expect(stepped.events.filter((e) => e.kind === 'cue' && e.from === stepRow(world))).toEqual([]);
      expect(stepped.state.walker.trodM).toBeUndefined();
      state = stepped.state;
    }
  });

  it('the count follows the config: with a step twice as long half as many fall (a broken copy of the site)', () => {
    const twice: WalkSources = { ...sources, config: { ...cfg, walk: { ...cfg.walk, stepLengthM: 2 * cfg.walk.stepLengthM } } };
    const world = worldOf(sources, 'stone', 0);
    const long = worldOf(twice, 'stone', 0);
    const a = steps(world, goes(world, ticks)).length;
    const b = steps(long, goes(long, ticks)).length;
    expect(b).toBe(Math.floor(a / 2));
    expect(b).toBeLessThan(a);
  });
});

describe('the surface under the walker picks the row of his step', () => {
  const ticks = 2 * hz;
  const only = (world: World, run = false): string[] => [...new Set(steps(world, goes(world, ticks, run)).map((c) => c.e.cue))];

  it('the kinds a floor can name are the surfaces of the row that a floor\'s own stuff picks, each with a cue of the sound list', () => {
    expect(GROUND_KINDS.length).toBeGreaterThan(0);
    expect(new Set(SURFACES.map((s) => cue(s.cue))).size).toBe(SURFACES.length);
    const row = worldOf(sources, undefined, 0).table.free.find((f) => f.verb === STEP_VERB)!;
    expect((row.meets ?? []).map((m) => m.cue)).toEqual(SURFACES.map((s) => cue(s.cue)));
    expect(row.cues).toEqual([]);
    expect(row.holds).toBe('every state');
  });

  for (const kind of GROUND_KINDS) {
    it(`on dry ground of the kind "${kind}" every step is of that kind's own row`, () => {
      expect(only(worldOf(sources, kind, 0))).toEqual([cueOf(kind)]);
    });
  }

  it('a floor that names no kind has no step cue, though his steps are counted on it', () => {
    const world = worldOf(sources, undefined, 0);
    const g = goes(world, ticks);
    expect(steps(world, g)).toEqual([]);
    expect(Math.max(...g.trodM)).toBeGreaterThan(0);
    expect(Math.max(...g.trodM)).toBeLessThan(cfg.walk.stepLengthM);
  });

  it('water as deep as walk.build.wadeFullDepthM or deeper is waded, whatever the floor names or does not', () => {
    for (const kind of [undefined, ...GROUND_KINDS]) {
      expect(only(worldOf(sources, kind, full)), String(kind)).toEqual([cueOf('wading')]);
      expect(only(worldOf(sources, kind, 3 * full)), String(kind)).toEqual([cueOf('wading')]);
    }
  });

  it('shallower water is a skin on stone, and leaves every other kind its own row; with no kind there is still no cue', () => {
    const skin = full / 2;
    for (const kind of GROUND_KINDS) {
      const stone = kind === 'stone' || kind === 'litter';
      expect(only(worldOf(sources, kind, skin)), kind).toEqual([stone ? cueOf('skin of water') : cueOf(kind)]);
    }
    expect(only(worldOf(sources, undefined, skin))).toEqual([]);
  });

  it('the two rows of the escape are picked in a state of the escape alone: wading fast, and running on wet stone', () => {
    const world = worldOf(sources, 'stone', 0);
    const areas = world.table.areas;
    const escape = areas[areas.length - 1].states[0].id;
    const before = areas[0].states[0].id;
    expect(surfaceOf(world, { ground: 'stone', depthM: full, gait: 'wade', at: escape })).toBe('wading fast');
    expect(surfaceOf(world, { ground: undefined, depthM: full, gait: 'wade', at: escape })).toBe('wading fast');
    expect(surfaceOf(world, { ground: 'stone', depthM: full, gait: 'wade', at: before })).toBe('wading');
    expect(surfaceOf(world, { ground: 'stone', depthM: 0, gait: 'run', at: escape })).toBe('running');
    expect(surfaceOf(world, { ground: 'stone', depthM: 0, gait: 'walk', at: escape })).toBe('stone');
    expect(surfaceOf(world, { ground: 'stone', depthM: 0, gait: 'run', at: before })).toBe('stone');
    expect(surfaceOf(world, { ground: 'litter', depthM: 0, gait: 'run', at: escape })).toBe('litter');
    expect(surfaceOf(world, { ground: 'stone', depthM: full / 2, gait: 'run', at: escape })).toBe('skin of water');
    // Running outside the escape, stepped: the kind's own row.
    expect(only(world, true)).toEqual([cueOf('stone')]);
  });
});

describe('the head against the water: one cue as it goes under, one as it comes up', () => {
  const eyes = cfg.walk.eyeHeightM;
  /** The cues of the head over the ticks of a water whose height a tick gives, for a walker who stands: each with the tick of the state it ends in. */
  function head(from: WalkSources, heightAt: (tick: number) => number, ticks: number): { tick: number; cue: string; from: string; p: Cue['p']; eyesYM: number }[] {
    const world = worldOf(from, 'stone', heightAt);
    const rows = [world.table.free.find((f) => f.verb === HEAD_VERBS.under)!.id, world.table.free.find((f) => f.verb === HEAD_VERBS.up)!.id];
    const still = stillInputs(world);
    let state = makeState(world, from.config.seed, PRESET);
    const out: ReturnType<typeof head> = [];
    for (let t = 0; t < ticks; t += 1) {
      const stepped = stepState(world, state, still);
      for (const e of stepped.events) if (e.kind === 'cue' && rows.includes(e.from)) out.push({ tick: stepped.state.tick, cue: e.cue, from: e.from, p: e.p, eyesYM: stepped.state.walker.head.p[1] });
      // What the state holds is what the one test tells, but for the band on the way up.
      if (headUnder({ eyesYM: stepped.state.walker.head.p[1], waterYM: stepped.state.walker.waterYM })) expect(stepped.state.walker.headUnder, `tick ${t}`).toBe(true);
      state = stepped.state;
    }
    return out;
  }
  const names = (h: ReturnType<typeof head>): string[] => h.map((c) => c.cue);

  it('the band is a length of the config, and the two rows hold in every state', () => {
    expect(band).toBeGreaterThan(0);
    const t = worldOf(sources, 'stone', 0).table;
    for (const verb of [HEAD_VERBS.under, HEAD_VERBS.up]) expect(t.free.find((f) => f.verb === verb)!.holds).toBe('every state');
  });

  it('water that rises over his eyes and falls again gives the pair once, each from the place of his head', () => {
    const up = 2 * hz;
    const top = eyes + 4 * band;
    // Up to the top in `up` ticks, a second there, and down again.
    const heightAt = (tick: number): number => Math.max(0, tick <= up ? (top * tick) / up : tick <= up + hz ? top : top - (top * (tick - up - hz)) / up);
    const h = head(sources, heightAt, 2 * up + 2 * hz);
    expect(names(h)).toEqual([cue(HEAD_CUES.under), cue(HEAD_CUES.up)]);
    // Under: the first tick whose water stands over his eyes. Up: the first whose water has fallen the band under them.
    expect(heightAt(h[0].tick)).toBeGreaterThan(eyes);
    expect(heightAt(h[0].tick - 1)).toBeLessThanOrEqual(eyes);
    expect(heightAt(h[1].tick)).toBeLessThanOrEqual(eyes - band + 1e-9);
    expect(heightAt(h[1].tick - 1)).toBeGreaterThan(eyes - band - 1e-9);
    for (const c of h) expect(c.p?.[1]).toBeCloseTo(c.eyesYM, 9);
  });

  it('water that hovers at his eyes gives one cue and no chatter; without the band it gives a pair at every ripple (a broken copy)', () => {
    // A ripple of half the band, up and down about his eyes, six times a second, after the water has come up to them.
    const ripple = (tick: number): number => eyes + (band / 2) * (Math.floor(tick / (hz / 12)) % 2 === 0 ? 1 : -1);
    const ticks = 3 * hz;
    expect(names(head(sources, ripple, ticks))).toEqual([cue(HEAD_CUES.under)]);
    const none: WalkSources = { ...sources, config: { ...cfg, walk: { ...cfg.walk, headUnderBandM: 0 } } };
    const chatter = names(head(none, ripple, ticks));
    expect(chatter.length).toBeGreaterThan(10);
    expect(chatter.filter((c) => c === cue(HEAD_CUES.up)).length).toBeGreaterThan(4);
  });

  it('water that is gone from over his head in one tick gives the cue of coming up', () => {
    const h = head(sources, (tick) => (tick >= hz && tick < 2 * hz ? eyes + band : 0), 3 * hz);
    expect(h.map((c) => [c.tick, c.cue])).toEqual([[hz, cue(HEAD_CUES.under)], [2 * hz, cue(HEAD_CUES.up)]]);
  });
});

describe('a set-back and the walk\'s own cues', () => {
  it('the tick of a set-back gives no step cue and no cue of the head, and both begin anew from the point: put back under water, his head goes under again the tick after', () => {
    const deep = cfg.walk.eyeHeightM + 2 * band;
    for (const depthM of [0, deep]) {
      // The test's own system: a floor of stone at a set-back point, dry or under water over his eyes, and the set-back when the other hand closes.
      // The ground lies at the point itself, so that he is put back onto it, and under its water where it has water.
      const { name: preset, row } = setBackPresets(worldOf(sources, 'stone', 0))[0];
      const at = { p: row.point };
      const asker: System<{ idle: true }> = {
        name: 'site',
        ground: () => {
          const g = flatFloor({ x: at.p[0], y: at.p[1], z: at.p[2] }, SIDE_M);
          const waters = depthM > 0 ? [{ id: 'test water', shape: { kind: 'box' as const, centre: [at.p[0], at.p[1] + depthM / 2, at.p[2]] as Vec3, size: [SIDE_M, depthM, SIDE_M] as Vec3, turnYDeg: 0 } }] : [];
          return { ...g, floors: g.floors.map((f) => ({ ...f, ground: 'stone' as const })), waters };
        },
        make: () => ({ idle: true }),
        step(slot, tick) { if (tick.gripped.other) tick.setBack('the test'); return slot; },
      };
      const world = makeWorld(sources, [asker]);
      const still = stillInputs(world);
      const own = [stepRow(world), world.table.free.find((f) => f.verb === HEAD_VERBS.under)!.id, world.table.free.find((f) => f.verb === HEAD_VERBS.up)!.id];
      let state = makeState(world, cfg.seed, preset);
      const given: string[] = [];
      // A few ticks on: not yet a step, and under the water his head has gone under.
      for (let t = 0; t < 6; t += 1) {
        const stepped = stepState(world, state, { ...still, move: { forward: 1, right: 0, run: false } });
        for (const e of stepped.events) if (e.kind === 'cue' && own.includes(e.from)) given.push(e.cue);
        state = stepped.state;
      }
      expect(state.walker.trodM, String(depthM)).toBeGreaterThan(0);
      expect(state.walker.trodM, String(depthM)).toBeLessThan(cfg.walk.stepLengthM);
      expect(state.walker.headUnder, String(depthM)).toBe(depthM > 0 ? true : undefined);
      expect(given, String(depthM)).toEqual(depthM > 0 ? [cue(HEAD_CUES.under)] : []);
      const back = stepState(world, state, { ...still, grip: { main: false, other: true } });
      expect(back.events.some((e) => e.kind === 'setBack'), String(depthM)).toBe(true);
      expect(back.events.filter((e) => e.kind === 'cue' && own.includes(e.from)), String(depthM)).toEqual([]);
      expect(back.state.walker.trodM, String(depthM)).toBeUndefined();
      expect(back.state.walker.headUnder, String(depthM)).toBeUndefined();
      // Put back under water, his head goes under again in the next tick, and its cue falls once; put back on dry ground, none does.
      const next = stepState(world, back.state, still);
      const heard = next.events.flatMap((e) => (e.kind === 'cue' && own.includes(e.from) ? [e.cue] : []));
      expect(heard, String(depthM)).toEqual(depthM > 0 ? [cue(HEAD_CUES.under)] : []);
      expect(next.state.walker.headUnder, String(depthM)).toBe(depthM > 0 ? true : undefined);
      const after = stepState(world, next.state, still);
      expect(after.events.filter((e) => e.kind === 'cue' && own.includes(e.from)), String(depthM)).toEqual([]);
    }
  });
});

describe('the floors of the site and their ground kinds', () => {
  it('the first submerged tread of each flight gives full wading speed and a wading cue, in both directions', () => {
    const world = makeWorld(sources, gatherSystems());
    const { floors, waters } = world.ground;
    const areas = world.table.areas;
    const before = areas[0].states[0].id;
    const escape = areas[areas.length - 1].states[0].id;
    // Centres of the four treads in world/layout.json. Use the built tops, not a literal 0.2 for the depth.
    for (const [x, z] of [[0, 22.275], [0, -30.55], [-3.95, -36.7], [0, -40.55]]) {
      const y = floorAt(world.ground, x, z)!;
      const floor = floorUnder(floors, x, z, y, 1e-9)!;
      const surface = Math.max(...waters.filter((w) => inside(w.shape, x, z)).map((w) => topOf(w.shape)));
      const depthM = surface - y;
      expect(y).toBeCloseTo(-1.4, 12);
      expect(depthM).toBeCloseTo(full, 12);
      for (const at of [before, escape]) {
        const dry = at === before ? cfg.walk.walkSpeedMps : cfg.walk.runSpeedMps;
        expect(speedInWaterMps(world, dry, depthM), floor.id).toBe(cfg.walk.wadeSpeedMps);
        const step = stepOf(world, 0, cfg.walk.stepLengthM, { ground: floor.ground, depthM, gait: 'wade', at });
        expect(step.cue, floor.id).toEqual({ cue: cueOf(at === before ? 'wading' : 'wading fast'), from: stepRow(world) });
      }
    }
  }, SLOW_TEST_MS);

  it('the altar puddle and even a tread just short of full depth are still shallow; dry stone stays dry', () => {
    const world = makeWorld(sources, gatherSystems());
    const x = 0.05, z = -43.9;
    const y = floorAt(world.ground, x, z)!;
    const floor = floorUnder(world.ground.floors, x, z, y, 1e-9)!;
    const water = world.ground.waters.filter((w) => inside(w.shape, x, z));
    const puddle = Math.max(...water.map((w) => topOf(w.shape))) - y;
    expect(puddle).toBeCloseTo(0.01, 12);
    const dry = cfg.walk.walkSpeedMps, wade = cfg.walk.wadeSpeedMps;
    const on = { ground: floor.ground, gait: 'walk' as const, at: world.table.areas[0].states[0].id };
    for (const depthM of [puddle, full - 1e-12]) {
      expect(speedInWaterMps(world, dry, depthM)).toBe(dry + (wade - dry) * (depthM / full));
      expect(speedInWaterMps(world, dry, depthM)).toBeGreaterThan(wade);
      expect(surfaceOf(world, { ...on, depthM })).toBe('skin of water');
    }
    expect(speedInWaterMps(world, dry, 0)).toBe(dry);
    expect(surfaceOf(world, { ...on, depthM: 0 })).toBe(floor.ground);
    expect(speedInWaterMps(world, dry, full + 1e-12)).toBe(wade);
    expect(surfaceOf(world, { ...on, depthM: full + 1e-12 })).toBe('wading');
  }, SLOW_TEST_MS);

  it('both unlabelled beds have water deep enough to pick a cue without a ground kind', () => {
    const world = makeWorld(sources, gatherSystems());
    for (const id of ['boardwalk.fall/0/0', 'crossing.bed-under-the-crossing']) {
      const bed = world.ground.floors.find((f) => f.id === id)!;
      expect(bed.ground, id).toBeUndefined();
      const [x, , z] = bed.shape.centre;
      const water = world.ground.waters.filter((w) => inside(w.shape, x, z));
      const depthM = Math.max(...water.map((w) => topOf(w.shape))) - topOf(bed.shape);
      expect(depthM, id).toBeGreaterThan(full);
      const on = { ground: bed.ground, depthM, gait: 'wade' as const, at: world.table.areas[0].states[0].id };
      expect(stepOf(world, 0, cfg.walk.stepLengthM, on).cue?.cue, id).toBe(cueOf('wading'));
      expect(stepOf(world, 0, cfg.walk.stepLengthM, { ...on, depthM: 0 }).cue, id).toBeNull();
    }
  }, SLOW_TEST_MS);

  it('wades across both unlabelled beds with one cue per stride, keeping a part-stride through a rest', () => {
    const world = makeWorld(sources, gatherSystems());
    const path = sources.layout.areas.find((a) => a.unit === 'crossing')!.path;
    const still = stillInputs(world);
    let state = makeState(world, cfg.seed, 'crossing');
    expect(path.length).toBeGreaterThan(1);
    // The waypoint gives the bed height, but its exact edge is on the last submerged plank.
    // Measure the one remaining rise from the layout, not from the floor the walker chose.
    const [startX, bedY, startZ] = path[0].p;
    const deck = sources.layout.areas.find((a) => a.unit === 'boardwalk')!.path;
    const { rises, path: span } = buildOf(sources, 'crossing').stairs.climb;
    expect(span).toEqual([-1, 0]);
    const rise = (deck[deck.length - 1].p[1] - bedY) / rises;
    expect(rise).toBeGreaterThan(0);
    expect(rise).toBeLessThanOrEqual(cfg.walk.build.stepRiseM);
    expect(state.walker.feet[0]).toBe(startX);
    expect(state.walker.feet[2]).toBe(startZ);
    expect(state.walker.feet[1]).toBeCloseTo(bedY + rise, 9);
    expect(floorUnder(world.ground.floors, startX, startZ, state.walker.feet[1], 1e-9)).toMatchObject({
      id: 'crossing.climb/' + (rises - 1), ground: 'planks',
    });
    const bed = floorUnder(world.ground.floors, startX, startZ, bedY, 1e-9)!;
    expect(topOf(bed.shape)).toBeCloseTo(bedY, 9);
    const length = cfg.walk.stepLengthM;
    const row = stepRow(world);
    const wading = cueOf('wading');
    const surfaces = new Set(SURFACES.map((s) => cue(s.cue)));
    const beds = new Set<string>();
    let distance = 0;
    let strides = 0;

    // Measure at the feet, independently of the walker's stride counter. Look for a duplicate
    // given by an act of the table too, not only for a second cue from the row of the steps.
    function tick(move: typeof still.move): void {
      const before = state.walker.feet;
      const next = stepState(world, state, { ...still, move });
      state = next.state;
      const { feet, depthM, trodM } = state.walker;
      const where = 'crossing tick ' + state.tick;
      expect(next.events.some((e) => e.kind === 'setBack'), where).toBe(false);
      expect(depthM, where).toBeGreaterThan(full);
      distance += Math.hypot(feet[0] - before[0], feet[2] - before[2]);
      const steps = next.events.filter((e): e is Cue => e.kind === 'cue' && (e.from === row || surfaces.has(e.cue)));
      const due = Math.floor((distance + 1e-9) / length);
      expect(due - strides, where).toBeLessThanOrEqual(1);
      expect(steps, where).toEqual(due === strides ? [] : [{ kind: 'cue', cue: wading, from: row, p: feet }]);
      if (due !== strides) {
        const floor = floorUnder(world.ground.floors, feet[0], feet[2], feet[1], 1e-9)!;
        expect(floor.ground, where).toBeUndefined();
        beds.add(floor.id);
        strides += 1;
      }
      expect(trodM ?? 0, where).toBeCloseTo(distance - strides * length, 9);
    }

    function go(target: readonly [number, number]): void {
      const limit = Math.ceil(awayFrom(state, target) / cfg.walk.wadeSpeedMps * hz) + hz;
      for (let i = 0; i < limit && awayFrom(state, target) > REACHED_M; i += 1) {
        tick(moveToward(world, state, still, target));
      }
      expect(awayFrom(state, target), 'wade to ' + target.join(', ')).toBeLessThanOrEqual(REACHED_M);
    }

    // Straight ahead the overlap of the beds ends before the first stride. Step to the
    // right below the broken boards, then take the layout's route to the disc.
    const [x, , z] = path[0].p;
    go([x, z - 0.34]);
    expect(state.walker.feet[1]).toBeCloseTo(bedY, 9);
    go([x + 0.72, z - 0.34]);
    expect([...beds]).toEqual(['boardwalk.fall/0/0']);
    const atRest = state.walker;
    expect(atRest.trodM).toBeGreaterThan(length / 4);
    expect(atRest.trodM).toBeLessThan(3 * length / 4);
    for (let t = 0; t < 2 * hz; t += 1) tick(still.move);
    expect(state.walker.feet).toEqual(atRest.feet);
    expect(state.walker.trodM).toBe(atRest.trodM);
    for (const { p } of path.slice(1)) go([p[0], p[2]]);
    expect([...beds]).toEqual(['boardwalk.fall/0/0', 'crossing.bed-under-the-crossing']);
    expect(strides).toBeGreaterThan(1);
  }, SLOW_TEST_MS);

  // This inventory is of the dry floor kinds. At wading depth the water supplies the cue instead.
  it('lists every floor of the site that names no ground kind yet: on these a step has no cue', () => {
    const systems = gatherSystems();
    const world = makeWorld(sources, systems);
    const state = makeState(world, cfg.seed, PRESET);
    const rows: { system: string; id: string; ground: GroundKind | undefined; moving: boolean; fall: boolean }[] = [];
    for (const s of systems) for (const f of s.ground?.(sources)?.floors ?? []) rows.push({ system: s.name, id: f.id, ground: f.ground, moving: false, fall: f.fall === true });
    for (const m of movingOf(world, state)) for (const f of m.moving.floors) rows.push({ system: m.system, id: f.id, ground: f.ground, moving: true, fall: f.fall === true });
    expect(rows.length).toBeGreaterThan(0);
    // A kind that is named is one of the kinds of the row of the steps.
    for (const r of rows) if (r.ground !== undefined) expect(GROUND_KINDS, `${r.system}: ${r.id}`).toContain(r.ground);
    const none = rows.filter((r) => r.ground === undefined);
    const lines = none.map((r) => `${r.system}: ${r.id}${r.moving ? ' (a moving floor, as the walk begins)' : ''}${r.fall ? ' (a floor he falls onto)' : ''}`);
    console.log(`FLOORS WITH NO GROUND KIND: ${none.length} of ${rows.length}\n${lines.join('\n')}`);
    expect(none.length + rows.filter((r) => r.ground !== undefined).length).toBe(rows.length);
  }, SLOW_TEST_MS);
});
