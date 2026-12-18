// The loose stones (kit/02-SUBJECT.md, What the walker can do: "Picks up loose things: stones, the journal, old
// tools", "A stone can be thrown in the water, and ripples spread where it lands"; kit/03-METHOD.md, The hands and
// the tools: "Letting go puts the thing down or throws it with the hand's real speed", "A thrown stone lands, and
// rings spread", "Thin and fast things (the blade, a thrown stone) never rely on the physics step to stay out of a
// wall or a floor: they are swept along their path"; addendum 008, rule 15: one loose stone on the deck).
//
// A stone is no thing of the walk's table and no tool: the hands keep it in their own part of the state
// (./slot.ts, `stones`), plain data, made new at every tick. It stands in no hand's `holds`. This file holds the
// whole of it as plain functions on data; ./systems.ts calls them in the hands' step and ./draw.ts draws what
// they leave. It imports no drawing.
//
// WHERE A STONE LIES. `hands.build.stones.lie` of the config lists each stone: its unit and the x and z of its
// middle. When the world is made it rests on the floor under that place. A world whose ground has no floor there
// has no such stone (a test's own world; ./stones.test.ts holds the world of the site to the floor).
// An entry may name its `part`: the row of ./parts.json its stone is drawn under (`stonePartOf`), so that each stone
// the site lays is a part of its own; an entry that names none is drawn under the stone's own row, `hands.stone`.
// The part is the drawing's alone: the state carries none of it, and the ring of every stone is of `hands.stone`.
//
// THE PICK-UP. At the tick a hand closes: where it holds nothing, no thing of the table is within reach of it, and
// a stone lies within `hands.build.reachM` of it (to the stone's side), the nearest such stone is in that hand.
// The hands report it once: the table's row `pick up` of the thing `stone`.
//
// THE CARRY. The stone is at a hold point in the hand's own frame: under the palm, by half the hand's thickness
// and half the stone (no number of its own, and no pose of the fingers: the hand is shut as it is drawn). A
// set-back leaves it in the hand. A thing of the table that comes into that hand lets the stone fall.
//
// THE THROW. At the tick the hand opens the stone leaves it with the hand's own speed: the hand's move against
// the body that carries it over the last `speedOverTicks` ticks (../walk/geometry.ts, inRig: the walker's going, a
// turn of the rig and a set-back are no move of the hand), turned into the world. A set-back starts the count anew.
//
// THE FLIGHT. On the fixed clock, a tick at a time and each stone once a tick: the speed gains `fallMps2`
// downward, and the straight way of the tick is swept, as a whole and never by sampling, against every floor, every
// solid and every water as they stood at the tick before (the ground, and what moves), each grown by half the
// stone. What it meets first ends the sweep:
// - the top of a floor, from above: it lies there. The floor's ground kind picks the word the table's row goes by
//   (planks, the boat's deck and a creaking plank are wood); a floor that names no kind gives no cue.
// - the top of a solid, from above: it lies there, with no cue (a solid names no ground kind).
// - the side or the underside of a floor or a solid, or the rim of its top: it stops there, outside it, and from
//   then on falls straight down. A stone that falls straight reads no side again, so it cannot go to and fro
//   between two of them: it ends on a top below, in a water, or gone.
// - the surface of a water: it is gone, the row's cue of water is given there, and one ring is born at that tick.
// - nothing, for `flightMostSeconds`, or it is under the lowest ground of the world: it is gone, with no cue.
// A stone that is let go with its middle inside a floor comes to lie on that floor's top; inside a solid, on its
// top where the middle is no deeper than the stone is across, else it falls straight down through it; under a
// water's surface it is gone with no cue and no ring. There is no bounce.
// The landing is reported once: the table's row `throw` of the thing `stone`, with what it met.
//
// THE RINGS. A ring keeps its place, the tick it was born at and its strength (the whole: 1, a thrown stone, as
// ../world/outside.ts reads a ring). It is kept `walk.ringKeepSeconds`, as the walker's own rings are, and a
// set-back takes none away. ./draw.ts hands them to the engine's member for the marks on the water.
//
// A stone is no solid and no shape of the walk: it stops nobody, touches nobody and no creature reads it. A stone
// that is gone stays gone until the world is made anew.
import type { Floor, GroundKind, Pose, Shape, TickContext, Vec3, WalkerPart, Water, World } from '../walk/contract.ts';
import { bottomOf, inRig, inside, topOf, turned, turnedBy } from '../walk/geometry.ts';
import { ringKeepTicks } from '../walk/marks.ts';
import { floorAt, movingOf } from '../walk/state.ts';
import { HANDS, buildOf, type HandName } from './numbers.ts';

