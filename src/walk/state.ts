// The one state and its tick (./contract.ts): made from the config, the layout, a seed and a preset, and
// stepped one tick from the inputs of that tick. No drawing, no clock of the wall, no unseeded chance.
import { handAtRest, HAND_REST_PATHS, type HandRestKeys } from '../capture/hand-rest.ts';
import { Stream } from '../core/random.ts';
import type { HandsSlot } from '../hands/slot.ts';
import type {
  BoxShape, Floor, Ground, HandName, MakeContext, Moving, Pose, PutBackContext, Shape, Stepped, System, TickContext, TickEvent, TickInputs, Vec3, WalkerPart, World, WorldState,
} from './contract.ts';
import { handActsIn, handRingsOf, ringBorn, ringsOf, walkerOnWater, WALKER_SLOT, type WalkerWater } from './marks.ts';
import { lampAt, lampStep, LAMP_SLOT } from './lampstep.ts';
import { bottomOf, facing, gapOrDepth, gapTo, headingOf, inside, moveBasis, quatOfYaw, quatTimes, topOf, turned } from './geometry.ts';
import type { LayoutSolid, WalkSources } from './sources.ts';
import { actsFrom, liftDiscAtGrip, pickUpAtGrip, play, restoreAtPoint, startWalk, step as stepTable } from './step.ts';
import { floorUnder, headOf, headUnder, isStepCue, stepFalls, stepOf } from './steps.ts';
import { speedInWaterMps } from './timing.ts';
import { allActs, allBeats, allMechanisms, allSetBacks, allStates, buildWalkTable, outlineOf } from './table.ts';
import type { ActRow, BeatRow, Input, MechanismRow, SetBackRow, StateRow, StepResult, Walker } from './types.ts';

/** A hair of a metre, so that a rise of exactly a step is a step whatever the sums of the floats give. */
const EPS_M = 1e-9;

/** Whether an act is a going by place alone: the walker's, with no thing, no step, no head and no line to tell it (goingOf). */
function goesByPlace(act: ActRow): boolean {
  return act.by === 'walker' && act.thing === undefined && act.step === undefined && act.head === undefined && act.line === undefined;
}

/** What the walk looks up in the table at a tick, made once a world. */
interface Index {
  states: Map<string, StateRow>;
  acts: Map<string, ActRow>;
  /** The rows of the mechanisms that an act sets off, in the table's order: the order in which a step names them (./step.ts). */
  mechanismsBy: Map<string, MechanismRow[]>;
  beatsByAct: Map<string, BeatRow[]>;
  setBackFor: Map<string, SetBackRow>;
  /** The set-back that returns to a state: its row. */
  setBackTo: Map<string, SetBackRow>;
  cues: Set<string>;
  /**
   * The goings back over a border walked each way: of a pair of states that a going by place joins each way, the
   * act that leads to the earlier state of the table.
   */
  backOver: Set<string>;
}
const indexes = new WeakMap<World, Index>();

function indexOf(world: World): Index {
  let ix = indexes.get(world);
  if (ix) return ix;
  const t = world.table;
  ix = { states: new Map(), acts: new Map(), mechanismsBy: new Map(), beatsByAct: new Map(), setBackFor: new Map(), setBackTo: new Map(), cues: new Set(world.sources.cues.map((c) => c.id)), backOver: new Set() };
  for (const s of allStates(t)) ix.states.set(s.id, s);
  for (const r of allActs(t)) ix.acts.set(r.id, r);
  for (const m of allMechanisms(t)) for (const act of m.setOffBy) ix.mechanismsBy.set(act, [...(ix.mechanismsBy.get(act) ?? []), m]);
  for (const b of allBeats(t)) if ('act' in b.on) ix.beatsByAct.set(b.on.act, [...(ix.beatsByAct.get(b.on.act) ?? []), b]);
  for (const sb of allSetBacks(t)) for (const s of sb.obstacle) ix.setBackFor.set(s, sb);
  for (const sb of allSetBacks(t)) if (!ix.setBackTo.has(sb.to)) ix.setBackTo.set(sb.to, sb);
  const order = new Map(allStates(t).map((s, i) => [s.id, i]));
  const byPlace = allActs(t).filter(goesByPlace);
  for (const back of byPlace) {
    if ((order.get(back.to) ?? 0) < (order.get(back.from) ?? 0) && byPlace.some((on) => on.from === back.to && on.to === back.from)) ix.backOver.add(back.id);
  }
  indexes.set(world, ix);
  return ix;
}

/**
 * The set-back of the state the walker is in: the one whose obstacle the state is of, or the one that returns
 * to it. So what gets a walker in an obstacle also gets one who waits on its point (kit/02-SUBJECT.md, How
 * danger works: "The water gains on a walker who stops or turns back"), and puts him on the point again.
 */
function rowAt(ix: Index, at: string): SetBackRow | undefined {
  return ix.setBackFor.get(at) ?? ix.setBackTo.get(at);
}

/** Which side of the line through a set-back point the feet are on, across the way: 0 and over is past it, going as it faces. */
function pastPoint(world: World, row: SetBackRow, feet: Vec3): number {
  const [fx, fz] = facing(facesOf(world, row, 0));
  return (feet[0] - row.point[0]) * fx + (feet[2] - row.point[2]) * fz;
}

/** The metres from one point to another, against the way a set-back's row faces: over 0 is back, under 0 is forward. */
function backM(world: World, row: SetBackRow, from: Vec3, to: Vec3): number {
  const [fx, fz] = facing(facesOf(world, row, 0));
  return -((to[0] - from[0]) * fx + (to[2] - from[2]) * fz);
}

/** The act that is a step of the feet out of a state (types.ts, ActRow.step), with the set-back whose facing says which way is back. */
function stepOutOf(world: World, at: string): { act: ActRow; row: SetBackRow } | null {
  const act = actsFrom(world.table, at).find((a) => a.by === 'walker' && a.step !== undefined);
  const row = act && indexOf(world).setBackFor.get(act.from);
  return act && row ? { act, row } : null;
}

/**
 * Where a step of the table is counted from, after a tick (contract.ts, WalkerPart.stoodAt): none in a state
 * that no step leaves. Where the table came to the state in this tick: his feet, but none where he walked
 * into it going back, until he stands or goes forward. In the same state: the farthest forward of the mark
 * and his feet.
 */
function stoodAtOf(world: World, before: WalkerPart, now: WalkerPart, walkedIn: boolean): Vec3 | undefined {
  const step = stepOutOf(world, now.table.at);
  if (!step) return undefined;
  const same = before.table.at === now.table.at;
  const mark = same ? before.stoodAt : undefined;
  if (mark === undefined) return (same || walkedIn) && backM(world, step.row, before.feet, now.feet) > 0 ? undefined : [now.feet[0], now.feet[1], now.feet[2]];
  return backM(world, step.row, mark, now.feet) < 0 ? [now.feet[0], now.feet[1], now.feet[2]] : mark;
}

/**
 * The act of the table that the walker's going sets off, where there is one: a going with no thing, into a
 * state whose place his feet stand in, or across the line of a set-back point (types.ts, ActRow.line), or by
 * a step of his feet from where they stood (types.ts, ActRow.step), or by his eyes against the surface of the
 * water at his feet (types.ts, ActRow.head). Of a pair of states that a going by place joins each way, the going
 * to the earlier state is not taken while his feet still stand in a place of the state he is in (the lead's ruling
 * of Dec 3, 2026, 7:31 PM MT): where the two places share ground the table goes on once and never steps back
 * while his feet go one way through it, and no tick of a going forward changes.
 */
function goingOf(world: World, table: Walker, feet: Vec3, stoodAt: Vec3 | undefined, head: { eyesYM: number; waterYM: number | null }): ActRow | null {
  const ix = indexOf(world);
  for (const act of actsFrom(world.table, table.at)) {
    if (act.by !== 'walker' || act.thing !== undefined) continue;
    if (act.step !== undefined) {
      // The two states are one place: only the feet tell the step, and never before there is a place to count it from.
      const row = ix.setBackFor.get(act.from);
      if (row && stoodAt && backM(world, row, stoodAt, feet) >= world.sources.config.walk.stepLengthM) return act;
      continue;
    }
    if (act.head !== undefined) {
      // The two states are one place: only his eyes tell whether his head is under the water he stands in.
      const under = headUnder(head);
      if (act.head === 'under' ? under : !under) return act;
      continue;
    }
    if (act.line !== undefined) {
      const row = act.line === 'out' ? ix.setBackTo.get(act.to) : ix.setBackTo.get(act.from) ?? ix.setBackFor.get(act.from);
      if (!row) continue;
      const past = pastPoint(world, row, feet) >= 0;
      if (act.line === 'out' ? past : !past) return act;
      continue;
    }
    if (!world.ground.places.some((p) => p.state === act.to && inside(p.shape, feet[0], feet[2]))) continue;
    // A border walked each way: the going to the earlier state waits till his feet have left the place of the state he is in.
    if (ix.backOver.has(act.id) && world.ground.places.some((p) => p.state === table.at && inside(p.shape, feet[0], feet[2]))) continue;
    return act;
  }
  return null;
}

/** A going runs before the hands. Do not count a thing its holder is letting go of on this same tick. */
function letsGoOfNeed(act: ActRow, before: WorldState, letGo: TickContext['letGo']): boolean {
  const needed = act.needs?.inHand;
  if (!needed || (!letGo.main && !letGo.other)) return false;
  const slot = before.slots.hands as HandsSlot | undefined;
  return (['main', 'other'] as const).some((hand) => {
    const held = slot?.hands?.[hand]?.holds;
    return letGo[hand] && held != null && needed.includes(held) && slot?.things?.[held]?.loose === false;
  });
}

