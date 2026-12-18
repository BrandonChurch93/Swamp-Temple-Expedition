// Addendum 006, rule 11. The walk owns this across a set-back: a hand's slot can
// be replaced, but the minimum interval between taps still runs from the last one.
import type { HandsSlot } from '../hands/slot.ts';
import type { Pose, Vec3, World, WorldState } from './contract.ts';
import { turnedBy } from './geometry.ts';
import { stepSwarm, swarmAt, swarmTimes, type Insect, type SwarmState } from './swarm.ts';
import type { StateRow } from './types.ts';

export const LAMP_SLOT = 'insects at the lantern';
const places = new Set(['landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'roots', 'heart']);
type Lamp = { id: string; times: ReturnType<typeof swarmTimes> };
const lamps = new WeakMap<World, Lamp | null>();

// The two timed meetings must describe the same single tool. Resolve once per
// world, and only when a light or its history first needs the row.
export function lampOf(world: World): Readonly<Lamp> | null {
  const known = lamps.get(world);
  if (known !== undefined) return known;
  const rows = world.table.handRows.filter(r => r.meets?.some(m => m.cue === 'A08' || m.cue === 'L09'));
  const row = rows[0];
  const id = row?.thing;
  const bed = row?.meets?.filter(m => m.cue === 'A08');
  const tap = row?.meets?.filter(m => m.cue === 'L09');
  const lamp = id && rows.length === 1 && row.verb === 'hold'
    && bed?.length === 1 && bed[0].withinSeconds !== undefined
    && tap?.length === 1 && tap[0].leastGapSeconds !== undefined
    && world.table.tools.filter(tool => tool.id === id).length === 1
    ? { id, times: swarmTimes(world) } : null;
  lamps.set(world, lamp);
  return lamp;
}

function hasPose(pose: Pose | null | undefined): pose is Pose {
  return !!pose && pose.p?.length === 3 && pose.q?.length === 4 && pose.p.every(Number.isFinite) && pose.q.every(Number.isFinite);
}

function raised(h: HandsSlot, id: string, state: WorldState) {
  const light = h.light, item = h.things?.[id];
  if (light?.up !== true || item?.place !== 'hand' || !hasPose(item.pose) || state.walker.table.tools[id] !== 'hand') return false;
  const { hand } = light;
  if (!h.hands?.main || !h.hands.other || (hand !== 'main' && hand !== 'other') || h.hands[hand].holds !== id
    || h.hands[hand === 'main' ? 'other' : 'main'].holds === id) return false;
  return light.at?.length === 3 && item.pose.p.every((v, i) => v === light.at[i]);
}

/** Neither observation needs the insects' slot. A lowered lamp can still have a pose. */
export function lampPose(state: WorldState, id: string) {
  const hands = state.slots.hands as HandsSlot | undefined;
  const pose = hands?.things?.[id]?.pose;
  return hasPose(pose) ? pose : undefined;
}

export function lampRaised(state: WorldState, id: string, row: StateRow | undefined): boolean {
  const hands = state.slots.hands as HandsSlot | undefined;
  return !!hands && !!row && row.id === state.walker.table.at && places.has(row.room ?? row.unit)
    && raised(hands, id, state);
}

/** Called once with the final row and hands, after every system and any putBack. */
export function lampStep(world: World, before: WorldState, state: WorldState, row: StateRow | undefined, setBack: boolean): SwarmState | undefined {
  const previous = before.slots[LAMP_SLOT] as SwarmState | undefined;
  const hands = state.slots.hands as HandsSlot | undefined;
  if (!previous && !hands?.light?.up) return;
  const lamp = lampOf(world);
  if (!lamp) return;
  const eligible = lampRaised(state, lamp.id, row);
  if (!previous && (!eligible || setBack)) return;
  const next = stepSwarm(previous, { tick: state.tick, seed: state.seed, times: lamp.times, eligible, setBack }).state;
  return next.gatheringTicks || next.lastTap !== null ? next : undefined;
}

function placed(pose: Pose, point: Vec3): Vec3 {
  const d = turnedBy(point, pose.q);
  return [pose.p[0] + d[0], pose.p[1] + d[1], pose.p[2] + d[2]];
}

export interface LampFrame {
  readonly insects: readonly Readonly<Omit<Insect, 'point'> & { point: Readonly<Vec3> }>[];
  readonly bed: Readonly<{ cue: 'A08'; p: Readonly<Vec3>; weight: number }>;
}

/** Sample only this state. The bed follows even a lowered, dropped or stowed
 * lantern as the insects thin. Its position never aliases the hands' own pose. */
export function lampAt(world: World, state: WorldState): LampFrame | undefined {
  const swarm = state.slots[LAMP_SLOT] as SwarmState | undefined;
  if (!swarm?.gatheringTicks || swarm.tick !== state.tick) return;
  const lamp = lampOf(world);
  if (!lamp) return;
  const pose = lampPose(state, lamp.id);
  if (!pose) return;
  const insects = swarmAt(swarm, state.seed, lamp.times).map(p => ({ ...p, point: placed(pose, p.point) }));
  const weight = insects.reduce((sum, p) => sum + p.weight, 0) / insects.length;
  return { insects, bed: { cue: 'A08', p: [...pose.p] as Vec3, weight } } as const;
}
