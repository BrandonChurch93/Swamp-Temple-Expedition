// The gate for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from world/layout.json,
// the vines over the door that are cut, and the stone disc, the socket and the round door (src/walk/WALK.md,
// area 4; kit/02-SUBJECT.md, Mechanisms). The scene reports `cut`, `fit` and `turn`; the hands report the acts
// of gripping (the lead's ruling of Dec 3, 2026, 2:43 AM MT). Everything stands as the table's state says and
// is moved by the unit's slot alone. It imports no drawing.
import type { Shape, System, TickContext, Vec3, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import type { ActRow } from '../../walk/types.ts';
import { actOf, buildOf, grown, groundOf, movedBy, partOf, shapeOf, statesAfter, thingOf, within, type UnitBuild } from '../area.ts';
import { makeCut, movingCut, reachCut, stepCut, type CutBuild, type CutSlot } from '../cut.ts';
import { handsNow, holding } from '../hands.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'gate';

export interface DiscBuild { tool: string; from: string; fitVerb: string; turnVerb: string; reachM: number; turnHomeDeg: number }
export interface GateBuild extends UnitBuild { cut: CutBuild; disc: DiscBuild; doorRollSeconds: number }

export interface GateSlot {
  /** The vines over the door. */
  vines: CutSlot;
  /** The disc: not in the socket, fitted, or turned home and locked. */
  disc: 'none' | 'fitted' | 'home';
  /** How far the disc is turned, in degrees, and the angle of the line between the two hands a tick ago (null: they were not both on it). */
  turnedDeg: number;
  handsDeg: number | null;
  /** The ticks the door has rolled, up to the ticks of its rolling aside. */
  rolledTicks: number;
}

const build = (sources: WalkSources) => buildOf<GateBuild>(sources, UNIT);

const rows = new WeakMap<object, { fit: ActRow; turn: ActRow; fitted: Set<string>; home: Set<string> }>();

/** The table's rows of the fitting and the turning, and the states in which each is done. */
export function discRows(world: World): { fit: ActRow; turn: ActRow; fitted: Set<string>; home: Set<string> } {
  let found = rows.get(world.table);
  if (!found) {
    const b = build(world.sources).disc;
    const fit = actOf(world.table, UNIT, b.fitVerb, b.tool);
    const turn = actOf(world.table, UNIT, b.turnVerb, b.tool);
    found = { fit, turn, fitted: statesAfter(world.table, fit), home: statesAfter(world.table, turn) };
    if (found.fitted.has(fit.from) || found.home.has(turn.from)) throw new Error('src/scenes/gate: the table leads back before the disc is fitted or turned, so its state does not say how the disc stands.');
    rows.set(world.table, found);
  }
  return found;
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
  const share = slot.disc === 'home' ? Math.min(1, slot.rolledTicks / rollTicks(world)) : 0;
  return [travel[0] * share, travel[1] * share, travel[2] * share];
}

const turnBetween = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

function stepDisc(slot: GateSlot, tick: TickContext): GateSlot {
  const { fit, turn, fitted, home } = discRows(tick.world);
  const b = build(tick.world.sources).disc;
  const at = tick.table().at;
  const socket = socketShape(tick.world.sources);
  const centre: Vec3 = [socket.centre[0], socket.centre[1], socket.centre[2]];
  if (slot.disc === 'home') return slot.rolledTicks < rollTicks(tick.world) ? { ...slot, rolledTicks: slot.rolledTicks + 1 } : slot;
  // The table went on without the hands (a preset, a take that begins later): the disc stands as its state says.
  if (home.has(at)) return { ...slot, disc: 'home', turnedDeg: b.turnHomeDeg, handsDeg: null, rolledTicks: 0 };
  if (slot.disc === 'none') {
    if (fitted.has(at)) return { ...slot, disc: 'fitted' };
    if (at !== fit.from) return slot;
    // The disc is fitted when a hand that holds it lets go of it at the socket.
    const hands = holding(tick, b.tool);
    if (hands.length === 0 || !hands.some((h) => h.letGo)) return slot;
    const mid = [0, 1, 2].map((k) => hands.reduce((sum, h) => sum + h.p[k], 0) / hands.length);
    if (!within(socket, mid)) return slot;
    return tick.act({ verb: fit.verb, thing: b.tool }, { p: centre }).ok ? { ...slot, disc: 'fitted', turnedDeg: 0, handsDeg: null } : slot;
  }
  // Fitted: it turns while both hands grip it at the socket, by as much as the line between them turns.
  const hands = handsNow(tick);
  if (at !== turn.from || !hands.every((h) => h.grips && within(socket, h.p))) return slot.handsDeg === null ? slot : { ...slot, handsDeg: null };
  const handsDeg = (Math.atan2(hands[1].p[1] - hands[0].p[1], hands[1].p[0] - hands[0].p[0]) * 180) / Math.PI;
  if (slot.handsDeg === null) return { ...slot, handsDeg };
  const turnedDeg = slot.turnedDeg + turnBetween(slot.handsDeg, handsDeg);
  if (Math.abs(turnedDeg) < b.turnHomeDeg) return { ...slot, turnedDeg, handsDeg };
  if (Math.abs(slot.turnedDeg) >= b.turnHomeDeg) return { ...slot, handsDeg };
  const done = tick.act({ verb: turn.verb, thing: b.tool }, { p: centre });
  return done.ok ? { ...slot, disc: 'home', turnedDeg: Math.sign(turnedDeg) * b.turnHomeDeg, handsDeg: null, rolledTicks: 0 } : { ...slot, turnedDeg, handsDeg };
}

export const system: System<GateSlot> = {
  name: UNIT,
  ground: (sources) => groundOf(sources, UNIT),
  make: (at) => {
    const { fitted, home } = discRows(at.world);
    const b = build(at.world.sources).disc;
    const disc = home.has(at.table.at) ? 'home' : fitted.has(at.table.at) ? 'fitted' : 'none';
    return { vines: makeCut(at, UNIT), disc, turnedDeg: disc === 'home' ? b.turnHomeDeg : 0, handsDeg: null, rolledTicks: disc === 'home' ? rollTicks(at.world) : 0 };
  },
  step: (slot, tick) => {
    const vines = stepCut(slot.vines, tick, UNIT);
    const next = stepDisc(slot, tick);
    return vines === slot.vines ? next : { ...next, vines };
  },
  moving: (slot, _tick, world) => {
    const door = thingOf(world.sources, UNIT, 'door');
    return { shapes: [...movingCut(slot.vines, world, UNIT), { id: partOf(UNIT, door.name), shape: movedBy(shapeOf(door), doorOffset(slot, world)), solid: true, touch: false }], waters: [], floors: [] };
  },
};

export const reach: ReachOf<GateSlot> = (slot, world) => {
  const b = build(world.sources).disc;
  const { fit, turn } = discRows(world);
  const part = partOf(UNIT, thingOf(world.sources, UNIT, 'door').name);
  const socket = socketShape(world.sources);
  return [
    ...reachCut(slot.vines, world, UNIT),
    ...(slot.disc === 'none' ? [{ unit: UNIT, part, verb: fit.verb, thing: b.tool, by: 'scene' as const, shape: socket }] : []),
    ...(slot.disc === 'fitted' ? [{ unit: UNIT, part, verb: turn.verb, thing: b.tool, by: 'scene' as const, shape: socket }] : []),
  ];
};