/** The fixed part of the walk: the table, the systems and their ground, from the loaded sources. */
export function makeWorld(sources: WalkSources, systems: readonly System[]): World {
  const names = new Set<string>();
  for (const s of systems) {
    if (names.has(s.name)) throw new Error(`The walk: two systems are named \`${s.name}\`.`);
    names.add(s.name);
  }
  if (names.has(WALKER_SLOT)) throw new Error(`The walk: a system is named \`${WALKER_SLOT}\`, which is the walk's own slot (./marks.ts).`);
  if (names.has(LAMP_SLOT)) throw new Error(`The walk: a system is named \`${LAMP_SLOT}\`, which is the walk's own slot (./lampstep.ts).`);
  const ground: Ground = { floors: [], solids: [], waters: [], places: [] };
  for (const s of systems) {
    const g = s.ground?.(sources);
    if (!g) continue;
    ground.floors.push(...g.floors);
    ground.solids.push(...g.solids);
    ground.waters.push(...g.waters);
    ground.places.push(...g.places);
    // The layout's ceilings, where a unit hands them in: the list stands only where one does, so a world without
    // one is the same bytes as it was.
    if (g.ceilings) (ground.ceilings ??= []).push(...g.ceilings);
    if (g.soleObstacles) (ground.soleObstacles ??= []).push(...g.soleObstacles);
    if (g.wingReturns) (ground.wingReturns ??= []).push(...g.wingReturns);
  }
  const hz = sources.config.clock.tickHz;
  if (!(hz > 0)) throw new Error('The walk: clock.tickHz is no rate.');
  const table = buildWalkTable(sources);
  // A step of the feet (types.ts, ActRow.step) is measured against the ground of one step: with no such length the act would never be.
  if (allActs(table).some((a) => a.step !== undefined) && !(sources.config.walk.stepLengthM > 0)) throw new Error('The walk: walk.stepLengthM is no length, and the table has a step of the feet.');
  // The walk's own cues (./steps.ts): a step is counted against one step's length, and the head has come up over a band of the config.
  if (!(sources.config.walk.stepLengthM > 0)) throw new Error('The walk: walk.stepLengthM is no length, and a step of the walker is counted by it.');
  if (!(sources.config.walk.headUnderBandM >= 0)) throw new Error('The walk: walk.headUnderBandM is no length, and the head has come up from a water by it.');
  // The rings he leaves on the water (./marks.ts) are kept for a time of the config.
  if (!(sources.config.walk.ringKeepSeconds > 0)) throw new Error('The walk: walk.ringKeepSeconds is no time, and a ring of the walker leaves the state by it.');
  if (!(sources.config.walk.handRingStrength > 0 && sources.config.walk.handRingStrength <= 1)) throw new Error('The walk: walk.handRingStrength is no strength over 0 and up to 1, and a ring of a hand of the walker is born with it.');
  if (!(Number.isInteger(sources.config.walk.handRingMax) && sources.config.walk.handRingMax >= 0)) throw new Error('The walk: walk.handRingMax is no whole number of 0 or more, and so many rings of the walker\'s hands at most are handed on to be drawn.');
  // The hold under a low roof (sunkOf): its margin is a length of the config, and so is the room the eye needs under the stone.
  if (!(sources.config.walk.build.lowRoofMarginM > 0)) throw new Error('The walk: walk.build.lowRoofMarginM is no length, and a head is laid lower beside a low roof over it.');
  if (!(sources.config.engine.cameraNearM >= 0)) throw new Error('The walk: engine.cameraNearM is no length, and a head is held that far under a low roof.');
  // The stand after a set-back (WalkerPart.stands): its two counts are numbers of the config.
  if (!(Number.isInteger(sources.config.walk.build.setBackRestTicks) && sources.config.walk.build.setBackRestTicks >= 1)) throw new Error('The walk: walk.build.setBackRestTicks is no count of ticks, and a walker who was set back stands till his push has rested that long.');
  if (!(Number.isFinite(sources.config.walk.build.setBackStandSeconds) && sources.config.walk.build.setBackStandSeconds >= 0)) throw new Error('The walk: walk.build.setBackStandSeconds is no time, and a walker who was set back and holds his push stands that long after the flash.');
  // The floor under the flash (WalkerPart.flashApart): no shorter than the flash itself.
  if (!(Number.isFinite(sources.config.walk.build.flashApartSeconds) && sources.config.walk.build.flashApartSeconds >= sources.config.danger.flashSeconds)) throw new Error('The walk: walk.build.flashApartSeconds is no time or is under danger.flashSeconds, and a set-back lays a flash only that long after the last one began.');
  return { sources, table, systems, ground, tickSeconds: 1 / hz };
}

/**
 * An amount under this is none, in metres: where the sum gives nothing but the last bits of its numbers (a head
 * that stands exactly the eye's room under a roof), the head is not laid lower and the state names no amount. The
 * lead's ruling of Dec 9, 2026, 12:43 AM MT: "An amount that is zero by the numbers is zero in the state: name a
 * floor (I suggest 0.001 m) under which the amount is 0 and the field is left out". No key of the config: the same
 * ruling gives the hold one key, its margin.
 */
export const SUNK_LEAST_M = 0.001;

/**
 * The hold under a low roof (the fault sideroom-1; the lead's rulings of Dec 9, 2026, 12:23 AM and 12:43 AM MT):
 * how far a head is laid lower so that it never stands in the stone of a roof, in metres. One rule under every
 * ceiling of the ground: the head's height over the roof's underside and the room the eye needs under it
 * (engine.cameraNearM), never under 0, so a head that is low enough already is not touched. By place and never by
 * time: the amount is whole where the HEAD stands under the roof's plan (`head`'s x and z, not the feet's: in a
 * headset a wearer leans) and slopes to nothing over walk.build.lowRoofMarginM outside the plan's edge, so no tick
 * steps the eyes. A roof whose underside lies at or under the floor he stands on is no roof over him. The largest
 * of all roofs' amounts holds. The moving never reads this: a roof stops nobody.
 */
export function sunkOf(world: World, head: Vec3, floorY: number): number {
  const ceilings = world.ground.ceilings;
  if (!ceilings || ceilings.length === 0) return 0;
  const marginM = world.sources.config.walk.build.lowRoofMarginM;
  const roomM = world.sources.config.engine.cameraNearM;
  let most = 0;
  for (const c of ceilings) {
    const under = bottomOf(c.shape);
    if (!(under > floorY)) continue;
    const whole = head[1] - under + roomM;
    if (!(whole > most)) continue;
    const outM = gapTo(c.shape, head[0], head[2]);
    if (outM >= marginM) continue;
    most = Math.max(most, whole * (1 - outM / marginM));
  }
  return most < SUNK_LEAST_M ? 0 : most;
}

/** The slot of a system in a state, as the type its owner declares for it. */
export function slotOf<S>(state: WorldState, name: string): S {
  if (!(name in state.slots)) throw new Error(`The walk: the state has no slot \`${name}\`.`);
  return state.slots[name] as S;
}

const streamOf = (seed: number, system: string, at: string) => (part?: string) => new Stream(seed, `${system}/${at}${part === undefined ? '' : `/${part}`}`);

/** The floor under a point of the plan: the highest top among the floors it lies in, or null where there is none. */
export function floorAt(ground: Pick<Ground, 'floors'>, x: number, z: number): number | null {
  let top: number | null = null;
  for (const f of ground.floors) {
    if (!inside(f.shape, x, z)) continue;
    const y = topOf(f.shape);
    if (top === null || y > top) top = y;
  }
  return top;
}

/** The body and the solid shapes for which it cannot use its normal step allowance this tick. */
interface Body { halfM: number; riseM: number; headM: number; blocksStep: readonly Shape[] }

/**
 * Where the walker can stand at a point of the plan, coming from a floor at `fromY`: the highest floor there
 * that is no more than a step's rise above him. A floor that stands higher than that in the way of his body
 * stops him like a wall. One that lies more than a step below him is stood on only where it is marked as a
 * fall. Null where he cannot go.
 */
export function standAt(floors: readonly Floor[], x: number, z: number, fromY: number, body: Pick<Body, 'riseM' | 'headM'>, holes: readonly Shape[] = [], soles: readonly BoxShape[] = []): number | null {
  // A box of the plan in which nothing is a floor of the walk (noFloorBoxes, below).
  for (const h of holes) if (inside(h, x, z)) return null;
  let best: Floor | null = null;
  for (const f of floors) {
    if (!inside(f.shape, x, z)) continue;
    const y = topOf(f.shape);
    if (y > fromY + body.riseM + EPS_M) {
      if (bottomOf(f.shape) < fromY + body.headM) return null;
      continue;
    }
    if (soles.some((s) => atSole(s, y, body.riseM) && inside(s, x, z))) continue;
    if (best === null || y > topOf(best.shape)) best = f;
  }
  if (best === null) return null;
  const y = topOf(best.shape);
  return y < fromY - body.riseM - EPS_M && !best.fall ? null : y;
}

/** A seam one step down cannot give standing room under the stone either. A bed far below still can. */
function atSole(s: BoxShape, y: number, riseM: number): boolean {
  return y >= bottomOf(s) - riseM - EPS_M && y <= topOf(s) + EPS_M;
}

/** Even a single step in the room can cross a low stone. Intersect the closed intervals of the move
 * inside its two spans, without a body's margin. A walker already inside may step clear. */
function crosses(s: BoxShape, from: readonly [number, number], dx: number, dz: number): boolean {
  if (inside(s, from[0], from[1])) return false;
  let enter = 0, leave = 1;
  function span(start: number, delta: number, centre: number, width: number): boolean {
    if (delta === 0) return Math.abs(start - centre) <= width / 2;
    const a = (centre - width / 2 - start) / delta;
    const b = (centre + width / 2 - start) / delta;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
    return enter <= leave;
  }
  return span(from[0], dx, s.centre[0], s.size[0]) && span(from[1], dz, s.centre[2], s.size[2]);
}

