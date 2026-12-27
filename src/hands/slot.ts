// The hands' own part of the one state (src/walk/contract.ts): plain data, made new at every tick and never
// changed in place. It holds all that the drawing and the other folders read of the hands: where each hand is
// and what it holds, where each thing is, the swing of the blade, the light held up, and every pick-up message
// with its place, its words and whether it shows.
import type { Pose, Quat, Vec3, World, WalkerPart } from '../walk/contract.ts';
import type { BuiltModel } from '../core/draw.ts';
import { floorAt } from '../walk/state.ts';
import { facing, ownMoveM, quatTimes, turnedBy, yawOf } from '../walk/geometry.ts';
import type { ToolPlace, ToolRow, Walker } from '../walk/types.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { bladeEnds, bodyOf, foundPose, heldPose, isRound, kindOf, lyingPose, ridePoint, ridePose, sideOf, sizeOf, type Body } from './places.ts';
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
  /** Sampled once for the outgoing press, never recomputed from the open hands. */
  flat?: number;
  /** Current drawing only: main/other are absolute authored palm centres. */
  rimGrip?: true;
}

// Detached plan data: centre and radius, or centre, half spans and
// the unit world direction of the box's local X axis.
type Footprint = readonly [number, number, number] |
  readonly [number, number, number, number, number, number];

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
  /** A quiet release or a completed flight issued this rest. The
   * bearing records only the actual grip that lifted this landing. */
  discRest?: { at: string; p: Vec3; landed?: true; grip?: {
    mid: Vec3; backM: number;
    /** Original world heading, only while this particular pickup remains seated. */
    seated?: Quat;
  } };
  /** Logical origin of this two-hand hold only. No pose or landing authority. */
  discPair?: true;
  /** Released pair awaiting an actual both-open sample. */
  discNeedsOpen?: true;
  /** A released disc is already down on the table. Its actual pose is in things. */
  discFall?: { at: string; floor: number; start: Pose; level: Quat; speed: number; age: number };
  /** Picture only. A seated zero ceiling is width-only. Neither the
   * remaining weight nor the committed half-spacing can grow again. */
  firstRim?: Readonly<{ origin: Vec3; main: Vec3; other: Vec3; radius: number; ceiling: number;
    sideLimitM?: number;
    seat?: Readonly<{ feet: Vec3; right: Vec3 }> }>;
  /** Evidence only: a lone closing edge from quiet, empty, open palms.
   * Never used for ownership, proximity, allocation or drawing. */
  rimQuiet?: true;
  /** The same neighbourhood for all hand samples on this body tick. */
  discBed?: Readonly<{ floor: number; radius: number; height: number; range: number;
    supports: readonly Footprint[]; obstacles: readonly Footprint[] }>;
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
  const { firstRim: _rim, ...sample } = view;
  const rim = slot.firstRim;
  const approved = rim && (!rim.seat || carryOf(slot,'disc',world)?.rimGrip === true);
  return { ...sample, ...(approved && rim && { firstRim: rim }),
    ...(spanner && { spanner }), ...(slot.journal && { journal: slot.journal }),
    ...(slot.discRelease && { discRelease: slot.discRelease }) };
}

const copyPose = (pose: Pose): Pose => ({ p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] });

/** Only an actual grip in both palms gives a carry. */
export function carryOf(slot: HandsSlot, id: string, world?: World): Carry | undefined {
  const thing = slot.things[id], { main, other } = slot.hands;
  if (thing?.place !== 'hand' || !thing.pose || main.holds !== id || other.holds !== id) return;
  if (world && id === 'disc' && slot.firstRim && !slot.discBed && !slot.discRest &&
      !thing.loose && !slot.journal && main.closed && other.closed) {
    if (slot.firstRim.seat) {
      const grip = seatedRim(world, slot, thing.pose, slot.firstRim);
      if (grip) return grip;
      // An expired seat must not reacquire weight via the general test.
    } else {
      const flat = rimWeight(world, slot, thing.pose, slot.firstRim);
      if (flat > 0) return { pose: thing.pose, main: main.pose.p, other: other.pose.p, flat };
    }
  }
  if (world && id === 'disc' && slot.discBed && !thing.loose && main.closed && other.closed) {
    const flat = bearing(world, slot, thing.pose, slot.discBed);
    if (flat > 0) {
      const rest = slot.discRest;
      if (rest?.landed && rest.grip && Math.abs(rest.grip.backM) <= buildOf(world).handSizeM[1]/20) {
        // Registration along a tangent face, not a reach allowance.
        // Sample the same centre for the model and its pressure. The
        // simulation's authoritative heldPose remains the real midpoint.
        const {p,q} = thing.pose, d = turnedBy([0,0,flat*rest.grip.backM],q);
        const pose: Pose = { p:[p[0]+d[0], p[1]+d[1], p[2]+d[2]], q };
        return { pose, main: main.pose.p, other: other.pose.p, flat };
      }
      return { pose: thing.pose, main: main.pose.p, other: other.pose.p, flat };
    }
  }
  return { pose: thing.pose, main: main.pose.p, other: other.pose.p };
}

