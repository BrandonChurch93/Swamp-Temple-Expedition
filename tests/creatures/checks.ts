// The checks of kit/03-METHOD.md, The creatures, as the tests run them on a legged rig: each takes a run of ticks
// and gives back what is wrong in words, one line a fault, so that a test can show the check failing on a broken
// copy of the run. The limits are the config's (`method.creatureChecks`), read by code.
import type { DrawList } from '../../src/core/draw.ts';
import type { Quat, Shape, TickEvent, Vec3, World } from '../../src/walk/contract.ts';
import { bottomOf, gapOrDepth, topOf } from '../../src/walk/geometry.ts';
import { add, bodyTurn, dist, distFlat, dot, facing, len, mix3, quatTimes, sub, turned } from '../../src/creatures/math.ts';
import { alligatorNumbers, bedUnder, eyesOf, onLine, piecesOf, type Animal } from '../../src/creatures/alligator/rig.ts';
import { SPIDER_BOXES, boxes as spiderBoxes, type MeasuredBox } from '../../src/creatures/spider/draw.ts';
import { CORNERS, PAIRS, SIDES, bodyPieces, carryAt, fangsOf, floorUnder, holdTicks, homeOf, spiderNumbers, spiderPose, type SpiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { GAITS } from '../../src/creatures/spider/system.ts';
import { sources, type Tick } from './hall.ts';

export interface Limits { footSlideMaxMm: number; legReachMissMaxMm: number; jointPastLimitMaxDegrees: number; throughFloorOrBodyMaxMm: number; sameFrameDraws: number }

/** The limits of the config's checks on the creatures. A key that is no number fails by its name. */
export function limitsOf(): Limits {
  const checks = (sources.config as unknown as { method: { creatureChecks: Record<string, unknown> } }).method.creatureChecks;
  const n = (key: keyof Limits): number => {
    const v = checks[key];
    if (typeof v !== 'number') throw new Error(`method.creatureChecks.${key} is not a number in the config.`);
    return v;
  };
  return { footSlideMaxMm: n('footSlideMaxMm'), legReachMissMaxMm: n('legReachMissMaxMm'), jointPastLimitMaxDegrees: n('jointPastLimitMaxDegrees'), throughFloorOrBodyMaxMm: n('throughFloorOrBodyMaxMm'), sameFrameDraws: n('sameFrameDraws') };
}

const MM = 1000;

/** How far the length of a turn may stand from one: the drawing contract's own nearness (src/core/draw.ts), kept here for the boxes that are measured and not drawn. */
const TURN_NEAR = 1e-6;

/**
 * What is wrong with the boxes the spider is measured by, in words, one line a fault; empty where nothing is. A measured box is no
 * thing to draw and carries no flag of a stand-in (the lead's ruling of Dec 9, 2026, 2:34 PM MT). It is whole as the drawing contract
 * asks of a box: an object, a unit of the config, a part, a piece named once, a place, a turn of length one, three sizes above zero.
 */
export function measuredFaults(boxes: readonly MeasuredBox[], units: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const numbers = (v: unknown, count: number): v is number[] => Array.isArray(v) && v.length === count && v.every((x) => typeof x === 'number' && Number.isFinite(x));
  boxes.forEach((box: MeasuredBox | null | undefined, i) => {
    // As the contract says of a thing that is no object ("it is not a thing to draw"): named, and on to the next box.
    if (!box || typeof box !== 'object') return void out.push(`box ${i}: it is not a box to measure by`);
    const say = (text: string) => out.push(`box ${i} (${String(box.part)} / ${String(box.piece)}): ${text}`);
    if ((box.is as string) !== 'measure') say(`it is called "${String(box.is)}", not a measure`);
    if ('standIn' in box) say('it carries the flag of a stand-in');
    if (typeof box.unit !== 'string' || !units.includes(box.unit)) say(`its unit "${String(box.unit)}" is not a unit of the config`);
    if (typeof box.part !== 'string' || box.part === '') say('it names no part');
    if (typeof box.piece !== 'string' || box.piece === '') say('its piece has no name');
    const key = `${box.part}\u0000${box.piece}`;
    if (seen.has(key)) say('its part and piece stand twice among the boxes');
    seen.add(key);
    const p: unknown = box.pose?.p;
    const q: unknown = box.pose?.q;
    if (!numbers(p, 3)) say('its place is not three numbers');
    if (!numbers(q, 4)) say('its turn is not four numbers');
    else if (Math.abs(Math.hypot(...q) - 1) > TURN_NEAR) say(`its turn is not a unit quaternion (length ${Math.hypot(...q)})`);
    const size: unknown = box.shape?.kind === 'box' ? box.shape.size : null;
    if (!numbers(size, 3) || !size.every((v) => v > 0)) say('the sizes of its box are not three numbers above zero');
  });
  return out;
}

/** A spider at a tick: its part of the state. */
export interface SpiderTick { tick: number; spider: SpiderSlot }
export const spiderTicks = (ticks: readonly Tick[]): SpiderTick[] => ticks.map((t) => ({ tick: t.state.tick, spider: t.spider }));

/** No foot slides: a foot that bears on the floor at two ticks that follow one another is at one place in both. */
export function slideFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const out: string[] = [];
  for (let i = 1; i < ticks.length; i += 1) {
    if (ticks[i].tick !== ticks[i - 1].tick + 1) continue;
    const before = spiderPose(ticks[i - 1].spider, ticks[i - 1].tick, world);
    const now = spiderPose(ticks[i].spider, ticks[i].tick, world);
    now.legs.forEach((leg, k) => {
      if (!leg.planted || !before.legs[k].planted) return;
      const mm = dist(leg.foot, before.legs[k].foot) * MM;
      if (mm > limits.footSlideMaxMm) out.push(`tick ${ticks[i].tick} (${ticks[i].spider.action}): the foot of leg ${k} slides ${mm.toFixed(3)} mm`);
    });
  }
  return out;
}

