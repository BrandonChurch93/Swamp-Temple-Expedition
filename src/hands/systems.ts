// The system of the hands (src/walk/contract.ts, What another folder writes; src/walk/HANDING-IN.md). It reports
// the acts of gripping to the table, for the tools and for every other thing a hand carries (the lead's ruling,
// Dec 3, 2026, 2:43 AM MT): taking, drawing a thing from where it rides (`hold`), putting it away (`stow`),
// setting it down, picking it up, and losing one let go over no floor. It also tells the table the time that
// passes for the things that lie or are out of reach (`wait`), a tick at a time. It reports no act of a scene's
// mechanism and none on a creature. It draws nothing: ./draw.ts draws what the slot holds.
// The loose stones are the hands' too (./stones.ts): a stone is no thing of the table, so the hands keep it in
// their slot, and report its pick-up and its landing by the table's two rows of the thing `stone`.
import type { BoxShape, Moving, Shape, System, TickContext, Vec3, World } from '../walk/contract.ts';
import { floorAt, floorsIn } from '../walk/state.ts';
import { bottomOf, gapOrDepth, inside, quatTimes, quatOfYaw, topOf, turned, turnedBy, yawOf } from '../walk/geometry.ts';
import { turnOf } from '../capture/hand-rest.ts';
import { actsFrom, discOnReturn, handSecondsAfter } from '../walk/step.ts';
import type { ToolRow } from '../walk/types.ts';
import type { journalGrip } from '../scenes/sideroom/system.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { apart, bladeEnds, bodyOf, gapToThing, heldPose, isRound, kindOf, lyingPose, ridePoint, ridePose, sizeOf } from './places.ts';
import { lanternShape, swingShape } from './shapes.ts';
import { carriedPose, onFaces, carryOf, handsHolding, settle, type HandsSlot } from './slot.ts';
import { carried, flown, holdPoint, letGo, pickUp, ringsKept, stoneIn, type StonesPart } from './stones.ts';
import { resting, spannerHeld, spannerStep } from './spanner.ts';

/** Current rows win, including the Gate's own return. Only the submerged first lift has a physical fallback. */
function takeOf(tick: TickContext, id: string): { verb: string; thing?: string } | null {
  const row = actsFrom(tick.world.table, tick.table().at).find((a) => a.gives === id && a.by === 'walker')
    ?? (id === 'disc' ? discOnReturn(tick) : undefined);
  return row ? { verb: row.verb, ...(row.thing === undefined ? {} : { thing: row.thing }) } : null;
}

type GripReports = Map<string, 'reported' | 'deferred'>;

// Only close can originate ownership. Carry it between fresh simulation
// slots, never from pressure, bearing or a floor callback. A scene or
// makeRoom can put the disc down before the first grip is considered.
function passDiscPair(from: HandsSlot, to: HandsSlot, sample?: TickContext): void {
  const owned = from.discPair && from.things.disc?.place === 'hand' &&
    !from.things.disc.loose && HAND_NAMES.every(k => from.hands[k].holds === 'disc');
  const disc = to.things.disc;
  if (owned && disc?.place === 'hand' && !disc.loose &&
      HAND_NAMES.every(k => to.hands[k].holds === 'disc')) to.discPair = true;
  // A pending release survives loss and wait's return. A fit ends it.
  // Only the completed step observes input, never a setback.
  if ((owned || from.discNeedsOpen) && (disc?.place === 'down' || disc?.place === 'lost' || disc?.place === 'rides') &&
      (!sample || HAND_NAMES.some(k => sample.walker.grip[k] || to.hands[k].closed)))
    to.discNeedsOpen = true;
}

/** Never catch in flight. Keep both ordinary grip tests. At rest the
 * finite sides, not the hand midpoint, have to touch the actual stone. */
function atLanding(slot: HandsSlot, tick: TickContext, tool: ToolRow): boolean {
  if (slot.discFall || slot.discNeedsOpen) return false;
  const rest = slot.discRest;
  if (!rest?.landed) return true;
  return !rest.grip && landingContact(slot,tick,tool,rest);
}

// Share only the physical test. The opening sample can establish that
// contact is possible, not that a new grip or pickup act has occurred.
function landingContact(slot: HandsSlot, tick: TickContext, tool: ToolRow, rest: { p: Vec3 }): boolean {
  const { world,walker }=tick, n=buildOf(world);
  const lying = slot.things.disc.pose;
  const { main,other }=slot.hands;
  const held=heldPose(world,tool,[main.pose,other.pose]);
  const eps=1e-9;
  if (!lying || walker.waterYM!==null || apart(rest.p,lying.p)>eps ||
      Math.abs(rest.p[1]-walker.feet[1]-.05)>eps ||
      Math.hypot(lying.q[0],lying.q[2],held.q[0],held.q[2])>eps ||
      Math.abs(Math.hypot(...lying.q)-1)>eps || Math.abs(Math.hypot(...held.q)-1)>eps) return false;
  const level = [lying.p,held.p].every(p=>{
    const x=p[0]-walker.feet[0], z=p[2]-walker.feet[2];
    const [,back]=turned(x,z,-slot.body.yawDeg), reach=Math.hypot(x,z);
    return back<0 && reach>world.sources.config.walk.bodyWidthM/2+.2 &&
      reach<=n.reachM+n.handSizeM[2]/2 && Math.abs(p[1]-rest.p[1])<=eps;
  });
  // No allowance laterally, vertically, in orientation or beyond the
  // finite palm. Reuse one contact skin solely along the common side.
  if (!level || !(apart(held.p,lying.p)<=n.handSizeM[1]/20) ||
      !HAND_NAMES.every(k=>{
        const {p,q}=slot.hands[k].pose;
        return Math.abs(p[1]-rest.p[1])<=eps && Math.hypot(q[0],q[2])<=eps &&
          Math.abs(Math.hypot(...q)-1)<=eps;
      })) return false;
  const carry={pose:held,main:main.pose.p,other:other.pose.p};
  return onFaces(world,tool,slot,carry,lying) && onFaces(world,tool,slot,carry,held);
}

/** A closing hand takes the nearest thing within reach that the table lets it have. Returns the slot with the thing in the hand, or the slot as it was. */
function close(slot: HandsSlot, hand: HandName, tick: TickContext, asked: GripReports, stones: StonesPart | undefined): HandsSlot {
  const { world } = tick;
  const n = buildOf(world);
  const table = tick.table();
  const at = slot.hands[hand].pose.p;
  const near: { tool: ToolRow; gap: number }[] = [];
  for (const tool of world.table.tools) {
    const place = table.tools[tool.id];
    const pose = slot.things[tool.id]?.pose;
    if (!pose || (place !== 'found' && place !== 'rides' && place !== 'down')) continue;
    if (tool.id === 'disc' && slot.discNeedsOpen) continue;
    const gap = gapToThing(world, tool, pose, at);
    if (gap > n.reachM) continue;
    // A thing for both hands wants both closed on it, and both empty.
    if (tool.hands > 1 && (slot.journal || !HAND_NAMES.every((h) =>
      tick.walker.grip[h] && !tick.claimedGrip?.[h] && slot.hands[h].holds === null && !stoneIn(stones, h) &&
      gapToThing(world, tool, pose, slot.hands[h].pose.p) <= n.reachM))) continue;
    if (place === 'down' && tool.id === 'disc' &&
        (!atLanding(slot,tick,tool) || !clearToLift(tick, tool, pose.p))) continue;
    near.push({ tool, gap });
  }
  near.sort((a, b) => a.gap - b.gap);
  for (const { tool } of near) {
    const place = table.tools[tool.id];
    const input = place === 'found' ? takeOf(tick, tool.id) : { verb: place === 'rides' ? 'hold' : 'pick up', thing: tool.id };
    if (!input || asked.get(tool.id) === 'reported') continue;
    // The first palm can be behind a post even though both are close enough.
    // Let the second try in its own distance order, not in the first hand's order.
    if (place === 'down' && tool.hands === 1 && hand === 'main' && tick.gripped.other &&
        !tick.claimedGrip?.other && slot.hands.other.holds === null && slot.journal?.hand !== 'other' &&
        !stoneIn(stones, 'other') && tick.canPickUp && !tick.canPickUp(tool.id, at) &&
        tick.canPickUp(tool.id, slot.hands.other.pose.p)) {
      asked.set(tool.id, 'deferred');
      continue;
    }
    asked.set(tool.id, 'reported');
    if (!tick.act(input, { p: at }).ok) continue;
    const hands = { ...slot.hands };
    for (const h of tool.hands > 1 ? HAND_NAMES : [hand]) hands[h] = { ...hands[h], holds: tool.id };
    // A successful submerged first take is a real pair too. It must
    // outlive the picture's quiet-close history and registration window.
    const first = tool.id === 'disc' && place === 'found' && slot.things.disc?.place === 'found' &&
      table.at === 'crossing.shallows' && tick.before.walker.table.at === table.at &&
      tick.before.walker.table.tools.disc === 'found' &&
      tick.before.walker.waterYM !== null && tick.walker.waterYM !== null;
    const landed = place === 'down' && slot.things.disc?.place === 'down' &&
      slot.discRest?.landed && !slot.discRest.grip;
    const pair = tool.id === 'disc' && tool.hands === 2 && (first || landed) &&
      tick.gripped[hand] && !tick.before.walker.grip[hand] && tick.table().tools.disc === 'hand' &&
      HAND_NAMES.every(k => hands[k].holds === 'disc' && hands[k].closed && !tick.letGo[k]);
    return { ...slot, hands, ...(pair && { discPair: true as const }), things: { ...slot.things, [tool.id]: { ...slot.things[tool.id], place: 'hand', loose: false, lastHand: hand } } };
  }
  return slot;
}

/** Whether a thing of the table that a hand could take, draw or pick up is within reach of a hand: then a closing hand takes no stone. */
function thingWithinReach(slot: HandsSlot, hand: HandName, tick: TickContext): boolean {
  const { world } = tick;
  const n = buildOf(world);
  const table = tick.table();
  const at = slot.hands[hand].pose.p;
  return world.table.tools.some((tool) => {
    const place = table.tools[tool.id];
    const pose = slot.things[tool.id]?.pose;
    return pose !== null && pose !== undefined && (place === 'found' || place === 'rides' || place === 'down') && gapToThing(world, tool, pose, at) <= n.reachM;
  });
}

/** The slot with the hands' stones laid into it; the slot as it is where the world has none. */
const withStones = (slot: HandsSlot, stones: StonesPart | undefined): HandsSlot => (stones === undefined ? slot : { ...slot, stones });

/** Of each hand, whether a thing of the table is in it. */
const fullHands = (slot: HandsSlot): Record<HandName, boolean> => ({ main: slot.hands.main.holds !== null, other: slot.hands.other.holds !== null });

