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
import { bottomOf, gapOrDepth, inside, quatOfYaw, topOf, turned, turnedBy, yawOf } from '../walk/geometry.ts';
import { turnOf } from '../capture/hand-rest.ts';
import { actsFrom, discOnReturn, handSecondsAfter } from '../walk/step.ts';
import type { ToolRow } from '../walk/types.ts';
import type { journalGrip } from '../scenes/sideroom/system.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { apart, bladeEnds, bodyOf, gapToThing, heldPose, isRound, kindOf, lyingPose, ridePoint, ridePose, sizeOf } from './places.ts';
import { lanternShape, swingShape } from './shapes.ts';
import { carryOf, handsHolding, settle, type HandsSlot } from './slot.ts';
import { carried, flown, holdPoint, letGo, pickUp, ringsKept, stoneIn, type StonesPart } from './stones.ts';
import { resting, spannerHeld, spannerStep } from './spanner.ts';

/** Current rows win, including the Gate's own return. Only the submerged first lift has a physical fallback. */
function takeOf(tick: TickContext, id: string): { verb: string; thing?: string } | null {
  const row = actsFrom(tick.world.table, tick.table().at).find((a) => a.gives === id && a.by === 'walker')
    ?? (id === 'disc' ? discOnReturn(tick) : undefined);
  return row ? { verb: row.verb, ...(row.thing === undefined ? {} : { thing: row.thing }) } : null;
}

type GripReports = Map<string, 'reported' | 'deferred'>;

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
    const gap = gapToThing(world, tool, pose, at);
    if (gap > n.reachM) continue;
    // A thing for both hands wants both closed on it, and both empty.
    if (tool.hands > 1 && (slot.journal || !HAND_NAMES.every((h) =>
      tick.walker.grip[h] && !tick.claimedGrip?.[h] && slot.hands[h].holds === null && !stoneIn(stones, h) &&
      gapToThing(world, tool, pose, slot.hands[h].pose.p) <= n.reachM))) continue;
    if (place === 'down' && tool.id === 'disc' && !clearToLift(tick, tool, pose.p)) continue;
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
    return { ...slot, hands, things: { ...slot.things, [tool.id]: { ...slot.things[tool.id], place: 'hand', loose: false, lastHand: hand } } };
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
  const gone = (thing: HandsSlot['things'][string]): HandsSlot => ({ ...slot, hands, things: { ...slot.things, [id]: thing } });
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
  const carry = carryOf(before, 'disc');
  if (!carry) return;
  const disc = world.table.tools.find((t) => t.id === 'disc');
  if (!disc) return;
  const ticks = Math.ceil(sizeOf(world, disc)[0] / world.sources.config.walk.walkSpeedMps / world.tickSeconds);
  return { ...carry, left: ticks, ticks };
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
    tick.act({ verb: 'wait', seconds: tick.world.tickSeconds });
    // What the table did since the tick before (a scene's act on a thing, a thing that came back) comes first.
    let slot = settle(tick.world, before, tick.walker, tick.table(), false, false, tick.before.walker);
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
    const release = discRelease(before, next, tick.world);
    if (release) next.discRelease = release;
    return next;
  },
  carriedByFloor(slot, walker, world) {
    // Use the final tracked poses, not another settle. Leave releases, world objects and rig-space trails alone.
    const body = bodyOf(walker);
    const next: HandsSlot = { ...slot, body, hands: { ...slot.hands }, things: { ...slot.things }, rides: { ...slot.rides } };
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
    return next;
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
    if (slot.spanner) settled.spanner = resting(slot.spanner.rest);
    return withStones(settled, slot.stones === undefined ? undefined : carried(slot.stones, back.world, back.walker, fullHands(settled), true));
  },
};

export const systems: readonly System[] = [hands as System];