/** The thing of the table's two rows (`free:pick up:stone`, `free:throw:stone`). */
export const STONE = 'stone';
/** The part id of a stone as it is drawn where its entry of the list names no part of its own (`stonePartOf`), and of the ring every stone leaves: its row in ./parts.json. */
export const STONE_PART = `${HANDS}.${STONE}`;
/** How strong the ring of a thrown stone is: the whole (../world/outside.ts, Ring: "1 = a thrown stone"). */
const RING_STRENGTH = 1;

/** One stone. `at` is its middle in the world; null once it is gone. */
export interface Stone {
  /** Its unit and its number in that unit, counted from 1 in the config's order: `boardwalk.1`. */
  id: string;
  unit: string;
  is: 'lies' | 'held' | 'flies' | 'gone';
  at: Vec3 | null;
  /** Held: the hand it is in. */
  hand?: HandName;
  /** Held: the hand's last places in the frame of the rig, the newest last, no more than `speedOverTicks` of them. */
  trail?: Vec3[];
  /** Flies: its speed in the world, in metres a second. */
  speed?: Vec3;
  /** Flies: it has met a side and falls straight down; it reads no side again. */
  straight?: true;
  /** Flies: the ticks it has been in the air. */
  flownTicks?: number;
}

/** A ring a stone has left on a water: where, in which unit, the tick it was born at, and how strong. */
export interface StoneRing { unit: string; at: Vec3; bornTick: number; strength: number }

/** The hands' stones in the one state. `rings` is left out while there is none. */
export interface StonesPart { stones: Stone[]; rings?: StoneRing[] }

/** A mark on the water as the engine's member takes it (src/core/draw.ts, WaterMark): a ring has no heading and no speed. */
export interface HandsWaterMark { part: string; unit: string; at: Vec3; bornTick: number; strength: number }

const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The units of the walk's table. */
const unitsOf = (world: World): string[] => [...new Set(world.table.areas.flatMap((a) => a.states.map((s) => s.unit)))];

/**
 * The part a stone is drawn under, by its id (`<unit>.<nth of that unit's entries>`, as `stonesMade` numbers them):
 * the one its entry of `hands.build.stones.lie` names, and where the entry names none, or no entry is this stone's,
 * the stone's own row (STONE_PART). Read from the config at the drawing; the state holds no part.
 */
export function stonePartOf(world: World, id: string): string {
  const count = new Map<string, number>();
  for (const lie of buildOf(world).stones.lie) {
    const nth = (count.get(lie.unit) ?? 0) + 1;
    count.set(lie.unit, nth);
    if (`${lie.unit}.${nth}` === id) return lie.part ?? STONE_PART;
  }
  return STONE_PART;
}

/** The stones as the world is made: each where the config lays it, on the floor under that place. Undefined where none has a floor under it. */
export function stonesMade(world: World): StonesPart | undefined {
  const n = buildOf(world).stones;
  const units = unitsOf(world);
  const count = new Map<string, number>();
  const stones: Stone[] = [];
  for (const lie of n.lie) {
    if (!units.includes(lie.unit)) throw new Error(`The hands: \`hands.build.stones.lie\` of config/showcase.json lays a stone in the unit \`${lie.unit}\`, which is no unit of the walk's table.`);
    const nth = (count.get(lie.unit) ?? 0) + 1;
    count.set(lie.unit, nth);
    const floor = floorAt(world.ground, lie.at[0], lie.at[1]);
    if (floor === null) continue;
    stones.push({ id: `${lie.unit}.${nth}`, unit: lie.unit, is: 'lies', at: [lie.at[0], floor + n.acrossM / 2, lie.at[1]] });
  }
  return stones.length > 0 ? { stones } : undefined;
}

/** Where a stone is in a hand: under the palm, by half the hand's thickness and half the stone, in the hand's own frame. */
export function holdPoint(world: World, hand: Pose): Vec3 {
  const n = buildOf(world);
  return plus(hand.p, turnedBy([0, -(n.handSizeM[1] + n.stones.acrossM) / 2, 0], hand.q));
}