/**
 * The solid that stops the body on its way from one point of the plan to the next, or null. One he already stands
 * in (a thing that came to stand where he is) lets him out and never further in.
 */
function stopOf(stops: readonly Shape[], from: readonly [number, number], to: readonly [number, number], floorY: number, body: Body): Shape | null {
  for (const s of stops) {
    const top = topOf(s);
    if (top <= floorY || bottomOf(s) >= floorY + body.headM) continue;
    if (top <= floorY + body.riseM + EPS_M && !body.blocksStep.includes(s)) continue;
    const gap = gapOrDepth(s, to[0], to[1]);
    if (gap < body.halfM && gap < gapOrDepth(s, from[0], from[1])) return s;
  }
  return null;
}

/** The parts of a move along the two sides of a shape (for a round one: along its rim), each as a move of its own. */
function along(shape: Shape, from: readonly [number, number], dx: number, dz: number): [number, number][] {
  if (shape.kind === 'round') {
    const nx = from[0] - shape.centre[0];
    const nz = from[1] - shape.centre[2];
    const n = Math.hypot(nx, nz);
    if (n === 0) return [];
    const t = (dx * -nz + dz * nx) / (n * n);
    return [[-nz * t, nx * t]];
  }
  const [lx, lz] = turned(dx, dz, -shape.turnYDeg);
  return [turned(lx, 0, shape.turnYDeg), turned(0, lz, shape.turnYDeg)];
}

/**
 * The parts of a move along the sides of a shape that names where it leads a body it stops (contract.ts,
 * `MovingShape.leadsTo`): each lies along a side, or along the rim, toward that point, and is as long as the whole
 * move, whichever way the move's own part along that side lay. He is turned along it by his own walking.
 */
function alongLed(shape: Shape, lead: readonly [number, number], from: readonly [number, number], dx: number, dz: number): [number, number][] {
  const m = Math.hypot(dx, dz);
  const ways: [number, number][] = shape.kind === 'round' ? [[shape.centre[2] - from[1], from[0] - shape.centre[0]]] : [turned(1, 0, shape.turnYDeg), turned(0, 1, shape.turnYDeg)];
  return ways.flatMap(([wx, wz]): [number, number][] => {
    const toward = Math.sign(wx * (lead[0] - from[0]) + wz * (lead[1] - from[1])) / Math.hypot(wx, wz);
    return Number.isFinite(toward) && toward !== 0 ? [[wx * toward * m, wz * toward * m]] : [];
  });
}

/**
 * Where a move takes the body: the whole of it where the way is free; else the longest part of it that is,
 * along the thing that stopped it or along the sides of the floor he stands on, so that he slides along a
 * wall and along an edge. Null where no part of it is free. `leads`: the stops that name where they lead (`alongLed`);
 * they are asked before the rest, so that where two stop a move the slide is laid along the one that leads.
 */
function moved(floors: readonly Floor[], stops: readonly Shape[], from: readonly [number, number], y0: number, dx: number, dz: number, body: Body, holes: readonly Shape[] = [], leads: ReadonlyMap<Shape, readonly [number, number]> = new Map(), soles: readonly BoxShape[] = [], returns?: Ground['wingReturns']): { to: [number, number]; y: number } | null {
  const tryMove = (mx: number, mz: number): { to: [number, number]; y: number; stop: null } | { stop: Shape | null; to: null } => {
    const to: [number, number] = [from[0] + mx, from[1] + mz];
    const y = standAt(floors, to[0], to[1], y0, body, holes, soles);
    if (y === null) return { stop: null, to: null };
    for (const s of soles) if (atSole(s, y, body.riseM) && crosses(s, from, mx, mz)) return { stop: s, to: null };
    const stop = stopOf([...leads.keys()], from, to, y, body) ?? stopOf(stops, from, to, y, body);
    return stop ? { stop, to: null } : { to, y, stop: null };
  };
  const whole = tryMove(dx, dz);
  if (whole.to) return { to: whole.to, y: whole.y };
  // A push into the outside face walks along it to the flight. On the lower tread the same
  // corner stops the body, not just the sole. Give way as soon as the ordinary x slide is free.
  if (returns && dx !== 0) for (const { stone, wing, tread } of returns) {
    const side = Math.sign(wing.centre[0] - stone.centre[0]);
    if (side * dx >= 0 || side * (from[0] - stone.centre[0]) <= stone.size[0] / 2 ||
        !soles.includes(stone) || (whole.stop && whole.stop !== stone)) continue;
    if (whole.stop !== stone && !crosses(stone, from, dx, dz)) continue;
    const under = floorUnder(floors, from[0], from[1], y0, EPS_M)?.shape;
    if (under !== wing && !(under === tread && tryMove(dx, 0).stop === stone)) continue;
    const slide = tryMove(0, Math.hypot(dx, dz));
    if (slide.to) {
      const next = floorUnder(floors, slide.to[0], slide.to[1], slide.y, EPS_M)?.shape;
      if (next === wing || next === tread) return { to: slide.to, y: slide.y };
    }
  }
  const parts: [number, number][] = [];
  const lead = whole.stop ? leads.get(whole.stop) : undefined;
  if (whole.stop) parts.push(...(lead ? alongLed(whole.stop, lead, from, dx, dz) : along(whole.stop, from, dx, dz)));
  for (const f of floors) if (inside(f.shape, from[0], from[1])) parts.push(...along(f.shape, from, dx, dz));
  let best: { to: [number, number]; y: number } | null = null;
  let bestM = EPS_M;
  for (const [mx, mz] of parts) {
    const m = Math.hypot(mx, mz);
    if (m <= bestM) continue;
    const r = tryMove(mx, mz);
    if (!r.to) continue;
    best = { to: r.to, y: r.y };
    bestM = m;
  }
  return best;
}

/** The surface of the water at a point of the plan, among the waters given: the highest, or null. */
function waterAt(waters: readonly { shape: Parameters<typeof inside>[0] }[], x: number, z: number): number | null {
  let top: number | null = null;
  for (const w of waters) {
    if (!inside(w.shape, x, z)) continue;
    const y = topOf(w.shape);
    if (top === null || y > top) top = y;
  }
  return top;
}

/** A pose of the rig's frame, in the world's. */
function inWorld(pose: Pose, rig: WalkerPart['rig']): Pose {
  const [x, z] = turned(pose.p[0], pose.p[2], rig.yawDeg);
  return { p: [rig.p[0] + x, rig.p[1] + pose.p[1], rig.p[2] + z], q: quatTimes(quatOfYaw(rig.yawDeg), pose.q) };
}

/** What each system's `moving` gave of a slot at a tick, kept by the world, the system and the slot. */
const movingKept = new WeakMap<World, Map<string, WeakMap<object, { tick: number; moving: Moving }>>>();

/**
 * The moving shapes and waters of every system, as they stand in a state. A system's `moving` is given its own
 * slot, the tick and the world, and nothing else: what it gave of a slot at a tick is kept by that slot and handed
 * again where the same slot is asked of at the same tick in the same world (the step asks of a state as the one
 * before and as the one after; the rooms, the performer and the lists ask of the same state again). A slot that is
 * no object is asked of each time. What is handed back is read and not written.
 */
export function movingOf(world: World, state: WorldState): { system: string; moving: Moving }[] {
  const out: { system: string; moving: Moving }[] = [];
  let bySystem = movingKept.get(world);
  if (!bySystem) {
    bySystem = new Map();
    movingKept.set(world, bySystem);
  }
  for (const s of world.systems) {
    if (!s.moving) continue;
    const slot: unknown = state.slots[s.name];
    if (typeof slot !== 'object' || slot === null) {
      out.push({ system: s.name, moving: s.moving(state.slots[s.name], state.tick, world) });
      continue;
    }
    let bySlot = bySystem.get(s.name);
    if (!bySlot) {
      bySlot = new WeakMap();
      bySystem.set(s.name, bySlot);
    }
    let kept = bySlot.get(slot);
    if (!kept || kept.tick !== state.tick) {
      kept = { tick: state.tick, moving: s.moving(state.slots[s.name], state.tick, world) };
      bySlot.set(slot, kept);
    }
    out.push({ system: s.name, moving: kept.moving });
  }
  return out;
}

/** The walker's part with the poses of an input laid on a rig, and the water read at the feet. */
function placed(world: World, rig: WalkerPart['rig'], inputs: Pick<TickInputs, 'head' | 'hands' | 'grip'>, rest: Pick<WalkerPart, 'gait' | 'flashTicks' | 'table'>, waters: readonly { shape: Parameters<typeof inside>[0] }[], stands?: readonly [number, number]): WalkerPart {
  const laid = inWorld(inputs.head, rig);
  // Where the moving has said where he stands (`stands`: x and z), his head and his feet are set there. The rig was
  // laid from that place less the head's place in it; adding the two again may differ from it in the last bit, so
  // a walker in a headset who is held at a wall would creep by that bit (the lead's note n2620, point 2).
  const upright: Pose = stands ? { p: [stands[0], laid.p[1], stands[1]], q: laid.q } : laid;
  // Under a low roof the head and both hands are laid lower by one amount, read at the head's own place in the plan
  // (sunkOf); the rig stays his point on the floor. Nowhere else: `lower` hands a pose back as it is.
  const sunkM = sunkOf(world, upright.p, rig.p[1]);
  const lower = (pose: Pose): Pose => (sunkM > 0 ? { p: [pose.p[0], pose.p[1] - sunkM, pose.p[2]], q: pose.q } : pose);
  const head = lower(upright);
  const feet: Vec3 = [head.p[0], rig.p[1], head.p[2]];
  const waterYM = waterAt(waters, feet[0], feet[2]);
  // In water only where it stands over the floor: a sheet whose surface lies at the floor he stands on wets nobody.
  const wet = waterYM !== null && waterYM > feet[1] + EPS_M;
  const sb = rowAt(indexOf(world), rest.table.at);
  return {
    rig: { p: [...rig.p], yawDeg: rig.yawDeg },
    head,
    hands: { main: lower(inWorld(inputs.hands.main, rig)), other: lower(inWorld(inputs.hands.other, rig)) },
    ...(sunkM > 0 ? { sunkM } : {}),
    grip: { main: inputs.grip.main, other: inputs.grip.other },
    feet,
    waterYM: wet ? waterYM : null,
    depthM: wet ? waterYM - feet[1] : 0,
    gait: rest.gait,
    setBack: sb ? { id: sb.id, point: [sb.point[0], sb.point[1], sb.point[2]] } : null,
    flashTicks: rest.flashTicks,
    table: rest.table,
  };
}

