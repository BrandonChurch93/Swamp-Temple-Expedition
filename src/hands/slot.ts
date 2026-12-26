// The hands' own part of the one state (src/walk/contract.ts): plain data, made new at every tick and never
// changed in place. It holds all that the drawing and the other folders read of the hands: where each hand is
// and what it holds, where each thing is, the swing of the blade, the light held up, and every pick-up message
// with its place, its words and whether it shows.
import type { Pose, Quat, Vec3, World, WalkerPart } from '../walk/contract.ts';
import type { BuiltModel } from '../core/draw.ts';
import { floorAt } from '../walk/state.ts';
import { facing, ownMoveM, quatTimes, turnedBy } from '../walk/geometry.ts';
import type { ToolPlace, ToolRow, Walker } from '../walk/types.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { bladeEnds, bodyOf, foundPose, heldPose, kindOf, lyingPose, ridePoint, ridePose, sideOf, type Body } from './places.ts';
import { wordsOf, type FarWords, type Message } from './messages.ts';
import { stoneIn, stonesMade, type StonesPart } from './stones.ts';
import { spannerHeld, spannerMade, type Spanner } from './spanner.ts';

export interface HandPart {
  pose: Pose;
  closed: boolean;
  /** The id of the thing in this hand, or null. A thing carried in both hands stands in both. */
  holds: string | null;
  /**
   * The point in the world this hand's arm runs toward from the wrist, where a slot states one: the slot of the
   * hands held up into his own view states it for the hand with the light (./held-up.ts), and ./rig.ts (elbowOf)
   * reads it in place of the point behind him. No slot of a state carries it: the state's arms stay as they are.
   */
  armTo?: Vec3;
}

export interface ThingPart {
  /** Where the table has it. */
  place: ToolPlace;
  /** Where it is in the world; null while it is out of reach (lost) or used up (done). */
  pose: Pose | null;
  /** True for a thing that came into a hand with no grip asked: it stays until that hand next closes and opens. */
  loose: boolean;
  /** The hand that held it last. */
  lastHand: HandName | null;
}

export interface Carry {
  pose: Pose;
  main: Vec3;
  other: Vec3;
}

export interface HandsSlot {
  hands: Record<HandName, HandPart>;
  things: Record<string, ThingPart>;
  body: Body;
  /** The mouth of the sheath and the hook on the belt, by the id of the thing that rides there. */
  rides: Record<string, Vec3>;
  /** The blade in a hand: its two ends, the speed of its tip, and whether that is a swing. Null while no hand holds it. */
  blade: { from: Vec3; tip: Vec3; speedMps: number; swings: boolean; hand: HandName } | null;
  /** The light in a hand: its middle, and whether it is held up. Null while no hand holds it. */
  light: { at: Vec3; up: boolean; hand: HandName } | null;
  /** Every message there is, in the table's order, each with whether it shows. */
  messages: Message[];
  /** The dropped words that show once at reading distance, by thing. */
  far: Record<string, FarWords>;
  /**
   * The loose stones and the rings they have left on the water (./stones.ts). A stone is no thing of the table: it
   * stands in no hand's `holds` and in no row of `things`. Left out in a world that has no stone: such a slot is
   * the same bytes as before the stones were. ./systems.ts lays it into the slot that `settle` gives.
   */
  stones?: StonesPart;
  /** One of the camp's old tools, not a required thing of the table. */
  spanner?: Spanner;
  /** The last two-hand carry, in world space, for the vines to ease back after a drop. */
  discRelease?: Carry & { left: number; ticks: number };
  /** The page and palm in their first world frame. Later poses apply only the change from that first grip. */
  journal?: { hand: HandName; startTick: number; centre: Vec3; offset: Vec3; back: Quat; tilt: Quat; unlay: Quat; support: Vec3 };
}