/**
 * Whether a point lies over the deep pool of an area (config `messages.unreachable`, the first of its places: "in
 * the deep pool of the flooded room past its kerb"; world/layout.json, an area's `pool.parts`, each a box). The
 * floor under a hand does not say it: the walk's ground has a floor at the ledge's height under part of the pool
 * (MEASURED Dec 11, 2026, ./tools.test.ts), and a thing let go there lay on it. The boxes are taken as the layout
 * has them, the kerb that stands inside their edge with them: the simplest thing that holds the sentence.
 */
function overDeepPool(world: World, at: Vec3): boolean {
  interface Box { min: number[]; max: number[] }
  return world.sources.layout.areas.some((area) => ((area as { pool?: { parts?: Box[] } }).pool?.parts ?? [])
    .some((box) => [0, 2].every((i) => at[i] >= box.min[i] && at[i] <= box.max[i])));
}

/** Sweep a box at floor height. Intersect the allowed times on both boxes' axes: checking only
 * the log's axes clips clear corners for a turned lantern. A round obstruction
 * uses its enclosing square to veto a slide, never to cause one. */
function boxSweep(from: Vec3, to: Vec3, size: Vec3, yaw: number, s: Shape): [number, number] | null {
  const turn = s.kind === 'box' ? s.turnYDeg : 0;
  let enter = -Infinity;
  let leave = Infinity;
  for (const angle of [turn, yaw]) {
    const [x, z] = turned(s.centre[0] - from[0], s.centre[2] - from[2], -angle);
    const [dx, dz] = turned(to[0] - from[0], to[2] - from[2], -angle);
    const [c, sn] = turned(1, 0, yaw - angle);
    const [u, v] = turned(1, 0, turn - angle);
    const w = s.kind === 'box' ? s.size[0] : 2 * s.radiusM;
    const d = s.kind === 'box' ? s.size[2] : 2 * s.radiusM;
    const across = (Math.abs(c) * size[0] + Math.abs(sn) * size[2] + Math.abs(u) * w + Math.abs(v) * d) / 2;
    const along = (Math.abs(sn) * size[0] + Math.abs(c) * size[2] + Math.abs(v) * w + Math.abs(u) * d) / 2;
    for (const [p, speed, extent] of [[x, dx, across], [z, dz, along]]) {
      if (speed === 0) {
        if (Math.abs(p) >= extent) return null;
        continue;
      }
      const a = (p - extent) / speed;
      const b = (p + extent) / speed;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
      if (enter >= leave || enter >= 1 || leave <= 0) return null;
    }
  }
  return [enter, leave];
}

/** Only a release that would put the light inside an already fallen log can
 * shift. Stay on the near side of the first log, regardless of listing order.
 * If the whole strip of floor cannot be certified, keep the normal drop. */
function clearOfLogs(tick: TickContext, at: Vec3, floor: number, yaw: number): Vec3 {
  const ground = tick.dropGround;
  const from = tick.walker.feet;
  if (!ground?.logs.length || Math.abs(from[1] - floor) > 1e-7) return at;
  const size = buildOf(tick.world).lanternBodyM;
  const sweep = (s: Shape) => boxSweep(from, at, size, yaw, s);
  const level = (s: Shape) => topOf(s) > floor && bottomOf(s) < floor + size[1];
  let first = 1;
  let overlaps = false;
  for (const log of ground.logs) {
    if (!level(log)) continue;
    const hit = sweep(log);
    if (!hit) continue;
    first = Math.min(first, hit[0]);
    if (hit[1] > 1) overlaps = true;
  }
  if (!overlaps || first <= 0) return at;
  const dx = at[0] - from[0];
  const dz = at[2] - from[2];
  const t = first - 1e-6 / Math.hypot(dx, dz);
  if (!(t > 0)) return at;
  // A single convex, static floor under both end footprints supports the sweep.
  const corners: Vec3[] = [];
  for (const p of [from, at]) for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const [x, z] = turned(i * size[0] / 2, j * size[2] / 2, yaw);
    corners.push([p[0] + x, floor, p[2] + z]);
  }
  const floors = floorsIn(tick.world, tick.table().at);
  if (!floors.some(f => !f.fall && topOf(f.shape) === floor && corners.every(p => inside(f.shape, p[0], p[2])))) return at;
  if (floors.some(f => topOf(f.shape) > floor && sweep(f.shape)) ||
      ground.holes.some(sweep) || ground.waters.some(w => topOf(w.shape) > floor && sweep(w.shape)) ||
      ground.stops.some(s => level(s) && !(s.kind === 'box' && ground.logs.includes(s)) && sweep(s))) return at;
  const near: Vec3 = [from[0] + t * dx, floor, from[2] + t * dz];
  return overDeepPool(tick.world, near) ? at : near;
}

/** Test the actual finite wall, not the whole plane through it. Neither
 * palm may reach through it. The disc must also clear the lift from its
 * resting place to the midpoint where the two hands will hold it. */
function clearToLift(tick: TickContext, tool: ToolRow, item: Vec3): boolean {
  const vines = tick.dropGround?.causewayVines;
  if (!vines || tick.table().at !== 'causeway.vines') return true;
  const { feet, hands } = tick.walker;
  const palms = [hands.main, hands.other];
  const held = heldPose(tick.world, tool, palms).p;
  const point: Vec3 = [0, 0, 0];
  const clear = (a: Vec3, b: Vec3, size: Vec3 = point) =>
    Math.min(a[1], b[1]) - size[1] / 2 >= topOf(vines) ||
    Math.max(a[1], b[1]) + size[1] / 2 < bottomOf(vines) ||
    !boxSweep(a, b, size, vines.turnYDeg, vines);
  return clear(feet, item) && palms.every(({ p }) => clear(feet, p) && clear(p, item)) &&
    clear(item, held, sizeOf(tick.world, tool));
}

/** Leave a clear drop under its opening palm. If the wall or a kerb blocks it,
 * try the held centre, stopping short of the wall. Only the strip as
 * far as the new resting place needs to be safe, not the discarded reach.
 * A blocked release with no safe stone uses the usual out-of-reach rule. */
function clearOfVines(tick: TickContext, tool: ToolRow, at: Vec3, held: Vec3, floor: number): Vec3 | null {
  const { world, walker } = tick, from = walker.feet;
  const ground = tick.dropGround, vines = ground?.causewayVines;
  if (!ground || !vines || tick.table().at !== 'causeway.vines' || tool.hands !== 2 || !isRound(world, tool)) return at;
  const size = sizeOf(world, tool), radius = size[0] / 2;
  const sweep = (a: Vec3, b: Vec3, s: Shape) => boxSweep(a, b, size, vines.turnYDeg, s);
  if (size[2] !== size[0] || topOf(vines) <= from[1] || bottomOf(vines) >= from[1] + size[1]) return at;
  const wall = sweep(from, at, vines);
  if (walker.waterYM !== null || floor !== from[1]) return wall ? null : at;
  const level = (s: Shape) => topOf(s) > floor && bottomOf(s) < floor + size[1];
  // Test the resting rim, not the sweep: the feet may start closer to
  // the kerb than the opening palm. Leave a tangent disc alone.
  if (!wall && !world.ground.wingReturns?.some(({ stone }) =>
    level(stone) && ground.stops.includes(stone) && gapOrDepth(stone, at[0], at[2]) < radius - 1e-9)) return at;
  const floors = floorsIn(world, tick.table().at);
  const safe = (p: Vec3, receding?: BoxShape) => {
    // Two discs wholly on a single convex support certify the strip between.
    const meets = (s: Shape) => sweep(from, p, s) !== null;
    return floors.some(f => f.ground === 'stone' && !f.fall && topOf(f.shape) === floor &&
        [from, p].every(q => gapOrDepth(f.shape, q[0], q[2]) <= -radius)) &&
      !floors.some(f => (topOf(f.shape) > floor || f.fall) && meets(f.shape)) &&
      !ground.holes.some(meets) && !ground.waters.some(w => topOf(w.shape) > floor && meets(w.shape)) &&
      !ground.stops.some(s => level(s) && (s === receding ? sweep(p, p, s) !== null : meets(s))) &&
      !overDeepPool(world, p);
  };
  const hit = sweep(from, held, vines);
  const dx = held[0] - from[0], dz = held[2] - from[2];
  const length = Math.hypot(dx, dz);
  const t = hit && length > 0 ? Math.max(0, hit[0] - 1e-6 / length) : 1;
  const near: Vec3 = [from[0] + t * dx, floor, from[2] + t * dz];
  if (safe(near)) return near;
  if (safe(from)) return from;

  // A sole can stand closer to a low kerb than a disc can lie. Move only
  // away from its flat side, never across it, and test the final disc too.
  for (const { stone } of world.ground.wingReturns ?? []) {
    if (stone.turnYDeg !== 0 || !level(stone) || !ground.stops.includes(stone) ||
        Math.abs(from[2] - stone.centre[2]) + radius > stone.size[2] / 2) continue;
    const offset = from[0] - stone.centre[0], gap = Math.abs(offset) - stone.size[0] / 2;
    if (!(gap > 0 && gap < radius)) continue;
    const p: Vec3 = [from[0] + Math.sign(offset) * (radius - gap + 1e-6), floor, from[2]];
    if (safe(p, stone)) return p;
  }
  return null;
}

/** Only resting, plain one-hand boxes. A held pose may touch stone;
 * neither the tracked hand nor the item in it is moved by this rule.
 * Yaw keeps the up axis common. In plan, separate on both axes of
 * each box: the stone's axes alone overstate an oblique corner. */
function embedded(tick: TickContext, tool: ToolRow, pose: ReturnType<typeof lyingPose>): boolean {
  const meets = tick.dropRule?.meetsStone;
  const { world } = tick;
  if (!meets || tool.hands !== 1 || kindOf(world, tool.id) !== 'plain' || isRound(world, tool)) return false;
  const size = sizeOf(world, tool);
  const yaw = yawOf(pose.q);
  const [x, y, z] = pose.p;
  const eps = 1e-9; // metres: ignore roundoff at tangency
  return meets(stone => {
    if (Math.abs(y - stone.centre[1]) >= (size[1] + stone.size[1]) / 2 - eps) return false;
    for (const axis of [stone.turnYDeg, yaw]) {
      const [a, b] = turned(x - stone.centre[0], z - stone.centre[2], -axis);
      const [c, s] = turned(1, 0, yaw - axis);
      const [u, v] = turned(1, 0, stone.turnYDeg - axis);
      const across = Math.abs(c) * size[0] + Math.abs(s) * size[2] +
        Math.abs(u) * stone.size[0] + Math.abs(v) * stone.size[2];
      const along = Math.abs(s) * size[0] + Math.abs(c) * size[2] +
        Math.abs(v) * stone.size[0] + Math.abs(u) * stone.size[2];
      if (Math.abs(a) >= across / 2 - eps || Math.abs(b) >= along / 2 - eps) return false;
    }
    return true;
  });
}