/** The three numbers of the config that say where a hand rests, each checked to be a number: a config without one fails here, in words. */
function restKeys(world: World): HandRestKeys {
  for (const path of HAND_REST_PATHS) {
    let at: unknown = world.sources.config;
    for (const key of path.split('.')) at = at !== null && typeof at === 'object' ? (at as Record<string, unknown>)[key] : undefined;
    if (typeof at !== 'number' || !Number.isFinite(at)) throw new Error(`The config has no number \`${path}\`: a hand that no input moves has no place to rest.`);
  }
  return world.sources.config.engine;
}

/**
 * The inputs of a walker who stands still: the head at the config's eye height, looking straight ahead, each hand
 * at rest (the lead's ruling 4, Dec 3, 2026: beside, below and before the head, never at the head, by the one
 * function of src/capture/hand-rest.ts), nothing gripped and nothing asked for.
 */
export function stillInputs(world: World): TickInputs {
  const head: Pose = { p: [0, world.sources.config.walk.eyeHeightM, 0], q: [0, 0, 0, 1] };
  const engine = restKeys(world);
  return { head, hands: { main: handAtRest('main', head, engine), other: handAtRest('other', head, engine) }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
}

/** The first word of the name of a set-back point's preset; the state the set-back puts the walker back to follows it. */
export const SET_BACK_PRESET = 'setback';

/** The presets of the set-back points: one for each state a set-back puts the walker back to, with its row. */
export function setBackPresets(world: World): { name: string; row: SetBackRow }[] {
  const out: { name: string; row: SetBackRow }[] = [];
  for (const row of allSetBacks(world.table)) {
    const name = `${SET_BACK_PRESET}.${row.to}`;
    if (!out.some((x) => x.name === name)) out.push({ name, row });
  }
  return out;
}

/**
 * The presets that start the world in a state of the table by that state's own id (types.ts, StateRow.enters): the
 * name is the id, and the walker stands at the stop the row names. They are no set-backs: nothing puts the walker
 * back to them, and the list of the set-backs' presets does not hold them.
 */
export function enterPresets(world: World): { name: string; row: StateRow }[] {
  return allStates(world.table).filter((row) => row.enters !== undefined).map((row) => ({ name: row.id, row }));
}

/** The table's walker who first stands in one of these states: along the outline, or by the shortest row of acts off it. */
function tableWhere(world: World, seed: number, wanted: (state: StateRow) => boolean): Walker | null {
  const t = world.table;
  const ix = indexOf(world);
  const is = (w: Walker): boolean => { const row = ix.states.get(w.at); return row !== undefined && wanted(row); };
  let w = startWalk(t, seed).walker;
  const line: Walker[] = [w];
  for (const input of outlineOf(t)) {
    if (is(w)) return w;
    w = play(t, w, [input]).walker;
    line.push(w);
  }
  if (is(w)) return w;
  const seen = new Set(line.map((x) => x.at));
  const queue = [...line];
  for (let n = 0; n < queue.length; n += 1) {
    for (const act of actsFrom(t, queue[n].at)) {
      if (act.by !== 'walker' || seen.has(act.to)) continue;
      const r = stepTable(t, queue[n], { verb: act.verb, ...(act.thing === undefined ? {} : { thing: act.thing }) });
      if (!r.ok || seen.has(r.walker.at)) continue;
      if (is(r.walker)) return r.walker;
      seen.add(r.walker.at);
      queue.push(r.walker);
    }
  }
  return null;
}

/**
 * The state of the table at a preset: the start; the walker as he first stands in the preset's unit; at the
 * preset of a set-back point, as he first stands in the state that set-back puts him back to; or, at the preset
 * of a state that a preset enters by its own id (enterPresets), as he first stands in that state.
 */
export function tableAt(world: World, seed: number, preset: string): Walker {
  const back = setBackPresets(world).find((x) => x.name === preset);
  if (back) return tableWhere(world, seed, (row) => row.id === back.row.to) ?? startWalk(world.table, seed).walker;
  const own = indexOf(world).states.get(preset);
  if (own?.enters) return tableWhere(world, seed, (row) => row.id === own.id) ?? startWalk(world.table, seed).walker;
  const unit = preset.split('.')[0];
  if (!Object.hasOwn(world.sources.config.units, unit)) return startWalk(world.table, seed).walker;
  return tableWhere(world, seed, (row) => row.unit === unit) ?? startWalk(world.table, seed).walker;
}

/**
 * Where a preset places the walker: the first point of the path of the preset's unit, or of the route, facing
 * along it; on a thing that rides in, beside the camera that stands over it (besideCamera), facing the path's next point. Where the state the preset makes names a stop of its own (types.ts, StateRow.stop), that stop: it is
 * a stop of the path of the preset's own unit, and holds nowhere else. A preset that names no unit, or a unit
 * whose area has no path, stands at the route's first point whatever the stop.
 */
export function presetPlace(sources: WalkSources, preset: string, stop = 0): { p: Vec3; yawDeg: number } {
  const { area, at } = presetArea(sources, preset, stop);
  const on = area?.path[at].p ?? [0, 0, 0];
  const p = (area && besideCamera(area, on)) ?? on;
  const next = area?.path[at + 1]?.p;
  return { p: [p[0], p[1], p[2]], yawDeg: next ? headingOf(next[0] - p[0], next[2] - p[2]) : 0 };
}

/** A solid of the layout as it lies, seen from above. */
const liesAs = (s: LayoutSolid & { size: number[] }): Shape => ({ kind: 'box', centre: [s.centre[0], s.centre[1], s.centre[2]], size: [s.size[0], s.size[1], s.size[2]], turnYDeg: s.turn_y_deg ?? 0 });

/**
 * Where a point of a path lies in a solid that rides in (`line_in` of world/layout.json: the flat boat of the
 * landing) and the camera of a picture of that area stands over the same solid as it lies at its rest: the walker
 * stands where that camera stands along the solid's line, and on the line through the path's point, which is kept
 * from side to side (the boat's deck is narrow, and the path's point is its middle). So his eyes are beside the
 * picture's camera when the boat lies at its rest, and not ahead of it (the lead's note n2610 of Dec 4, 2026,
 * 6:51 PM MT, point 2: the layout's own point 0 of the landing lies ahead of its camera). No point of the layout
 * moves: the path's point stays the first he walks to. Null where no such solid or no such camera is there, or
 * where the place would lie off the solid: he stands on the path's point as before.
 */
function besideCamera(area: WalkSources['layout']['areas'][number], on: readonly number[]): Vec3 | null {
  for (const s of area.solids) {
    const line = s.line_in;
    if (!s.moves || !line || line.length < 2 || !s.size) continue;
    const lies = liesAs({ ...s, size: s.size });
    if (!inside(lies, on[0], on[2])) continue;
    const camera = (area.cameras ?? []).find((c) => inside(lies, c.p[0], c.p[2]));
    if (!camera) return null;
    const [start, end] = [line[0], line[line.length - 1]];
    const length = Math.hypot(end[0] - start[0], end[2] - start[2]);
    if (!(length > 0)) return null;
    const [dx, dz] = [(end[0] - start[0]) / length, (end[2] - start[2]) / length];
    const along = (camera.p[0] - on[0]) * dx + (camera.p[2] - on[2]) * dz;
    const at: Vec3 = [on[0] + dx * along, on[1], on[2] + dz * along];
    return inside(lies, at[0], at[2]) ? at : null;
  }
  return null;
}

/** The area whose path a preset's place is a point of, and which point (presetPlace). */
function presetArea(sources: WalkSources, preset: string, stop: number): { area: WalkSources['layout']['areas'][number] | undefined; at: number } {
  const areas = sources.layout.areas;
  const unit = preset.split('.')[0];
  const own = areas.find((a) => a.unit === unit && a.path.length > 0);
  return { area: own ?? areas.find((a) => a.path.length > 0), at: own?.path[stop] ? stop : 0 };
}

/**
 * The ride that brings a preset's walker to his place: where the place lies in a solid of its area that moves and
 * has a line it comes in along (`line_in` of world/layout.json: the flat boat of the landing, which the layout lays
 * at that line's end), the walker rides the solid in. `from` is his place moved back along the line, by its end
 * less its start; `to` is his place. Null where the place lies in no such solid. The walk reads the line and
 * nothing else: where the solid is at a tick, and how long it takes, are its system's (makeState, the ride).
 */
export function rideIn(sources: WalkSources, preset: string, stop = 0): { from: Vec3; to: Vec3 } | null {
  const { area } = presetArea(sources, preset, stop);
  const { p } = presetPlace(sources, preset, stop);
  for (const s of area?.solids ?? []) {
    const line = s.line_in;
    if (!s.moves || !line || line.length < 2 || !s.size) continue;
    if (!inside(liesAs({ ...s, size: s.size }), p[0], p[2])) continue;
    const [start, end] = [line[0], line[line.length - 1]];
    return { from: [p[0] + start[0] - end[0], p[1], p[2] + start[2] - end[2]], to: [p[0], p[1], p[2]] };
  }
  return null;
}

/** A box of the plan in which nothing is a floor of the walk, and the unit whose key holds it. */
export interface NoFloorBox { unit: string; shape: Extract<Shape, { kind: 'box' }> }

const boxesBy = new WeakMap<World, { boxes: readonly NoFloorBox[]; shapes: readonly Shape[] }>();

/**
 * The boxes of the plan in which nothing is a floor of the walk, in any state: `noFloorBoxesM` under a unit's
 * `build` in the config, each from x to x and from z to z in metres of world/layout.json (the two corners of the
 * crossing's bed that no water lies over: kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md,
 * rule 3; the lead's ruling of Dec 3, 2026, 8:44 PM MT, point 6). The step leaves them out where he stands and
 * where he goes; the ground is handed in and drawn as ever, and a floor that carries him is not cut by them.
 */
export function noFloorBoxes(world: World): readonly NoFloorBox[] {
  return boxesOf(world).boxes;
}

function boxesOf(world: World): { boxes: readonly NoFloorBox[]; shapes: readonly Shape[] } {
  const known = boxesBy.get(world);
  if (known) return known;
  const units = world.sources.config.units as unknown as Record<string, { build?: { noFloorBoxesM?: { xM?: number[]; zM?: number[] }[] } } | undefined>;
  const boxes: NoFloorBox[] = [];
  for (const [unit, u] of Object.entries(units)) {
    for (const [i, b] of (u?.build?.noFloorBoxesM ?? []).entries()) {
      const [x, z] = [b.xM ?? [], b.zM ?? []];
      if (!(x.length === 2 && z.length === 2 && x[0] < x[1] && z[0] < z[1])) throw new Error(`\`units.${unit}.build.noFloorBoxesM\`, box ${i}: \`xM\` and \`zM\` are wanted, each from a lesser to a greater number.`);
      boxes.push({ unit, shape: { kind: 'box', centre: [(x[0] + x[1]) / 2, 0, (z[0] + z[1]) / 2], size: [x[1] - x[0], 0, z[1] - z[0]], turnYDeg: 0 } });
    }
  }
  const made = { boxes, shapes: boxes.map((b) => b.shape) };
  boxesBy.set(world, made);
  return made;
}

const floorsBy = new WeakMap<World, Map<string, readonly Floor[]>>();

/**
 * The floors of the ground that are his in a state of the table: all but those marked as no floor in the state's
 * unit (./contract.ts, Floor, `notIn`).
 */
export function floorsIn(world: World, at: string): readonly Floor[] {
  if (!world.ground.floors.some((f) => f.notIn !== undefined)) return world.ground.floors;
  const unit = indexOf(world).states.get(at)?.unit ?? '';
  let by = floorsBy.get(world);
  if (!by) floorsBy.set(world, (by = new Map()));
  let floors = by.get(unit);
  if (!floors) by.set(unit, (floors = world.ground.floors.filter((f) => !f.notIn?.includes(unit))));
  return floors;
}

/**
 * The floor the walker comes in on, or null: a moving floor he stands on that is on its way in along the line of a
 * solid of the layout (`line_in` of world/layout.json, a solid of the unit of the state he is in), short of the
 * line's end. While it is, it is the one floor of his move, so that its edge is shut on every side, as the side
 * edges of a deck with nothing beside it are: he slides along it and leaves it nowhere, whatever floor it passes.
 * From the tick it lies at the line's end, its rest, the floors beside it are his again and he steps off onto
 * them (the manager's ruling of Dec 3, 2026, 5:49 PM MT). A state of another unit is not ruled by this: the ride
 * out of the escape is the escape's. No set-back and no words come of it.
 */
function comingIn(world: World, state: WorldState, moving: readonly { moving: Moving }[]): Floor | null {
  const unit = indexOf(world).states.get(state.walker.table.at)?.unit;
  const lines = world.sources.layout.areas.filter((a) => a.unit === unit).flatMap((a) => a.solids.filter((s) => s.moves && s.line_in && s.line_in.length > 1).map((s) => s.line_in!));
  if (lines.length === 0) return null;
  const [x, y, z] = state.walker.feet;
  for (const f of moving.flatMap((m) => m.moving.floors)) {
    if (!inside(f.shape, x, z) || topOf(f.shape) !== y) continue;
    const [cx, cz] = [f.shape.centre[0], f.shape.centre[2]];
    for (const line of lines) {
      const [a, b] = [line[0], line[line.length - 1]];
      const [lx, lz] = [b[0] - a[0], b[2] - a[2]];
      const length = Math.hypot(lx, lz);
      if (length <= EPS_M) continue;
      // How far along the line its middle lies, and how far off it to the side.
      const on = ((cx - a[0]) * lx + (cz - a[2]) * lz) / length;
      const off = Math.abs((cx - a[0]) * lz - (cz - a[2]) * lx) / length;
      if (off <= EPS_M && on >= -EPS_M && on < length - EPS_M) return f;
    }
  }
  return null;
}

/**
 * The floor the walker is carried off on, or null: a moving floor he stands on that has left its place along the
 * line of a solid of the layout (`line` of world/layout.json, a solid of the unit of the state he is in: the flat
 * boat that waits in the escape). From the tick it has left the line's start it is the one floor of his move, to
 * the line's end and at its rest there, so that its edge is shut on every side for the whole ride
 * (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rule 3; the lead's ruling of Dec 3, 2026,
 * 8:44 PM MT, point 5: "by its `line`, no key"). While it lies at the line's start the floors beside it are his:
 * he steps on and back off. When it leaves is its system's (the escape's: in the tick the table takes the
 * boarding), so from the tick after that one he leaves it nowhere. The floor is the solid's where its middle
 * lies as far from the solid's place in the layout as a point of the line lies from the line's start, seen from
 * above. No set-back and no words come of it.
 */
function goingOut(world: World, state: WorldState, moving: readonly { moving: Moving }[]): Floor | null {
  const unit = indexOf(world).states.get(state.walker.table.at)?.unit;
  const solids = world.sources.layout.areas.filter((a) => a.unit === unit).flatMap((a) => a.solids.filter((s) => s.moves && s.line !== undefined && s.line.length > 1));
  if (solids.length === 0) return null;
  const [x, y, z] = state.walker.feet;
  for (const f of moving.flatMap((m) => m.moving.floors)) {
    if (!inside(f.shape, x, z) || topOf(f.shape) !== y) continue;
    for (const s of solids) {
      const line = s.line!;
      // How far its middle lies from the solid's place, as a point beside the line's start.
      const [px, pz] = [line[0][0] + f.shape.centre[0] - s.centre[0], line[0][2] + f.shape.centre[2] - s.centre[2]];
      if (Math.hypot(px - line[0][0], pz - line[0][2]) <= EPS_M) continue;
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]];
        const [lx, lz] = [b[0] - a[0], b[2] - a[2]];
        const length = Math.hypot(lx, lz);
        if (length <= EPS_M) continue;
        const on = ((px - a[0]) * lx + (pz - a[2]) * lz) / length;
        const off = Math.abs((px - a[0]) * lz - (pz - a[2]) * lx) / length;
        if (off <= EPS_M && on >= -EPS_M && on <= length + EPS_M) return f;
      }
    }
  }
  return null;
}

