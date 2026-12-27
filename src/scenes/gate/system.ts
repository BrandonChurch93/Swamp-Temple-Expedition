// The gate for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from world/layout.json,
// the vines over the door that are cut, and the stone disc, the socket and the round door (src/walk/WALK.md,
// area 4; kit/02-SUBJECT.md, Mechanisms). The scene reports `cut`, `fit` and `turn`; the hands report the acts
// of gripping (the lead's ruling of Dec 3, 2026, 2:43 AM MT). Hands that let go of the disc in its socket before
// it locks let go of the gate's mechanism, which only this folder knows the turn of: the scene reports that too. Everything stands as the table's state says and
// is moved by the unit's slot alone. It imports no drawing.
//
// The round door is the gate's thing through the whole walk, the escape too (the lead's ruling of Dec 3, 2026,
// 3:18 AM MT): this folder draws it, moves it and reports the act at it. In the escape it follows the walker
// and no clock (world/layout.json, the escape, area 4): it rolls shut as he comes down the log run, stands at
// its last gap as he reaches it, and slams shut behind him once he is through. Another folder reads how the
// door stands from `doorState`, and the rows it goes by from `shutRows`; it calls nothing to start it: the
// door starts to roll shut by itself in the state `shutRows(world).follows`.
import type { GroundKind, Shape, System, TickContext, Vec3, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import type { ActRow, FreeRow } from '../../walk/types.ts';
import { actOf, areaOf, buildOf, grown, groundOf, movedBy, partOf, pointAt, shapeOf, solidOf, statesAfter, thingOf, within, type UnitBuild } from '../area.ts';
import { makeCut, movingCut, reachCut, stepCut, type CutBuild, type CutSlot } from '../cut.ts';
import { HANDS, type HandsSlot } from '../../hands/shapes.ts';
import { handsNow, holding } from '../hands.ts';
import { named } from '../named.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'gate';

/** What the gate's floors are made of: wet stone, as every floor of the temple. */
export const STUFF: GroundKind = 'stone';

export interface DiscBuild { tool: string; from: string; fitVerb: string; turnVerb: string; reachM: number; turnHomeDeg: number }
export interface ShutBuild { from: string; verb: string; thing: string; jamb: string; gapM: number; fromInsideM: number; atGapInsideM: number; slamSeconds: number }
export interface GateBuild extends UnitBuild { cut: CutBuild; disc: DiscBuild; doorRollSeconds: number; shut: ShutBuild }

export interface GateSlot {
  /** The vines over the door. */
  vines: CutSlot;
  /** The disc: not in the socket, fitted, or turned home and locked. */
  disc: 'none' | 'fitted' | 'home';
  /** How far the disc is turned, in degrees, and the angle of the line between the two hands a tick ago (null: they were not both on it). */
  turnedDeg: number;
  handsDeg: number | null;
  /** True while both hands are on the disc and have turned it some way since they came on it. */
  turning: boolean;
  /** The ticks the door has rolled, up to the ticks of its rolling aside. */
  rolledTicks: number;
  /** The escape: the door stands as on the way in, follows the walker toward its last gap, or slams shut behind him. */
  closing: 'no' | 'follows' | 'slams';
  /** How far it has rolled from aside (0) to its last gap (1). It goes by where the walker is, and never back. */
  closedShare: number;
  /** The ticks since the walker is through the gap, up to the ticks of the slam. */
  slamTicks: number;
}

/** How the round door stands, for every folder that reads it. */
export interface DoorState {
  /** In words: shut on the way in, rolling aside, aside, rolling shut after the walker, at its last gap, slamming shut, shut for good. */
  stands: 'shut' | 'rolling aside' | 'aside' | 'rolling shut' | 'at the last gap' | 'slamming' | 'shut for good';
  /** How far it stands from its rest (shut, centred in the opening), in metres. */
  offset: Vec3;
  /** The clear width between the jamb of the gap and the door's edge, in metres. The layout's door is narrower than its opening, so a little is left when it is shut; the walker's body does not pass it. */
  clearM: number;
  /** The door as a shape of the walk, where it stands. */
  shape: Shape;
}

const build = (sources: WalkSources) => buildOf<GateBuild>(sources, UNIT);

const rows = new WeakMap<object, { fit: ActRow; turn: ActRow; fitted: Set<string>; home: Set<string>; letGo: FreeRow | undefined }>();

/** The table's rows of the fitting and the turning, and the states in which each is done. */
export function discRows(world: World): { fit: ActRow; turn: ActRow; fitted: Set<string>; home: Set<string>; letGo: FreeRow | undefined } {
  let found = rows.get(world.table);
  if (!found) {
    const b = build(world.sources).disc;
    const fit = actOf(world.table, UNIT, b.fitVerb, b.tool);
    const turn = actOf(world.table, UNIT, b.turnVerb, b.tool);
    // The act that changes no state, of the mechanism the turn sets off, in the state the turn starts from: the hands let go before the disc locks.
    const mechanism = world.table.areas.flatMap((a) => a.mechanisms).find((m) => m.setOffBy.includes(turn.id));
    const letGo = world.table.free.find((f) => mechanism !== undefined && f.mechanism === mechanism.id && f.holds !== 'every state' && f.holds.includes(turn.from));
    found = { fit, turn, fitted: statesAfter(world.table, fit), home: statesAfter(world.table, turn), letGo };
    if (found.fitted.has(fit.from) || found.home.has(turn.from)) throw new Error('src/scenes/gate: the table leads back before the disc is fitted or turned, so its state does not say how the disc stands.');
    rows.set(world.table, found);
  }
  return found;
}

const shutFound = new WeakMap<object, { through: ActRow; follows: string; shut: Set<string> }>();

/**
 * The table's rows the door goes by in the escape: `through` is the act at which the walker is through the gap
 * (this folder reports it), `follows` the state in which the door follows the walker toward its last gap, and
 * `shut` every state after the act, in which the door is shut for good.
 */
export function shutRows(world: World): { through: ActRow; follows: string; shut: Set<string> } {
  let found = shutFound.get(world.table);
  if (!found) {
    const b = build(world.sources).shut;
    const through = actOf(world.table, b.from, b.verb, b.thing);
    found = { through, follows: through.from, shut: statesAfter(world.table, through) };
    if (found.shut.has(through.from)) throw new Error('src/scenes/gate: the table leads back before the gap of the round door, so its state does not say how the door stands.');
    shutFound.set(world.table, found);
  }
  return found;
}

/** The ticks the door takes from its last gap to shut. */
export const slamTicks = (world: World): number => Math.max(1, Math.round(build(world.sources).shut.slamSeconds / world.tickSeconds));

/** The door's two lines: the one it rolls along, toward its pocket, and the one through it, out to the forecourt. */
function doorLines(sources: WalkSources): { roll: number; rollSign: number; travelM: number; gapOffM: number; through: number; out: number } {
  const door = thingOf(sources, UNIT, 'door');
  const b = build(sources).shut;
  const travel = door.travel ?? [0, 0, 0];
  const size = door.size ?? [0, 0, 0];
  const roll = [0, 1, 2].reduce((best, k) => (Math.abs(travel[k]) > Math.abs(travel[best]) ? k : best), 0);
  const through = [0, 2].reduce((best, k) => (size[k] < size[best] ? k : best), 0);
  const rollSign = Math.sign(travel[roll]) || 1;
  const jamb = solidOf(areaOf(sources, UNIT), b.jamb);
  // The last gap lies between the face of the jamb and the edge of the door that leaves it last.
  const face = jamb.centre[roll] + (rollSign * (jamb.size?.[roll] ?? 0)) / 2;
  const edge = door.centre[roll] - (rollSign * size[roll]) / 2;
  // Outside is where the route comes to the door from: the first path point of the area.
  const out = Math.sign(pointAt(sources, UNIT, 0)[through] - door.centre[through]) || 1;
  return { roll, rollSign, travelM: Math.abs(travel[roll]), gapOffM: rollSign * (face + rollSign * b.gapM - edge), through, out };
}

/** How far inside the door a point is, in metres; below zero it is outside. */
export function insideM(sources: WalkSources, p: readonly number[]): number {
  const door = thingOf(sources, UNIT, 'door');
  const { through, out } = doorLines(sources);
  return -out * (p[through] - door.centre[through]);
}

/** The point on the floor on the line through the middle of the last gap, `byM` metres inside the middle of the door (below zero: outside). */
export function gapPoint(sources: WalkSources, byM: number): Vec3 {
  const door = thingOf(sources, UNIT, 'door');
  const { roll, rollSign, gapOffM, through, out } = doorLines(sources);
  const p: Vec3 = [door.centre[0], pointAt(sources, UNIT, 0)[1], door.centre[2]];
  p[roll] = door.centre[roll] - (rollSign * (door.size?.[roll] ?? 0)) / 2 + rollSign * (gapOffM - build(sources).shut.gapM / 2);
  p[through] = door.centre[through] - out * byM;
  return p;
}

/** How far the door has rolled from aside (0) to its last gap (1) for a walker whose feet stand at a point: by the place alone. */
export function closedShareAt(sources: WalkSources, feet: readonly number[]): number {
  const b = build(sources).shut;
  const span = b.fromInsideM - b.atGapInsideM;
  if (!(span > 0)) throw new Error('`units.gate.build.shut`: fromInsideM is not further inside than atGapInsideM.');
  return Math.min(1, Math.max(0, (b.fromInsideM - insideM(sources, feet)) / span));
}

/** Whether a walker whose feet stand at a point is through the gap: outside the door, his body clear of it. */
export function isThrough(sources: WalkSources, feet: readonly number[]): boolean {
  const door = thingOf(sources, UNIT, 'door');
  const { through } = doorLines(sources);
  return -insideM(sources, feet) >= (door.size?.[through] ?? 0) / 2 + sources.config.walk.bodyWidthM / 2;
}

/** The ticks the door takes to roll aside. */
export const rollTicks = (world: World): number => Math.max(1, Math.round(build(world.sources).doorRollSeconds / world.tickSeconds));

/** How far across the socket is: as wide as the disc that fits it, which the layout gives where the disc lies. */
export function discSize(sources: WalkSources): { acrossM: number; thickM: number } {
  const disc = thingOf(sources, build(sources).disc.from, 'disc');
  return { acrossM: disc.size?.[0] ?? 0, thickM: disc.size?.[1] ?? 0 };
}

/** Where a hand is at the socket: the hole through the shut door, and `reachM` around it. */
export function socketShape(sources: WalkSources): Shape {
  const door = thingOf(sources, UNIT, 'door');
  const { acrossM } = discSize(sources);
  const hole: Shape = { kind: 'box', centre: [door.centre[0], door.centre[1], door.centre[2]], size: [acrossM, acrossM, door.size?.[2] ?? 0], turnYDeg: door.turn_y_deg ?? 0 };
  return grown(hole, build(sources).disc.reachM);
}

/** How far the door has rolled aside, as a vector: its travel in the layout, by the share of its ticks. */
export function doorOffset(slot: GateSlot, world: World): Vec3 {
  const travel = thingOf(world.sources, UNIT, 'door').travel ?? [0, 0, 0];
  if (slot.closing !== 'no') {
    // The escape: from aside to the last gap by the share the walker's place gave, then from the gap to shut by the ticks of the slam.
    const { roll, rollSign, travelM, gapOffM } = doorLines(world.sources);
    const alongM = slot.closing === 'follows' ? (slot.closedShare >= 1 ? gapOffM : travelM - (travelM - gapOffM) * slot.closedShare) : gapOffM * (1 - Math.min(1, slot.slamTicks / slamTicks(world)));
    const off: Vec3 = [0, 0, 0];
    off[roll] = rollSign * alongM;
    return off;
  }
  const share = slot.disc === 'home' ? Math.min(1, slot.rolledTicks / rollTicks(world)) : 0;
  return [travel[0] * share, travel[1] * share, travel[2] * share];
}

/** How the round door stands with a slot of the gate: what another folder reads of it (the escape, the log run). */
export function doorState(slot: GateSlot, world: World): DoorState {
  const door = thingOf(world.sources, UNIT, 'door');
  const { roll, rollSign, gapOffM } = doorLines(world.sources);
  const b = build(world.sources).shut;
  const offset = doorOffset(slot, world);
  const stands: DoorState['stands'] =
    slot.closing === 'slams' ? (slot.slamTicks >= slamTicks(world) ? 'shut for good' : 'slamming')
    : slot.closing === 'follows' ? (slot.closedShare >= 1 ? 'at the last gap' : 'rolling shut')
    : slot.disc !== 'home' ? 'shut'
    : slot.rolledTicks >= rollTicks(world) ? 'aside' : 'rolling aside';
  return { stands, offset, clearM: b.gapM + rollSign * offset[roll] - gapOffM, shape: movedBy(shapeOf(door), offset) };
}

/** The door in the escape: it follows the walker in the state the table gives for it, and slams shut once he is through. */
function stepDoor(slot: GateSlot, tick: TickContext): GateSlot {
  const { through, follows, shut } = shutRows(tick.world);
  const at = tick.table().at;
  if (slot.closing === 'slams') return slot.slamTicks < slamTicks(tick.world) ? { ...slot, slamTicks: slot.slamTicks + 1 } : slot;
  // The table went on without the door (a preset, a take that begins later): it is shut, as its state says.
  if (shut.has(at)) return { ...slot, closing: 'slams', closedShare: 1, slamTicks: slamTicks(tick.world) };
  if (at !== follows) return slot;
  const feet = tick.walker.feet;
  const closedShare = Math.max(slot.closing === 'follows' ? slot.closedShare : 0, closedShareAt(tick.world.sources, feet));
  const next: GateSlot = slot.closing === 'follows' && closedShare === slot.closedShare ? slot : { ...slot, closing: 'follows', closedShare };
  if (!isThrough(tick.world.sources, feet)) return next;
  const done = tick.act({ verb: through.verb, thing: through.thing ?? build(tick.world.sources).shut.thing }, { p: [feet[0], feet[1], feet[2]] });
  return done.ok ? { ...next, closing: 'slams', closedShare: 1, slamTicks: 0 } : next;
}

/** The final slam cuts off resting centres strictly beyond the inner face.
 * An already resting thing is checked once, before the hands count time.
 * For a new release the hands know its final placement, not the gate. */
function cutOffDrops(before: GateSlot, next: GateSlot, tick: TickContext): void {
  if (next.closing !== 'slams') return;
  const end = slamTicks(tick.world);
  if (next.slamTicks < end) return;
  const justShut = before.closing !== 'slams' || before.slamTicks < end;
  if (!justShut && !tick.letGo.main && !tick.letGo.other) return;

  const { sources } = tick.world;
  const { through } = doorLines(sources);
  const half = (thingOf(sources, UNIT, 'door').size?.[through] ?? 0) / 2;
  const cutOff = (centre: Vec3) => insideM(sources, centre) > half;
  if (tick.dropRule) {
    tick.dropRule.cutOff = cutOff;
    tick.dropRule.justClosed = justShut;
    // The two jambs share the configured layout name before the side
    // suffix. Use each actual solid, not a mirror or an infinite wall.
    const area = areaOf(sources, UNIT);
    const jamb = solidOf(area, build(sources).shut.jamb);
    const family = jamb.name.split(',')[0];
    const jambs = area.solids.filter(s => s.kind === jamb.kind && s.name.split(',')[0] === family);
    const stone = [doorState(next, tick.world).shape, ...jambs.map(s => shapeOf(s))];
    tick.dropRule.meetsStone = overlaps => stone.some(s => s.kind === 'box' && overlaps(s));
  }
  if (!justShut) return;

  const prior = tick.before.slots[HANDS] as HandsSlot | undefined;
  if (!prior) return;
  for (const { id } of tick.world.table.tools) {
    const item = prior.things[id];
    if (item?.place !== 'down' || !item.pose || tick.table().tools[id] !== 'down') continue;
    if (cutOff(item.pose.p)) tick.act({ verb: 'lose', thing: id }, { p: item.pose.p });
  }
}

const turnBetween = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

function stepDisc(slot: GateSlot, tick: TickContext): GateSlot {
  const { fit, turn, fitted, home, letGo } = discRows(tick.world);
  const b = build(tick.world.sources).disc;
  const { at, tools } = tick.table();
  const socket = socketShape(tick.world.sources);
  const centre: Vec3 = [socket.centre[0], socket.centre[1], socket.centre[2]];
  if (slot.disc === 'home') return slot.rolledTicks < rollTicks(tick.world) ? { ...slot, rolledTicks: slot.rolledTicks + 1 } : slot;
  // The table went on without the hands (a preset, a take that begins later): the disc stands as its state says.
  if (home.has(at)) return { ...slot, disc: 'home', turnedDeg: b.turnHomeDeg, handsDeg: null, turning: false, rolledTicks: 0 };
  if (slot.disc === 'none') {
    if (fitted.has(at)) return { ...slot, disc: 'fitted' };
    if (at !== fit.from) return slot;
    // The disc is fitted when a hand that holds it lets go of it at the socket.
    const hands = holding(tick, b.tool);
    if (hands.length === 0 || !hands.some((h) => h.letGo)) return slot;
    const mid = [0, 1, 2].map((k) => hands.reduce((sum, h) => sum + h.p[k], 0) / hands.length);
    if (!within(socket, mid)) return slot;
    return tick.act({ verb: fit.verb, thing: b.tool }, { p: centre }).ok ? { ...slot, disc: 'fitted', turnedDeg: 0, handsDeg: null, turning: false } : slot;
  }
  // Fitted: it turns while both hands grip it at the socket, by as much as the line between them turns.
  const hands = handsNow(tick);
  // A closed grip is not a free hand. Pause at the last valid angle before the table would refuse the turn.
  const blocked = turn.needs?.riding?.some((tool) => tools[tool] !== 'rides');
  // A loose stone is carried outside the table. Read last tick's hands, if installed,
  // but use this tick's grip and position. An interrupted turn follows the ordinary release path.
  const prior = tick.before.slots[HANDS] as HandsSlot | undefined;
  const occupied = prior?.stones?.stones.some((stone) => stone.is === 'held');
  if (at !== turn.from || blocked || occupied || !hands.every((h) => h.grips && !tick.claimedGrip?.[h.name] && within(socket, h.p))) {
    if (slot.handsDeg === null) return slot;
    // The hands let go before it locks: the disc comes to rest where it was turned to, and that is said once, at the socket.
    if (slot.turning && letGo && at === turn.from) tick.act({ verb: letGo.verb, ...(letGo.thing === undefined ? {} : { thing: letGo.thing }) }, { p: centre });
    return { ...slot, handsDeg: null, turning: false };
  }
  // Once both palms engage, a closing grip cannot also pick something up later this tick.
  if (tick.claimedGrip) for (const h of hands) if (tick.gripped[h.name]) tick.claimedGrip[h.name] = true;
  const handsDeg = (Math.atan2(hands[1].p[1] - hands[0].p[1], hands[1].p[0] - hands[0].p[0]) * 180) / Math.PI;
  if (slot.handsDeg === null) return { ...slot, handsDeg };
  const turnedDeg = slot.turnedDeg + turnBetween(slot.handsDeg, handsDeg);
  const turning = slot.turning || turnedDeg !== slot.turnedDeg;
  if (Math.abs(turnedDeg) < b.turnHomeDeg) return { ...slot, turnedDeg, handsDeg, turning };
  if (Math.abs(slot.turnedDeg) >= b.turnHomeDeg) return { ...slot, handsDeg };
  const done = tick.act({ verb: turn.verb, thing: b.tool }, { p: centre });
  return done.ok ? { ...slot, disc: 'home', turnedDeg: Math.sign(turnedDeg) * b.turnHomeDeg, handsDeg: null, turning: false, rolledTicks: 0 } : { ...slot, turnedDeg, handsDeg, turning };
}

export const system: System<GateSlot> = {
  name: UNIT,
  // The forecourt's paving and the sill under the door are wet stone (kit/12-SOUND.md, Footsteps by surface: "Wet stone. Causeway and temple floors.").
  ground: (sources) => named(groundOf(sources, UNIT), () => STUFF),
  make: (at) => {
    const { fitted, home } = discRows(at.world);
    const b = build(at.world.sources).disc;
    const disc = home.has(at.table.at) ? 'home' : fitted.has(at.table.at) ? 'fitted' : 'none';
    const { follows, shut } = shutRows(at.world);
    const closing = shut.has(at.table.at) ? 'slams' : at.table.at === follows ? 'follows' : 'no';
    return {
      vines: makeCut(at, UNIT), disc, turnedDeg: disc === 'home' ? b.turnHomeDeg : 0, handsDeg: null, turning: false, rolledTicks: disc === 'home' ? rollTicks(at.world) : 0,
      closing, closedShare: closing === 'slams' ? 1 : closing === 'follows' ? closedShareAt(at.world.sources, at.walker.feet) : 0, slamTicks: closing === 'slams' ? slamTicks(at.world) : 0,
    };
  },
  step: (slot, tick) => {
    const vines = stepCut(slot.vines, tick, UNIT);
    const disc = stepDisc(slot, tick);
    const next = stepDoor(disc, tick);
    cutOffDrops(slot, next, tick);
    return vines === slot.vines ? next : { ...next, vines };
  },
  moving: (slot, _tick, world) => {
    const door = thingOf(world.sources, UNIT, 'door');
    return { shapes: [...movingCut(slot.vines, world, UNIT), { id: partOf(UNIT, door.name), shape: movedBy(shapeOf(door), doorOffset(slot, world)), solid: true, touch: false }], waters: [], floors: [] };
  },
};

/**
 * What a hand reaches at the gate: the vines while they stand, and the socket for the act the table has there
 * where it stands: the fit in the state the fit leads from, the turn in the state the turn leads from. A walker
 * who has walked back for the disc is in neither, and nothing is to be done at the socket then.
 */
export const reach: ReachOf<GateSlot> = (slot, world, at) => {
  const b = build(world.sources).disc;
  const { fit, turn } = discRows(world);
  const part = partOf(UNIT, thingOf(world.sources, UNIT, 'door').name);
  const socket = socketShape(world.sources);
  return [
    ...reachCut(slot.vines, world, UNIT),
    ...(slot.disc === 'none' && (at === undefined || at === fit.from) ? [{ unit: UNIT, part, verb: fit.verb, thing: b.tool, by: 'scene' as const, shape: socket }] : []),
    ...(slot.disc === 'fitted' && (at === undefined || at === turn.from) ? [{ unit: UNIT, part, verb: turn.verb, thing: b.tool, by: 'scene' as const, shape: socket }] : []),
  ];
};