/** A set-down is already resting, not a better destination for a drop.
 * Called only after the ordinary act actually left the disc down. No
 * prediction, extra step, re-aiming or correction to the tracked pose. */
function restingBetween(slot: HandsSlot, tick: TickContext, tool: ToolRow, floor: number, normal: Vec3,
    fall?: NonNullable<HandsSlot['discFall']>, seated?: Fall['start'], requireStone = false): boolean {
  const { before, walker, world, dropRule } = tick;
  const ground: (NonNullable<TickContext['dropGround']> & {
    movingFloors?: ReturnType<typeof floorsIn>;
    reseat?: { at: string; floors: ReturnType<typeof floorsIn>; touches: readonly Shape[] };
    resting?: { floors: ReturnType<typeof floorsIn>; carriers: ReturnType<typeof floorsIn>; touches: readonly Shape[];
      barriers?: readonly Shape[] };
  }) | undefined = tick.dropGround;
  const prev = before.slots[HANDS] as HandsSlot | undefined;
  // Separate Walk witness. It must never enable the ordinary flat/fall
  // paths outside their original stages. Missing data is not empty space.
  const cleared = ground?.reseat;
  const evidence = !seated ? ground?.resting :
    cleared && cleared.at===tick.table().at && Array.isArray(cleared.touches) &&
      Array.isArray(cleared.floors) && ground && Array.isArray(ground.movingFloors) && !ground.causewayVines && !fall
      ? { floors:cleared.floors, carriers:ground.movingFloors, touches:cleared.touches } : undefined;
  if (!ground || !evidence || dropRule?.cutOff || dropRule?.meetsStone ||
      dropRule?.justClosed || !prev || slot.journal || prev.journal || tool.id !== 'disc' ||
      tool.hands !== 2 || !isRound(world, tool) || before.walker.table.at !== tick.table().at ||
      before.walker.table.tools.disc !== 'hand' || tick.table().tools.disc !== 'down' ||
      before.walker.waterYM !== null || walker.waterYM !== null ||
      before.walker.gait !== 'still' || walker.gait !== 'still') return false;
  // Only a lone machete cut postpones words without claiming this disc.
  // A missing physical wall or any other act leaves the normal drop alone.
  const at = tick.table().at, rows = actsFrom(world.table, at);
  const causeway = at === 'causeway.vines', cutting = causeway || at === 'gate.vines';
  if (seated) {
    // A possible future fit is not permission to place or to move.
    // Only a successful hand -> down at the unchanged, matched exit
    // may leave an already supported world pose exactly where it was.
    if (at!=='causeway.open' && at!=='gate.socket') return false;
  } else if (cutting) {
    const a = rows[0], walls = ground.resting?.barriers;
    if (!walls || walls.length !== 1 || walls[0].kind !== 'box' || !ground.stops.includes(walls[0]) ||
        topOf(walls[0]) <= floor || ground.causewayVines !== (causeway ? walls[0] : undefined) ||
        rows.length !== 1 || !a || a.from !== at || a.id !== at + ':cut:vines' ||
        a.area !== (causeway ? '3' : '4') || a.to !== (causeway ? 'causeway.open' : 'gate.socket') ||
        a.by !== 'walker' || a.verb !== 'cut' || a.thing !== 'vines' ||
        a.uses !== undefined || a.gives !== undefined ||
        a.needs?.inHand?.length !== 1 || a.needs.inHand[0] !== 'machete' ||
        Object.keys(a.needs).length !== 1 || a.holdsWords?.length !== 1 || a.holdsWords[0] !== tool.id ||
        Object.keys(a).some(k => !['id', 'area', 'from', 'to', 'by', 'verb', 'thing', 'needs', 'holdsWords', 'cues'].includes(k))) return false;
  } else if (ground.causewayVines || rows.some(a => a.uses === tool.id ||
      (a.thing === tool.id && !a.gives) || a.holdsWords?.includes(tool.id))) return false;

  const then = carryOf(prev, tool.id), now = carryOf(slot, tool.id);
  if (!then || !now || prev.things.disc.loose || slot.things.disc.loose) return false;
  const n = buildOf(world), [w, h, d] = n.handSizeM;
  const [width, height, depth] = sizeOf(world, tool), r = width / 2;
  const { feet } = walker, foot = world.sources.config.walk.bodyWidthM / 2;
  const eps = 1e-9, skin = h / 20, quiet = h / 100;
  const centre = now.pose.p;
  const dy = fall ? centre[1] - then.pose.p[1] : 0;
  if (fall && (!cutting || !(dy < -quiet) || !Number.isFinite(dy) ||
      Math.abs(dy + fall.speed * world.tickSeconds) > eps ||
      Math.hypot(centre[0]-then.pose.p[0], centre[2]-then.pose.p[2]) > eps ||
      Math.abs(slot.body.yawDeg-prev.body.yawDeg) > eps)) return false;
  if (width !== depth || height < h || apart(feet, before.walker.feet) > eps ||
      Math.abs(feet[1] - floor) > eps || (!fall && apart(centre, then.pose.p) > quiet)) return false;
  const pads: { p: Vec3; radius: number }[] = [];
  if (seated) pads.push({ p:seated.p, radius:r });
  for (const key of HAND_NAMES) {
    const a = prev.hands[key], b = slot.hands[key];
    // Both palms held it. On the first opening the partner may stay shut,
    // but neither palm can be newly closing or claimed by another action.
    if (!(tick.letGo.main || tick.letGo.other) || tick.claimedGrip?.[key] ||
        !a.closed || !before.walker.grip[key] || tick.gripped[key] ||
        b.closed !== walker.grip[key] || tick.letGo[key] !== !b.closed) return false;
    // Bound the motion of every material point, including rotation, by
    // checking corresponding corners. Quiet is tracking scatter, not reach.
    for (const x of [-w / 2, w / 2]) for (const y of [-h / 2, h / 2]) for (const z of [-d / 2, d / 2]) {
      const corner = ({ p, q }: typeof a.pose): Vec3 => {
        const v = turnedBy([x, y, z], q);
        return [p[0] + v[0], p[1] + v[1], p[2] + v[2]];
      };
      const old = corner(a.pose);
      if (!(apart([old[0],old[1]+dy,old[2]], corner(b.pose)) <= (fall || seated ? eps : quiet))) return false;
    }
  }

  // The quiet branch bottoms on one plane; the falling branch must
  // instead be entirely above the blend, with the same full-tip picture.
  // Only floating point roundoff is allowed vertically. The hand side
  // may miss the rim by a small skin, never penetrate by that amount.
  for (const [held, frame] of [[then, prev], [now, slot]] as const) {
    const { p: c, q } = held.pose;
    const dx = c[0] - feet[0], dz = c[2] - feet[2], reach = Math.hypot(dx, dz);
    const [, back] = turned(dx, dz, -frame.body.yawDeg);
    if (c.some((v, i) => Math.abs(v - (held.main[i] + held.other[i]) / 2) > eps) ||
        (fall ? !(c[1] - height / 2 - floor > r) : Math.abs(c[1] - height / 2 - floor) > eps) ||
        Math.hypot(q[0], q[2]) > eps ||
        back >= 0 || reach <= foot + r || reach > n.reachM + d / 2) return false;
    if (fall) {
      const picture = carriedPose(world,tool,held);
      const shell = Math.hypot(r,height/2);
      if (!picture || ![...c,...q,...picture.p,...picture.q,...feet,foot,frame.body.yawDeg].every(Number.isFinite) ||
          Math.abs(Math.hypot(...q)-1)>eps || !onFaces(world,tool,frame,held,picture) ||
          Math.hypot(picture.p[0]-feet[0],picture.p[2]-feet[2]) <= foot+shell+quiet ||
          Math.hypot(picture.p[0]-fall.start.p[0],picture.p[2]-fall.start.p[2])>eps ||
          Math.abs(picture.p[1]-fall.start.p[1]+(frame===prev ? dy : 0))>eps ||
          Math.abs(Math.abs(q.reduce((s,v,i)=>s+v*fall.level[i],0))-1)>eps ||
          apart(turnedBy([1,0,0],q),turnedBy([1,0,0],fall.level))>eps ||
          apart(turnedBy([1,0,0],picture.q),turnedBy([1,0,0],fall.level))>eps) return false;
      pads.push({ p: picture.p, radius: shell });
    }
    pads.push({ p: c, radius: r });
    let flank = 0;
    for (const key of HAND_NAMES) {
      const hand = frame.hands[key].pose, { p } = hand;
      const u = turnedBy([1, 0, 0], hand.q), v = turnedBy([0, 1, 0], hand.q);
      const z = turnedBy([0, 0, 1], hand.q), length = Math.hypot(z[0], z[2]);
      const halfY = (w * Math.abs(u[1]) + h * Math.abs(v[1]) + d * Math.abs(z[1])) / 2;
      const palm = Math.hypot(w, h, d) / 2;
      if (fall && (![...p,...hand.q].every(Number.isFinite) || Math.abs(Math.hypot(...hand.q)-1)>eps ||
          Math.hypot(hand.q[0],hand.q[2])>eps || Math.abs(p[1]-c[1])>eps)) return false;
      if (length <= eps || v[1] <= 0 || z[0] * dx + z[2] * dz >= 0 || p[1] - halfY < floor ||
          p[1] + halfY > (fall ? c[1]+height/2 : floor + height) || gapToThing(world, tool, held.pose, p) > n.reachM ||
          Math.hypot(p[0] - feet[0], p[2] - feet[2]) <= foot + palm) return false;
      // Horizontal separating plane parallel to the palm's long axis.
      // Project all three half axes: a rolled box can cut the rim even
      // if the centre of its near face looks clear.
      const dot = (a: Vec3) => (a[0] * z[2] - a[2] * z[0]) / length;
      const across = dot([c[0] - p[0], 0, c[2] - p[2]]);
      const extent = (w * Math.abs(dot(u)) + h * Math.abs(dot(v)) + d * Math.abs(dot(z))) / 2;
      if (Math.abs(across) - extent < r - eps) return false;
      // A real point on the middle half of the inner side must be near
      // the cylinder wall, not a tip above the disc or an edge far away.
      const side = Math.sign(across * dot(u)) * w / 2;
      const x0 = p[0] + side * u[0] - c[0], z0 = p[2] + side * u[2] - c[2];
      const along = -(x0 * z[0] + z0 * z[2]) / (length * length);
      if (Math.abs(along) > d / 4 ||
          Math.abs(p[1] + side * u[1] + along * z[1] - c[1]) > height / 2 - h / 4 ||
          Math.hypot(x0 + along * z[0], z0 + along * z[2]) > r + skin) return false;
      const lateral = ((p[2] - c[2]) * dx - (p[0] - c[0]) * dz) / reach;
      if (Math.abs(lateral) < r || lateral * flank > 0) return false;
      flank = lateral;
      pads.push({ p, radius: palm });
    }
  }

  // A normal drop must independently fit under the opening hand, too.
  // open already required the original (unredirected) point and a successful act.
  if (cutting || seated) pads.push({ p: normal, radius: r });
  // One non-moving convex floor must contain both footprints, palms
  // and feet. The extra quiet margin encloses the small motion between.
  const { floors, carriers, touches } = evidence;
  const gap = (s: Shape, p: Vec3) => gapOrDepth(s, p[0], p[2]);
  if (!floors.some(f => ((!fall && !seated && !requireStone) || f.ground === 'stone') && !f.fall && !carriers.includes(f) && Math.abs(topOf(f.shape) - floor) <= eps &&
      gap(f.shape, feet) < -foot && pads.every(a => gap(f.shape, a.p) < -a.radius - quiet))) return false;
  const point: Vec3 = [0, 0, 0];
  const meets = (s: Shape) => pads.some(a => gap(s, a.p) <= a.radius + quiet ||
    boxSweep(feet, a.p, point, 0, s) !== null ||
    ((cutting || !!seated) && boxSweep(feet, a.p, [2 * (a.radius + quiet), height, 2 * (a.radius + quiet)], 0, s) !== null));
  const high = (s: Shape) => topOf(s) > floor && meets(s);
  if (ground.holes.some(meets) || ground.waters.some(water => high(water.shape)) ||
      ground.stops.some(high) || touches.some(meets) || carriers.some(f => meets(f.shape)) ||
      floors.some(f => f.fall ? meets(f.shape) : high(f.shape)) ||
      world.ground.soleObstacles?.some(meets) || world.ground.ceilings?.some(c => high(c.shape))) return false;
  // Layout pools may reach under a walkable ledge. Check their full
  // rectangles, not only the centre of the hand opening first.
  type Part = { min: number[]; max: number[] };
  if (world.sources.layout.areas.some(a =>
    (a as { pool?: { parts?: Part[] } }).pool?.parts?.some(b => meets({
      kind: 'box', turnYDeg: 0, centre: [(b.min[0] + b.max[0]) / 2, floor, (b.min[2] + b.max[2]) / 2],
      size: [b.max[0] - b.min[0], height, b.max[2] - b.min[2]],
    })))) return false;
  // Other dropped things need not be Walk solids. Do not infer space
  // through a nearby stone, nor through another tool lying on the floor.
  if (prev.stones?.stones.some(s => {
    const p = (s as { at?: Vec3 | null }).at;
    return !p || pads.some(a =>
      Math.hypot(p[0] - a.p[0], p[2] - a.p[2]) <= a.radius + n.stones.acrossM + quiet);
  })) return false;
  return !world.table.tools.some(t => {
    const other = slot.things[t.id];
    if (t.id === tool.id || other?.place !== 'down') return false;
    const p = other.pose?.p;
    return !p || pads.some(a => (fall || seated ? Math.hypot(a.p[0]-p[0],a.p[2]-p[2]) : apart(a.p, p)) <=
      a.radius + Math.hypot(...sizeOf(world, t)) + quiet);
  });
}