/** The stop of the unit's path a preset's walker stands at: the one its own state is entered at, where the preset is such a state's id and made it; else the stop of the state it made. */
function stopAt(world: World, preset: string, at: string): number | undefined {
  const states = indexOf(world).states;
  const own = states.get(preset);
  return own?.enters && own.id === at ? own.enters.stop : states.get(at)?.stop;
}

function rigAt(world: World, preset: string, at: string): WalkerPart['rig'] {
  const back = setBackPresets(world).find((x) => x.name === preset);
  // The stop of the state the preset makes; presetPlace holds it to the preset's own unit.
  const stop = stopAt(world, preset, at);
  const { p, yawDeg } = back ? { p: back.row.point, yawDeg: facesOf(world, back.row, 0) } : presetPlace(world.sources, preset, stop);
  return { p: [p[0], floorAt(world.ground, p[0], p[2]) ?? p[1], p[2]], yawDeg };
}

/** Makes the whole state: the world's fixed part, a seed and a preset in; the state at tick 0 out. */
export function makeState(world: World, seed: number, preset: string): WorldState {
  const table = tableAt(world, seed, preset);
  const rig = rigAt(world, preset, table.at);
  const walkerAt = (at: WalkerPart['rig']): WalkerPart => {
    const stands = placed(world, at, stillInputs(world), { gait: 'still', flashTicks: 0, table }, world.ground.waters);
    // A state that a step of the feet leaves: the step is counted from where he is made.
    return stepOutOf(world, table.at) ? { ...stands, stoodAt: [stands.feet[0], stands.feet[1], stands.feet[2]] } : stands;
  };
  const slotsWith = (walker: WalkerPart): WorldState['slots'] => {
    const slots: WorldState['slots'] = {};
    for (const s of world.systems) {
      const at: MakeContext = { world, seed, preset, table, walker, stream: streamOf(seed, s.name, `preset/${preset}`) };
      slots[s.name] = s.make(at);
    }
    return slots;
  };
  let walker = walkerAt(rig);
  let slots = slotsWith(walker);
  // A floor that moves and lies under him in the state he is made in (the boat he starts in) is a floor like the
  // ground's: he stands on the highest of them all. What moves is known only once the systems are made, so they are
  // made with him on the ground first and, where a moving floor lifts him, once more with him on it.
  const floors = movingOf(world, { tick: 0, seed, preset, walker, slots }).flatMap((m) => m.moving.floors);
  /** The top of the highest moving floor under a point, where no floor of the ground lies higher there. */
  const lifts = (x: number, z: number): number | null => {
    const ground = floorAt(world.ground, x, z);
    const top = floors.filter((f) => inside(f.shape, x, z)).reduce<number | null>((a, f) => (a === null || topOf(f.shape) > a ? topOf(f.shape) : a), null);
    return top !== null && (ground === null || top > ground) ? top : null;
  };
  // The ride (rideIn): where a moving floor lies at the start of the line his place's solid comes in along, the
  // solid is there and not yet at his place, and he is made on it there; it carries him in. Where none lies there
  // (a system that lays the solid at the line's end, or none), he is made at his place as before.
  const ride = setBackPresets(world).some((x) => x.name === preset) ? null : rideIn(world.sources, preset, stopAt(world, preset, table.at));
  const rides = ride ? lifts(ride.from[0], ride.from[2]) : null;
  const top = ride && rides !== null ? rides : lifts(rig.p[0], rig.p[2]);
  const at: Vec3 | null = ride && rides !== null ? [ride.from[0], rides, ride.from[2]] : top !== null && top !== rig.p[1] ? [rig.p[0], top, rig.p[2]] : null;
  if (at) {
    walker = walkerAt({ p: at, yawDeg: rig.yawDeg });
    slots = slotsWith(walker);
  }
  // His mark on the water, where he is made standing in one (./marks.ts): he was put there, and moved nowhere.
  const mark = walker.waterYM === null ? null : walkerOnWater(world, walker, movingOf(world, { tick: 0, seed, preset, walker, slots }).flatMap((m) => m.moving.floors), null, EPS_M);
  // He was put into the water: that is his first ring.
  if (mark) slots = { ...slots, [WALKER_SLOT]: { mark, rings: ringsOf(world, undefined, 0, mark, ringBorn(mark, undefined, false, true)) } satisfies WalkerWater };
  return { tick: 0, seed, preset, walker, slots };
}