/** The stone a hand holds, or undefined. */
export const stoneIn = (part: StonesPart | undefined, hand: HandName): Stone | undefined => part?.stones.find((s) => s.is === 'held' && s.hand === hand);

/**
 * A closing hand takes the nearest stone that lies within reach of it (to the stone's side), and reports it. The
 * caller has seen that the hand holds nothing and that no thing of the table is within its reach.
 */
export function pickUp(part: StonesPart, hand: HandName, tick: TickContext): StonesPart {
  const n = buildOf(tick.world);
  const at = tick.walker.hands[hand].p;
  let best: { stone: Stone; gap: number } | null = null;
  for (const stone of part.stones) {
    if (stone.is !== 'lies' || stone.at === null) continue;
    const gap = Math.max(0, apart(stone.at, at) - n.stones.acrossM / 2);
    if (gap <= n.reachM && (best === null || gap < best.gap)) best = { stone, gap };
  }
  if (best === null || !tick.act({ verb: 'pick up', thing: STONE }, { p: at }).ok) return part;
  const taken = best.stone;
  const held: Stone = { id: taken.id, unit: taken.unit, is: 'held', at: holdPoint(tick.world, tick.walker.hands[hand]), hand, trail: [inRig(at, tick.walker)] };
  return { ...part, stones: part.stones.map((s) => (s === taken ? held : s)) };
}

/** The hand's own speed in the world, from its last places in the rig's frame and the place it has now. */
function ownSpeed(trail: readonly Vec3[], now: Vec3, walker: WalkerPart, seconds: number): Vec3 {
  if (trail.length === 0) return [0, 0, 0];
  const from = trail[0];
  const over = trail.length * seconds;
  const [x, z] = turned((now[0] - from[0]) / over, (now[2] - from[2]) / over, walker.rig.yawDeg);
  return [x, (now[1] - from[1]) / over, z];
}

/** An opening hand lets its stone go: from where it is, with the hand's own speed. Nothing is reported until it lands. */
export function letGo(part: StonesPart, hand: HandName, tick: TickContext): StonesPart {
  const held = stoneIn(part, hand);
  if (!held) return part;
  const pose = tick.walker.hands[hand];
  const speed = ownSpeed(held.trail ?? [], inRig(pose.p, tick.walker), tick.walker, tick.world.tickSeconds);
  const thrown: Stone = { id: held.id, unit: held.unit, is: 'flies', at: holdPoint(tick.world, pose), speed, flownTicks: 0 };
  return { ...part, stones: part.stones.map((s) => (s === held ? thrown : s)) };
}

/**
 * The held stones brought to where the hands are at the tick's end. `full` says of each hand whether a thing of
 * the table is in it now: a stone in such a hand falls from where it was, with no speed. `fresh` is true after a
 * set-back: the count of the hand's speed starts anew.
 */
export function carried(part: StonesPart, world: World, walker: WalkerPart, full: Record<HandName, boolean>, fresh: boolean): StonesPart {
  if (!part.stones.some((s) => s.is === 'held')) return part;
  const most = buildOf(world).stones.speedOverTicks;
  return {
    ...part,
    stones: part.stones.map((s): Stone => {
      if (s.is !== 'held' || s.hand === undefined) return s;
      if (full[s.hand]) return { id: s.id, unit: s.unit, is: 'flies', at: s.at, speed: [0, 0, 0], flownTicks: 0 };
      const pose = walker.hands[s.hand];
      const here = inRig(pose.p, walker);
      return { ...s, at: holdPoint(world, pose), trail: fresh ? [here] : [...(s.trail ?? []), here].slice(-most) };
    }),
  };
}

/** Where the straight way from `a` to `b` first comes into a shape, as a share of the way from 0 to 1, and by which face. */
export interface Entry { t: number; face: 'top' | 'bottom' | 'side' }

/**
 * Where the straight way from `a` to `b` first comes into a shape grown by `grow` to every side (a box by its own
 * sides, an upright round thing by its radius; both by their top and their underside): the whole way is read at
 * once, however long it is, so a fast thing passes through nothing between two ticks. 'in' where the way starts
 * inside the grown shape; null where it does not come into it.
 */