/** Pure sampling: even drawing out of order never advances a grip or changes its pickup tick. */
export function folioAt(grip: NonNullable<HandsSlot['journal']>, tick: number, world: World): NonNullable<BuiltModel['folio']> {
  const { readSeconds, turnSeconds, yawDeg, bowRad, inkColour, leafGapM, inkLiftM, doorScale } = buildOf(world).journal;
  const elapsed = (tick - grip.startTick) * world.tickSeconds;
  const u = Math.max(0, Math.min(1, (elapsed - readSeconds) / turnSeconds));
  const turn01 = u * u * (3 - 2 * u);
  return { centre: [...grip.centre], yawDeg, turn01, bowRad, inkColour: [...inkColour], leafGapM, inkLiftM, doorScale };
}

/** Draw a two-hand read above the slab and an extended carry inside the passage. Keep close or overhead manipulation
 * one-to-one, easing in the common translation from one body radius to two.
 * The effective palm already includes any frame tracking. Never write the walk. */
export function tuckJournal(world: World, slot: HandsSlot, turn01: number): HandsSlot {
  const grip = slot.journal;
  if (!grip) return slot;
  const hand = slot.hands[grip.hand], palm = hand.pose;
  const feet = slot.body.feet, radius = world.sources.config.walk.bodyWidthM / 2;
  const reach = Math.hypot(palm.p[0] - feet[0], palm.p[2] - feet[2]);
  if (reach <= radius) return slot;
  const solids = world.sources.layout.areas.find((area) => area.unit === 'sideroom')?.solids;
  if (!solids) return slot;

  // Same spread frame as journalInHand, before undoing the file's baked yaw.
  const delta = quatTimes(palm.q, grip.back), spread = quatTimes(delta, grip.tilt);
  const offset = turnedBy(grip.offset, delta);
  const { journal: book, lightThing, lanternBodyM, handSizeM } = buildOf(world);
  const half = book.widthM / 2, depth = book.depthM / 2;
  // The high tip in core/folio.ts is 46 mm above centre plus 27 mm of curl.
  // The bend can add at most bowRad * sin(angle) to the straight leaf's sine.
  const lift = turn01 === 1 ? 0 : half * Math.min(1, (1 + book.bowRad) * Math.sin(Math.PI * turn01));
  const top = (46 + 27) / 1000 + book.leafGapM + book.inkLiftM + lift;
  let minX = Infinity, maxX = -Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const x of [-half, half]) for (const y of [-book.belowM, top]) for (const z of [-depth, depth]) {
    const corner = turnedBy([x, y, z], spread);
    minX = Math.min(minX, corner[0]);
    maxX = Math.max(maxX, corner[0]);
    maxY = Math.max(maxY, corner[1]);
    minZ = Math.min(minZ, corner[2]);
    maxZ = Math.max(maxZ, corner[2]);
  }
  const cx = palm.p[0] + offset[0], cy = palm.p[1] + offset[1], cz = palm.p[2] + offset[2];
  let low = -Infinity, high = Infinity, ceiling = Infinity;
  for (const wall of solids) {
    if (!wall.size || wall.turn_y_deg) continue;
    const [x, y, z] = wall.centre, [width, height, length] = wall.size;
    // Let each inward face recede with horizontal separation, rather than
    // snapping the book back as soon as a corner clears the end of a wall.
    const give = Math.max(0, x - width / 2 - (cx + maxX), cx + minX - (x + width / 2)) - book.leafGapM;
    switch (wall.name) {
      case 'Jamb, left of the camera':
      case 'Side passage wall, north':
        high = Math.min(high, z - length / 2 + give - (cz + maxZ));
        break;
      case 'Jamb, right of the camera':
      case 'Side passage wall, south':
        low = Math.max(low, z + length / 2 - give - (cz + minZ));
        break;
      case 'Side passage roof':
        ceiling = Math.min(ceiling, y - height / 2 + give - (cy + maxY));
    }
  }
  const weight = Math.min(1, (reach - radius) / radius);
  const other = grip.hand === 'main' ? 'other' : 'main';
  const carrier = slot.hands[other], lamp = slot.things[lightThing];
  const held = carrier.holds === lightThing && lamp?.place === 'hand' && lamp.pose;
  const slab = held && solids.find((s) => s.name === 'Raised slab');
  const jamb = held && solids.find((s) => s.name === 'Jamb, right of the camera');
  const opposite = held && solids.find((s) => s.name === 'Jamb, left of the camera');
  let up = 0, sideways = 0, lampUp = 0, lampAcross = 0;
  if (slab && slab.size && !slab.turn_y_deg && jamb && jamb.size && !jamb.turn_y_deg &&
      opposite && opposite.size && !opposite.turn_y_deg) {
    const [x, y, z] = slab.centre, [w, h, l] = slab.size;
    const surface = y + h / 2, palmHalf = handSizeM[1] / 2;
    const clear = surface + lanternBodyM[1] + palmHalf + book.marginM;
    // Both palms have their own reach. Fade out over a body radius beyond
    // the slab's footprint and outside the vertical range of a low read.
    const unit = (v: number) => Math.max(0, Math.min(1, v));
    const near = (p: Vec3) => unit(1 - Math.max(0, Math.abs(p[0] - x) - w / 2,
      Math.abs(p[2] - z) - l / 2, y - h / 2 - p[1], p[1] - clear) / radius);
    const read = near(palm.p);
    const pad = book.armRadiusM + book.marginM;
    const south = jamb.centre[2] + jamb.size[2] / 2 + pad;
    const north = opposite.centre[2] - opposite.size[2] / 2 - pad;
    up = read * Math.max(0, surface + book.armRadiusM - palmHalf - palm.p[1]);
    sideways = read * (Math.max(south, Math.min(north, palm.p[2])) - palm.p[2]);

    // Looking from the jamb toward the slab, a right-hand book leaves
    // the lantern on the reader's left. Don't pull a distant crossed hand
    // through the spread. Measure from the book AFTER the passage clamp.
    const side = sideOf(grip.hand) * Math.sign(jamb.centre[0] - x);
    const centre = cz + weight * Math.max(low, Math.min(sideways, high));
    const at = carrier.pose.p;
    const extension = unit((Math.hypot(at[0] - feet[0], at[2] - feet[2]) - radius) / radius);
    const local = weight * read * extension * near(at);
    const separation = side * (at[2] - centre);
    const space = half + lanternBodyM[2] / 2 + book.armRadiusM / 2 + book.marginM;
    lampUp = local * Math.max(0, clear - at[1]);
    lampAcross = local * side * unit(1 + separation / half) * Math.max(0, space - separation);
  }
  const across = weight * Math.max(low, Math.min(sideways, high));
  const rise = weight * Math.min(ceiling, up);
  let view = slot;
  if (across !== 0 || rise !== 0) {
    const p: Vec3 = [palm.p[0], palm.p[1] + rise, palm.p[2] + across];
    view = { ...slot, hands: { ...slot.hands, [grip.hand]: { ...hand, pose: { ...palm, p } } } };
  }
  if (!held || (lampUp === 0 && lampAcross === 0)) return view;
  const moved = ([x, y, z]: Vec3): Vec3 => [x, y + lampUp, z + lampAcross];
  return {
    ...view,
    hands: { ...view.hands, [other]: { ...carrier, pose: { ...carrier.pose, p: moved(carrier.pose.p) } } },
    things: { ...view.things, [lightThing]: { ...lamp, pose: { ...held, p: moved(held.p) } } },
    light: slot.light?.hand === other ? { ...slot.light, at: moved(slot.light.at) } : slot.light,
  };
}