/** No leg fails to reach: the tip of every leg comes to where its foot is asked to be. */
export function reachFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const out: string[] = [];
  for (const t of ticks) {
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      const mm = Math.max(leg.missM, dist(leg.tip, leg.foot)) * MM;
      if (mm > limits.legReachMissMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): leg ${k} misses its foot by ${mm.toFixed(3)} mm`);
    });
  }
  return out;
}

/**
 * Nothing goes into the floor: no tip of a leg and no knee lies under the floor below it, and no corner of a box of
 * the body or of a fang as it is drawn at that tick. A leg is measured by the line of its bones: the thickness of its
 * stand-in is not the leg's.
 */
export function floorFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const n = spiderNumbers(world);
  const out: string[] = [];
  for (const t of ticks) {
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      for (const [name, p] of [['tip', leg.tip], ['knee', leg.knee]] as const) {
        const mm = (floorUnder(world, n, p[0], p[2]) - p[1]) * MM;
        if (mm > limits.throughFloorOrBodyMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): the ${name} of leg ${k} is ${mm.toFixed(3)} mm under the floor`);
      }
    });
    for (const thing of spiderBoxes(t.spider, t.tick, world)) {
      if (thing.is !== 'measure' || thing.shape.kind !== 'box' || (thing.part !== SPIDER_BOXES.body && thing.part !== SPIDER_BOXES.fangs)) continue;
      const size = thing.shape.size;
      let worst = 0;
      for (const c of CORNERS) {
        const at = add(thing.pose.p, turned(thing.pose.q, [c[0] * size[0], c[1] * size[1], c[2] * size[2]]));
        worst = Math.max(worst, (floorUnder(world, n, at[0], at[2]) - at[1]) * MM);
      }
      if (worst > limits.throughFloorOrBodyMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): the ${thing.piece} is ${worst.toFixed(3)} mm under the floor`);
    }
  }
  return out;
}

/** A rounding's worth of an angle, in degrees: a knee that the rig holds at its limit is measured back from its drawn bones to within this, and is not past it. */
const ROUNDING_DEGREES = 1e-9;

/**
 * No joint goes past its limit: the knee of every leg, the angle between its two bones as they are drawn, stays
 * within the rig's two limits. `poseOf` is the rig's own pose; a test hands in another to show the check failing.
 */
export function jointFaults(world: World, ticks: readonly SpiderTick[], limits: Limits, poseOf: (slot: SpiderSlot, tick: number, world: World) => SpiderPose = spiderPose): string[] {
  const n = spiderNumbers(world);
  const out: string[] = [];
  for (const t of ticks) {
    poseOf(t.spider, t.tick, world).legs.forEach((leg, k) => {
      const upper = sub(leg.hip, leg.knee);
      const lower = sub(leg.tip, leg.knee);
      const degrees = (Math.acos(Math.max(-1, Math.min(1, dot(upper, lower) / (len(upper) * len(lower))))) * 180) / Math.PI;
      const past = Math.max(n.kneeMinDeg - degrees, degrees - n.kneeMaxDeg);
      if (past > limits.jointPastLimitMaxDegrees + ROUNDING_DEGREES) out.push(`tick ${t.tick} (${t.spider.action}): the knee of leg ${k} stands at ${degrees.toFixed(3)} degrees, ${past.toFixed(3)} past its limit`);
    });
  }
  return out;
}

/** How many places along a lower leg are measured against the body, its two ends among them: the checks' own. */
const LEG_PLACES = 5;

/**
 * No leg goes into the creature's own body: no place along a lower leg, from the knee to the tip, lies inside a box
 * of the body as it is drawn at that tick. The upper leg starts at the hip, which sits on the body, and is not measured.
 */
export function bodyFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const out: string[] = [];
  for (const t of ticks) {
    const boxes = spiderBoxes(t.spider, t.tick, world).filter((thing) => thing.is === 'measure' && thing.part === SPIDER_BOXES.body && thing.shape.kind === 'box');
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      let worst = 0;
      for (let i = 0; i < LEG_PLACES; i += 1) {
        const at = mix3(leg.knee, leg.tip, i / (LEG_PLACES - 1));
        for (const box of boxes) {
          if (box.is !== 'measure' || box.shape.kind !== 'box') continue;
          const [x, y, z, w] = box.pose.q;
          const own = turned([-x, -y, -z, w], sub(at, box.pose.p));
          const deep = Math.min(...box.shape.size.map((size, axis) => size / 2 - Math.abs(own[axis])));
          worst = Math.max(worst, deep * MM);
        }
      }
      if (worst > limits.throughFloorOrBodyMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): the lower leg ${k} is ${worst.toFixed(3)} mm inside the body`);
    });
  }
  return out;
}

/**
 * Nothing goes into a wall: no place along a bone of a leg, and no corner of a box of the body or of a fang as it is
 * drawn at that tick, lies inside a solid of the world's ground. A leg is measured by the line of its bones.
 */