export function entryOf(s: Shape, grow: number, a: Vec3, b: Vec3): Entry | 'in' | null {
  let near = -Infinity;
  let far = Infinity;
  let face: Entry['face'] = 'side';
  const slab = (from: number, to: number, low: number, high: number, by: Entry['face']): boolean => {
    const d = to - from;
    if (d === 0) return from >= low && from <= high;
    const t1 = (low - from) / d;
    const t2 = (high - from) / d;
    const first = Math.min(t1, t2);
    if (first > near) { near = first; face = by; }
    far = Math.min(far, Math.max(t1, t2));
    return true;
  };
  if (!slab(a[1], b[1], bottomOf(s) - grow, topOf(s) + grow, b[1] < a[1] ? 'top' : 'bottom')) return null;
  const ax = a[0] - s.centre[0];
  const az = a[2] - s.centre[2];
  const bx = b[0] - s.centre[0];
  const bz = b[2] - s.centre[2];
  if (s.kind === 'box') {
    // Into the box's own frame, by the sum ../walk/geometry.ts (inside) makes.
    const c = Math.cos((-s.turnYDeg * Math.PI) / 180);
    const n = Math.sin((-s.turnYDeg * Math.PI) / 180);
    const halfX = s.size[0] / 2 + grow;
    const halfZ = s.size[2] / 2 + grow;
    if (!slab(ax * c + az * n, bx * c + bz * n, -halfX, halfX, 'side')) return null;
    if (!slab(-ax * n + az * c, -bx * n + bz * c, -halfZ, halfZ, 'side')) return null;
  } else {
    const radius = s.radiusM + grow;
    const dx = bx - ax;
    const dz = bz - az;
    const along = dx * dx + dz * dz;
    const out = ax * ax + az * az - radius * radius;
    if (along === 0) {
      if (out > 0) return null;
    } else {
      const half = ax * dx + az * dz;
      const under = half * half - along * out;
      if (under < 0) return null;
      const root = Math.sqrt(under);
      const first = (-half - root) / along;
      if (first > near) { near = first; face = 'side'; }
      far = Math.min(far, (-half + root) / along);
    }
  }
  if (near > far || far < 0 || near > 1) return null;
  return near < 0 ? 'in' : { t: near, face };
}

/** What a stone in the air may meet at a tick: the floors, the solids and the waters as they stood at the tick before. */
export interface Meetable { floors: readonly Floor[]; solids: readonly { id: string; shape: Shape }[]; waters: readonly Water[] }

/** The floors, solids and waters a flight reads at a tick: the ground's and the moving ones, the floors that are none in the table's unit left out. */
export function meetableAt(tick: TickContext): Meetable {
  const { world } = tick;
  const at = tick.table().at;
  const unit = world.table.areas.flatMap((a) => a.states).find((s) => s.id === at)?.unit;
  const moving = movingOf(world, tick.before).map((m) => m.moving);
  return {
    floors: [...world.ground.floors, ...moving.flatMap((m) => m.floors)].filter((f) => unit === undefined || !(f.notIn ?? []).includes(unit)),
    solids: [...world.ground.solids, ...moving.flatMap((m) => m.shapes.filter((s) => s.solid))],
    waters: [...world.ground.waters, ...moving.flatMap((m) => m.waters)],
  };
}

/** What ended a tick's sweep. */
export type Met =
  | { what: 'floor'; t: number; floor: Floor }
  | { what: 'solid'; t: number; solid: { id: string; shape: Shape } }
  | { what: 'side'; t: number }
  | { what: 'through'; t: number }
  | { what: 'water'; t: number; water: Water }
  | { what: 'under water'; t: number; water: Water };

// At one share of the way the first of these is met: under a water at the start, then a floor's top, a solid's top, a side, and a water's surface.
const RANK: Record<Met['what'], number> = { 'under water': 0, floor: 1, solid: 2, side: 3, through: 4, water: 5 };

/**
 * What the straight way of one tick from `a` to `b` meets first, for a stone of half size `half`; null where it
 * meets nothing. `straight` is true for a stone that falls straight down: it reads tops and waters, and no side.
 */