/** Standing, held-up and tracked hands all keep the same ownership. The journal already
 * stores a grip relative to its palm; the spanner instead carries an absolute pose. */
export function withProps(world: World, slot: HandsSlot, view: HandsSlot): HandsSlot {
  const tool = slot.spanner;
  const spanner = tool?.hand ? spannerHeld(world, tool.rest, tool.hand, view.hands[tool.hand].pose) : tool;
  return { ...view, ...(spanner && { spanner }), ...(slot.journal && { journal: slot.journal }),
    ...(slot.discRelease && { discRelease: slot.discRelease }) };
}

const copyPose = (pose: Pose): Pose => ({ p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] });

/** Only an actual grip in both palms gives a carry. */
export function carryOf(slot: HandsSlot, id: string): Carry | undefined {
  const thing = slot.things[id], { main, other } = slot.hands;
  if (thing?.place !== 'hand' || !thing.pose || main.holds !== id || other.holds !== id) return;
  return { pose: thing.pose, main: main.pose.p, other: other.pose.p };
}

/** The hands of a slot that hold a thing, the main hand first. */
export function handsHolding(slot: Pick<HandsSlot, 'hands'>, id: string): HandName[] {
  return HAND_NAMES.filter((h) => slot.hands[h].holds === id);
}

/** A slot with the hands where the walker has them and nothing settled yet. */
function emptySlot(world: World, walker: WalkerPart): HandsSlot {
  const hand = (h: HandName): HandPart => ({ pose: copyPose(walker.hands[h]), closed: walker.grip[h], holds: null });
  const things: HandsSlot['things'] = {};
  for (const t of world.table.tools) things[t.id] = { place: 'found', pose: null, loose: false, lastHand: null };
  return { hands: { main: hand('main'), other: hand('other') }, things, body: bodyOf(walker), rides: {}, blade: null, light: null, messages: [], far: {} };
}