export function wallFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const out: string[] = [];
  const deepIn = (shape: Shape, p: Vec3): number => Math.min(-gapOrDepth(shape, p[0], p[2]), topOf(shape) - p[1], p[1] - bottomOf(shape));
  for (const t of ticks) {
    const places: { what: string; p: Vec3 }[] = [];
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      for (let i = 0; i < LEG_PLACES; i += 1) {
        places.push({ what: `the upper leg ${k}`, p: mix3(leg.hip, leg.knee, i / (LEG_PLACES - 1)) });
        places.push({ what: `the lower leg ${k}`, p: mix3(leg.knee, leg.tip, i / (LEG_PLACES - 1)) });
      }
    });
    for (const thing of spiderBoxes(t.spider, t.tick, world)) {
      if (thing.is !== 'measure' || thing.shape.kind !== 'box' || (thing.part !== SPIDER_BOXES.body && thing.part !== SPIDER_BOXES.fangs)) continue;
      const size = thing.shape.size;
      for (const c of CORNERS) places.push({ what: `the ${thing.piece}`, p: add(thing.pose.p, turned(thing.pose.q, [c[0] * size[0], c[1] * size[1], c[2] * size[2]])) });
    }
    for (const solid of world.ground.solids) {
      let worst = 0;
      let what = '';
      for (const place of places) {
        const mm = deepIn(solid.shape, place.p) * MM;
        if (mm > worst) [worst, what] = [mm, place.what];
      }
      if (worst > limits.throughFloorOrBodyMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): ${what} is ${worst.toFixed(3)} mm inside the solid "${solid.id}"`);
    }
  }
  return out;
}

/** How far a place lies from a bone, both seen from above, in metres. */
function flatToBone(at: Vec3, a: Vec3, b: Vec3): number {
  const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
  const long = dx * dx + dz * dz;
  const k = long === 0 ? 0 : Math.min(1, Math.max(0, ((at[0] - a[0]) * dx + (at[2] - a[2]) * dz) / long));
  return Math.hypot(at[0] - (a[0] + dx * k), at[2] - (a[2] + dz * k));
}

/** The twelve edges of a box, as pairs of its corners: two corners that differ along one axis only. */
const EDGES = CORNERS.flatMap((a, i) => CORNERS.flatMap((b, j) => (i < j && a.filter((x, axis) => x !== b[axis]).length === 1 ? [[i, j] as const] : [])));

/**
 * How near the spider lies to the walker's middle line (the upright line through his feet), seen from above, in
 * metres, and which part of it is the nearest: the bones of its legs less half their thickness, and the boxes of
 * its body and fangs as they are drawn at that tick. Nought where the line goes through a box.
 */
export function wayClearM(world: World, t: SpiderTick, feet: Vec3): { clearM: number; what: string } {
  const n = spiderNumbers(world);
  let best = { clearM: Infinity, what: '' };
  const take = (clearM: number, what: string): void => { if (clearM < best.clearM) best = { clearM: Math.max(0, clearM), what }; };
  spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
    take(flatToBone(feet, leg.hip, leg.knee) - n.legThickM / 2, `the upper leg ${k}`);
    take(flatToBone(feet, leg.knee, leg.tip) - n.legThickM / 2, `the lower leg ${k}`);
  });
  for (const thing of spiderBoxes(t.spider, t.tick, world)) {
    if (thing.is !== 'measure' || thing.shape.kind !== 'box' || (thing.part !== SPIDER_BOXES.body && thing.part !== SPIDER_BOXES.fangs)) continue;
    const size = thing.shape.size;
    const [x, y, z, w] = thing.pose.q;
    const back: Quat = [-x, -y, -z, w];
    const from = turned(back, sub([feet[0], thing.pose.p[1], feet[2]], thing.pose.p));
    const along = turned(back, [0, 1, 0]);
    let [enter, leave] = [-Infinity, Infinity];
    for (let axis = 0; axis < size.length; axis += 1) {
      const half = size[axis] / 2;
      if (along[axis] === 0) { if (Math.abs(from[axis]) > half) [enter, leave] = [Infinity, -Infinity]; continue; }
      const [a, b] = [(-half - from[axis]) / along[axis], (half - from[axis]) / along[axis]];
      [enter, leave] = [Math.max(enter, Math.min(a, b)), Math.min(leave, Math.max(a, b))];
    }
    if (enter <= leave) { take(0, `the ${thing.piece}`); continue; }
    const corners = CORNERS.map((c) => add(thing.pose.p, turned(thing.pose.q, [c[0] * size[0], c[1] * size[1], c[2] * size[2]])));
    for (const [i, j] of EDGES) take(flatToBone(feet, corners[i], corners[j]), `the ${thing.piece}`);
  }
  return best;
}

/**
 * The fallen spider lies beside the walker's way and never on it (the lead's note n2170 of Dec 4, 2026): at no tick
 * is a part of it nearer to the walker's middle line than `leastM`. One line for the nearest tick, or none.
 */
export function wayFaults(world: World, ticks: readonly (SpiderTick & { feet: Vec3 })[], leastM: number): string[] {
  let worst: { clearM: number; what: string; tick: number } | null = null;
  for (const t of ticks) {
    const at = wayClearM(world, t, t.feet);
    if (worst === null || at.clearM < worst.clearM) worst = { ...at, tick: t.tick };
  }
  return worst !== null && worst.clearM < leastM ? [`tick ${worst.tick}: ${worst.what} lies ${worst.clearM.toFixed(3)} m from the walker's middle line, nearer than ${leastM.toFixed(3)} m`] : [];
}

/**
 * The alligator never goes into the bed: no corner of a piece of its body or of an eye bump lies under the bed
 * below it. The bed at a place is the lowest floor there that lies under the animal as it rests on the water.
 */
export function bedFaults(world: World, animals: readonly Animal[], limits: Limits): string[] {
  const n = alligatorNumbers(world);
  const out: string[] = [];
  for (const animal of animals) {
    const restY = onLine(n.lines[animal.line], animal.alongM).p[1] + n.liftM - n.size[1] / 2;
    let worst = 0;
    for (const piece of [...piecesOf(animal, n), ...eyesOf(animal, n)]) {
      for (const c of CORNERS) {
        const at = add(piece.p, turned(piece.q, [c[0] * piece.size[0], c[1] * piece.size[1], c[2] * piece.size[2]]));
        const bed = bedUnder(world, at[0], at[2], restY);
        if (bed !== null) worst = Math.max(worst, (bed - at[1]) * MM);
      }
    }
    if (worst > limits.throughFloorOrBodyMaxMm) out.push(`line ${animal.line}, ${animal.alongM.toFixed(2)} m along, ${animal.deepM.toFixed(3)} m under: the alligator is ${worst.toFixed(3)} mm in the bed`);
  }
  return out;
}

/** Into how many places each way a piece of the alligator is cut where it is measured against the solids: the checks' own. */
const PIECE_PLACES = 3;

/**
 * The alligator goes into no solid of the world's ground (a trunk, a post, a deck): no place of a piece of its
 * body or of an eye bump, cut into places across, up and along, lies inside one. Kit/addenda/008, rules 3 and 6,
 * laid its lines clear of them.
 */
export function solidFaults(world: World, animals: readonly Animal[], limits: Limits): string[] {
  const n = alligatorNumbers(world);
  const out: string[] = [];
  const deepIn = (shape: Shape, p: Vec3): number => Math.min(-gapOrDepth(shape, p[0], p[2]), topOf(shape) - p[1], p[1] - bottomOf(shape));
  const steps = Array.from({ length: PIECE_PLACES }, (_, i) => i / (PIECE_PLACES - 1) - 1 / 2);
  for (const animal of animals) {
    const places: Vec3[] = [];
    for (const piece of [...piecesOf(animal, n), ...eyesOf(animal, n)]) {
      for (const x of steps) for (const y of steps) for (const z of steps) places.push(add(piece.p, turned(piece.q, [x * piece.size[0], y * piece.size[1], z * piece.size[2]])));
    }
    for (const solid of world.ground.solids) {
      const worst = Math.max(0, ...places.map((p) => deepIn(solid.shape, p) * MM));
      if (worst > limits.throughFloorOrBodyMaxMm) out.push(`line ${animal.line}, ${animal.alongM.toFixed(2)} m along, ${animal.deepM.toFixed(3)} m under: the alligator is ${worst.toFixed(3)} mm inside the solid "${solid.id}"`);
    }
  }
  return out;
}

/** Whether the stretch from `a` to `b` passes through a box of a size about its middle, all in the box's own frame. */
function crosses(a: Vec3, b: Vec3, middle: Vec3, size: Vec3): boolean {
  let from = 0;
  let to = 1;
  for (let axis = 0; axis < 3; axis += 1) {
    const way = b[axis] - a[axis];
    const lo = middle[axis] - size[axis] / 2 - a[axis];
    const hi = middle[axis] + size[axis] / 2 - a[axis];
    if (way === 0) {
      if (lo > 0 || hi < 0) return false;
      continue;
    }
    from = Math.max(from, Math.min(lo / way, hi / way));
    to = Math.min(to, Math.max(lo / way, hi / way));
    if (from > to) return false;
  }
  return true;
}

