// The flood takes the fallen spider (the lead's ruling of Dec 8, 2026, 4:48 PM MT, as the deputy's note n3183 passes
// it on): the body lies where it fell from the fight until the flood; from the tick the escape's water begins to
// rise it is not drawn; and it goes while the hall is out of his sight, never in view. The flood's beginning is the
// tick the table comes to the first state of the area whose water rises inside the spider's hall
// (world/layout.json and the walk's table, read by code: src/creatures/spider/rig.ts, `states.flood`). The
// performer's whole take is played once in the world as built (./whole-take.ts).
//   Present      from the tick it lies fallen to the last tick before the flood the slot does not carry the mark
//                and the body is drawn. Broken: a body that is taken as soon as it lies.
//   Gone         the body is taken at the tick the flood begins, and from that tick to the end of the take nothing
//                of it is drawn: not at his first tick back in the hall, and at no other. Broken: a slot that has
//                lost the mark at his first tick back in the hall; and a mark that comes a tick late.
//   Out of sight at the tick it goes he does not stand in the hall (its bounds in world/layout.json, seen from
//                above), no part of it stands in his frame, and every straight line from his eyes to a part of it
//                (its body's place and each hip, knee and foot) is cut by a solid of the walk's ground or by a
//                moving shape that stops a body at that tick. Broken: the same asked at the first tick it lay
//                fallen, when he stood in the hall before it.
//   Preset       a state made at the start of a unit, or at the start of the escape, carries the mark where its
//                table stands in the flood or past it, and nowhere else; where it does, nothing is drawn. Broken:
//                a layout whose rising water names no room: the body lies there still at the start of the escape.
// The take is the performer's (src/perform/), read here and not changed. The file that vitest runs is
// ./whole-take.test.ts.
import { describe, expect, it } from 'vitest';
import type { Shape, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { bottomOf, gapOrDepth, gapTo, inside, topOf } from '../../src/walk/geometry.ts';
import { makeState, makeWorld, movingOf, slotOf } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { ESCAPE_START_PRESET } from '../../src/capture/presets.ts';
import { framed, inFrame } from '../../src/perform/view.ts';
import { drawing } from '../../src/creatures/spider/draw.ts';
import { SPIDER, spiderNumbers, spiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { areaOf, routeIndex } from '../../src/creatures/table.ts';
import { sources } from './hall.ts';
import { real, watchWholeTake } from './whole-take.ts';

/** The tests' own: how far apart the places lie at which a line of sight is asked whether a solid holds it, in metres. */
const OWN = { sightStepM: 0.05 } as const;

const FALLEN = 'fallen';

/** Whether the table stands in the flood at a state: at the flood's first state or past it on the route. */
function inFlood(world: World, at: string): boolean {
  const flood = spiderNumbers(world).states.flood;
  return flood !== null && routeIndex(world, at) >= routeIndex(world, flood);
}

/** The spider's hall as world/layout.json bounds it: a box, seen from above. */
function hallOf(world: World): Shape {
  const id = areaOf(world, SPIDER);
  const bounds = world.sources.layout.areas.find((a) => a.id === id)?.bounds;
  if (!bounds) throw new Error(`area ${id} of world/layout.json has no bounds`);
  const [lo, hi] = [bounds.min, bounds.max];
  return { kind: 'box', centre: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], turnYDeg: 0 };
}

/** One tick of the take: the spider's slot after it, the state the table stands in, and where his feet stand. */
type Row = { tick: number; spider: SpiderSlot; at: string; feet: Vec3 };
const rows: Row[] = [];
/** The whole state at the first tick the body lay fallen, and at the tick the flood took it. */
const kept: { lay: WorldState | null; went: WorldState | null } = { lay: null, went: null };

const drawn = (world: World, row: Row): boolean => drawing.draw(row.spider, row.tick, world).length > 0;

/** His first tick back in the hall after the flood began, or null. */
const backOf = (world: World, run: readonly Row[]): Row | null => {
  const hall = hallOf(world);
  const first = run.find((r) => inFlood(world, r.at));
  return (first && run.find((r) => r.tick > first.tick && inside(hall, r.feet[0], r.feet[2]))) ?? null;
};

/** Present: fallen and before the flood, the body is not taken and it is drawn. One line for each first fault. */
function presentFaults(world: World, run: readonly Row[]): string[] {
  const lying = run.filter((r) => r.spider.action === FALLEN && !inFlood(world, r.at));
  if (lying.length === 0) return ['the spider lies fallen at no tick before the flood'];
  const out: string[] = [];
  const marked = lying.find((r) => r.spider.taken);
  if (marked) out.push(`tick ${marked.tick}: the table stands in "${marked.at}", before the flood, and the body is taken already`);
  const missing = lying.find((r) => !drawn(world, r));
  if (missing) out.push(`tick ${missing.tick}: the body lies fallen before the flood and is not drawn`);
  return out;
}

/** Gone: taken at the tick the flood begins, and not drawn from there to the end. One line for each first fault. */
function goneFaults(world: World, run: readonly Row[]): string[] {
  const first = run.find((r) => inFlood(world, r.at));
  if (!first) return ['the table never comes to the flood'];
  const out: string[] = [];
  const went = run.find((r) => r.spider.taken);
  if (!went) out.push('the flood never takes the body');
  else if (went.tick !== first.tick) out.push(`the flood begins at tick ${first.tick} and the body is taken at tick ${went.tick}`);
  const back = backOf(world, run);
  if (back === null) out.push('after the flood has begun he never stands in the hall again');
  else if (drawn(world, back)) out.push(`tick ${back.tick}: his first tick back in the hall, and the body is drawn`);
  const later = run.find((r) => r.tick >= first.tick && r !== back && drawn(world, r));
  if (later) out.push(`tick ${later.tick}: the flood began at tick ${first.tick} and the body is drawn`);
  return out;
}

/** The places of the body a line of sight is asked for: its body's place and each hip, knee and foot. */
function partsOf(world: World, state: WorldState): Vec3[] {
  const pose = spiderPose(slotOf<SpiderSlot>(state, SPIDER), state.tick, world);
  return [pose.p, ...pose.legs.flatMap((leg) => [leg.hip, leg.knee, leg.tip])];
}

/** The first solid that holds a place of the straight line from one place to another, or null: the line is asked every `sightStepM`. */
function cutBy(solids: readonly { id: string; shape: Shape }[], from: Vec3, to: Vec3): string | null {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  for (let d = 0; d <= long; d += OWN.sightStepM) {
    const p = [0, 1, 2].map((i) => from[i] + ((to[i] - from[i]) * d) / long);
    for (const s of solids) if (gapOrDepth(s.shape, p[0], p[2]) <= 0 && p[1] >= bottomOf(s.shape) && p[1] <= topOf(s.shape)) return s.id;
  }
  return null;
}

/** What he has of the body at a state: how far his feet stand from the hall, how many of its parts stand in his frame, how many a straight line reaches, and what cuts the others. */
function sightOf(world: World, state: WorldState): { offM: number; parts: number; framedParts: number; open: number; by: string[] } {
  const hall = hallOf(world);
  const solids = [...world.ground.solids, ...movingOf(world, state).flatMap((m) => m.moving.shapes.filter((s) => s.solid))];
  const parts = partsOf(world, state);
  const cuts = parts.map((p) => cutBy(solids, state.walker.head.p, p));
  return {
    offM: gapTo(hall, state.walker.feet[0], state.walker.feet[2]),
    parts: parts.length,
    framedParts: parts.filter((p) => inFrame(framed(world, state.walker.head, p))).length,
    open: cuts.filter((c) => c === null).length,
    by: [...new Set(cuts.filter((c): c is string => c !== null))],
  };
}

/** Out of sight: at this state he stands outside the hall, has no part of the body in his frame, and no straight line from his eyes reaches one. */
function sightFaults(world: World, state: WorldState | null): string[] {
  if (state === null) return ['the body never goes'];
  const has = sightOf(world, state);
  const out: string[] = [];
  if (!(has.offM > 0)) out.push(`tick ${state.tick}: he stands in the hall`);
  if (has.framedParts > 0) out.push(`tick ${state.tick}: ${has.framedParts} of the body's ${has.parts} parts stand in his frame`);
  if (has.open > 0) out.push(`tick ${state.tick}: a straight line from his eyes reaches ${has.open} of the body's ${has.parts} parts, cut by no solid`);
  return out;
}

// What is watched at each tick of his take (./whole-take.ts plays it once for every part).
watchWholeTake((_was, _inputs, state) => {
  const spider = slotOf<SpiderSlot>(state, SPIDER);
  rows.push({ tick: state.tick, spider, at: state.walker.table.at, feet: [state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]] });
  if (kept.lay === null && spider.action === FALLEN) kept.lay = state;
  if (kept.went === null && spider.taken) kept.went = state;
});