type Fall = NonNullable<HandsSlot['discFall']>;

// Uniform cylinder on dry, frictionless paving; metres and seconds.
// Only admit the two-impact regime with no 60 Hz sample in the short
// final slide. No clock, positional target, horizontal impulse or bounce.
function descent(f: Fall): { pose: Fall['start']; landed: boolean } | undefined {
  const r = .2, half = .05, g = 9.81, angle = 22*Math.PI/180;
  const inertia = r*r/4 + half*half/3;
  const support = (a: number) => r*Math.abs(Math.sin(a))+half*Math.cos(a);
  const arm = (a: number) => Math.sign(a)*r*Math.cos(a)-half*Math.sin(a);
  const distance = f.start.p[1]-f.floor-support(angle);
  if (!(distance>0 && f.speed>0)) return;
  const speed = Math.sqrt(f.speed*f.speed+2*g*distance);
  const first = 2*distance/(speed+f.speed);
  // Zero outgoing normal speed at the contacting rim. J is impulse/mass.
  function impact(a: number, v: number, w: number) {
    const b = arm(a), j = (b*w-v)*inertia/(inertia+b*b);
    return { j, v: v+j, w: w-b*j/inertia };
  }
  const one = impact(angle,-speed,0);
  const height = (u: number) => support(angle)+u*(one.v-g*u/2);
  const pitch = (u: number) => angle+one.w*u;
  const gap = (u: number) => height(u)-support(pitch(u));
  let lo = -angle/one.w, hi = 1.5*lo;
  // Clearance curvature decreases until level; then the far rim
  // approaches strictly. Reject grazing and unbracketed cases.
  if (!(one.j>0 && one.v<0 && one.w<0 && support(angle)*one.w**2>g &&
        gap(lo)>1e-9 && gap(hi)<-1e-9)) return;
  for (let n=0; n<48; n++) {
    const mid=(lo+hi)/2;
    if (gap(mid)>0) lo=mid; else hi=mid;
  }
  const second=first+hi, a=-pitch(hi);
  const two=impact(-a,one.v-g*hi,one.w);
  // Bound the time to level using total energy along the contact arc.
  // The fast bound also proves the ground reaction stays positive.
  const kinetic=two.v**2+inertia*two.w**2;
  const slow=Math.sqrt(kinetic/(inertia+r*r));
  const fast=Math.sqrt((kinetic+2*g*(support(a)-half))/(inertia+arm(a)**2));
  const finish=Math.ceil(60*(second+a/slow));
  if (!(a>0 && two.j>0 && two.w>0 && g>support(a)*fast**2 &&
      Number.isSafeInteger(finish) && finish===Math.ceil(60*second) &&
      finish===Math.ceil(60*(second+a/fast)))) return;
  // At level the two nonnegative stopping impulses are proportional
  // to r +/- inertia/r. No sample approximates the intervening slide.
  if (!f.age) return { pose:f.start, landed:false };
  const t=f.age/60, landed=f.age>=finish;
  const y=landed ? half : t<first ? support(angle)+distance-t*(f.speed+g*t/2) : height(t-first);
  const theta=landed ? 0 : t<first ? angle : pitch(t-first);
  const q=landed ? f.level : quatTimes(f.level,[Math.sin(theta/2),0,0,Math.cos(theta/2)]);
  return { landed, pose:{ p:[f.start.p[0],f.floor+Math.max(y,support(theta)),f.start.p[2]], q } };
}

function fallingFrom(slot: HandsSlot,tick: TickContext,tool: ToolRow,floor: number,at: Vec3): Fall | undefined {
  const { world }=tick, previous=tick.before.slots[HANDS] as HandsSlot | undefined;
  const stage=tick.table().at;
  if (!previous || (stage!=='causeway.vines' && stage!=='gate.vines') ||
      previous.firstRim || previous.discRelease || previous.discFall || previous.discRest ||
      world.tickSeconds!==1/60) return;
  const n=buildOf(world) as ReturnType<typeof buildOf> & { discCarry?: { tipDeg:number; beforeHandsM:number } };
  const [w,h,d]=n.handSizeM, [x,y,z]=sizeOf(world,tool);
  if (w!==.09 || h!==.05 || d!==.18 || x!==.4 || y!==.1 || z!==.4 || n.reachM!==.35 ||
      n.discCarry?.tipDeg!==22 || n.discCarry.beforeHandsM!==.06) return;
  const old=carryOf(previous,'disc',world), now=carryOf(slot,'disc');
  if (!old || old.flat || !now) return;
  const start=carriedPose(world,tool,now);
  if (!start) return;
  const speed=(old.pose.p[1]-now.pose.p[1])/world.tickSeconds;
  const fall: Fall={ at:stage, floor, start, speed, level:[...now.pose.q], age:0 };
  if (!(speed>0 && speed<=n.handSizeM[1]/world.tickSeconds) ||
      !restingBetween(slot,tick,tool,floor,at,fall) || !descent(fall)) return;
  return fall;
}

function clearedExit(origin: string, at: string): boolean {
  return (origin==='causeway.vines' && at==='causeway.open') ||
    (origin==='gate.vines' && at==='gate.socket');
}

// A stationary contact is not inferred from proximity to an old landing.
// Both actual hands, the midpoint and the registered picture must agree.
function seatedContact(slot: HandsSlot, world: World, tool: ToolRow, pose: Fall['start'], mid: Vec3): boolean {
  const held=carryOf(slot,'disc'), eps=1e-9;
  if (!held || slot.things.disc.loose || slot.firstRim || slot.discRelease || slot.discFall ||
      slot.discNeedsOpen || slot.journal || tool.id!=='disc' || tool.hands!==2 || !isRound(world,tool)) return false;
  const [w,h,d]=buildOf(world).handSizeM, [x,y,z]=sizeOf(world,tool);
  if (w!==.09 || h!==.05 || d!==.18 || x!==.4 || y!==.1 || z!==.4 ||
      !(apart(held.pose.p,mid)<=eps && apart(mid,pose.p)<=h/20 &&
        Math.abs(mid[1]-pose.p[1])<=eps && Math.abs(pose.p[1]-slot.body.feet[1]-y/2)<=eps)) return false;
  const relX=pose.p[0]-slot.body.feet[0], relZ=pose.p[2]-slot.body.feet[2];
  const [,back]=turned(relX,relZ,-slot.body.yawDeg), reach=Math.hypot(relX,relZ);
  const level=(q: Fall['level'])=>Math.abs(Math.hypot(...q)-1)<=eps && Math.hypot(q[0],q[2])<=eps;
  return back<0 && reach>world.sources.config.walk.bodyWidthM/2+x/2 &&
    reach<=buildOf(world).reachM+d/2 && level(pose.q) && level(held.pose.q) &&
    HAND_NAMES.every(k=>level(slot.hands[k].pose.q) && Math.abs(held[k][1]-pose.p[1])<=eps) &&
    onFaces(world,tool,slot,held,pose) && onFaces(world,tool,slot,held,held.pose);
}