/** Into how many pieces a line of sight and a bone are cut where the two are measured against each other, and how near its end a line of sight stops, as a part of its length: the checks' own. */
const SIGHT_PIECES = 20;
const SIGHT_SHORT01 = 0.999;

/** The knees stay out to the side when the body rears (kit/03-METHOD.md, The creatures): each stands out from its hip to its own side of the body. */
export function kneesOutFaults(world: World, ticks: readonly SpiderTick[]): string[] {
  const out: string[] = [];
  for (const t of ticks) {
    const pose = spiderPose(t.spider, t.tick, world);
    const right = turned(bodyTurn(pose.yawDeg, 0, 0), [1, 0, 0]);
    pose.legs.forEach((leg, k) => {
      const outM = (k < PAIRS ? -1 : 1) * dot(sub(leg.knee, leg.hip), right);
      if (!(outM > 0)) out.push(`tick ${t.tick} (${t.spider.action}): the knee of leg ${k} stands ${(-outM).toFixed(3)} m in from its hip, not out to its side`);
    });
  }
  return out;
}

/**
 * The fangs show in the reared pose from the walker's view (kit/03-METHOD.md, The creatures): the middle and
 * every corner of each fang is seen from the walker's eyes, hidden neither by a box of the body nor by a bone
 * of a leg.
 */
export function fangsShownFaults(world: World, ticks: readonly (SpiderTick & { eye: Vec3 })[]): string[] {
  const n = spiderNumbers(world);
  const out: string[] = [];
  for (const t of ticks) {
    const pose = spiderPose(t.spider, t.tick, world);
    const pieces = bodyPieces(pose.p, pose.q, pose.abdomenDeg, n);
    for (const fang of fangsOf(pose, n, world)) {
      const places = [fang.p, ...CORNERS.map((c) => add(fang.p, turned(fang.q, [c[0] * n.fang[0], c[1] * n.fang[1], c[2] * n.fang[2]])))];
      let hidden = 0;
      for (const place of places) {
        // Each box of the body as it stands at the tick, the sight measured in the box's own frame.
        const byBody = pieces.some((piece) => {
          const back: Quat = [-piece.q[0], -piece.q[1], -piece.q[2], piece.q[3]];
          const eye = turned(back, sub(t.eye, piece.p));
          return crosses(eye, mix3(eye, turned(back, sub(place, piece.p)), SIGHT_SHORT01), [0, 0, 0], piece.size);
        });
        const byLeg = pose.legs.some((leg) => [[leg.hip, leg.knee], [leg.knee, leg.tip]].some(([from, to]) => {
          for (let i = 0; i <= SIGHT_PIECES; i += 1) for (let k = 0; k <= SIGHT_PIECES; k += 1) if (dist(mix3(t.eye, place, i / SIGHT_PIECES), mix3(from, to, k / SIGHT_PIECES)) < n.legThickM / 2) return true;
          return false;
        }));
        if (byBody || byLeg) hidden += 1;
      }
      if (hidden > 0) out.push(`tick ${t.tick} (${t.spider.action}): ${hidden} of the ${places.length} places measured on fang ${fang.side} are hidden from the walker's eyes`);
    }
  }
  return out;
}

/**
 * A hold is alive (kit/03-METHOD.md, The creatures, point 2 of the list): over ticks that follow each other in one
 * held pose neither the body nor a fang stands still over three ticks (a swing that turns may give the same figure
 * twice, never three times), and the two fangs do not turn as one.
 */
export function holdLifeFaults(world: World, ticks: readonly SpiderTick[]): string[] {
  const out: string[] = [];
  const follows = (i: number): boolean => ticks[i].tick === ticks[i - 1].tick + 1 && ticks[i].spider.action === ticks[i - 1].spider.action && ticks[i].spider.since === ticks[i - 1].spider.since;
  let apart = false;
  let threes = 0;
  for (let i = 2; i < ticks.length; i += 1) {
    if (!follows(i) || !follows(i - 1)) continue;
    const t = ticks[i];
    const [a, b, c] = [ticks[i - 2], ticks[i - 1], t].map((at) => spiderPose(at.spider, at.tick, world));
    threes += 1;
    const same = (x: readonly number[], y: readonly number[]): boolean => x.every((v, k) => v === y[k]);
    if (same(a.p, b.p) && same(b.p, c.p) && same(a.q, b.q) && same(b.q, c.q)) out.push(`tick ${t.tick} (${t.spider.action}): the body holds stock-still`);
    c.fangDeg.forEach((deg, side) => {
      if (deg === a.fangDeg[side] && deg === b.fangDeg[side]) out.push(`tick ${t.tick} (${t.spider.action}): fang ${side} holds stock-still`);
    });
    if (c.fangDeg.some((deg) => deg !== c.fangDeg[0])) apart = true;
  }
  if (threes > 0 && !apart) out.push('the two fangs turn as one through the whole hold');
  return out;
}

/** By how little a knee must stand lower than in a rigid shove to count as given way, in metres: the rounding of a sum, the checks' own. */
const GIVEN_M = 1e-9;

/**
 * The legs buckle on a hit (kit/03-METHOD.md, The creatures, point 5 of the list: bend, buckle and stumble on a
 * hit, not a rigid shove). Each hurt that runs its length is held against the rigid shove, the same pose with no
 * leg buckled: the knee of every leg sinks against its hip; no leg starts to give at the tick the leg across from
 * it or the leg beside it does; and as the hurt ends every leg has caught itself again. The body does not sink:
 * where it stands off it lies on the floor already. `poseOf` gives the pose; a test hands in another to show the
 * check failing. `kneeMm` is the most a knee sinks under the rigid shove's.
 */