/** The cues that a step of the table sets off, each with the row that names it (./rowcues.test.ts reads it). */
export const cuesOfStep = (world: World, r: StepResult, met?: string, onNamedGround = false): { cue: string; from: string }[] => cuesOf(world, r, met, onNamedGround);

/**
 * `onNamedGround`: the floor under his feet names its ground kind (./contract.ts, Floor.ground). Then the act
 * gives no step cue of its own: the walk gives his steps on such a floor (./steps.ts), and a step sounds once.
 * On a floor that names no kind the act's step cue is the one there is, and it is given.
 */
function cuesOf(world: World, r: StepResult, met?: string, onNamedGround = false): { cue: string; from: string }[] {
  const ix = indexOf(world);
  const out: { cue: string; from: string }[] = [];
  const row = r.act === undefined ? undefined : ix.acts.get(r.act);
  // The rows of the mechanisms that this act set off. An area may hold several rows of one mechanism, each set off
  // by its own acts and with its own cues (the cut of a rope and the going past a log that swings; each part of
  // the collapse), and an event names the mechanism and its area alone: each event takes the next row of its name
  // among those the act set off, and never a row of that name that another act sets off.
  const setOff = row ? [...(ix.mechanismsBy.get(row.id) ?? [])] : [];
  if (r.ok && row) {
    for (const cue of row.cues ?? []) if (!(onNamedGround && isStepCue(world, cue))) out.push({ cue, from: row.id });
    // A beat marked `cuesLater` gives nothing here: it begins at a moment of the creature's, and the creature's own code gives its cues then.
    for (const b of ix.beatsByAct.get(row.id) ?? []) if (!b.cuesLater) for (const cue of b.cues ?? []) out.push({ cue, from: `${b.creature}/${b.does}` });
  }
  for (const e of r.events) {
    if (e.kind === 'mechanism') {
      const at = setOff.findIndex((m) => m.id === e.id && m.area === e.area);
      // A row marked `cuesLater` gives nothing here: its change comes after the act, and its unit's system gives its cues then.
      // Nor does one marked `cuesAtEvents`: its unit's system gives each at an event of its own.
      const m = at >= 0 ? setOff.splice(at, 1)[0] : undefined;
      if (m && !m.cuesLater && !m.cuesAtEvents) for (const cue of m.cues ?? []) out.push({ cue, from: e.id });
    }
    if (e.kind === 'setBack') { out.push({ cue: e.cue, from: e.id }); out.push({ cue: e.returnCue, from: e.id }); }
    if (e.kind === 'free') {
      const free = world.table.free.find((f) => f.id === e.id);
      const meets = free?.meets ?? [];
      const byWhatItMet = new Set(meets.map((m) => m.cue));
      for (const cue of e.cues) {
        if (byWhatItMet.has(cue) && met !== undefined && !meets.some((m) => m.cue === cue && m.what === met)) continue;
        out.push({ cue, from: e.id });
      }
    }
  }
  return out;
}

/** Where a set-back's row faces, from the obstacle of that name in world/layout.json. */
function facesOf(world: World, row: SetBackRow, fallback: number): number {
  for (const a of world.sources.layout.areas) {
    const o = a.obstacles.find((x) => x.name === row.id);
    if (o?.faces && Math.hypot(o.faces[0], o.faces[2]) > 0) return headingOf(o.faces[0], o.faces[2]);
  }
  return fallback;
}