function unchangedSeat(slot: HandsSlot, tick: TickContext, tool: ToolRow, floor: number, normal: Vec3) {
  const prev=tick.before.slots[HANDS] as HandsSlot | undefined;
  const rest=prev?.discRest, grip=rest?.grip;
  if (!prev?.discBed || !rest?.landed || !grip?.seated || !clearedExit(rest.at,tick.table().at) ||
      Math.abs(prev.discBed.floor-floor)>1e-9 || Math.abs(prev.body.yawDeg-slot.body.yawDeg)>1e-9) return;
  const pose: Fall['start']={p:[...rest.p],q:[...grip.seated]};
  const last=carryOf(prev,'disc',tick.world);
  if (last?.flat!==1 || !(apart(last.pose.p,pose.p)<=1e-9) ||
      !seatedContact(prev,tick.world,tool,pose,grip.mid) ||
      !seatedContact(slot,tick.world,tool,pose,grip.mid) ||
      !restingBetween(slot,tick,tool,floor,normal,undefined,pose)) return;
  return { pose, at:rest.at };
}

/** An opening hand lets its thing go: into the place where it rides if the hand is there, else down onto the floor under the hand, else, over no floor, out of reach. */
function open(slot: HandsSlot, hand: HandName, tick: TickContext): HandsSlot {
  const { world } = tick;
  const n = buildOf(world);
  const id = slot.hands[hand].holds;
  const tool = world.table.tools.find((t) => t.id === id);
  if (!tool || id === null || tick.table().tools[id] !== 'hand') return slot;
  const at: Vec3 = slot.hands[hand].pose.p;
  const hands = { ...slot.hands };
  for (const h of handsHolding(slot, id)) hands[h] = { ...hands[h], holds: null };
  const gone = (thing: HandsSlot['things'][string]): HandsSlot => {
    const down = { ...slot, hands, things: { ...slot.things, [id]: thing } };
    if (id !== 'disc' || !slot.discPair) return down;
    // Block the other hand now, before its close path in this same step.
    const { discPair: _spent, ...released } = down;
    return thing.place === 'down' || thing.place === 'lost' || thing.place === 'rides'
      ? { ...released, discNeedsOpen: true } : released;
  };
  const was = slot.things[id];
  const ride = slot.rides[id];
  if (ride && apart(ride, at) <= n.stowReachM && tick.act({ verb: 'stow', thing: id }, { p: at }).ok) return gone({ ...was, place: 'rides', lastHand: hand });
  // Over the deep pool it is out of reach, whatever the walk's ground has under the hand (overDeepPool, below).
  if (overDeepPool(world, at)) return tick.act({ verb: 'lose', thing: id }, { p: at }).ok ? gone({ ...was, place: 'lost', pose: null, lastHand: hand }) : slot;
  // Only count static floors available when the hand opens. On the way out the submerged
  // steps still count, but the bed beyond them does not (addendum 013, rule 3).
  const floor = floorAt({ floors: [...floorsIn(world, tick.table().at)] }, at[0], at[2]);
  const drop = floor === null ? null : id === 'disc' && was.pose && handsHolding(slot, id).length === 2
    ? clearOfVines(tick, tool, at, was.pose.p, floor) : at;
  const lose = () => tick.act({ verb: 'lose', thing: id }, { p: at }).ok
    ? gone({ ...was, place: 'lost', pose: null, lastHand: hand }) : slot;
  if (floor === null || !drop) return lose();
  // Test the actual resting centre after any slide. Never publish a temporary
  // set-down that the other hand could pick up in this same tick.
  const rest = () => {
    const yaw = yawOf(slot.hands[hand].pose.q);
    const p = id === n.lightThing ? clearOfLogs(tick, at, floor, yaw) : drop;
    return lyingPose(world, tool, p[0], floor, p[2], yaw);
  };
  const cutOff = tick.dropRule?.cutOff;
  const proposed = cutOff ? rest() : null;
  if (proposed && (cutOff?.(proposed.p) || embedded(tick, tool, proposed))) return lose();
  if (!tick.act({ verb: 'set down', thing: id }, { p: at }).ok) return slot;
  // The table itself says whether it lies within reach or is out of reach where it fell.
  const place = tick.table().tools[id];
  if (place !== 'down') return gone({ ...was, place, pose: null, lastHand: hand });
  const prior=id==='disc' ? tick.before.slots[HANDS] as HandsSlot | undefined : undefined;
  const releasedSeat=prior?.discRest?.landed && prior.discRest.grip &&
    clearedExit(prior.discRest.at,tick.table().at);
  if (releasedSeat && drop===at && was.pose) {
    const seat=unchangedSeat(slot,tick,tool,floor,at);
    if (seat) {
      const down=gone({ ...was, place, pose:seat.pose, lastHand:hand });
      // Strip the spent pickup. Only the ordinary new close path may
      // acquire another grip; the pressure is a drawing record only.
      down.discRest={at:seat.at,p:[...seat.pose.p],landed:true};
      return down;
    }
    // No second chance via a generic midpoint or a launch. In particular
    // an early opening while lifting cannot snap back to an old rest.
    return gone({ ...was, place, pose: proposed ?? rest(), lastHand: hand });
  }
  if (id === 'disc' && drop === at && was.pose && restingBetween(slot, tick, tool, floor, at)) {
    const down = gone({ ...was, place, pose: was.pose, lastHand: hand });
    const stage = tick.table().at;
    if (stage === 'causeway.vines' || stage === 'gate.vines') {
      down.discRest = { at: stage, p: [...was.pose.p] };
      // The ordinary quiet test admits a skin of lateral scatter.
      // Never turn that allowance into a rest requiring impossible contact.
      const last = prior?.things.disc?.pose;
      if (prior && last && Math.abs(prior.body.yawDeg-slot.body.yawDeg)<=1e-9 &&
          seatedContact(prior,world,tool,last,last.p) &&
          seatedContact(slot,world,tool,was.pose,was.pose.p) &&
          landingContact(slot,tick,tool,was.pose) && clearToLift(tick,tool,was.pose.p) &&
          restingBetween(slot,tick,tool,floor,at,undefined,undefined,true)) {
        down.discRest.landed = true;
        // Block the partner immediately. passDiscPair consumes a genuine
        // both-open sample at step end, including this very opening.
        down.discNeedsOpen = true;
      }
    }
    return down;
  }
  if (id==='disc' && drop===at && was.pose) {
    const fall=fallingFrom(slot,tick,tool,floor,at);
    if (fall) {
      const down=gone({ ...was, place, pose:fall.start, lastHand:hand });
      down.discFall=fall;
      const pressure=discRelease(slot,down,world);
      if (pressure) down.discRelease=pressure;
      return down;
    }
  }
  return gone({ ...was, place, pose: proposed ?? rest(), lastHand: hand });
}

/**
 * Room for a thing that comes back into a hand at this tick (kit/03-METHOD.md, Words in the world: "If both are
 * full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none, and the thing takes
 * that hand"). The table makes room by its own order of things and knows no hand; so where both hands are full
 * and the time of this tick brings the thing back, the hands report first that the hand that held it lets go of
 * what it holds: put away where that rides, or set down. The table then finds the room, and the thing takes the
 * hand it was in (./slot.ts).
 */
function makeRoom(slot: HandsSlot, tick: TickContext): void {
  const { world } = tick;
  const table = tick.table();
  // A held stone is outside the table. It can occupy the only other hand.
  if (!HAND_NAMES.every((h) => slot.hands[h].holds !== null || stoneIn(slot.stones, h))) return;
  for (const tool of world.table.tools) {
    if (tool.returnPlace !== 'hand' || table.tools[tool.id] !== 'lost') continue;
    if (handSecondsAfter(world.table, table.seconds[tool.id], world.tickSeconds) < world.table.numbers.returnSeconds) continue;
    const hand = slot.things[tool.id]?.lastHand ?? null;
    const held = world.table.tools.find((t) => hand !== null && t.id === slot.hands[hand].holds);
    if (hand === null || !held || table.tools[held.id] !== 'hand') continue;
    tick.act({ verb: held.returnPlace === 'rides' ? 'stow' : 'set down', thing: held.id }, { p: slot.hands[hand].pose.p });
  }
}

/** The table has already heard the room's read. Only its matching read states allow holding or closing.
 * Leaving drops this field silently, as does putBack's fresh slot. At rest the room owns the book. */
function journalAt(before: HandsSlot, slot: HandsSlot, tick: TickContext): HandsSlot['journal'] {
  const old = before.journal;
  if (!old && !tick.gripped.main && !tick.gripped.other) return;
  const states = tick.world.table.free.find((r) => r.thing === 'journal' && r.verb === 'close')?.holds;
  if (!states || (states !== 'every state' && !states.includes(tick.table().at))) return;
  if (old) {
    const h = old.hand;
    if (tick.letGo[h]) tick.act({ verb: 'close', thing: 'journal' }, { p: tick.walker.hands[h].p });
    else if (tick.walker.grip[h] && slot.hands[h].holds === null) return old;
    return;
  }
  // Ask the installed room: importing it at runtime would cycle back to the scene blockout.
  const room: (System & { journalGrip?: typeof journalGrip }) | undefined = tick.world.systems.find((s) => s.name === 'sideroom');
  const hand = room?.journalGrip?.(tick);
  if (!hand || slot.hands[hand].holds !== null) return;
  const page = tick.world.sources.layout.areas.find((a) => a.unit === 'sideroom')?.solids.find((s) => s.name === 'Journal on the raised slab');
  if (!page?.size) return;
  // At pickup only, align the spread to the reader. The file has its own yaw baked in.
  const [x, y, z] = page.centre;
  const { journal: book, handSizeM } = buildOf(tick.world);
  const { p, q } = tick.walker.hands[hand];
  const tilt = turnOf(yawOf(tick.walker.head.q), book.tiltDeg);
  const across = (book.widthM - handSizeM[0]) / 2 - book.marginM;
  const offset = turnedBy([hand === 'other' ? across : -across, book.belowM + book.supportM, -book.depthM / 2 - book.overhangM], tilt);
  // A low grip raises the drawn palm and book together just enough to clear the slab.
  const foot = turnedBy([0, -book.belowM, book.depthM / 2], tilt);
  const lift = Math.max(0, y - page.size[1] / 2 - (p[1] + offset[1] + foot[1]));
  return { hand, startTick: tick.tick, centre: [x, y, z], offset: [offset[0], offset[1] + lift, offset[2]], back: [-q[0], -q[1], -q[2], q[3]],
    tilt, unlay: quatOfYaw(-book.yawDeg), support: [0, lift, 0] };
}