/** The hand a thing comes into when the table puts it in a hand: the one that held it, else the one the config gives it, else a free one. */
function handFor(world: World, slot: HandsSlot, tool: ToolRow, stones?: StonesPart): HandName[] {
  if (tool.hands > 1) return [...HAND_NAMES];
  const free = (h: HandName | null): h is HandName => h !== null && slot.hands[h].holds === null;
  const given = (world.sources.config.hands.items[tool.id] as { hand?: string }).hand;
  const own = HAND_NAMES.find((h) => h === given) ?? null;
  const last = slot.things[tool.id].lastHand;
  const hand = free(last) ? last : free(own) ? own : HAND_NAMES.find((h) => free(h)) ?? own ?? HAND_NAMES[0];
  // A return goes to a genuinely empty palm before it can displace a stone.
  // If neither is free, carried() lets the stone in the former hand fall.
  if (tool.returnPlace === 'hand' && stoneIn(stones, hand)) {
    const empty = HAND_NAMES.find((h) => free(h) && !stoneIn(stones, h));
    if (empty) return [empty];
  }
  return [hand];
}

/**
 * The slot brought to what the table and the walker say: the hands where the walker has them, each thing where
 * the table has it, the blade and the light measured, the messages placed. `before` is the slot of the tick
 * before, or null where the slot is made; `fresh` is true where nothing moved from the tick before (the slot
 * made, or put back at a set-back), so that no swing is read from a jump of the walker. `sameTick` is true where
 * `before` is the slot as it was settled earlier in this same tick: the speed of the blade is the one measured
 * then, and the words that show for a time count the tick once. `carried` is the walker's part as it stood when
 * `before` was settled, at the tick before: with it the speed of the blade's tip is its own move against the body
 * that carries it, so that his going, a run, the step of a floor and a turn of the rig are no swing.
 */