export function buckleFaults(world: World, ticks: readonly SpiderTick[], poseOf: (slot: SpiderSlot, tick: number, world: World) => SpiderPose = spiderPose): { faults: string[]; hurts: number; kneeMm: number } {
  const n = spiderNumbers(world);
  const faults: string[] = [];
  let hurts = 0;
  let kneeMm = 0;
  const legs = Array.from({ length: SIDES * PAIRS }, (_, leg) => leg);
  let first = 0;
  for (let i = 1; i <= ticks.length; i += 1) {
    if (i < ticks.length && ticks[i].spider.action === ticks[first].spider.action && ticks[i].spider.since === ticks[first].spider.since && ticks[i].tick === ticks[i - 1].tick + 1) continue;
    const hurt = ticks.slice(first, i);
    first = i;
    if (hurt[0].spider.action !== 'hurt' || hurt.length < n.hurtTicks) continue;
    hurts += 1;
    const name = `the hurt of ticks ${hurt[0].tick} to ${hurt.at(-1)!.tick}`;
    const kneeUp = (pose: SpiderPose, leg: number): number => pose.legs[leg].knee[1] - pose.legs[leg].hip[1];
    const poses = hurt.map((t) => ({ t, is: poseOf(t.spider, t.tick, world), rigid: spiderPose(t.spider, t.tick, world, () => 0) }));
    const starts = legs.map((leg) => poses.findIndex((x) => kneeUp(x.rigid, leg) - kneeUp(x.is, leg) > GIVEN_M));
    for (const leg of legs) {
      const given = Math.max(...poses.map((x) => kneeUp(x.rigid, leg) - kneeUp(x.is, leg)));
      kneeMm = Math.max(kneeMm, given * MM);
      if (starts[leg] < 0) { faults.push(`${name}: the knee of leg ${leg} does not sink against its hip, the leg does not buckle`); continue; }
      const across = (leg + PAIRS) % (SIDES * PAIRS);
      const beside = leg % PAIRS < PAIRS - 1 ? leg + 1 : -1;
      for (const other of [across, beside]) if (other > leg && starts[other] === starts[leg]) faults.push(`${name}: legs ${leg} and ${other} start to give at one tick (${poses[starts[leg]].t.tick})`);
    }
    // As the hurt ends the legs have caught themselves: the pose the next action leads on from is the whole one.
    const after = hurt.at(-1)!.tick + 1;
    const ended = { ...hurt.at(-1)!.spider };
    const [is, rigid] = [poseOf(ended, after, world), spiderPose(ended, after, world, () => 0)];
    if (legs.some((leg) => Math.abs(kneeUp(is, leg) - kneeUp(rigid, leg)) > GIVEN_M)) faults.push(`${name}: a leg is still buckled at the tick the hurt ends (${after})`);
  }
  return { faults, hurts, kneeMm };
}

/** How far from its place under the body a foot that plants again may be set down, in metres: the rounding of a sum, the checks' own. */
const PLACE_M = 1e-9;

/**
 * A foot stumbles on a hit (kit/03-METHOD.md, The creatures, point 5 of the list: bend, buckle and stumble on a hit,
 * not a rigid shove). In each hurt that is seen from its first tick: one foot, and one only, leaves the floor at
 * the tick of the hit and steps back, the way the body is thrown; no two feet begin a step at one tick of the hurt;
 * and at the tick the hurt ends that foot stands at its place under the body again. `backMm` is the longest such
 * step back.
 */
export function stumbleFaults(world: World, ticks: readonly SpiderTick[]): { faults: string[]; hurts: number; backMm: number } {
  const n = spiderNumbers(world);
  const faults: string[] = [];
  let hurts = 0;
  let backMm = 0;
  let first = 0;
  for (let i = 1; i <= ticks.length; i += 1) {
    if (i < ticks.length && ticks[i].spider.action === ticks[first].spider.action && ticks[i].spider.since === ticks[first].spider.since && ticks[i].tick === ticks[i - 1].tick + 1) continue;
    const hurt = ticks.slice(first, i);
    first = i;
    if (hurt[0].spider.action !== 'hurt' || hurt[0].tick !== hurt[0].spider.since || hurt.length < n.hurtTicks) continue;
    hurts += 1;
    const name = `the hurt of ticks ${hurt[0].tick} to ${hurt.at(-1)!.tick}`;
    for (const t of hurt) if (t.spider.feet.filter((f) => f.began === t.tick).length > 1) faults.push(`${name}: two feet begin a step at one tick (${t.tick})`);
    const steps = hurt[0].spider.feet.flatMap((f, leg) => (f.began === hurt[0].tick ? [leg] : []));
    if (steps.length !== 1) {
      if (steps.length === 0) faults.push(`${name}: no foot leaves the floor as the body is thrown, the spider does not stumble`);
      continue;
    }
    const leg = steps[0];
    const foot = hurt[0].spider.feet[leg];
    const back = -dot(sub(foot.to, foot.from), facing(hurt[0].spider.body.yawDeg));
    backMm = Math.max(backMm, back * MM);
    if (back <= GIVEN_M) faults.push(`${name}: the foot of leg ${leg} steps ${(back * MM).toFixed(0)} mm back, not the way the body is thrown`);
    const after = i < ticks.length && ticks[i].tick === hurt.at(-1)!.tick + 1 ? ticks[i] : null;
    if (!after) continue;
    const then = after.spider.feet[leg];
    const off = dist(then.p, homeOf(world, n, after.spider.body, leg));
    if (then.began >= 0 || off > PLACE_M) faults.push(`${name}: the foot of leg ${leg} does not stand at its place under the body as the hurt ends (${then.began >= 0 ? 'in the air' : `${off.toFixed(3)} m from it`})`);
  }
  return { faults, hurts, backMm };
}

/**
 * Feet plant again in a hold (kit/03-METHOD.md, The creatures, point 2 of the list). In every held pose that lasts
 * long enough for it (the pose come to, then one step), a foot leaves the floor and is set down again. A foot that
 * lifts in a hold is one the pose has on the floor, and it is set down at its place under the body: while the
 * spider rears, the reared place, the rig's own number as `homes` is (the lead's word on ASK 71, Dec 12, 2026); in
 * every other hold the stand's. In a hold that is no gait, one goes at a time. `plants` counts the feet that lifted
 * in a hold.
 */
export function plantAgainFaults(world: World, ticks: readonly SpiderTick[]): { faults: string[]; plants: number } {
  const n = spiderNumbers(world);
  const faults: string[] = [];
  let plants = 0;
  let first = 0;
  const sameHold = (a: SpiderTick, b: SpiderTick): boolean => a.spider.action === b.spider.action && a.spider.since === b.spider.since;
  for (let i = 1; i <= ticks.length; i += 1) {
    if (i < ticks.length && sameHold(ticks[i], ticks[first]) && ticks[i].tick === ticks[i - 1].tick + 1) continue;
    const hold = ticks.slice(first, i);
    first = i;
    const action = hold[0].spider.action;
    if (holdTicks(action, n) === null) continue;
    const settled = hold.filter((t) => t.tick - t.spider.since >= n.rearRiseTicks);
    for (const t of settled) {
      t.spider.feet.forEach((f, leg) => {
        if (f.began !== t.tick) return;
        plants += 1;
        if (carryAt(t.spider, t.tick, n).lift[leg] > 0) faults.push(`tick ${t.tick} (${action}): leg ${leg} steps on the floor, and the pose holds its foot in the air`);
        const off = dist(f.to, homeOf(world, n, t.spider.body, leg, action === 'rear'));
        if (off > PLACE_M) faults.push(`tick ${t.tick} (${action}): the foot of leg ${leg} is set down ${off.toFixed(3)} m from its place under the body`);
        if (!GAITS.includes(action) && t.spider.feet.some((other, at) => at !== leg && other.began >= 0)) faults.push(`tick ${t.tick} (${action}): the foot of leg ${leg} lifts while another is in the air`);
      });
    }
    const last = hold.at(-1)!;
    if (last.tick - last.spider.since >= n.rearRiseTicks + n.stepTicks && !settled.some((t) => t.spider.feet.some((f) => f.began >= 0))) {
      faults.push(`ticks ${hold[0].tick} to ${last.tick} (${action}): no foot leaves the floor and plants again in the hold`);
    }
  }
  return { faults, plants };
}

