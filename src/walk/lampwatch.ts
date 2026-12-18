// 006.11: an event check cannot see a bed that never came up. Start the obligation
// from the final hands and room, not from a cue, the swarm, or the tick of pickup.
import type { World, WorldState } from './contract.ts';
import type { HandsSlot } from '../hands/slot.ts';
import type { CueTimeFault } from './cuetimes.ts';
import { lampOf, lampPose, lampRaised, LAMP_SLOT, type LampFrame } from './lampstep.ts';
import type { SwarmState } from './swarm.ts';

export interface LampSeen {
  readonly since: number | null;
  readonly positive: boolean;
  readonly full: boolean;
  readonly weight: number;
  readonly fadeUntil: number;
  readonly reported: boolean;
}

const inRange = (v: number) => Number.isFinite(v) && v >= 0 && v <= 1;

/** A missing part is observable, including when the sample itself is absent. */
export function checkLamp(world: World, before: LampSeen | undefined, state: WorldState, back: boolean,
  frame: Partial<LampFrame> | undefined): { seen: LampSeen | undefined; faults: CueTimeFault[] } {
  const { tick } = state;
  const faults: CueTimeFault[] = [];
  const slot = state.slots[LAMP_SLOT] as SwarmState | undefined;
  const active = !!slot && slot.gatheringTicks > 0;
  const hands = state.slots.hands as HandsSlot | undefined;
  if (!before && !frame && !active && !hands?.light?.up) return { seen: undefined, faults };
  const lamp = lampOf(world);
  if (!lamp) return { seen: undefined, faults };
  const { id, times: { withinTicks } } = lamp;
  const at = state.walker.table.at;
  const row = world.table.areas.find(a => a.states.some(r => r.id === at))?.states.find(r => r.id === at);
  const up = !back && lampRaised(state, id, row);
  const since = up ? before?.since ?? tick : null;
  const bed = frame?.bed, insects = frame?.insects;
  const weight = bed?.weight ?? 0;
  const pose = lampPose(state, id);
  const present = active && slot.tick === tick && !!bed && !!insects?.length;
  const mean = insects?.length ? insects.reduce((sum, i) => sum + i.weight, 0) / insects.length : 0;
  const positive = present && weight > 0 && mean > 0;
  const full = present && weight === 1 && mean === 1;
  const fadeUntil = up ? tick + withinTicks : back ? tick : before?.fadeUntil ?? tick;
  let why: string | undefined;
  if (!up && (active || frame) && (back || !before || tick >= fadeUntil)) {
    why = back ? 'still present at a set-back' : 'present without a recent raise';
  } else if (bed && (!pose || bed.p?.length !== 3 || !pose.p.every((v, i) => v === bed.p[i]))) {
    why = 'bed away from the lantern';
  } else if ((bed && (bed.cue !== 'A08' || !inRange(bed.weight))) || insects?.some(i => !inRange(i.weight))) {
    why = 'invalid bed or insect weight';
  } else if (present && mean !== weight) {
    why = 'bed does not follow the swarm';
  } else if (since !== null) {
    if (!full && (before?.full || tick - since >= withinTicks)) {
      why = before?.full ? 'full swarm or bed lost while raised' :
        `not fully gathered within ${withinTicks} ticks of lift at ${since} (${before?.positive || positive ? 'partial' : 'no onset'})`;
    }
  } else if (bed && before && weight > before.weight) {
    why = 'bed rising after the lantern went down';
  }
  if (why && (!before?.reported || back || (since === tick && before.since === null))) {
    faults.push({ tick, cue: 'A08', why: `A08 at tick ${tick}: ${why}` });
  }
  // A missing pose (e.g. a lost tool) hides the fade. Keep the last visible
  // weight as its ceiling until it returns, without extending the deadline.
  const seen = up || (!back && (active || frame)) ? {
    since, positive: up && (positive || !!before?.positive), full: up && (full || !!before?.full),
    weight: pose ? weight : before?.weight ?? 0, fadeUntil, reported: !!why,
  } : undefined;
  return { seen, faults };
}