/** Count once per step, never in settle. A fit, loss or pickup leaves no pressure behind. */
function discRelease(before: HandsSlot, next: HandsSlot, world: World): HandsSlot['discRelease'] {
  if (next.things.disc?.place !== 'down') return;
  const last = before.discRelease;
  if (before.things.disc?.place === 'down') {
    if (last && last.left > 1) return { ...last, left: last.left - 1 };
    return;
  }
  const carry = carryOf(before, 'disc', world);
  if (!carry) return;
  const disc = world.table.tools.find((t) => t.id === 'disc');
  if (!disc) return;
  const ticks = Math.ceil(sizeOf(world, disc)[0] / world.sources.config.walk.walkSpeedMps / world.tickSeconds);
  // The outgoing pressure remembers the picture, not a licence to pose
  // either now-open palm. Keep the original lifetime and flat sample.
  const { rimGrip: _permission, ...pressure } = carry;
  return { ...pressure, left: ticks, ticks };
}

/** Once, when wait returns a lost disc. The first settle supplies the
 * ordinary pose. Do not solve a manual drop or follow a later turn. */
function returnedDisc(slot: HandsSlot, tick: TickContext): HandsSlot {
  const { world, walker } = tick;
  const ground: (NonNullable<TickContext['dropGround']> & {
    movingFloors?: ReturnType<typeof floorsIn>;
  }) | undefined = tick.dropGround;
  const item = slot.things.disc;
  if (!ground?.movingFloors || item?.place !== 'down' || !item.pose ||
      walker.waterYM !== null || tick.before.walker.table.at !== tick.table().at) return slot;
  const tool = world.table.tools.find(t => t.id === 'disc');
  if (!tool || tool.hands !== 2 || !isRound(world, tool)) return slot;
  const [width, height, depth] = sizeOf(world, tool);
  if (depth !== width) return slot;
  const r = width / 2, n = buildOf(world), { feet, yawDeg } = slot.body;
  const [x, floor, z] = feet, eps = 1e-7;
  const floors = floorsIn(world, tick.table().at);
  const level = floors.filter(f => !f.fall && Math.abs(topOf(f.shape) - floor) <= eps);
  const stones = [...ground.stops, ...(world.ground.soleObstacles ?? []),
    ...(world.ground.ceilings ?? []).map(c => c.shape)];
  // Include the layout's deep pools even where the walk supplies a ledge
  // under the water. Unlike a manual drop, check the entire footprint.
  type PoolPart = { min: number[]; max: number[] };
  const pools = world.sources.layout.areas.flatMap(area =>
    ((area as { pool?: { parts?: PoolPart[] } }).pool?.parts ?? []).map((b): BoxShape => ({
      kind: 'box', turnYDeg: 0, centre: [(b.min[0] + b.max[0]) / 2, floor, (b.min[2] + b.max[2]) / 2],
      size: [b.max[0] - b.min[0], height, b.max[2] - b.min[2]],
    })));
  const voids = [...ground.holes, ...pools,
    ...ground.waters.filter(w => topOf(w.shape) > floor + eps).map(w => w.shape)];
  const obstacles = [...stones.filter(s => topOf(s) > floor + eps), ...voids,
    ...floors.filter(f => f.fall || topOf(f.shape) > floor + eps).map(f => f.shape),
    ...ground.movingFloors.map(f => f.shape)];
  const gap = (s: Shape, p: Vec3) => gapOrDepth(s, p[0], p[2]);
  const onOne = (p: Vec3, radius: number) =>
    level.some(f => gap(f.shape, p) <= -radius && inside(f.shape, x, z));
  const old = item.pose.p;
  // A seam between coplanar floors is not proof of a bad rest. Require
  // an actual missed support point or an intersecting stone before moving.
  const supported = (p: Vec3) => level.some(f => gap(f.shape, p) <= eps);
  if (Math.abs(old[1] - height / 2 - floor) > eps ||
      ground.movingFloors.some(f => gap(f.shape, old) <= r)) return slot;
  const blocked = stones.some(s => topOf(s) > floor + eps && bottomOf(s) < floor + height - eps &&
    gap(s, old) < r - eps);
  if (!blocked && !voids.some(s => gap(s, old) < r - eps) && supported(old)) {
    if (level.some(f => gap(f.shape, old) <= -r + eps)) return slot;
    let missed = false;
    for (let a = 0; a < 360; a += 5) {
      const [u, v] = turned(r, 0, a);
      if (!supported([old[0] + u, floor, old[2] + v])) { missed = true; break; }
    }
    if (!missed) return slot;
  }

  // A dry convex support and unobstructed vertical lift for disc and
  // both yaw-aligned palm boxes. Check sight from the feet as a point,
  // not a disc sweep: the walker may already be right beside a kerb.
  const point: Vec3 = [0, 0, 0];
  const clear = (p: Vec3, radius: number) => onOne(p, radius) &&
    !obstacles.some(s => gap(s, p) <= radius + eps || boxSweep(feet, p, point, 0, s));
  const [w, h, d] = n.handSizeM, palm = Math.hypot(w, d) / 2;
  const spread = r + (w + h) / 2;
  const foot = world.sources.config.walk.bodyWidthM / 2;
  const distance = Math.max(n.reachM, foot + r + h / 2);
  if (distance > n.reachM + d / 2 || height < h) return slot;
  const [fx, fz] = turned(0, -1, yawDeg);
  // Closest bearing first. Never treat a point behind the walker as in
  // front, even when the only stone-free direction is straight back.
  for (let angle = 5; angle < 90; angle += 5) for (const sign of [1, -1]) {
    const bearing = yawDeg + sign * angle;
    const [dx, dz] = turned(0, -distance, bearing);
    if (dx * fx + dz * fz <= eps) continue;
    const pose = lyingPose(world, tool, x + dx, floor, z + dz, bearing);
    if (!clear(pose.p, r)) continue;
    const palmsFit = [1, -1].every(side => {
      const [u, v] = turned(side * spread, 0, bearing);
      const p: Vec3 = [pose.p[0] + u, pose.p[1], pose.p[2] + v];
      return Math.hypot(dx + u, dz + v) > foot + palm &&
        gapToThing(world, tool, pose, p) <= n.reachM && clear(p, palm);
    });
    if (palmsFit) return { ...slot, things: { ...slot.things, disc: { ...item, pose } } };
  }
  return slot; // No certified front bearing: stock remains an open case.
}

/** Presentation data only. The full WEIR release test still runs solely
 * on opening. No inferred support from the palm midpoint or camera. */
function withBearing(before: HandsSlot, acted: HandsSlot, next: HandsSlot, tick: TickContext): HandsSlot {
  const { world, walker, dropGround } = tick, at = tick.table().at;
  const disc = next.things.disc, old = before.things.disc;
  // Do not lose the physical contact requirement by briefly stepping
  // into water or out of the cutting stage while the same disc is down.
  const landing = acted.discRest;
  if (landing?.landed && !landing.grip && disc?.place==='down' && disc.pose &&
      apart(disc.pose.p,landing.p)<=1e-9 && old?.place==='down')
    return { ...next, discRest: landing };
  if (!disc?.pose || walker.waterYM !== null) return next;
  const c = disc.pose.p, eps = 1e-9;
  const wall = at === 'causeway.vines' || at === 'gate.vines';
  const from = tick.before.walker.table.at;
  const rest = acted.discRest ?? before.discRest;
  const afterCut = rest && ((rest.at === 'causeway.vines' && at === 'causeway.open') ||
    (rest.at === 'gate.vines' && at === 'gate.socket'));
  const local = rest && ((wall && at === rest.at && from === at) ||
    (afterCut && (from === rest.at || from === at)));
  if (disc.place === 'down') {
    // Only a gentle opening or completed descent issues a token. A held-to-down fallback
    // cannot recycle a lift token, even if it lands on the same point.
    const stayed = old?.place === 'down' && old.pose && rest && apart(old.pose.p, rest.p) <= eps;
    return rest && local && (acted.discRest || stayed) && apart(c, rest.p) <= eps
      ? { ...next, discRest: rest } : next;
  }
  if (!carryOf(next, 'disc') || disc.loose || next.journal ||
      !next.hands.main.closed || !next.hands.other.closed) return next;
  // A landed grip can lift before or after cutting, but only a live
  // close acquired it: a token alone cannot create or recover a grip.
  const lifting = rest && local && (afterCut || rest.landed) &&
    (old?.place === 'down' ? old.pose && apart(old.pose.p, rest.p) <= eps : old?.place === 'hand' && !!before.discBed);
  if (!wall && !lifting) return next;
  const tool = world.table.tools.find(t => t.id === 'disc');
  if (!tool || tool.hands !== 2 || !isRound(world, tool)) return next;
  const [width, height, depth] = sizeOf(world, tool), radius = width / 2;
  const { feet } = walker, floor = feet[1], n = buildOf(world);
  const [w, h, d] = n.handSizeM, foot = world.sources.config.walk.bodyWidthM / 2;
  const lift = c[1] - floor - height / 2;
  // Preserve CAPSTAN's post-cut lift expiry, not a window around
  // the last sample. At the wall even a raised grip can be tracked low.
  if (width !== depth || height < h || (lifting && rest && (lift < -h / 10 || lift >= radius ||
      Math.hypot(c[0] - rest.p[0], c[2] - rest.p[2]) >= radius))) return next;
  const palm = Math.hypot(w, h, d) / 2;
  const pads = [{ p: c, r: radius }, ...HAND_NAMES.map(k => ({ p: next.hands[k].pose.p, r: palm }))];
  const floors = floorsIn(world, at);
  const gap = (s: Shape, p: Vec3) => gapOrDepth(s, p[0], p[2]);
  // Bound every nonzero bearing by reach + rim witness + half
  // width + along-side allowance + palm radius. Include the full
  // shoulders, with slack for roundoff. Cull from FEET.
  const range = n.reachM + d / 2 + h + radius + h / 20 + h / 4 + w / 2 + d / 4 + h / 4 + palm;
  type Plan = NonNullable<HandsSlot['discBed']>['supports'][number];
  const supports: Plan[] = [], obstacles: Plan[] = [];
  const plan = (s: Shape): Plan => {
    const [x, , z] = s.centre;
    if (s.kind !== 'box') return [x, z, s.radiusM];
    const [u, v] = turned(1, 0, s.turnYDeg);
    return [x, z, s.size[0] / 2, s.size[2] / 2, u, v];
  };
  // Require the original full clearance on pickup. Once admitted,
  // a transient palm footprint crossing is not a second pickup.
  // Stage, grip, dry sole and departure from the original rest still
  // bound the lift; no later sample can start one without that rest.
  const admitting = lifting && old?.place === 'down';
  let fits = false;
  for (const f of floors) if (!f.fall && Math.abs(topOf(f.shape) - floor) <= 3 * eps &&
      -gap(f.shape, feet) - foot + eps > -h / 2) {
    supports.push(plan(f.shape));
    if (admitting && pads.every(a => -gap(f.shape, a.p) > a.r)) fits = true;
  }
  if (!supports.length || (admitting && !fits)) return next;
  const exclude = (s: Shape) => {
    if (admitting && pads.some(a => gap(s, a.p) <= a.r)) fits = false;
    if (gap(s, feet) <= range) obstacles.push(plan(s));
  };
  for (const f of floors) if (f.fall || topOf(f.shape) > floor + 3 * eps) exclude(f.shape);
  for (const water of dropGround?.waters ?? world.ground.waters) if (topOf(water.shape) > floor + 3 * eps) exclude(water.shape);
  for (const s of dropGround?.holes ?? []) exclude(s);
  for (const s of dropGround?.stops ?? world.ground.solids.map(s => s.shape)) if (topOf(s) > floor + 3 * eps) exclude(s);
  for (const s of world.ground.soleObstacles ?? []) exclude(s);
  for (const area of world.sources.layout.areas) {
    type Pool = { pool?: { parts?: { min: number[]; max: number[] }[] } };
    for (const { min, max } of (area as Pool).pool?.parts ?? []) exclude({
      kind: 'box', turnYDeg: 0, centre: [(min[0] + max[0]) / 2, floor, (min[2] + max[2]) / 2],
      size: [max[0] - min[0], height, max[2] - min[2]],
    });
  }
  if (admitting && !fits) return next;
  let bearingRest = lifting ? rest : undefined;
  if (bearingRest?.landed && admitting) {
    const p=bearingRest.p, q=disc.pose.q;
    const [, , backM]=turnedBy([p[0]-c[0],p[1]-c[1],p[2]-c[2]],[-q[0],-q[1],-q[2],q[3]]);
    if (!(Math.abs(backM)<=h/20)) return next;
    const origin=old?.pose;
    const pickup=origin && old?.place==='down' && before.discRest?.landed && !before.discRest.grip &&
      !tick.dropRule?.justClosed && !tick.dropRule?.cutOff && !tick.dropRule?.meetsStone &&
      before.discRest.at===bearingRest.at && apart(before.discRest.p,origin.p)<=eps &&
      !before.discNeedsOpen && !before.discFall && !acted.discRest?.grip &&
      clearedExit(bearingRest.at,at) && from===at && tick.before.walker.table.tools.disc==='down' &&
      tick.table().tools.disc==='hand' && acted.things.disc?.place==='hand' &&
      HAND_NAMES.some(k=>tick.gripped[k] && !before.hands[k].closed && !tick.before.walker.grip[k]) &&
      HAND_NAMES.every(k=>!tick.letGo[k] && !tick.claimedGrip?.[k] && walker.grip[k] &&
        acted.hands[k].holds==='disc' && before.hands[k].holds===null) &&
      walker.gait==='still' && tick.before.walker.gait==='still' &&
      tick.before.walker.waterYM===null && apart(before.body.feet,feet)<=eps &&
      Math.abs(before.body.yawDeg-next.body.yawDeg)<=eps && seatedContact(next,world,tool,origin,c);
    bearingRest={ ...bearingRest, grip:{ mid:[...c], backM, ...(pickup && origin && { seated:origin.q }) } };
  } else if (bearingRest?.grip?.seated) {
    // Once a lift, turn, new edge or interruption occurs, do not
    // recreate this permission on returning to the old coordinates.
    const {mid,backM,seated}=bearingRest.grip;
    if (!clearedExit(bearingRest.at,at) || from!==at || walker.gait!=='still' ||
        tick.dropRule?.justClosed || tick.dropRule?.cutOff || tick.dropRule?.meetsStone ||
        before.discRelease || before.discFall || before.journal ||
        before.things.disc?.place!=='hand' || tick.before.walker.table.tools.disc!=='hand' ||
        tick.before.walker.gait!=='still' || apart(before.body.feet,feet)>eps ||
        Math.abs(before.body.yawDeg-next.body.yawDeg)>eps ||
        HAND_NAMES.some(k=>tick.gripped[k] || tick.letGo[k] || tick.claimedGrip?.[k] ||
          !before.hands[k].closed || !walker.grip[k]) ||
        !seatedContact(next,world,tool,{p:bearingRest.p,q:seated},mid))
      bearingRest={ ...bearingRest, grip:{mid,backM} };
  }
  return { ...next, ...(bearingRest && { discRest: bearingRest }),
    discBed: { floor, radius, height, range, supports, obstacles } };
}

