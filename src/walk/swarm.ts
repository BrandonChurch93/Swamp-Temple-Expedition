// Lantern-local motion only (006, rule 11). The caller decides whether the lantern is up,
// in hand and in an allowed place. Neither this step nor sampling it sends anything.
import { hash01, hashText } from '../core/random.ts';
import type { Vec3, World } from './contract.ts';
import { cueTimesInTicks } from './timing.ts';

export function swarmTimes(world: World) {
  const { withinTicks } = cueTimesInTicks(world, 'A08');
  const { leastGapTicks } = cueTimesInTicks(world, 'L09');
  if (withinTicks === undefined || leastGapTicks === undefined || withinTicks < 1 || leastGapTicks < 1) {
    throw new Error('Missing lantern gathering time or tap interval.');
  }
  return { withinTicks, leastGapTicks, hz: world.sources.config.clock.tickHz };
}
type Times = Readonly<ReturnType<typeof swarmTimes>>;
export interface SwarmState {
  readonly tick: number;
  readonly gatheringTicks: number; // ticks of gathering, capped at the table time
  readonly pass: number; // distance in ticks along the approach; negative on withdrawal
  readonly lastTap: number | null;
}
export interface SwarmInput {
  tick: number;
  seed: number;
  eligible: boolean;
  setBack: boolean;
  times: Times;
}
export interface Insect {
  id: number;
  kind: 'moth' | 'gnat';
  point: Vec3;
  weight: number;
  tapping: boolean;
}

const orbit = hashText('lantern/orbits');
const turn = hashText('lantern/turn');
const tau = 2 * Math.PI;
const alignTicks = (hz: number) => Math.max(1, Math.round(.45 * hz));
const touchTicks = (hz: number) => alignTicks(hz) + Math.max(1, Math.round(.25 * hz));
const smooth = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

// Angle from +Z. The first moth takes the slow, positive circuit; it can turn in only
// on the near side, where its angle stays on one branch throughout the turn and return.
function angle(seed: number, id: number, seconds: number): number {
  const start = tau * (id + hash01(seed, orbit, id, 1) * .8) / 6;
  const speed = (id % 2 ? -1 : 1) * ((id < 2 ? 1.4 : 2) + .45 * hash01(seed, orbit, id, 2));
  const a = start + speed * seconds + .12 * Math.sin(start + 2.3 * seconds);
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** One walk tick. Edges belong only to this step, not to a later sample of the state. */
export function stepSwarm(previous: SwarmState | undefined, input: SwarmInput) {
  const { tick, seed, eligible, setBack, times: { withinTicks, leastGapTicks, hz } } = input;
  if (previous && (tick < previous.tick || (tick === previous.tick && !setBack))) {
    return { state: previous, gathered: false, tapped: false };
  }
  const lastTap = previous?.lastTap ?? null;
  // A cut in the inputs is not evidence of a held-up light during the missing ticks.
  const prior = !setBack && previous?.tick === tick - 1 ? previous : undefined;
  const old = prior?.gatheringTicks ?? 0;
  const gatheringTicks = setBack ? 0 : eligible ? Math.min(withinTicks, old + 1) : Math.max(0, old - 2);
  const gathered = gatheringTicks === withinTicks && old < withinTicks;
  let pass = prior?.pass ?? 0;
  const end = touchTicks(hz);
  if (!gatheringTicks) pass = 0;
  else if (pass !== 0) {
    // Once turned back, finish coming out even if immediately raised again.
    pass = eligible && pass > 0 && pass < end ? pass + 1 : 1 - Math.abs(pass);
  } else if (eligible && old === withinTicks && (lastTap === null || tick - lastTap >= leastGapTicks)) {
    // A chance on each suitable approach, not a deadline or an accumulating queue.
    const a = angle(seed, 0, tick / hz);
    if (a >= -1.35 && a <= -1.05 && hash01(seed, turn, tick) < 1 - Math.exp(-5 / hz)) pass = 1;
  }
  const tapped = pass === end;
  const state: SwarmState = { tick, gatheringTicks, pass, lastTap: tapped ? tick : lastTap };
  return { state, gathered, tapped };
}

/** Points in metres relative to the upright light pose, not the top of the model. */
export function swarmAt(state: SwarmState | undefined, seed: number, times: Times): Insect[] {
  if (!state?.gatheringTicks) return [];
  const { hz, withinTicks } = times;
  const t = state.tick / hz;
  const members: Insect[] = [];
  for (let id = 0; id < 6; id++) {
    const phase = tau * hash01(seed, orbit, id, 3);
    const delay = .36 * hash01(seed, orbit, id, 4);
    const weight = smooth((state.gatheringTicks / withinTicks - delay) / (1 - delay));
    const a = angle(seed, id, t);
    const radius = .166 + .022 * Math.sin(3.7 * t + phase) + (1 - weight) * (.21 + .08 * hash01(seed, orbit, id, 5));
    const y = -.026 + .055 * Math.sin(phase + 4.1 * t) + .012 * Math.sin(8.7 * t + id);
    const depth = id === 0 ? Math.abs(state.pass) : 0;
    const align = alignTicks(hz), end = touchTicks(hz);
    const tapping = depth === end;
    let point: Vec3;
    if (depth >= align) {
      // Survey of lantern.glb 50c3185e: straight +Z lane at file y=-.195 (+.15 model offset).
      // Include its outer endpoint on both legs, so even the chords stay in the lane.
      const away = (end - depth) / (end - align);
      point = [0, -.045, .0396 + (.16 - .0396) * smooth(away)];
    } else {
      // Steer by angle, never by a chord between two positions across the cage (radius .10872).
      const free = 1 - smooth(depth / align);
      const r = .16 + free * (radius - .16);
      point = [r * Math.sin(a * free), -.045 + free * (y + .045), r * Math.cos(a * free)];
    }
    members.push({ id, kind: id < 2 ? 'moth' : 'gnat', point, weight, tapping });
  }
  return members;
}