/** Less than this is no start of a leg, only the last figure of the sum: the tests' own. */
const STARTS_M = 1e-9;

/**
 * No mirror and no unison (kit/03-METHOD.md, The creatures, point 1 of the list): in every change of pose, a leg
 * and the leg across from it start at different ticks, and so do two legs that stand next to each other on a
 * side. What a leg is asked is read from the pose: in the drop where its tip hangs in the body's own frame, on the
 * floor how far it is lifted and where it is held. A leg that the change does not move is not counted.
 */
export function unisonFaults(world: World, ticks: readonly SpiderTick[]): string[] {
  const out: string[] = [];
  const asked = (slot: SpiderSlot, tick: number): number[][] => {
    const pose = spiderPose(slot, tick, world);
    if (slot.action !== 'drop') return pose.legs.map((_, leg) => [pose.carry.lift[leg], ...pose.carry.held[leg]]);
    const back: Quat = [-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]];
    return pose.legs.map((leg) => turned(back, sub(leg.tip, pose.p)));
  };
  ticks.forEach((first, i) => {
    if (i > 0 && ticks[i - 1].spider.action === first.spider.action && ticks[i - 1].spider.since === first.spider.since) return;
    // The landing starts no leg: the letting down of the drop goes on into it, and `touchFaults` looks at how it ends.
    if (first.spider.action === 'land') return;
    let lasts = 1;
    while (i + lasts < ticks.length && ticks[i + lasts].spider.action === first.spider.action && ticks[i + lasts].spider.since === first.spider.since) lasts += 1;
    // The tick at which each leg starts into this change, for as long as the action runs; -1 for a leg it does not move.
    const starts = new Array<number>(SIDES * PAIRS).fill(-1);
    let before = asked(first.spider, first.spider.since);
    for (let d = 1; d <= first.tick - first.spider.since + lasts - 1; d += 1) {
      const now = asked(first.spider, first.spider.since + d);
      now.forEach((way, leg) => {
        if (starts[leg] < 0 && way.some((x, k) => Math.abs(x - before[leg][k]) > STARTS_M)) starts[leg] = d;
      });
      before = now;
    }
    for (let leg = 0; leg < SIDES * PAIRS; leg += 1) {
      const across = leg + PAIRS;
      const next = leg + 1;
      if (across < SIDES * PAIRS && starts[leg] >= 0 && starts[leg] === starts[across]) out.push(`tick ${first.spider.since} (${first.spider.action}): legs ${leg} and ${across} start together, as a mirror`);
      if (next % PAIRS !== 0 && starts[leg] >= 0 && starts[leg] === starts[next]) out.push(`tick ${first.spider.since} (${first.spider.action}): legs ${leg} and ${next} start together, in unison`);
    }
  });
  return out;
}

/**
 * The landing is no mirror and no unison either (the same point of the list): a foot and the foot across from it
 * touch the floor at different ticks, and so do two feet next to each other on a side.
 */
export function touchFaults(world: World, ticks: readonly SpiderTick[]): string[] {
  const out: string[] = [];
  const touches = new Array<number>(SIDES * PAIRS).fill(-1);
  for (const t of ticks) {
    if (t.spider.action === 'webs') continue;
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      if (touches[k] < 0 && leg.planted) touches[k] = t.tick;
    });
    if (touches.every((tick) => tick >= 0)) break;
  }
  for (let leg = 0; leg < SIDES * PAIRS; leg += 1) {
    if (touches[leg] < 0) out.push(`the foot of leg ${leg} never touches the floor`);
    for (const other of [leg + PAIRS, (leg + 1) % PAIRS === 0 ? -1 : leg + 1]) {
      if (other >= 0 && other < SIDES * PAIRS && touches[leg] >= 0 && touches[leg] === touches[other]) out.push(`tick ${touches[leg]}: the feet of legs ${leg} and ${other} touch the floor together`);
    }
  }
  return out;
}

/** A leg that has swung past its place is at rest again when it is back within this share of how far it swung: the tests' own. */
const REST_SHARE = 0.25;

/**
 * Follow-through (kit/03-METHOD.md, The creatures, point 3 of the list): in a rear that runs its whole length each
 * raised leg comes to its place, swings past it after the body has risen, and is back at rest there by the end.
 * Read from how far the pose lifts each leg (1 is its place). A rear that is cut short is not counted; the
 * number of rears looked at is handed back with the faults.
 */
export function followFaults(world: World, ticks: readonly SpiderTick[]): { faults: string[]; rears: number } {
  const n = spiderNumbers(world);
  const faults: string[] = [];
  let rears = 0;
  ticks.forEach((first, i) => {
    if (first.spider.action !== 'rear' || first.tick !== first.spider.since) return;
    const run = ticks.slice(i).filter((t) => t.spider.action === 'rear' && t.spider.since === first.spider.since);
    if (run.length < n.rearTicks) return;
    rears += 1;
    const lifts = run.map((t) => spiderPose(t.spider, t.tick, world).carry.lift);
    for (let leg = 0; leg < SIDES * PAIRS; leg += 1) {
      const last = lifts[lifts.length - 1][leg];
      if (!(last > 0)) continue;
      let past = 0;
      let at = -1;
      lifts.forEach((lift, d) => {
        if (lift[leg] - 1 > past) { past = lift[leg] - 1; at = d; }
      });
      if (!(past > 0)) faults.push(`tick ${first.tick} (rear): leg ${leg} never swings past its place`);
      else if (at < n.rearRiseTicks) faults.push(`tick ${first.tick} (rear): leg ${leg} is furthest past its place ${at} ticks in, before the body has risen`);
      else if (Math.abs(last - 1) > past * REST_SHARE) faults.push(`tick ${first.tick} (rear): leg ${leg} has not come back to rest by the end of the rear`);
    }
  });
  return { faults, rears };
}