// Only committed samples spend the first lift. No time-based decay:
// a still grip stays still. A zero ceiling never recovers. Only a
// still-wide seated pair can retain its side witness at that ceiling.
function spendRim(next: HandsSlot, world: World, rim: HandsSlot['firstRim']): HandsSlot {
  if (!rim || next.discBed || next.discRest) return next;
  const sample = carryOf({ ...next, firstRim: rim }, 'disc', world);
  const flat = sample?.flat;
  if (rim.seat) {
    if (sample?.rimGrip !== true || flat === undefined || !(flat >= 0 && flat <= rim.ceiling)) return next;
    // Use the REAL span, never the corrected display diameter. The
    // slot already certified coplanarity, orientation and handedness.
    const side = apart(next.hands.main.pose.p,next.hands.other.pose.p)/2;
    const sideLimitM = Math.min(rim.sideLimitM ?? side,side);
    return { ...next, firstRim: { ...rim, ceiling: flat, sideLimitM } };
  }
  return flat && flat > 0 ? { ...next, firstRim: { ...rim, ceiling: flat } } : next;
}

/** Motion of corresponding material points, independent of how far the
 * stationary pair happens to be from the found centre. */
function closingMotion(before: HandsSlot, next: HandsSlot, world: World): number {
  const [w,h,d] = buildOf(world).handSizeM;
  let motion = 0;
  for (const key of HAND_NAMES) {
    const a = before.hands[key].pose, b = next.hands[key].pose;
    for (const x of [-w/2, w/2]) for (const y of [-h/2, h/2]) for (const z of [-d/2, d/2]) {
      const u = turnedBy([x,y,z],a.q), v = turnedBy([x,y,z],b.q);
      motion = Math.max(motion, Math.hypot(a.p[0]-b.p[0]+u[0]-v[0],
        a.p[1]-b.p[1]+u[1]-v[1], a.p[2]-b.p[2]+u[2]-v[2]));
    }
  }
  return motion;
}

// A split close has to be quiet from the last BOTH-OPEN sample,
// including the first edge and every intervening tick. No act here.
function quietClose(before: HandsSlot, next: HandsSlot, tick: TickContext): boolean {
  const eps = 1e-9;
  if (before.journal || next.journal || before.spanner?.hand || next.spanner?.hand ||
      before.firstRim || before.discRelease || before.discRest || before.discBed ||
      next.discRelease || next.discRest || next.discBed ||
      before.things.disc?.place !== 'found' || tick.before.walker.table.at !== 'crossing.shallows' ||
      tick.before.walker.table.tools.disc !== 'found' || tick.before.walker.waterYM === null ||
      tick.table().at !== 'crossing.shallows' ||
      (before.hands.main.closed && before.hands.other.closed) ||
      ((before.hands.main.closed || before.hands.other.closed) && !before.rimQuiet)) return false;
  return apart(before.body.feet,next.body.feet) <= eps &&
    Math.abs(before.body.yawDeg-next.body.yawDeg) <= eps &&
    HAND_NAMES.every(k => before.hands[k].holds === null && !stoneIn(before.stones,k) &&
      !stoneIn(next.stones,k) && !tick.claimedGrip?.[k] && !tick.letGo[k] &&
      before.hands[k].closed === tick.before.walker.grip[k] &&
      next.hands[k].closed === tick.walker.grip[k] &&
      !!tick.gripped[k] === (next.hands[k].closed && !before.hands[k].closed)) &&
    closingMotion(before,next,tick.world) <= eps;
}

function firstTakePicture(before: HandsSlot, acted: HandsSlot, next: HandsSlot, tick: TickContext,
    reported: boolean): HandsSlot {
  const { walker, world } = tick;
  if (walker.waterYM === null || next.discBed || next.discRest) return next;
  const old = before.things.disc, item = acted.things.disc;
  if (item?.place === 'found' && next.things.disc?.place === 'found' &&
      next.hands.main.closed !== next.hands.other.closed &&
      HAND_NAMES.every(k => next.hands[k].holds === null) && quietClose(before,next,tick)) {
    return { ...next, rimQuiet: true };
  }
  if (!item?.pose || item.place !== 'hand' || item.loose || !carryOf(acted, 'disc')) return next;
  if (old?.place === 'hand') {
    if (before.firstRim?.seat && (tick.table().at !== 'crossing.shallows' ||
        tick.before.walker.table.at !== 'crossing.shallows' || tick.before.walker.waterYM === null ||
        tick.before.walker.table.tools.disc !== 'hand' || tick.table().tools.disc !== 'hand' ||
        before.discBed || before.discRest || before.discRelease || next.discRelease ||
        carryOf(before,'disc',world)?.rimGrip !== true ||
        HAND_NAMES.some(k => tick.claimedGrip?.[k] || tick.gripped[k] || tick.letGo[k] ||
          !before.hands[k].closed || !tick.before.walker.grip[k] || !walker.grip[k] ||
          !acted.hands[k].closed || before.hands[k].holds !== 'disc'))) return next;
    return spendRim(next, world, before.firstRim);
  }
  // The slot between close and settle still holds the actual found
  // pose. Never seed from a return row, automatic allocation or drop.
  const from = tick.before.walker.table;
  if (old?.place !== 'found' || !old.pose || from.at !== 'crossing.shallows' ||
      from.tools.disc !== 'found' || !(tick.gripped.main || tick.gripped.other)) return next;
  const tool = world.table.tools.find(t => t.id === 'disc');
  if (!tool || tool.hands !== 2 || !isRound(world, tool)) return next;
  const [width, height, depth] = sizeOf(world, tool);
  if (!(width > 0 && height > 0 && width === depth)) return next;
  const origin = item.pose.p, carry = carryOf(next, 'disc');
  if (!carry) return next;
  const [, h] = buildOf(world).handSizeM, eps = 1e-9;
  // Only a successful ordinary close still holding the original found
  // pose can request this drawing. The real heldPose stays in next.
  if (reported && item.lastHand && tick.gripped[item.lastHand] &&
      tick.table().tools.disc === 'hand' && tick.table().at === 'crossing.shallows' &&
      origin[1]+height/2 <= walker.waterYM &&
      height >= h && Math.hypot(item.pose.q[0],item.pose.q[2]) <= eps &&
      Math.hypot(old.pose.q[0],old.pose.q[2]) <= eps &&
      Math.abs(Math.hypot(...old.pose.q)-1) <= eps &&
      Math.abs(Math.hypot(...item.pose.q)-1) <= eps &&
      apart(old.pose.p,origin) <= eps && quietClose(before,next,tick)) {
    const right = turnedBy([1,0,0],quatOfYaw(next.body.yawDeg));
    const candidate = spendRim(next,world,{ origin: [...origin], main: [...carry.main], other: [...carry.other],
      radius: width/2, ceiling: 1, seat: { feet: [...next.body.feet], right } });
    if (candidate.firstRim?.seat) return candidate;
  }
  // Original unadjusted branch for other valid rim orientations.
  const error = Math.max(apart(old.pose.p, origin), apart(carry.pose.p, origin), closingMotion(before,next,world));
  const t = Math.max(0, Math.min(1, (error - 1e-9) / (h/4 - 1e-9)));
  return spendRim(next, world, { origin: [...origin], main: [...carry.main], other: [...carry.other],
    radius: width/2, ceiling: (1 - t)*(1 - t)*(1 + 2*t) });
}