/** A narrow, level, symmetric subset only. Test the actual START against
 * the found cylinder; later narrowing belongs to the held midpoint.
 * Never write pose, tracked hands, history or pressure from a view. */
function seatedRim(world: World, slot: HandsSlot, pose: Pose,
    rim: NonNullable<HandsSlot['firstRim']>): Carry | undefined {
  const seat = rim.seat;
  if (!seat || !Array.isArray(seat.feet) || !Array.isArray(seat.right) ||
      seat.feet.length !== 3 || seat.right.length !== 3 || slot.rimQuiet ||
      slot.discRelease || slot.spanner?.hand || slot.stones?.stones.some(s => s.is === 'held')) return;
  const [w,h,d] = buildOf(world).handSizeM, r = rim.radius, eps = 1e-9;
  const tool = world.table.tools.find(t => t.id === 'disc');
  if (!tool || tool.hands !== 2 || !isRound(world,tool)) return;
  const [width,height,depth] = sizeOf(world,tool);
  // This authored contact is specific to these two shapes. Other
  // builds keep the original unseated picture, not a resized grip.
  if (!(width === .40 && depth === width && height === .10 && r === width/2 &&
        w === .09 && h === .05 && d === .18)) return;
  const touch = r + w/2, registration = h/4, skin = h/20;
  // A quarter palm thickness plus one skin = three fine strokes here.
  const allowance = registration + skin;
  const diff = (a: Vec3, b: Vec3): Vec3 => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const mid = (a: Vec3, b: Vec3): Vec3 => [(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2];
  const dot = (a: Vec3, b: Vec3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const size = (a: Vec3) => Math.hypot(...a);
  const right = seat.right, [fx,fz] = facing(slot.body.yawDeg);
  const forward: Vec3 = [fx,0,fz];
  const start = mid(rim.main, rim.other), error = diff(rim.origin, start);
  const a = slot.hands.main.pose, b = slot.hands.other.pose, centre = mid(a.p,b.p);
  const initial = dot(diff(rim.main,start),right), side = dot(diff(a.p,centre),right);
  const offset = diff(centre,start);
  const limit = rim.sideLimitM ?? initial;
  if (!(rim.ceiling >= 0 && rim.ceiling <= 1 &&
      (rim.ceiling > 0 || rim.sideLimitM !== undefined) &&
      Math.abs(size(right)-1) <= eps && size(diff(right,[-fz,0,fx])) <= eps &&
      size(diff(slot.body.feet,seat.feet)) <= eps &&
      Math.abs(dot(diff(start,seat.feet),right)) <= eps && dot(diff(start,seat.feet),forward) > r &&
      Math.abs(dot(diff(centre,seat.feet),right)) <= eps && dot(diff(centre,seat.feet),forward) > r &&
      Math.hypot(error[0],error[2]) <= registration+eps && Math.abs(error[1]) <= eps &&
      Math.abs(dot(error,forward)) <= d/4 && size(diff(centre,pose.p)) <= eps &&
      Math.hypot(pose.q[0],pose.q[2]) <= eps && Math.abs(Math.hypot(...pose.q)-1) <= eps &&
      size(diff(turnedBy([1,0,0],pose.q),right)) <= eps &&
      initial >= touch-eps && initial <= touch+allowance+eps &&
      limit >= touch-eps && limit <= initial+eps &&
      side >= touch-eps && side <= limit+eps)) return;
  const fade = (value: number) => {
    const t = Math.min(1,Math.max(0,value));
    return (1-t)*(1-t)*(1+2*t);
  };
  // Only COMMON motion spends travel. Narrowing never spends the
  // registration, and the original planar miss is not travel either.
  const drift = Math.hypot(offset[0],offset[2]);
  const flat = Math.min(rim.ceiling, fade(Math.hypot(drift/r, offset[1]/(offset[1]<0?h:2*r))),
    fade(Math.max(0,drift-eps)/registration));
  // At zero, a still-wide grip retains the original witness, not any
  // blend. At tangency both the pose and the palms agree with raw carry.
  if (!(flat >= 0) || (flat === 0 && side <= touch+eps)) return;
  const base: Vec3 = [centre[0]+flat*error[0], centre[1], centre[2]+flat*error[2]];
  const points: Record<HandName, Vec3> = { main: [...a.p], other: [...b.p] };
  for (const key of HAND_NAMES) {
    const sign = key === 'main' ? 1 : -1, { p,q } = slot.hands[key].pose;
    const flank = (c: Vec3, distance: number): Vec3 =>
      [c[0]+sign*distance*right[0], c[1], c[2]+sign*distance*right[2]];
    // Coplanar parallel palms: the inside face is the separating plane.
    // Opposed normals and the finite face are certified independently.
    if (!(Math.abs(Math.hypot(...q)-1) <= eps &&
        size(diff(turnedBy([1,0,0],q),right)) <= eps &&
        size(diff(turnedBy([0,1,0],q),[0,1,0])) <= eps &&
        size(diff(rim[key],flank(start,initial))) <= eps &&
        sign*dot(diff(rim[key],rim.origin),right) >= touch-eps &&
        size(diff(p,flank(centre,side))) <= eps)) return;
    points[key] = flank(base,touch);
    if (!(size(diff(points[key],p)) <= allowance+flat*registration+eps)) return;
  }
  return { pose: { p: base, q: [...pose.q] }, main: points.main, other: points.other, flat, rimGrip: true };
}

/** Re-evaluate the current sample without writing history from a view.
 * Opposed centres define a diameter, not a demand for parallel faces.
 * Each face owns its own tangent point on its flank of that diameter.
 * Check a signed separating plane AND the finite face at rim midheight. */
function rimWeight(world: World, slot: HandsSlot, pose: Pose, rim: NonNullable<HandsSlot['firstRim']>): number {
  const [w, h, d] = buildOf(world).handSizeM, r = rim.radius, c = pose.p;
  const { main, other } = slot.hands;
  const delta = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: Vec3, b: Vec3) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const fade = (distance: number, span: number) => {
    const t = Math.max(0, Math.min(1, (distance - 1e-9) / (span - 1e-9)));
    return (1 - t)*(1 - t)*(1 + 2*t);
  };
  // Spend one diameter upwards, one radius sideways or one hand
  // thickness downwards. Rotation about a fixed centre moves palms too.
  let weight = rim.ceiling;
  for (const [p, start] of [[c, rim.origin], [main.pose.p, rim.main], [other.pose.p, rim.other]] as const) {
    const [x, y, z] = delta(p, start);
    weight = Math.min(weight, fade(Math.hypot(x/r, y/(y < 0 ? h : 2*r), z/r), 1));
  }
  if (!(weight > 0)) return 0;
  const skin = h/20, edge = h/4;
  // Bound the initial registration independently of lift. The planar
  // error bounds the change in signed gap along ANY support normal:
  // a good midpoint alone must not hide a palm inside the found disc.
  const mx = (rim.main[0] + rim.other[0])/2 - rim.origin[0];
  const my = (rim.main[1] + rim.other[1])/2 - rim.origin[1];
  const mz = (rim.main[2] + rim.other[2])/2 - rim.origin[2];
  const plan = Math.hypot(mx, mz);
  const mid = Math.hypot(...c.map((x, i) => x - (main.pose.p[i] + other.pose.p[i])/2));
  const span = delta(main.pose.p, other.pose.p), across = Math.hypot(span[0], span[2]);
  if (!(across > 0)) return 0;
  weight = Math.min(weight, fade(Math.hypot(plan, my) - skin/10, skin - skin/10),
    fade(mid, skin), fade(2*r*Math.hypot(pose.q[0], pose.q[2]), skin));
  for (const key of HAND_NAMES) {
    const { p, q } = slot.hands[key].pose;
    const u = turnedBy([1, 0, 0], q), v = turnedBy([0, 1, 0], q), z = turnedBy([0, 0, 1], q);
    const length = Math.hypot(u[0], u[2]);
    if (!(length > 0)) return 0;
    const offset = delta(p, c);
    const sign = Math.sign(offset[0]*u[0] + offset[2]*u[2]);
    const normal: Vec3 = [sign*u[0]/length, 0, sign*u[2]/length];
    const point: Vec3 = [r*normal[0], 0, r*normal[2]];
    const rel = delta(point, offset);
    const half = (w*Math.abs(dot(normal,u)) + h*Math.abs(dot(normal,v)) + d*Math.abs(dot(normal,z)))/2;
    const gap = dot(offset, normal) - r - half;
    // Opposite diameter endpoints, each with a bounded chord budget.
    // An oblique but tangent face can use its depth; a palm on the
    // same flank as its partner cannot. No angle winding or world yaw.
    const scale = (key === 'main' ? r : -r)/across;
    const chord = Math.hypot(point[0] - scale*span[0], point[2] - scale*span[2]);
    // A clean gap can use the skin. Intrusion cannot: the much shorter
    // shoulder inside zero keeps continuity without rewarding a squeeze.
    // Include all three projected half axes so roll cannot bury a corner.
    weight = Math.min(weight, fade(chord - (d/2 - edge), edge),
      fade(gap + plan - skin, edge - skin), fade(plan - gap, skin/5),
      fade(r*Math.abs(u[1]), edge),
      fade(Math.abs(dot(rel,u)) - w/2 - skin, edge - skin),
      fade(Math.abs(dot(rel,v)) - h/2, skin), fade(Math.abs(dot(rel,z)) - d/2, skin));
  }
  return weight;
}

/** Signed plan distance. Round and oriented box footprints stay in
 * world space; no tick hand position enters this calculation. */
function padGap(shape: Footprint, p: Vec3): number {
  const x = p[0] - shape[0], z = p[2] - shape[1];
  if (shape.length === 3) return Math.hypot(x, z) - shape[2];
  const a = Math.abs(x * shape[4] + z * shape[5]) - shape[2];
  const b = Math.abs(z * shape[4] - x * shape[5]) - shape[3];
  return a <= 0 && b <= 0 ? Math.max(a, b) : Math.hypot(Math.max(a, 0), Math.max(b, 0));
}

/** One pure weight for the file and its pressure. No clock or last drawn frame.
 * Re-evaluate both palm boxes even for a partially tracked view. */
function bearing(world: World, slot: HandsSlot, pose: Pose, bed: NonNullable<HandsSlot['discBed']>): number {
  const n = buildOf(world), [w, h, d] = n.handSizeM, { feet } = slot.body;
  const { radius: r, height, floor } = bed, c = pose.p;
  const dx = c[0] - feet[0], dz = c[2] - feet[2], reach = Math.hypot(dx, dz);
  const eps = 4e-9, skin = h / 20;
  if (!(reach > r) || Math.hypot(pose.q[0], pose.q[2]) > eps) return 0;
  // Only excess beyond a WEIR limit costs weight. The visual shoulders
  // outside that domain never grant an act, a grip or a new state pose.
  const fade = (t: number) => {
    const x = Math.max(0, Math.min(1, t));
    return 1 - x * x * (3 - 2 * x);
  };
  const lift = c[1] - floor - height / 2;
  let weight = fade((Math.abs(lift) - eps) / ((lift < 0 ? h / 10 : r) - eps));
  if (!weight) return 0;
  const foot = world.sources.config.walk.bodyWidthM / 2, palm = Math.hypot(w, h, d) / 2;
  const pads = [{ p: c, radius: r }, ...HAND_NAMES.map(k => ({ p: slot.hands[k].pose.p, radius: palm }))];
  // While held, crossing a conservative footprint edge does not move
  // the hands. Ease the picture over one hand thickness OUTSIDE that
  // edge. This number never certifies a floor or permits a release.
  if (pads.some(a => Math.hypot(a.p[0] - feet[0], a.p[2] - feet[2]) + a.radius > bed.range)) return 0;
  let proximity = 0;
  for (const s of bed.supports) {
    const sole = fade((padGap(s, feet) + foot - 1e-9) / (h / 2));
    const room = Math.min(...pads.map(a => -padGap(s, a.p) - a.radius));
    proximity = Math.max(proximity, Math.min(sole, fade(-room / h)));
  }
  for (const s of bed.obstacles) for (const a of pads)
    proximity = Math.min(proximity, fade((a.radius - padGap(s, a.p)) / h));
  weight *= proximity;
  const [fx, fz] = facing(slot.body.yawDeg);
  const outside = (metres: number) => fade((metres - eps) / (h / 2));
  weight *= outside(foot + r - reach) * outside(reach - n.reachM - d / 2) * outside(-fx * dx - fz * dz);
  if (slot.discRest) {
    // A real tangency can lie off the middle of a finite face. Measure
    // subsequent travel from those hands, not the error at acquisition.
    const p = slot.discRest.grip?.mid ?? slot.discRest.p;
    weight *= fade(Math.hypot(c[0] - p[0], c[2] - p[2]) / r);
  }
  const { main, other } = slot.hands;
  for (let i = 0; i < 3; i++)
    if (Math.abs(c[i] - (main.pose.p[i] + other.pose.p[i]) / 2) > eps) return 0;
  // The midpoint gives opposite flanks. Use the same long-axis plane
  // and the same point on the inner side as restingBetween, not a yaw
  // target or radial distance to the middle of the face.
  for (const key of HAND_NAMES) {
    const { p, q } = slot.hands[key].pose;
    const u = turnedBy([1, 0, 0], q), v = turnedBy([0, 1, 0], q), z = turnedBy([0, 0, 1], q);
    const length = Math.hypot(z[0], z[2]);
    if (!(length > 1e-9)) return 0;
    const dot = (a: Vec3) => (a[0] * z[2] - a[2] * z[0]) / length;
    const across = dot([c[0] - p[0], 0, c[2] - p[2]]);
    const extent = (w * Math.abs(dot(u)) + h * Math.abs(dot(v)) + d * Math.abs(dot(z))) / 2;
    const half = (w * Math.abs(u[1]) + h * Math.abs(v[1]) + d * Math.abs(z[1])) / 2;
    // For an upright rotation dot(u) = v[1] / length > 0. Extend
    // the same side through the roll shoulder rather than swapping faces.
    const side = Math.sign(across) * w / 2;
    const x0 = p[0] + side * u[0] - c[0], z0 = p[2] + side * u[2] - c[2];
    const along = -(x0 * z[0] + z0 * z[2]) / (length * length);
    const lateral = ((p[2] - c[2]) * dx - (p[0] - c[0]) * dz) / reach;
    const miss = Math.max(r + extent - Math.abs(across),
      Math.hypot(x0 + along * z[0], z0 + along * z[2]) - r - skin,
      Math.abs(along) - d / 4,
      Math.abs(p[1] + side * u[1] + along * z[1] - c[1]) - height / 2 + h / 4,
      Math.abs(p[1] - c[1]) + half - height / 2);
    weight *= fade((miss - eps) / (h / 4)) * outside(r - Math.abs(lateral)) *
      outside(foot + palm - Math.hypot(p[0] - feet[0], p[2] - feet[2])) *
      outside(z[0] * dx + z[2] * dz) * outside(-v[1] * h);
  }
  return weight;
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

/**
 * The carried disc keeps its configured tip and lead at full carry. Seat its
 * side generators against level tangent palms as the picture tips. Retain
 * the roll about the hand midpoint for unequal heights, not a contact solve
 * for arbitrary wrists. Only the picture moves; the gate reads the flat
 * state pose and the performer's input poses never change.
 */
export function carriedPose(world: World, tool: ToolRow, carry: Carry): Pose | null {
  const n = buildOf(world) as ReturnType<typeof buildOf> & { discCarry?: { tipDeg: number; beforeHandsM: number } };
  if (!n.discCarry || !isRound(world, tool)) return null;
  const { pose, main: a, other: b } = carry;
  if (carry.flat === 1) return { p: [...pose.p], q: [...pose.q] };
  const tip = (n.discCarry.tipDeg * Math.PI) / 180;
  const out = n.discCarry.beforeHandsM;
  const [fx, fz] = facing(yawOf(pose.q));
  // The blend below follows a normalized quaternion chord. For a level
  // diameter the roll vanishes: these are the chord's scalar and X parts
  // before normalization, not the cosine and sine of a linear angle.
  const t = 1 - (carry.flat ?? 0);
  const scalar = 1 - t + t * Math.cos(tip / 2), axial = t * Math.sin(tip / 2);
  const norm2 = scalar * scalar + axial * axial;
  const cosine = (scalar * scalar - axial * axial) / norm2;
  const sine = 2 * scalar * axial / norm2;
  const [width, height] = sizeOf(world, tool);
  const radius = width / 2, halfHeight = height / 2, halfPalm = n.handSizeM[1] / 2;
  // Raise the centre by the change in vertical support, using
  // cos(angle) - 1 = -2 sin²(angle/2) even very near the flat pose.
  // Split the full-tip clearance with the side generators. If the
  // dimensions cannot admit both constraints, keep the lower support.
  const reserve = Math.max(0, halfHeight + halfPalm - radius * Math.abs(Math.sin(tip))) / 2;
  const up = radius * Math.abs(sine) - 2 * halfHeight * axial * axial / norm2 + t * reserve;
  const lead = t * cosine * out;
  const tipped = quatTimes(pose.q, [Math.sin(tip / 2), 0, 0, Math.cos(tip / 2)]);
  const back: Pose['q'] = [-tipped[0], -tipped[1], -tipped[2], tipped[3]];
  const across = turnedBy([a[0] - b[0], a[1] - b[1], a[2] - b[2]], back);
  const roll = Math.atan2(across[0] < 0 ? -across[1] : across[1], Math.abs(across[0]));
  const q = quatTimes(tipped, [0, 0, Math.sin(roll / 2), Math.cos(roll / 2)]);
  // Both components already follow the chord. Roll the offset once.
  const off = turnedBy(turnedBy([fx * lead, up, fz * lead], back), q);
  const p: Vec3 = [pose.p[0] + off[0], pose.p[1] + off[1], pose.p[2] + off[2]];
  if (carry.flat) {
    const sign = q.reduce((sum, x, i) => sum + x * pose.q[i], 0) < 0 ? -1 : 1;
    const mix = q.map((x, i) => (1 - t) * pose.q[i] + sign * t * x);
    const norm = Math.hypot(...mix);
    return { p, q: [mix[0] / norm, mix[1] / norm, mix[2] / norm, mix[3] / norm] };
  }
  return { p, q };
}

/** Check the final tipped cylinder, not just the level base. Its two
 * extreme side generators must each meet a finite palm face. Work in
 * each sampled wrist frame; do not assume a world-forward direction. */
export function onFaces(world: World, tool: ToolRow, slot: HandsSlot, carry: Carry, pose: Pose): boolean {
  const [w,h,d] = buildOf(world).handSizeM, [width,height] = sizeOf(world,tool);
  const eps = 1e-9;
  const axis = turnedBy([0,1,0],pose.q), across = turnedBy([1,0,0],pose.q);
  for (const k of HAND_NAMES) {
    const { q } = slot.hands[k].pose, sign = k === 'main' ? 1 : -1;
    const inverse: Pose['q'] = [-q[0],-q[1],-q[2],q[3]];
    const normal = turnedBy(across,inverse), line = turnedBy(axis,inverse);
    const centre = turnedBy([pose.p[0]-carry[k][0],pose.p[1]-carry[k][1],pose.p[2]-carry[k][2]],inverse);
    if (!(Math.hypot(normal[0]-1,normal[1],normal[2]) <= eps && Math.abs(line[0]) <= eps &&
        Math.abs(centre[0]+sign*(width+w)/2) <= eps)) return false;
    let low = -height/2, high = height/2;
    for (const i of [1,2] as const) {
      const start = centre[i]+sign*width/2*normal[i], half = (i === 1 ? h : d)/2;
      if (Math.abs(line[i]) <= eps) {
        if (!(Math.abs(start) <= half+eps)) return false;
      } else {
        const a = (-half-start)/line[i], b = (half-start)/line[i];
        low = Math.max(low,Math.min(a,b));
        high = Math.min(high,Math.max(a,b));
      }
    }
    if (!(low <= high+eps)) return false;
  }
  return true;
}