/** How far the abdomen stands turned from the front piece as the two are drawn at a tick, in degrees, in the sense of the body's pitch. */
export function abdomenTurnDeg(world: World, t: SpiderTick): number {
  const boxes = spiderBoxes(t.spider, t.tick, world).flatMap((thing) => (thing.is === 'measure' && thing.part === SPIDER_BOXES.body ? [thing] : []));
  if (boxes.length !== 2) throw new Error(`The spider's body is drawn in ${boxes.length} boxes, not in a front piece and an abdomen.`);
  const [front, abdomen] = boxes.map((box) => box.pose.q);
  const turn = quatTimes([-front[0], -front[1], -front[2], front[3]], abdomen);
  return (2 * Math.atan2(turn[0], turn[3]) * 180) / Math.PI;
}

/** How near to nothing two angles of the abdomen are that are to be one, in degrees: the checks' own. */
const SAME_DEGREES = 1e-9;

/**
 * The abdomen follows through (kit/03-METHOD.md, The creatures, point 3 of the list): in a rear that runs its
 * length it lies behind the body while the body rises, swings past the body's line after the rise and has come
 * back to rest by the end; in a hurt that runs its length it is left behind by the knock; and it starts each
 * action from where the last one left it, so that it never jumps (but where a set-back puts the spider back whole).
 */
export function abdomenFaults(world: World, ticks: readonly SpiderTick[]): { faults: string[]; rears: number; hurts: number } {
  const n = spiderNumbers(world);
  const faults: string[] = [];
  let rears = 0;
  let hurts = 0;
  ticks.forEach((first, i) => {
    if (first.tick !== first.spider.since) return;
    const before = i > 0 ? ticks[i - 1] : null;
    if (before && before.tick === first.tick - 1 && first.spider.action !== 'webs') {
      const left = carryAt(before.spider, first.tick, n).abdomenDeg;
      const starts = carryAt(first.spider, first.tick, n).abdomenDeg;
      if (Math.abs(left - starts) > SAME_DEGREES) faults.push(`tick ${first.tick} (${first.spider.action}): the abdomen starts at ${starts.toFixed(3)} degrees, and the ${before.spider.action} left it at ${left.toFixed(3)}`);
    }
    const run = ticks.slice(i).filter((t) => t.spider.action === first.spider.action && t.spider.since === first.spider.since);
    if (first.spider.action === 'rear' && run.length >= n.rearTicks) {
      rears += 1;
      // Behind is against the way the body pitches as it rears; past is with it.
      const way = Math.sign(n.rearPitchDeg - first.spider.from.pitchDeg);
      const turns = run.map((t) => abdomenTurnDeg(world, t) * way);
      const behind = Math.min(...turns.slice(0, n.rearRiseTicks));
      const past = Math.max(...turns.slice(n.rearRiseTicks));
      if (!(behind < 0)) faults.push(`tick ${first.tick} (rear): the abdomen never lies behind the body as it rises`);
      if (!(past > 0)) faults.push(`tick ${first.tick} (rear): the abdomen never swings past the body's line after the rise`);
      else if (Math.abs(turns[turns.length - 1]) > past * REST_SHARE) faults.push(`tick ${first.tick} (rear): the abdomen has not come back to rest by the end of the rear`);
    }
    if (first.spider.action === 'hurt' && run.length >= n.hurtTicks) {
      hurts += 1;
      const turns = run.map((t) => abdomenTurnDeg(world, t) * Math.sign(n.hurtPitchDeg));
      if (!(Math.min(...turns) < 0)) faults.push(`tick ${first.tick} (hurt): the abdomen is never left behind by the knock`);
    }
  });
  return { faults, rears, hurts };
}

/** How deep the abdomen lies under the floor at its deepest over a run, in mm: as it stands at each tick, or turned as far as its carry asks with no floor to stop it. */
export function abdomenUnderMm(world: World, ticks: readonly SpiderTick[], asked: boolean): number {
  const n = spiderNumbers(world);
  let worst = 0;
  for (const t of ticks) {
    if (t.spider.action === 'webs' || t.spider.action === 'drop') continue;
    const pose = spiderPose(t.spider, t.tick, world);
    const piece = bodyPieces(pose.p, pose.q, asked ? pose.carry.abdomenDeg : pose.abdomenDeg, n)[1];
    for (const c of CORNERS) {
      const at = add(piece.p, turned(piece.q, [c[0] * piece.size[0], c[1] * piece.size[1], c[2] * piece.size[2]]));
      worst = Math.max(worst, (floorUnder(world, n, at[0], at[2]) - at[1]) * MM);
    }
  }
  return worst;
}

/** The spider starts its drop only with the walker the fight's distance or more from the place it lands on, seen from above (kit/addenda/008, rule 10). */
export function dropFaults(world: World, ticks: readonly (SpiderTick & { feet: Vec3 })[]): string[] {
  const n = spiderNumbers(world);
  const out: string[] = [];
  for (const t of ticks) {
    if (t.spider.action !== 'drop' || t.spider.since !== t.tick) continue;
    const off = distFlat(t.feet, n.landed);
    if (off < n.fightGapM) out.push(`tick ${t.tick}: the spider starts its drop with the walker ${off.toFixed(2)} m from where it lands, nearer than the fight's ${n.fightGapM.toFixed(2)} m`);
  }
  return out;
}

/**
 * The cues of the stand-off (kit/addenda/006, C13; the lead's ruling n2350 of Dec 4, 2026): they have one sender,
 * `sender`, the spider's system. Each comes once, from it, at the tick a stand-off begins after another action, and
 * at no other tick; from another sender (the table's row of the step back, as it was) at no tick at all. A stand-off
 * that the state was made in, or that the run begins in, has no beginning in the run: nothing is asked of it.
 */
export function standOffCueFaults(ticks: readonly { tick: number; spider: SpiderSlot; events: readonly TickEvent[] }[], cues: readonly string[], sender: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < ticks.length; i += 1) {
    const begins = i > 0 && ticks[i].spider.action === 'standOff' && ticks[i - 1].spider.action !== 'standOff';
    for (const id of cues) {
      const from = ticks[i].events.flatMap((e) => (e.kind === 'cue' && e.cue === id ? [e.from] : []));
      const others = from.filter((f) => f !== sender);
      const own = from.length - others.length;
      if (others.length > 0) out.push(`tick ${ticks[i].tick}: ${id} is set off by ${others.join(', ')}, and its one sender is ${sender}`);
      if (begins && own !== 1) out.push(`the stand-off that begins at tick ${ticks[i].tick}: ${id} is set off ${own} times by ${sender}, and once is asked`);
      if (!begins && own > 0) out.push(`tick ${ticks[i].tick}: ${id} is set off by ${sender}, and no stand-off begins there`);
    }
  }
  return out;
}