describe('the flood takes the fallen spider', () => {
  it('the take is whole: the spider lies fallen in it, the flood begins in it, and he comes back through the hall', () => {
    expect(spiderNumbers(real).states.flood).not.toBeNull();
    expect(rows.some((r) => r.spider.action === FALLEN && !inFlood(real, r.at))).toBe(true);
    expect(rows.some((r) => inFlood(real, r.at))).toBe(true);
    expect(backOf(real, rows)).not.toBeNull();
  });

  it('Present: from the tick it lies fallen to the last tick before the flood it is not taken and it is drawn', () => {
    expect(presentFaults(real, rows)).toEqual([]);
  });

  it('Present, broken: a body that is taken as soon as it lies', () => {
    const soon = rows.map((r) => (r.spider.action === FALLEN ? { ...r, spider: { ...r.spider, taken: true as const } } : r));
    const faults = presentFaults(real, soon).join('\n');
    expect(faults).toMatch(/before the flood, and the body is taken already/);
    expect(faults).toMatch(/lies fallen before the flood and is not drawn/);
  });

  it('Gone: it is taken at the tick the flood begins and nothing of it is drawn from there to the end, his first tick back in the hall among them', () => {
    expect(goneFaults(real, rows)).toEqual([]);
  });

  it('Gone, broken: a slot that has lost the mark at his first tick back in the hall; and a mark that comes a tick late', () => {
    const back = backOf(real, rows);
    const lost = rows.map((r) => { if (r !== back) return r; const { taken: _taken, ...spider } = r.spider; return { ...r, spider }; });
    expect(goneFaults(real, lost).join('\n')).toMatch(/his first tick back in the hall, and the body is drawn/);
    const went = rows.findIndex((r) => r.spider.taken);
    const late = rows.map((r, i) => { if (i !== went) return r; const { taken: _taken, ...spider } = r.spider; return { ...r, spider }; });
    const faults = goneFaults(real, late).join('\n');
    expect(faults).toMatch(new RegExp(`the flood begins at tick ${rows[went].tick} and the body is taken at tick ${rows[went].tick + 1}`));
    expect(faults).toMatch(new RegExp(`tick ${rows[went].tick}: the flood began at tick ${rows[went].tick} and the body is drawn`));
  });

  it('Out of sight: at the tick it goes he stands outside the hall, no part of it stands in his frame, and a solid cuts every straight line from his eyes to it', () => {
    expect(sightFaults(real, kept.went)).toEqual([]);
  });

  it('Out of sight, broken: the same asked at the first tick it lay fallen, when he stood in the hall before it', () => {
    const faults = sightFaults(real, kept.lay).join('\n');
    expect(faults).toMatch(/he stands in the hall/);
    expect(faults).toMatch(/a straight line from his eyes reaches \d+ of the body's \d+ parts, cut by no solid/);
  });
});

describe('the flood has taken the spider in a state made at a preset', () => {
  /** The presets asked: the start of every unit of the config, and the start of the escape. */
  const presets = [...Object.keys(sources.config.units), ESCAPE_START_PRESET];
  /** One line for each preset whose slot carries the mark where the flood has not begun, or lacks it where it has, or is drawn though taken. */
  const presetFaults = (world: World): string[] => presets.flatMap((preset) => {
    const state = makeState(world, sources.config.seed, preset);
    const slot = slotOf<SpiderSlot>(state, SPIDER);
    // The flood's place on the route is the world's as built: a broken layout does not move where the escape begins.
    const flooded = inFlood(real, state.walker.table.at);
    const out: string[] = [];
    if ((slot.taken === true) !== flooded) out.push(`the preset "${preset}" (the table in "${state.walker.table.at}"): the body is ${slot.taken ? 'taken' : 'not taken'}, and the flood has ${flooded ? 'begun' : 'not begun'}`);
    if ((drawing.draw(slot, state.tick, world).length === 0) !== flooded) out.push(`the preset "${preset}": the body is ${flooded ? 'drawn after' : 'not drawn before'} the flood`);
    return out;
  });

  it('Preset: the mark is carried where the table stands in the flood or past it and nowhere else, and nothing is drawn where it is', () => {
    const at = presets.map((preset) => makeState(real, sources.config.seed, preset));
    expect(at.some((s) => inFlood(real, s.walker.table.at))).toBe(true);
    expect(at.some((s) => !inFlood(real, s.walker.table.at) && slotOf<SpiderSlot>(s, SPIDER).action === FALLEN)).toBe(true);
    expect(presetFaults(real)).toEqual([]);
  });

  it('Preset, broken: a layout whose rising water names no room: the body lies there still at the start of the escape', () => {
    const layout = structuredClone(sources.layout);
    for (const area of layout.areas as unknown as { water?: { inside_levels?: unknown[] } }[]) if (area.water?.inside_levels) area.water.inside_levels = [];
    const dry = makeWorld({ ...sources, layout }, gatherSystems());
    expect(spiderNumbers(dry).states.flood).toBeNull();
    expect(presetFaults(dry).join('\n')).toMatch(new RegExp(`the preset "${ESCAPE_START_PRESET}" \\(the table in "[^"]+"\\): the body is not taken, and the flood has begun`));
  });
});