export function firstMet(ground: Meetable, a: Vec3, b: Vec3, half: number, straight: boolean): Met | null {
  let best: Met | null = null;
  const offer = (met: Met): void => {
    if (best === null || met.t < best.t || (met.t === best.t && RANK[met.what] < RANK[best.what])) best = met;
  };
  const at = (t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const body = (shape: Shape, lands: (t: number) => Met, isFloor: boolean): void => {
    const top = topOf(shape);
    // From above onto its top: the middle comes down to half a stone over the top, over the shape itself.
    if (a[1] >= top && b[1] < top + half) {
      const t = a[1] <= top + half ? 0 : (a[1] - (top + half)) / (a[1] - b[1]);
      const p = at(t);
      if (inside(shape, p[0], p[2])) { offer(lands(t)); return; }
    }
    // Its middle stands inside the body: let go there, or stopped there by another's side.
    if (a[1] < top && a[1] >= bottomOf(shape) && inside(shape, a[0], a[2])) {
      if (isFloor || a[1] >= top - 2 * half) offer(lands(0));
      else if (!straight) offer({ what: 'through', t: 0 });
      return;
    }
    if (straight) return;
    const grown = entryOf(shape, half, a, b);
    if (grown === null) return;
    if (grown !== 'in') { offer({ what: 'side', t: grown.t }); return; }
    // It starts nearer than half a stone to the shape and outside it: only a way into the shape itself is met.
    const plain = entryOf(shape, 0, a, b);
    if (plain === null || plain === 'in') return;
    offer(plain.face === 'top' ? lands(plain.t) : { what: 'side', t: plain.t });
  };
  for (const floor of ground.floors) body(floor.shape, (t) => ({ what: 'floor', t, floor }), true);
  for (const solid of ground.solids) body(solid.shape, (t) => ({ what: 'solid', t, solid }), false);
  for (const water of ground.waters) {
    const top = topOf(water.shape);
    if (a[1] <= top) {
      if (inside(water.shape, a[0], a[2])) offer({ what: 'under water', t: 0, water });
    } else if (b[1] <= top) {
      const t = (a[1] - top) / (a[1] - b[1]);
      const p = at(t);
      if (inside(water.shape, p[0], p[2])) offer({ what: 'water', t, water });
    }
  }
  return best;
}

/** The word the table's row of the throw goes by for each ground kind of a floor (../walk/everywhere.ts, `meets`): planks, the boat's deck and a creaking plank are wood. */
const MET_BY_GROUND: Record<GroundKind, string> = { deck: 'wood', planks: 'wood', 'creaking plank': 'wood', mud: 'mud', stone: 'stone', litter: 'litter' };

/**
 * What a thrown stone met, in the words of the table's row (`what` of its `meets`): the entry of that very word,
 * or else the one entry that holds it (leaf litter). A word the row does not have is handed as it is, and gives no cue.
 */
export function metWord(world: World, word: string): string {
  const meets = world.table.free.find((f) => f.verb === 'throw' && f.thing === STONE)?.meets ?? [];
  const holding = meets.filter((m) => m.what.split(/[^a-z]+/).includes(word));
  return meets.find((m) => m.what === word)?.what ?? (holding.length === 1 ? holding[0].what : word);
}

const lowest = new WeakMap<object, number>();

/** The lowest underside of the ground of a world: a stone under it has left the world. */
function lowestOf(world: World): number {
  let low = lowest.get(world.ground);
  if (low === undefined) {
    low = Math.min(0, ...[...world.ground.floors, ...world.ground.solids, ...world.ground.waters].map((g) => bottomOf(g.shape)));
    lowest.set(world.ground, low);
  }
  return low;
}

/**
 * The unit of a ring on a water: the unit the water's id begins with. Where sheets of several units lie over one
 * another at the place (the swamp's water of two neighbouring units), the unit of the state the table stands in if
 * it is one of them, else the first of them in the ground's order. Without a prefix, a layout water's exact
 * name can still tell its unit. Where it tells none or more than one, keep the table's unit.
 */
function unitOfWaters(world: World, waters: readonly Water[], at: string): string {
  const units = unitsOf(world);
  const own = waters.flatMap((w) => units.filter((u) => w.id.startsWith(`${u}.`)));
  const stands = world.table.areas.flatMap((a) => a.states).find((s) => s.id === at)?.unit;
  if (own.length) return stands !== undefined && own.includes(stands) ? stands : own[0];
  const named = new Set<string>();
  for (const area of world.sources.layout.areas) {
    if (!units.includes(area.unit)) continue;
    if (area.solids?.some((s) => s.kind === 'water' && waters.some((w) => w.id === s.name))) named.add(area.unit);
  }
  return named.size === 1 ? [...named][0] : stands ?? units[0];
}

/**
 * Every stone in the air flown by one tick, each once: its way of the tick swept, and what it met reported. The
 * stones that are let go later in this same tick are not in the air yet: they fly from the next tick.
 */
export function flown(part: StonesPart, tick: TickContext): StonesPart {
  if (!part.stones.some((s) => s.is === 'flies')) return part;
  const { world } = tick;
  const n = buildOf(world).stones;
  const half = n.acrossM / 2;
  const seconds = world.tickSeconds;
  const ground = meetableAt(tick);
  const rings: StoneRing[] = [];
  const landed = (met: string, p: Vec3): void => { tick.act({ verb: 'throw', thing: STONE }, { p, met }); };
  const stones = part.stones.map((s): Stone => {
    if (s.is !== 'flies' || s.at === null) return s;
    const gone: Stone = { id: s.id, unit: s.unit, is: 'gone', at: null };
    const was = s.speed ?? [0, 0, 0];
    const speed: Vec3 = s.straight ? [0, was[1] - n.fallMps2 * seconds, 0] : [was[0], was[1] - n.fallMps2 * seconds, was[2]];
    const a = s.at;
    const b: Vec3 = [a[0] + speed[0] * seconds, a[1] + speed[1] * seconds, a[2] + speed[2] * seconds];
    const met = firstMet(ground, a, b, half, s.straight === true);
    const flownTicks = (s.flownTicks ?? 0) + 1;
    if (met === null) {
      if (flownTicks * seconds > n.flightMostSeconds || b[1] < lowestOf(world)) { landed('nothing', b); return gone; }
      return { ...s, at: b, speed, flownTicks };
    }
    const p: Vec3 = [a[0] + (b[0] - a[0]) * met.t, a[1] + (b[1] - a[1]) * met.t, a[2] + (b[2] - a[2]) * met.t];
    if (met.what === 'floor' || met.what === 'solid') {
      const rest: Vec3 = [p[0], topOf(met.what === 'floor' ? met.floor.shape : met.solid.shape) + half, p[2]];
      const kind = met.what === 'floor' ? met.floor.ground : undefined;
      landed(kind === undefined ? (met.what === 'floor' ? 'a floor that names no ground kind' : 'a solid, which names no ground kind') : metWord(world, MET_BY_GROUND[kind]), rest);
      return { id: s.id, unit: s.unit, is: 'lies', at: rest };
    }
    if (met.what === 'water') {
      const where: Vec3 = [p[0], topOf(met.water.shape), p[2]];
      landed(metWord(world, 'water'), where);
      // Every sheet whose surface lies at that height over the place: the one met, and any of a neighbouring unit that lies in it.
      const sheets = ground.waters.filter((w) => w === met.water || (topOf(w.shape) === where[1] && inside(w.shape, where[0], where[2])));
      rings.push({ unit: unitOfWaters(world, sheets, tick.table().at), at: where, bornTick: tick.tick, strength: RING_STRENGTH });
      return gone;
    }
    if (met.what === 'under water') { landed('under the water', p); return gone; }
    // A side, or the inside of a solid: from here it falls straight down, and reads no side again.
    if (flownTicks * seconds > n.flightMostSeconds) { landed('nothing', p); return gone; }
    return { id: s.id, unit: s.unit, is: 'flies', at: p, speed: [0, 0, 0], straight: true, flownTicks };
  });
  return rings.length > 0 ? { ...part, stones, rings: [...(part.rings ?? []), ...rings] } : { ...part, stones };
}

/** The rings that are kept at a tick: those no older than `walk.ringKeepSeconds`. The field leaves with the last of them. */
export function ringsKept(part: StonesPart, world: World, tick: number): StonesPart {
  if (part.rings === undefined) return part;
  const keep = ringKeepTicks(world);
  const kept = part.rings.filter((r) => tick - r.bornTick <= keep);
  if (kept.length === part.rings.length) return part;
  return kept.length > 0 ? { ...part, rings: kept } : { stones: part.stones };
}

/** The rings of the stones as marks on the water, the oldest first: each keeps the tick it was born at, and has no heading and no speed. */
export function stoneMarks(part: StonesPart | undefined): HandsWaterMark[] {
  return (part?.rings ?? []).map((r): HandsWaterMark => ({ part: STONE_PART, unit: r.unit, at: [r.at[0], r.at[1], r.at[2]], bornTick: r.bornTick, strength: r.strength }));
}