// Advance once before consideration of a new grip. A fit, return to
// hands, loss or any other table departure invalidates the trajectory.
// A turn, a second opening, or a change of rig is not an impulse.
function travelling(before: HandsSlot,tick: TickContext): HandsSlot {
  const f=before.discFall, disc=before.things.disc;
  if (!f || disc?.place!=='down' || !disc.pose || tick.table().tools.disc!=='down' ||
      tick.before.walker.table.tools.disc!=='down') return before;
  const step={...f,age:f.age+1}, sample=descent(step);
  if (!sample) return before; // unreachable for an admitted immutable launch
  const {discFall:_fall,...base}=before;
  return { ...base, things:{...before.things,disc:{...disc,pose:sample.pose}},
    ...(sample.landed ? { discRest:{ at:f.at, p:sample.pose.p, landed:true as const } } : { discFall:step }) };
}

const hands: System<HandsSlot> = {
  name: HANDS,
  make(at) {
    return settle(at.world, null, at.walker, at.table, true);
  },
  step(before, tick) {
    // The scene already dealt with centres beyond the shut stone. Check
    // remaining resting boxes once, before wait, never the held item.
    if (tick.dropRule?.justClosed) for (const tool of tick.world.table.tools) {
      const item = before.things[tool.id];
      if (item?.place !== 'down' || !item.pose || tick.table().tools[tool.id] !== 'down') continue;
      if (!tick.dropRule.cutOff?.(item.pose.p) && embedded(tick, tool, item.pose)) {
        tick.act({ verb: 'lose', thing: tool.id }, { p: item.pose.p });
      }
    }
    // Before the time is told: room in the hand a thing comes back to at this tick, where both are full.
    makeRoom(before, tick);
    // The time of the things that lie or are out of reach, once at every tick, in the shape src/walk/HANDING-IN.md
    // gives it (Who reports an act, point 4): nobody else tells the table of it.
    const lostDisc = before.things.disc?.place === 'lost' && tick.table().tools.disc === 'lost';
    tick.act({ verb: 'wait', seconds: tick.world.tickSeconds });
    // What the table did since the tick before (a scene's act on a thing, a thing that came back) comes first.
    const moved=travelling(before,tick);
    let slot = settle(tick.world, moved, tick.walker, tick.table(), false, false, tick.before.walker);
    if (slot.things.disc?.place==='down' && moved.things.disc?.place==='down') {
      if (moved.discFall) slot.discFall=moved.discFall;
      if (moved.discRest?.landed) slot.discRest=moved.discRest;
    }
    if (lostDisc && tick.table().tools.disc === 'down') slot = returnedDisc(slot, tick);
    passDiscPair(moved, slot);
    const journal = journalAt(before, slot, tick);
    if (journal) slot.journal = journal;
    // The stones in the air fly first, each by this one tick; one that is let go below flies from the next tick.
    let stones = before.stones === undefined ? undefined : flown(before.stones, tick);
    const asked: GripReports = new Map();
    for (const hand of HAND_NAMES) {
      if (journal?.hand === hand) continue;
      const held = slot.hands[hand].holds;
      if (tick.gripped[hand]) {
        // A hand that closes on what it already holds has gripped it: from now it lets go as any hand does.
        if (held !== null) slot = { ...slot, things: { ...slot.things, [held]: { ...slot.things[held], loose: false } } };
        else if (!tick.claimedGrip?.[hand]) {
          slot = close(slot, hand, tick, asked, stones);
          // A hand that closed on no thing of the table, with none within its reach, takes a stone that lies within reach.
          if (stones !== undefined && slot.hands[hand].holds === null && !stoneIn(stones, hand) && !thingWithinReach(slot, hand, tick)) stones = pickUp(stones, hand, tick);
        }
      }
      if (tick.letGo[hand]) {
        // The returned thing already owns this palm. Let carried() drop any
        // displaced stone from its last position, without a throwing speed.
        if (held !== null && slot.things[held].loose) continue;
        if (held !== null) slot = open(slot, hand, tick);
        if (stones !== undefined) stones = letGo(stones, hand, tick);
      }
    }
    // A nearer thing may have won the other palm. Report the original miss once,
    // but never turn a deferred miss into a pickup after the table has changed.
    for (const [thing, report] of asked) {
      if (report !== 'deferred' || tick.table().tools[thing] !== 'down') continue;
      const p = slot.hands.main.pose.p;
      if (tick.canPickUp?.(thing, p) === false) tick.act({ verb: 'pick up', thing }, { p });
    }
    const settled = settle(tick.world, slot, tick.walker, tick.table(), false, true);
    const next = withStones(settled, stones === undefined ? undefined : ringsKept(carried(stones, tick.world, tick.walker, fullHands(settled), false), tick.world, tick.tick));
    if (journal) next.journal = journal;
    if (before.spanner) next.spanner = spannerStep(before.spanner, next, tick, (h) => thingWithinReach(next, h, tick));
    if (slot.discFall && next.things.disc?.place==='down') next.discFall=slot.discFall;
    passDiscPair(slot, next, tick);
    const release = next.things.disc?.place==='down' && slot.discRelease
      ? slot.discRelease : discRelease(before, next, tick.world);
    if (release) next.discRelease = release;
    return firstTakePicture(before, slot, withBearing(before, slot, next, tick), tick,
      asked.get('disc') === 'reported');
  },
  carriedByFloor(slot, walker, world) {
    // Use the final tracked poses, not another settle. Leave releases, world objects and rig-space trails alone.
    const body = bodyOf(walker);
    const { discBed: _bed, discRest: _rest, firstRim, rimQuiet, ...base } = slot;
    const next: HandsSlot = { ...base, body, hands: { ...slot.hands }, things: { ...slot.things }, rides: { ...slot.rides } };
    // A floor callback is not another simulation sample. Preserve only
    // the world landing witness, never a regrip or a live lift permission.
    if (_rest?.landed && slot.things.disc?.place==='down') next.discRest=_rest;
    for (const h of HAND_NAMES) {
      const { p, q } = walker.hands[h];
      next.hands[h] = { ...slot.hands[h], pose: { p: [...p], q: [...q] } };
    }
    for (const tool of world.table.tools) {
      const id = tool.id;
      const thing = slot.things[id];
      const ride = ridePoint(world, tool, body);
      if (ride) next.rides[id] = ride;
      if (thing.place === 'rides') next.things[id] = { ...thing, pose: ridePose(world, tool, body) };
      if (thing.place === 'hand') {
        const pose = heldPose(world, tool, handsHolding(slot, id).map(h => walker.hands[h]));
        next.things[id] = { ...thing, pose };
      }
    }
    const n = buildOf(world);
    const blade = next.things[n.bladeThing]?.pose;
    const light = next.things[n.lightThing]?.pose;
    if (slot.blade && blade) next.blade = { ...slot.blade, ...bladeEnds(world, blade) };
    if (slot.light && light) next.light = { ...slot.light, at: [...light.p] };
    if (slot.stones?.stones.some(s => s.is === 'held')) {
      next.stones = { ...slot.stones, stones: slot.stones.stones.map(s =>
        s.is === 'held' && s.hand !== undefined ? { ...s, at: holdPoint(world, walker.hands[s.hand]) } : s) };
    }
    const spanner = slot.spanner;
    if (spanner && spanner.hand !== null) next.spanner = spannerHeld(world, spanner.rest, spanner.hand, walker.hands[spanner.hand]);
    if (walker.waterYM === null) return next;
    // A floor callback has no edge history. It can only continue the
    // already committed token, never originate one. Require a current
    // stage/table witness too; an incomplete walker fails closed.
    const table = (walker as typeof walker & { table?: TickContext['before']['walker']['table'] }).table;
    if ((rimQuiet || firstRim?.seat) && (_bed || _rest || slot.discRelease ||
        table?.at !== 'crossing.shallows' || table.tools?.disc !== (rimQuiet ? 'found' : 'hand'))) return next;
    if (rimQuiet && !firstRim && apart(slot.body.feet,body.feet) <= 1e-9 &&
        Math.abs(slot.body.yawDeg-body.yawDeg) <= 1e-9 && closingMotion(slot,next,world) <= 1e-9 &&
        HAND_NAMES.every(k => walker.grip[k] === slot.hands[k].closed)) next.rimQuiet = true;
    if (firstRim?.seat && (carryOf(slot,'disc',world)?.rimGrip !== true ||
        HAND_NAMES.some(k => !walker.grip[k] || !slot.hands[k].closed))) return next;
    return spendRim(next, world, firstRim);
  },
  moving(slot, _tick, world): Moving {
    const shapes: Moving['shapes'] = [];
    const swing = swingShape(slot, world);
    if (swing) shapes.push({ id: `${HANDS}.swing`, shape: swing, solid: false, touch: false });
    const light = lanternShape(slot, world);
    if (light) shapes.push({ id: `${HANDS}.light`, shape: light, solid: false, touch: false });
    return { shapes, waters: [], floors: [] };
  },
  // A set-back leaves every stone as it is: one in a hand stays in it, and the count of that hand's speed starts anew.
  putBack: (slot, back) => {
    const settled = settle(back.world, slot, back.walker, back.walker.table, true);
    // A walker setback does not reset a down world object to midair.
    // Continue without advancing; a full make starts without history.
    if (settled.things.disc?.place==='down' && slot.things.disc?.place==='down') {
      if (slot.discFall) settled.discFall=slot.discFall;
      if (slot.discRest?.landed) settled.discRest=slot.discRest;
    }
    passDiscPair(slot, settled);
    if (slot.spanner) settled.spanner = resting(slot.spanner.rest);
    return withStones(settled, slot.stones === undefined ? undefined : carried(slot.stones, back.world, back.walker, fullHands(settled), true));
  },
};

export const systems: readonly System[] = [hands as System];