/** Steps the state one tick: the state of the tick before and the inputs of this tick in; the state and what happened out. */
export function stepState(world: World, before: WorldState, inputs: TickInputs): Stepped {
  const ix = indexOf(world);
  const cfg = world.sources.config;
  const tick = before.tick + 1;
  const events: TickEvent[] = [];
  const was = movingOf(world, before);
  const waters = [...world.ground.waters, ...was.flatMap((m) => m.moving.waters)];
  // The deck of a boat that comes in is his one floor till it lies at its rest, and the deck of one that carries
  // him off from the tick it has left its place: its edge is shut on every side.
  const deck = comingIn(world, before, was) ?? goingOut(world, before, was);
  const movingFloors = was.flatMap((m) => m.moving.floors);
  const floors = deck ? [deck] : [...floorsIn(world, before.walker.table.at), ...movingFloors];
  const holes = deck ? [] : boxesOf(world).shapes;

  // 1. The walker turns and moves. A turn of the rig is about the body, so that a turn alone moves nobody.
  const y0 = before.walker.feet[1];
  const from: [number, number] = [before.walker.feet[0], before.walker.feet[2]];
  const yawDeg = before.walker.rig.yawDeg + inputs.turnDeg;
  const [wasX, wasZ] = turned(from[0] - before.walker.rig.p[0], from[1] - before.walker.rig.p[2], inputs.turnDeg);
  const [hx, hz] = turned(inputs.head.p[0], inputs.head.p[2], yawDeg);
  // What is asked for: the head's own move inside the rig (a walker in a headset who steps), and the move of the inputs.
  let dx = hx - wasX;
  let dz = hz - wasZ;
  const length = Math.hypot(inputs.move.forward, inputs.move.right);
  // After a set-back the move of the inputs is taken as none for as long as a flash runs, whether this set-back laid
  // one or not, and after it till his push has read at rest for a count of ticks or a count of seconds has passed
  // (WalkerPart.stands): a push held through a set-back walks him into no second one. His turn, his head and his
  // hands are taken as ever, and what carries him carries him on.
  const stands = before.walker.flashTicks > 0 || before.walker.stands !== undefined;
  const share = stands ? 0 : Math.min(1, length);
  let gait: WalkerPart['gait'] = 'still';
  let pushX = 0;
  if (share > 0) {
    const wet = before.walker.waterYM !== null;
    gait = wet ? 'wade' : inputs.move.run ? 'run' : 'walk';
    // The wading speed comes in with the depth at his feet (./timing.ts): water that comes up over a floor slows him little by little.
    const speed = speedInWaterMps(world, inputs.move.run ? cfg.walk.runSpeedMps : cfg.walk.walkSpeedMps, before.walker.depthM);
    const { forward: [fx, fz], right: [rx, rz] } = moveBasis(inputs.head.q, yawDeg);
    const d = (share * speed * world.tickSeconds) / length;
    pushX = (fx * inputs.move.forward + rx * inputs.move.right) * d;
    dx += pushX;
    dz += (fz * inputs.move.forward + rz * inputs.move.right) * d;
  }
  // Walls and solid things stop the body; he cannot leave the floors; a rise or a drop over walk.build.stepRiseM
  // is no step.
  // Keep the actual shapes, in order, for both movement and pickup. Only the body reads the step exception.
  const stops = world.ground.solids.map((x) => x.shape);
  const leads = new Map<Shape, readonly [number, number]>();
  const blocksStep: Shape[] = [];
  const logs: BoxShape[] = [];
  let causewayVines: BoxShape | undefined;
  const supportAt = before.walker.table.at;
  const wallId = supportAt === 'causeway.vines' || supportAt === 'causeway.open'
    ? 'causeway.thick-vines-that-close-the-way'
    : supportAt === 'gate.vines' || supportAt === 'gate.socket'
      ? 'gate.leafy-vines-and-hanging-roots-over-the-door' : undefined;
  const touches: Shape[] = [];
  let wallCount = 0;
  let barrier: BoxShape | undefined;
  for (const { moving } of was) for (const x of moving.shapes) {
    // Count every occurrence, including non-solid remnants and duplicate IDs.
    if (x.touch) touches.push(x.shape);
    if (x.id === wallId) {
      wallCount++;
      if (x.solid && x.shape.kind === 'box') barrier = x.shape;
    }
    if (!x.solid) continue;
    stops.push(x.shape);
    if (x.fallenLog && x.shape.kind === 'box') logs.push(x.shape);
    // movingCut only returns this solid while the strands still bar the way.
    if (x.id === 'causeway.thick-vines-that-close-the-way' && x.shape.kind === 'box') causewayVines = x.shape;
    if (x.leadsTo) leads.set(x.shape, x.leadsTo);
    if (x.blocksStep) blocksStep.push(x.shape);
  }
  const body: Body = { halfM: cfg.walk.bodyWidthM / 2, riseM: cfg.walk.build.stepRiseM, headM: inputs.head.p[1], blocksStep };
  const soles = deck ? undefined : world.ground.soleObstacles;
  // A room step, even mixed with a push, keeps its own direction.
  // Room roundoff: subtracting the rig from the feet and turning can lose a few bits of a
  // stationary offset. Only the push itself, larger than that error, can turn a parallel step inward.
  const roomRoundoff = 4 * Number.EPSILON * Math.max(Math.abs(from[0]), Math.abs(from[1]),
    Math.abs(before.walker.rig.p[0]), Math.abs(before.walker.rig.p[2]), Math.abs(hx), Math.abs(hz));
  const returns = !deck && share > 0 && Math.abs(pushX) > roomRoundoff &&
    Math.abs(hx - wasX) <= roomRoundoff && Math.abs(hz - wasZ) <= roomRoundoff ? world.ground.wingReturns : undefined;
  const went = dx === 0 && dz === 0 ? null : moved(floors, stops, from, y0, dx, dz, body, holes, leads, soles, returns);
  const to = went?.to ?? from;
  const y = went?.y ?? standAt(floors, from[0], from[1], y0, body, holes, soles) ?? y0;
  // The ground his own moving covered in this tick, and the floor it ended on: his steps are counted from them (./steps.ts).
  const coveredM = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const underFoot = floorUnder(floors, to[0], to[1], y, EPS_M);
  // Whether that floor names its ground kind: an act of this tick gives its step cue only where it names none (cuesOf).
  const named = underFoot?.ground !== undefined;
  const rig: WalkerPart['rig'] = { p: [to[0] - hx, y, to[1] - hz], yawDeg };
  let table = before.walker.table;
  const letGo = { main: !inputs.grip.main && before.walker.grip.main, other: !inputs.grip.other && before.walker.grip.other };
  // Where he has come to: a going of the table happens when the moving says so, one a tick, and never from outside.
  const going = goingOf(world, table, [to[0], y, to[1]], before.walker.stoodAt, { eyesYM: y + inputs.head.p[1], waterYM: waterAt(waters, to[0], to[1]) });
  let walkedIn = false;
  if (going && !letsGoOfNeed(going, before, letGo) &&
      world.systems.every(s => s.permitsGoing?.(before.slots[s.name], going, world) !== false)) {
    const r = stepTable(world.table, table, { verb: going.verb });
    if (r.ok) {
      table = r.walker;
      walkedIn = true;
      for (const event of r.events) events.push({ kind: 'table', act: going.id, event });
      for (const c of cuesOf(world, r, undefined, named)) events.push({ kind: 'cue', ...c, p: [to[0], y, to[1]] });
    } else if (!goingOf(world, table, before.walker.feet, before.walker.stoodAt, { eyesYM: before.walker.head.p[1], waterYM: before.walker.waterYM })) {
      // Said once, as he comes there: the table holds the way shut (a thing he must carry is not with him).
      events.push({ kind: 'refused', system: 'walk', what: going.id, why: r.why ?? '' });
    }
  }
  let walker = placed(world, rig, inputs, { gait, flashTicks: Math.max(0, before.walker.flashTicks - 1), table }, waters, to);

  // 2. Every system steps.
  let asked: { system: string; by: string } | null = null;
  const slots: WorldState['slots'] = {};
  const gripped = { main: inputs.grip.main && !before.walker.grip.main, other: inputs.grip.other && !before.walker.grip.other };
  const claimedGrip: Partial<Record<HandName, true>> = {};
  const dropRule: TickContext['dropRule'] = {};
  const vines = table.at === 'causeway.vines' ? causewayVines : undefined;
  const ordinary = deck ? undefined :
    { logs, stops, holes, waters, movingFloors, ...(vines ? { causewayVines: vines } : {}) };
  let dropGround: TickContext['dropGround'] = ordinary;
  if (ordinary && !walkedIn && table.at === supportAt && underFoot?.ground !== 'deck' &&
      !movingFloors.some(f => f === underFoot)) {
    if ((supportAt === 'causeway.vines' || supportAt === 'gate.vines') &&
        wallCount === 1 && barrier && stops.includes(barrier)) {
      dropGround = { ...ordinary, resting: { floors, carriers: movingFloors, touches, barriers: [barrier] } };
    } else if ((supportAt === 'causeway.open' || supportAt === 'gate.socket') &&
        wallCount === 0 && !causewayVines) {
      dropGround = { ...ordinary, reseat: { at: supportAt, floors, touches } };
    }
  }
  for (const s of world.systems) {
    function evaluate(input: Input, palm?: Vec3): StepResult {
      if (input.verb === 'take' && input.thing === 'disc' && palm && !deck) {
        const lift = liftDiscAtGrip({ system: s, tick: ctx, palm, floors, stops, holes, waters });
        if (lift) return lift;
      }
      return input.verb === 'pick up' && input.thing && palm && !deck
        ? pickUpAtGrip(input.thing, { system: s, tick: ctx, palm, floors, stops, holes, waters })
        : stepTable(world.table, table, input);
    }
    const ctx: TickContext = {
      world, seed: before.seed, tick, inputs, before, walker, gripped, letGo, claimedGrip,
      get dropGround() { return dropGround; }, dropRule,
      table: () => table,
      stream: streamOf(before.seed, s.name, `tick/${tick}`),
      canPickUp: (thing, palm) => evaluate({ verb: 'pick up', thing }, palm).ok,
      act(input: Input, where?: { p?: Vec3; met?: string }): StepResult {
        const r = evaluate(input, where?.p);
        if (r.ok) {
          // A scene can change the stage before Hands. Never revive this move's evidence.
          if (r.walker.at !== table.at) dropGround = ordinary;
          table = r.walker;
        } else events.push({ kind: 'refused', system: s.name, what: `${input.verb}${input.thing === undefined ? '' : ` ${input.thing}`}`, why: r.why ?? '' });
        for (const event of r.events) events.push({ kind: 'table', ...(r.act === undefined ? {} : { act: r.act }), event });
        for (const c of cuesOf(world, r, where?.met, named)) events.push({ kind: 'cue', ...c, ...(where?.p ? { p: where.p } : {}) });
        return r;
      },
      setBack(by: string): boolean {
        if (!rowAt(ix, table.at)) {
          events.push({ kind: 'refused', system: s.name, what: `set-back (${by})`, why: `the table has no set-back in \`${table.at}\`` });
          return false;
        }
        asked ??= { system: s.name, by };
        return true;
      },
      cue(id: string, p?: Vec3): void {
        if (!ix.cues.has(id)) throw new Error(`The walk: \`${s.name}\` sets off \`${id}\`, which is no cue of the sound list.`);
        events.push({ kind: 'cue', cue: id, from: s.name, ...(p ? { p } : {}) });
      },
    };
    slots[s.name] = s.step(before.slots[s.name], ctx);
  }
  walker = { ...walker, table };
  let state: WorldState = { tick, seed: before.seed, preset: before.preset, walker, slots };

  // 3. What moves, as it stands now. A floor that moved carries the walker who stood on it.
  let now = movingOf(world, state);
  const stoodOn = movingFloors.find((f) => inside(f.shape, before.walker.feet[0], before.walker.feet[2]) && topOf(f.shape) === before.walker.feet[1]);
  const carriedTo = stoodOn && now.flatMap((m) => m.moving.floors).find((f) => f.id === stoodOn.id);
  const d = stoodOn && carriedTo ? [0, 1, 2].map((i) => carriedTo.shape.centre[i] - stoodOn.shape.centre[i]) : [0, 0, 0];
  const watersNow = [...world.ground.waters, ...now.flatMap((m) => m.moving.waters)];
  walker = placed(world, { p: [rig.p[0] + d[0], rig.p[1] + d[1], rig.p[2] + d[2]], yawDeg: rig.yawDeg }, inputs, { gait, flashTicks: walker.flashTicks, table }, watersNow, [to[0] + d[0], to[1] + d[2]]);
  state = { ...state, walker };
  if (d[0] !== 0 || d[1] !== 0 || d[2] !== 0) {
    for (const s of world.systems) {
      if (s.carriedByFloor) slots[s.name] = s.carriedByFloor(slots[s.name], walker, world, [d[0], d[1], d[2]]);
    }
    // Read attached shapes at their new positions. Unchanged slots keep their cached moving shapes.
    now = movingOf(world, state);
  }
  // A shape that meets the body is a touch.
  const half = cfg.walk.bodyWidthM / 2;
  for (const { system, moving } of now) {
    for (const m of moving.shapes) {
      if (!meetsBody(m.shape, walker, half)) continue;
      events.push({ kind: 'touch', system, shape: m.id });
      if (!m.touch) continue;
      if (rowAt(ix, table.at)) asked ??= { system, by: m.id };
      else events.push({ kind: 'refused', system, what: `set-back (${m.id})`, why: `the table has no set-back in \`${table.at}\`` });
    }
  }

  // The water that rises gets the walker when it closes over his eyes. Water that stands (the ground's) never does.
  for (const { system, moving } of now) {
    for (const w of moving.waters) {
      if (!inside(w.shape, walker.feet[0], walker.feet[2]) || topOf(w.shape) < walker.head.p[1] || bottomOf(w.shape) > walker.head.p[1]) continue;
      if (rowAt(ix, table.at)) asked ??= { system, by: w.id };
      else events.push({ kind: 'refused', system, what: `set-back (${w.id})`, why: `the table has no set-back in \`${table.at}\`` });
    }
  }

  // 4. The set-back.
  if (asked !== null) {
    const by: { system: string; by: string } = asked;
    const danger = actsFrom(world.table, table.at).find((r) => r.by === 'danger');
    const row = rowAt(ix, table.at);
    if (row) {
      const point: Vec3 = [row.point[0], row.point[1], row.point[2]];
      // In the obstacle the table steps by its row of the danger. On the point itself it has none: the walker
      // is in the state he is put back to already, and the set-back's own cues sound.
      // Use this tick's settled holds: either hand may have changed since the tick began.
      const settled = slots.hands as HandsSlot | undefined;
      const heldInPriorHand = (thing: string) => {
        const hand = settled?.things?.[thing]?.lastHand;
        if (!hand) return null;
        const held = settled?.hands?.[hand]?.holds ?? null;
        if (held === null) return null;
        const spare = hand === 'main' ? 'other' : 'main';
        // Use the stone after this tick’s grips, not one just released.
        const busy = settled?.stones?.stones.some((s) => s.is === 'held' && s.hand === spare);
        return busy ? { held, spareBusy: true as const } : held;
      };
      const r = danger
        ? stepTable(world.table, table, { verb: danger.verb, ...(danger.thing === undefined ? {} : { thing: danger.thing }) }, heldInPriorHand)
        : restoreAtPoint(world.table, table, heldInPriorHand);
      if (r.ok) {
        table = r.walker;
        for (const event of r.events) if (event.kind !== 'setBack') events.push({ kind: 'table', ...(danger ? { act: danger.id } : {}), event });
        if (danger) {
          for (const c of cuesOf(world, r, undefined, named)) events.push({ kind: 'cue', ...c, p: point });
        } else {
          for (const cue of row.cues) events.push({ kind: 'cue', cue, from: row.id, p: point });
        }
        // The floor under the flash (WalkerPart.flashApart): this set-back lays a flash only where the last one began
        // long enough ago. Sooner, he is put back as ever and no flash is laid: one that runs, runs out as it was.
        const lays = (before.walker.flashApart ?? 0) <= 1;
        const flashTicks = lays ? Math.round(cfg.danger.flashSeconds / world.tickSeconds) : Math.max(0, before.walker.flashTicks - 1);
        events.push({ kind: 'setBack', id: row.id, cause: row.cause, point, by: by.by, flashSeconds: lays ? cfg.danger.flashSeconds : 0, flashTicks: lays ? flashTicks : 0 });
        // The body stands on the point: the rig is put so that the head is over it.
        const yawDeg = facesOf(world, row, rig.yawDeg);
        const [ox, oz] = turned(inputs.head.p[0], inputs.head.p[2], yawDeg);
        const backRig: WalkerPart['rig'] = { p: [point[0] - ox, point[1], point[2] - oz], yawDeg };
        const back = placed(world, backRig, inputs, { gait: 'still', flashTicks, table }, watersNow);
        const put: WorldState['slots'] = {};
        for (const s of world.systems) {
          const ctx: PutBackContext = { world, seed: before.seed, tick, before, walker: back, row, stream: streamOf(before.seed, s.name, `back/${tick}`) };
          put[s.name] = s.putBack ? s.putBack(slots[s.name], ctx) : slots[s.name];
        }
        // The water he stands in is read again, as the obstacle stands now that it is put back.
        state = { ...state, slots: put };
        const putWaters = [...world.ground.waters, ...movingOf(world, state).flatMap((m) => m.moving.waters)];
        state = { ...state, walker: placed(world, backRig, inputs, { gait: 'still', flashTicks, table }, putWaters) };
      }
    }
  }
  // 5. Where a step of the table is counted from, as he stands now.
  const stoodAt = stoodAtOf(world, before.walker, state.walker, walkedIn);
  if (stoodAt) state = { ...state, walker: { ...state.walker, stoodAt } };
  // 6. His steps and his head against the water: the walk's own cues, from his body as he stands now (./steps.ts).
  // A set-back gives neither and begins both anew: its own cues sound, and he stands on the point.
  let stepFell = false;
  if (!events.some((e) => e.kind === 'setBack')) {
    const at = state.walker;
    stepFell = stepFalls(world, before.walker.trodM ?? 0, coveredM);
    const trod = stepOf(world, before.walker.trodM ?? 0, coveredM, { ground: underFoot?.ground, depthM: at.depthM, gait, at: at.table.at });
    if (trod.cue) events.push({ kind: 'cue', ...trod.cue, p: [at.feet[0], at.feet[1], at.feet[2]] });
    const head = headOf(world, before.walker.headUnder === true, at);
    if (head.cue) events.push({ kind: 'cue', ...head.cue, p: [at.head.p[0], at.head.p[1], at.head.p[2]] });
    state = { ...state, walker: { ...at, ...(trod.trodM > 0 ? { trodM: trod.trodM } : {}), ...(head.under ? { headUnder: true as const } : {}) } };
  }
  // The stand after a set-back (WalkerPart.stands): a set-back begins it, with a flash or without. It lasts as long
  // as a flash runs (danger.flashSeconds), and then till his push has read at rest for walk.build.setBackRestTicks
  // in a row since the set-back, or walk.build.setBackStandSeconds after that time was out, whichever comes first.
  // A set-back that laid a flash is held by the flash's own count; one that laid none holds him as long in `holdTicks`.
  const drawn = events.some((e) => e.kind === 'setBack' && e.flashTicks > 0);
  if (events.some((e) => e.kind === 'setBack')) state = { ...state, walker: { ...state.walker, stands: { restTicks: 0, outTicks: 0, ...(drawn ? {} : { holdTicks: Math.round(cfg.danger.flashSeconds / world.tickSeconds) }) } } };
  else if (before.walker.stands) {
    const was = before.walker.stands;
    const holdTicks = Math.max(0, (was.holdTicks ?? 0) - 1);
    // A rest that was whole once stays whole: he who let go for the count inside that time walks as it ends.
    const restTicks = was.restTicks >= cfg.walk.build.setBackRestTicks ? was.restTicks : length > 0 ? 0 : was.restTicks + 1;
    const outTicks = (was.holdTicks ?? 0) > 0 || before.walker.flashTicks > 0 ? 0 : was.outTicks + 1;
    if (holdTicks > 0 || (restTicks < cfg.walk.build.setBackRestTicks && outTicks < Math.round(cfg.walk.build.setBackStandSeconds / world.tickSeconds))) state = { ...state, walker: { ...state.walker, stands: { restTicks, outTicks, ...(holdTicks > 0 ? { holdTicks } : {}) } } };
  }
  // The floor under the flash (WalkerPart.flashApart): a flash that began in this tick sets it whole; else it falls by one, and at 0 it is left out.
  const flashApart = events.some((e) => e.kind === 'setBack' && e.flashTicks > 0) ? Math.round(cfg.walk.build.flashApartSeconds / world.tickSeconds) : Math.max(0, (before.walker.flashApart ?? 0) - 1);
  if (flashApart > 0) state = { ...state, walker: { ...state.walker, flashApart } };
  // 7. His mark on the water and the rings he leaves behind (./marks.ts): the walk's own slot. The mark is there
  // only while his body cuts a water's surface: it is read from him as he stands now and from his own moving in
  // this tick; a set-back put him where he stands. A ring is born with a mark and leaves by its age alone, so the
  // slot is there while he has a mark or a ring is left, and at no other tick.
  // The rings of his hands: one for each act of a hand through a water that this tick's list holds, at its place, wet feet or dry.
  const wasWater = before.slots[WALKER_SLOT] as WalkerWater | undefined;
  // At a tick whose list holds a set-back's event none is born: he was placed, and the act's place is not beside where he stands now; the act and its cue stay in the list (the lead's ruling HR-9 of Dec 14, 2026).
  const handRings = handRingsOf(world, wasWater?.handRings, tick, state.walker.table.at, events.some((e) => e.kind === 'setBack') ? [] : handActsIn(world, events));
  if (state.walker.waterYM !== null || wasWater?.rings !== undefined || handRings.length > 0) {
    const putBack = events.some((e) => e.kind === 'setBack');
    const mark = state.walker.waterYM === null ? null : walkerOnWater(world, state.walker, (putBack ? movingOf(world, state) : now).flatMap((m) => m.moving.floors), putBack ? null : [to[0] - from[0], to[1] - from[1]], EPS_M);
    const rings = ringsOf(world, wasWater?.rings, tick, mark, ringBorn(mark, wasWater?.mark, stepFell, putBack));
    if (mark || rings.length > 0 || handRings.length > 0) {
      const water: WalkerWater = { ...(mark ? { mark } : {}), ...(rings.length > 0 ? { rings } : {}), ...(handRings.length > 0 ? { handRings } : {}) };
      state = { ...state, slots: { ...state.slots, [WALKER_SLOT]: water } };
    }
  }
  // 8. The final hands and room decide the swarm. A08 is a continuous bed, not a tick event.
  if (state.slots.hands || before.slots[LAMP_SLOT]) {
    const lamp = lampStep(world, before, state, ix.states.get(state.walker.table.at), events.some(e => e.kind === 'setBack'));
    if (lamp) {
      state = { ...state, slots: { ...state.slots, [LAMP_SLOT]: lamp } };
      if (lamp.lastTap === tick) {
        const touch = lampAt(world, state)?.insects.find(p => p.tapping);
        if (touch) events.push({ kind: 'cue', cue: 'L09', from: LAMP_SLOT, p: [...touch.point] });
      }
    }
  }
  return { state, events };
}

/** Whether a shape meets the walker's body: round, seen from above, from the floor to the head. */
export function meetsBody(shape: Parameters<typeof inside>[0], walker: Pick<WalkerPart, 'feet' | 'head'>, halfWidthM: number): boolean {
  if (topOf(shape) < walker.feet[1] || bottomOf(shape) > walker.head.p[1]) return false;
  return gapTo(shape, walker.feet[0], walker.feet[2]) <= halfWidthM;
}