/**
 * Only the floor holds the abdomen back: where it stands short of the turn its carry asks, its far end lies on the
 * floor (within the limit of what may go through it), so that it is never dropped to rest in the air from one tick
 * to the next. `stands` is the turn it stands at; the rig's own, where none is given.
 */
export function abdomenHeldFaults(world: World, ticks: readonly SpiderTick[], limits: Limits, stands: (pose: SpiderPose) => number = (pose) => pose.abdomenDeg): string[] {
  const n = spiderNumbers(world);
  const out: string[] = [];
  for (const t of ticks) {
    if (t.spider.action === 'webs' || t.spider.action === 'drop') continue;
    const pose = spiderPose(t.spider, t.tick, world);
    const turn = stands(pose);
    if (Math.abs(turn - pose.carry.abdomenDeg) <= SAME_DEGREES) continue;
    const piece = bodyPieces(pose.p, pose.q, turn, n)[1];
    let over = Infinity;
    for (const c of CORNERS) {
      if (c[2] < 0) continue;
      const at = add(piece.p, turned(piece.q, [c[0] * piece.size[0], c[1] * piece.size[1], c[2] * piece.size[2]]));
      over = Math.min(over, (at[1] - floorUnder(world, n, at[0], at[2])) * MM);
    }
    if (over > limits.throughFloorOrBodyMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): the abdomen stands at ${turn.toFixed(2)} degrees of the ${pose.carry.abdomenDeg.toFixed(2)} its carry asks, and its end is ${over.toFixed(1)} mm over the floor`);
  }
  return out;
}

/** By how much the ball's middle may lie off the middle of the drawn body, in millimetres: the rounding of two sums, the checks' own. */
const BALL_OFF_MAX_MM = 1e-6;

/**
 * What is drawn is what is hit (the lead's ruling of Dec 3, 2026, 7:25 AM MT): at every tick the ball that can be
 * hit or lit lies round the middle of the body as the drawing hands it in, half way between the front end of its
 * front box and the far end of its abdomen. `ballOf` gives the ball's middle; a test hands in another to show the
 * check failing. `turned` counts the ticks at which the abdomen is drawn turned.
 */
export function ballFaults(world: World, ticks: readonly SpiderTick[], ballOf: (slot: SpiderSlot, tick: number) => Vec3): { faults: string[]; turned: number; mostMm: number } {
  const faults: string[] = [];
  let turnedTicks = 0;
  let mostMm = 0;
  for (const t of ticks) {
    const boxes = spiderBoxes(t.spider, t.tick, world).flatMap((thing) => (thing.is === 'measure' && thing.part === SPIDER_BOXES.body && thing.shape.kind === 'box' ? [{ size: thing.shape.size, p: thing.pose.p, q: thing.pose.q }] : []));
    if (boxes.length !== SIDES) { faults.push(`tick ${t.tick} (${t.spider.action}): the body is drawn in ${boxes.length} boxes`); continue; }
    const [front, abdomen] = boxes;
    const drawn = mix3(add(front.p, turned(front.q, [0, 0, -front.size[2] / 2])), add(abdomen.p, turned(abdomen.q, [0, 0, abdomen.size[2] / 2])), 1 / 2);
    const pose = spiderPose(t.spider, t.tick, world);
    if (pose.abdomenDeg !== 0) turnedTicks += 1;
    mostMm = Math.max(mostMm, dist(drawn, pose.p) * MM);
    const mm = dist(ballOf(t.spider, t.tick), drawn) * MM;
    if (mm > BALL_OFF_MAX_MM) faults.push(`tick ${t.tick} (${t.spider.action}): the ball's middle lies ${mm.toFixed(3)} mm from the middle of the body as it is drawn`);
  }
  return { faults, turned: turnedTicks, mostMm };
}

/** The same tick draws the same frame: a part of the state drawn over and over at its tick gives one list, to the last figure. */
export function sameFrameFaults<S>(draw: (slot: S, tick: number) => DrawList, ticks: readonly { tick: number; slot: S }[], draws: number): string[] {
  const out: string[] = [];
  for (const t of ticks) {
    const first = JSON.stringify(draw(t.slot, t.tick));
    for (let i = 1; i < draws; i += 1) {
      // A copy of the part, as a take read back from a file gives it: the drawing reads nothing else.
      const again = JSON.stringify(draw(i % 2 === 1 ? (JSON.parse(JSON.stringify(t.slot)) as S) : t.slot, t.tick));
      if (again !== first) { out.push(`tick ${t.tick}: draw ${i + 1} of ${draws} is not the first`); break; }
    }
  }
  return out;
}

/** Not onto the walker: at every tick the spider's body, as long as it is, keeps clear of the walker's body. */
export function ontoWalkerFaults(world: World, ticks: readonly { tick: number; spider: SpiderSlot; feet: Vec3 }[]): string[] {
  const n = spiderNumbers(world);
  const clear = Math.max(n.body[0], n.body[2]) / 2 + world.sources.config.walk.bodyWidthM / 2;
  const out: string[] = [];
  for (const t of ticks) {
    if (t.spider.action === 'webs') continue; // Up in the webs it hangs over the hall, above the walker's head.
    const gap = distFlat(spiderPose(t.spider, t.tick, world).p, t.feet);
    if (gap < clear) out.push(`tick ${t.tick} (${t.spider.action}): the spider's body is ${gap.toFixed(3)} m from the walker, under ${clear.toFixed(3)} m`);
  }
  return out;
}

/**
 * Who reports an act (the lead's ruling of Dec 3, 2026, 2:43 AM MT): in a run where only the creatures' systems
 * report, every act of the table that names a thing is one of the creatures' own, and none is reported twice in a tick.
 */
export function actFaults(world: World, ticks: readonly { tick: number; events: readonly TickEvent[] }[], own: readonly string[]): string[] {
  const rows = new Map(world.table.areas.flatMap((a) => a.acts).map((a) => [a.id, a] as const));
  const out: string[] = [];
  for (const t of ticks) {
    const moved = new Map<string, number>();
    for (const e of t.events) {
      if (e.kind === 'refused') out.push(`tick ${t.tick}: ${e.system} was refused: ${e.what}: ${e.why}`);
      if (e.kind !== 'table' || e.act === undefined) continue;
      const row = rows.get(e.act);
      if (row?.thing !== undefined && row.by === 'walker' && !own.includes(e.act)) out.push(`tick ${t.tick}: the act \`${e.act}\` is another folder's to report`);
      if (e.event.kind === 'hit') moved.set(e.act, (moved.get(e.act) ?? 0) + 1);
    }
    for (const [act, count] of moved) if (count > 1) out.push(`tick ${t.tick}: the act \`${act}\` is reported ${count} times`);
  }
  return out;
}