export function settle(world: World, before: HandsSlot | null, walker: WalkerPart, table: Walker, fresh: boolean, sameTick = false, carried: WalkerPart | null = null): HandsSlot {
  const n = buildOf(world);
  const slot = emptySlot(world, walker);
  // A slot that is made holds the loose stones where the world lays them (./stones.ts, stonesMade; the lead's
  // rulings LR-16 and LR-17 of Dec 14, 2026, K3, way B): the system's make calls this alone, so every slot made
  // here, by the page or by a test, is the slot the drawing is handed. A world that lays none has no such field.
  if (!before) {
    const made = stonesMade(world);
    if (made !== undefined) slot.stones = made;
    const spanner = spannerMade(world);
    if (spanner !== undefined) slot.spanner = spanner;
  }
  if (before) {
    for (const h of HAND_NAMES) slot.hands[h].holds = before.hands[h].holds;
    for (const t of world.table.tools) if (before.things[t.id]) slot.things[t.id] = { ...before.things[t.id], pose: before.things[t.id].pose && copyPose(before.things[t.id].pose as Pose) };
    slot.far = before.far;
  }
  const body = slot.body;

  // 1. Things the table no longer has in a hand leave it; then things the table has in a hand take one.
  for (const t of world.table.tools) {
    if (table.tools[t.id] === 'hand') continue;
    for (const h of handsHolding(slot, t.id)) { slot.hands[h].holds = null; slot.things[t.id].lastHand = h; }
  }
  for (const t of world.table.tools) {
    if (table.tools[t.id] !== 'hand' || handsHolding(slot, t.id).length > 0) continue;
    for (const h of handFor(world, slot, t, before?.stones)) slot.hands[h].holds = t.id;
    slot.things[t.id].loose = true;
  }

  // 2. Each thing where the table has it.
  for (const t of world.table.tools) {
    const was = slot.things[t.id];
    const place = table.tools[t.id];
    const ride = ridePoint(world, t, body);
    if (ride) slot.rides[t.id] = ride;
    let pose: Pose | null = null;
    if (place === 'found') pose = foundPose(world, t);
    else if (place === 'rides') pose = ridePose(world, t, body);
    else if (place === 'hand') pose = heldPose(world, t, handsHolding(slot, t.id).map((h) => slot.hands[h].pose));
    else if (place === 'down') {
      if (was.place === 'down' && was.pose) pose = was.pose;
      else {
        // Set down by the table itself (a thing that came back to the ground, or one a full hand let fall): under
        // the hand that held it, or else before the walker, within reach.
        const [fx, fz] = facing(body.yawDeg);
        const from = was.place === 'hand' && was.pose ? was.pose.p : [body.feet[0] + fx * n.reachM, body.feet[1], body.feet[2] + fz * n.reachM];
        pose = lyingPose(world, t, from[0], floorAt(world.ground, from[0], from[2]) ?? body.feet[1], from[2], body.yawDeg);
      }
    }
    slot.things[t.id] = { place, pose, loose: place === 'hand' ? was.loose : false, lastHand: was.lastHand };
  }

  // 3. The blade and the light in a hand.
  const bladeHand = handsHolding(slot, n.bladeThing)[0];
  const bladePose = slot.things[n.bladeThing]?.pose;
  if (bladeHand !== undefined && bladePose && kindOf(world, n.bladeThing) === 'blade') {
    const edge = bladeEnds(world, bladePose);
    // A hand can release and the other take in one tick. The first settle's speed belongs to its own blade hand.
    const last = !fresh && before?.blade?.hand === bladeHand ? before.blade : null;
    // The tip's speed is its own move against the body that carries it (../walk/geometry.ts, ownMoveM), where the
    // walker's part of the tick before is handed in (`carried`): his going, a run, the step of a floor and a turn of
    // the rig are no swing. Without it the tip's move in the world is read, as a caller with no tick before has it.
    const wentM = !last ? 0 : carried ? ownMoveM(edge.tip, walker, last.tip, carried) : Math.hypot(edge.tip[0] - last.tip[0], edge.tip[1] - last.tip[1], edge.tip[2] - last.tip[2]);
    const speedMps = !last ? 0 : sameTick ? last.speedMps : wentM / world.tickSeconds;
    slot.blade = { from: edge.from, tip: edge.tip, speedMps, swings: speedMps >= n.swingMinSpeedMps, hand: bladeHand };
  }
  const lightHand = handsHolding(slot, n.lightThing)[0];
  const lightPose = slot.things[n.lightThing]?.pose;
  if (lightHand !== undefined && lightPose) {
    slot.light = { at: [lightPose.p[0], lightPose.p[1], lightPose.p[2]], up: slot.hands[lightHand].pose.p[1] >= walker.head.p[1] - n.lanternUpBelowEyesM, hand: lightHand };
  }

  // 4. The messages.
  const words = wordsOf(world, table, slot.things, walker.head.p, before?.messages ?? [], slot.far, sameTick, before === null);
  slot.messages = words.messages;
  slot.far = words.far;
  return slot;
}
