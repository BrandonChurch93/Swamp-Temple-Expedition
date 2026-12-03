// Plays a list of inputs (./inputs.ts) through the world with no drawing: what `npm run walk` runs, and what a
// test of a route steps. A step a person can read is turned here into the inputs of each tick, from where the
// walker is at that tick; nothing but the inputs of a tick reaches the state, and no tick waits on wall time.
import type { HandName, Pose, Quat, TickEvent, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { awayFrom, moveToward, REACHED_M } from './drive.ts';
import { headingOf, quatOfYaw, quatTimes, turned, yawOf } from './geometry.ts';
import { INPUT_LIST_FORMAT, type InputList, type ListStep } from './inputs.ts';
import { makeState, stepState, stillInputs } from './state.ts';

/** The name of the report's format. */
export const REPORT_FORMAT = 'walk-report/1';

/** How a step of a list ended. */
export type StepEnd =
  /** It did what it says. */
  | 'done'
  /** A walk that came no nearer for a whole second: something stands in the way. */
  | 'stopped'
  /** A set-back took the walker in the middle of it; the list goes on from the set-back point. */
  | 'set back';

export interface StepNote { do: ListStep['do']; ticks: number; end: StepEnd }

/** A tick's event with the tick it happened at. */
export type TimedEvent = TickEvent & { tick: number };

export interface Played {
  state: WorldState;
  /** The ticks the list ran, and their time on the clock of the world. */
  ticks: number;
  seconds: number;
  events: TimedEvent[];
  steps: StepNote[];
  /** The inputs of every tick, as they reached the state: played again as one step of `ticks`, they give the same state. */
  inputs: TickInputs[];
}

const HANDS: readonly HandName[] = ['main', 'other'];
const DOES: readonly ListStep['do'][] = ['walk to', 'turn to', 'look at', 'reach', 'rest', 'grip', 'let go', 'wait', 'ticks'];
const isNumber = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isNumbers = (x: unknown, n: number): boolean => Array.isArray(x) && x.length === n && x.every(isNumber);

/** Reads a list from the data of its file, and says in words what is wrong with one that cannot be played. */
export function readList(data: unknown): InputList {
  const fault = (why: string): never => { throw new Error(`The list of inputs cannot be played: ${why}.`); };
  if (typeof data !== 'object' || data === null) return fault('it is no object');
  const list = data as Partial<InputList>;
  if (list.format !== INPUT_LIST_FORMAT) fault(`its format is not \`${INPUT_LIST_FORMAT}\``);
  if (typeof list.preset !== 'string' || list.preset === '') fault('it names no preset');
  if (list.seed !== undefined && !Number.isInteger(list.seed)) fault('its seed is no whole number');
  if (!Array.isArray(list.steps)) return fault('it has no steps');
  list.steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    if (typeof step !== 'object' || step === null || !DOES.includes(step.do)) return fault(`${at} is none of: ${DOES.join(', ')}`);
    if (step.do === 'walk to' && !isNumbers(step.p, 2)) fault(`${at} walks to no place [x, z]`);
    if (step.do === 'walk to' && step.share !== undefined && !(isNumber(step.share) && step.share > 0)) fault(`${at} has a share that is not above zero`);
    if (step.do === 'turn to' && !isNumber(step.yawDeg)) fault(`${at} turns to no heading`);
    if ((step.do === 'look at' || step.do === 'reach') && !isNumbers(step.p, 3)) fault(`${at} names no point [x, y, z]`);
    if ((step.do === 'reach' || step.do === 'rest' || step.do === 'grip' || step.do === 'let go') && !HANDS.includes(step.hand)) fault(`${at} names no hand (${HANDS.join(' or ')})`);
    if (step.do === 'reach' && step.seconds !== undefined && !(isNumber(step.seconds) && step.seconds >= 0)) fault(`${at} has a time below zero`);
    if (step.do === 'wait' && !(isNumber(step.seconds) && step.seconds >= 0)) fault(`${at} waits for no time`);
    if (step.do === 'ticks' && !Array.isArray(step.inputs)) fault(`${at} has no inputs`);
    return undefined;
  });
  return list as InputList;
}

/** A heading brought into the half turn either side of none. */
const half = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;

/** A point of the world in the frame of the rig as it stands. */
function inRig(state: WorldState, p: Vec3): Vec3 {
  const rig = state.walker.rig;
  const [x, z] = turned(p[0] - rig.p[0], p[2] - rig.p[2], -rig.yawDeg);
  return [x, p[1] - rig.p[1], z];
}

/** Plays a list from its preset to its last step. */
export function playList(world: World, list: InputList): Played {
  const hz = world.sources.config.clock.tickHz;
  const still = stillInputs(world);
  // What the walker holds from step to step: where the head looks, where the hands are, which hand is closed.
  const held: TickInputs = { ...still, hands: { ...still.hands }, grip: { ...still.grip } };
  let state = makeState(world, list.seed ?? world.sources.config.seed, list.preset);
  const first = state.tick;
  const events: TimedEvent[] = [];
  const steps: StepNote[] = [];
  const given: TickInputs[] = [];
  /** One tick. True when a set-back took the walker in it. */
  const tick = (inputs: TickInputs): boolean => {
    const r = stepState(world, state, inputs);
    given.push(inputs);
    state = r.state;
    for (const e of r.events) events.push({ ...e, tick: state.tick });
    return r.events.some((e) => e.kind === 'setBack');
  };
  const ticksOf = (seconds: number): number => Math.round(seconds * hz);

  for (const step of list.steps) {
    const from = state.tick;
    let end: StepEnd = 'done';
    if (step.do === 'walk to') {
      // He walks until he is there. A second with no gain ends the step: the list is wrong, and the report says where.
      let best = awayFrom(state, step.p);
      let since = 0;
      while (best > REACHED_M) {
        if (tick({ ...held, move: moveToward(world, state, held, step.p, step.share ?? 1, step.run ?? false) })) { end = 'set back'; break; }
        const away = awayFrom(state, step.p);
        if (away < best - REACHED_M) { best = away; since = 0; } else if ((since += 1) >= hz) { end = 'stopped'; break; }
      }
    } else if (step.do === 'turn to') {
      // A smooth turn, at the config's own rate, the short way round.
      const most = world.sources.config.walk.turn.smoothDegreesPerSecond / hz;
      for (let left = half(step.yawDeg - state.walker.rig.yawDeg); Math.abs(left) > REACHED_M; left = half(step.yawDeg - state.walker.rig.yawDeg)) {
        if (tick({ ...held, turnDeg: Math.max(-most, Math.min(most, left)) })) { end = 'set back'; break; }
      }
    } else if (step.do === 'look at') {
      const eyes = state.walker.head.p;
      const [dx, dy, dz] = [step.p[0] - eyes[0], step.p[1] - eyes[1], step.p[2] - eyes[2]];
      const flat = Math.hypot(dx, dz);
      const yaw = flat > REACHED_M ? half(headingOf(dx, dz) - state.walker.rig.yawDeg) : yawOf(held.head.q);
      const pitch = Math.atan2(dy, flat) / 2;
      const up: Quat = [Math.sin(pitch), 0, 0, Math.cos(pitch)];
      held.head = { p: held.head.p, q: quatTimes(quatOfYaw(yaw), up) };
      if (tick(held)) end = 'set back';
    } else if (step.do === 'reach') {
      const start = held.hands[step.hand];
      const n = Math.max(1, ticksOf(step.seconds ?? 0));
      for (let i = 1; i <= n; i += 1) {
        // The point is taken in the rig's frame anew each tick: a set-back or a boat may have moved the rig.
        const to = inRig(state, step.p);
        const f = i / n;
        const pose: Pose = { p: [start.p[0] + (to[0] - start.p[0]) * f, start.p[1] + (to[1] - start.p[1]) * f, start.p[2] + (to[2] - start.p[2]) * f], q: start.q };
        held.hands = { ...held.hands, [step.hand]: pose };
        if (tick(held)) { end = 'set back'; break; }
      }
    } else if (step.do === 'rest') {
      held.hands = { ...held.hands, [step.hand]: still.hands[step.hand] };
      if (tick(held)) end = 'set back';
    } else if (step.do === 'grip' || step.do === 'let go') {
      held.grip = { ...held.grip, [step.hand]: step.do === 'grip' };
      if (tick(held)) end = 'set back';
    } else if (step.do === 'wait') {
      for (let n = ticksOf(step.seconds); n > 0; n -= 1) if (tick(held)) end = 'set back';
    } else {
      for (const inputs of step.inputs) if (tick(inputs)) end = 'set back';
    }
    steps.push({ do: step.do, ticks: state.tick - from, end });
  }
  const ticks = state.tick - first;
  return { state, ticks, seconds: ticks * world.tickSeconds, events, steps, inputs: given };
}

/** The report of a played list, as plain data: the state it ended in, whole, and how long the take ran. */
export function reportOf(world: World, list: InputList, played: Played, file: string) {
  const w = played.state.walker;
  const count = (kind: TickEvent['kind']): number => played.events.filter((e) => e.kind === kind).length;
  return {
    format: REPORT_FORMAT,
    list: file,
    what: list.what ?? '',
    preset: list.preset,
    seed: played.state.seed,
    systems: world.systems.map((s) => s.name),
    take: { ticks: played.ticks, seconds: played.seconds, minutes: played.seconds / 60, tickHz: world.sources.config.clock.tickHz },
    endedIn: { tableState: w.table.at, feet: w.feet, headingDeg: w.rig.yawDeg, gait: w.gait, waterYM: w.waterYM, setBackPoint: w.setBack, flashTicks: w.flashTicks },
    counts: { cues: count('cue'), tableSteps: count('table'), setBacks: count('setBack'), touches: count('touch'), refused: count('refused') },
    setBacks: played.events.filter((e) => e.kind === 'setBack'),
    steps: played.steps,
    state: played.state,
  };
}

/** The lines the command prints: where it ended and how long it took. */
export function linesOf(report: ReturnType<typeof reportOf>): string[] {
  const t = report.take;
  const stopped = report.steps.map((s, i) => ({ s, i })).filter((x) => x.s.end !== 'done');
  return [
    `walk: ${report.list}: preset \`${report.preset}\`, seed ${report.seed}, ${report.steps.length} steps, systems: ${report.systems.join(', ') || 'none'}.`,
    `walk: ended in \`${report.endedIn.tableState}\` at [${report.endedIn.feet.map((v) => v.toFixed(3)).join(', ')}] after ${t.ticks} ticks: ${t.seconds.toFixed(2)} s (${t.minutes.toFixed(2)} min) at ${t.tickHz} ticks a second.`,
    `walk: ${report.counts.setBacks} set-backs, ${report.counts.cues} cues, ${report.counts.tableSteps} steps of the table, ${report.counts.refused} refused.`,
    ...stopped.map((x) => `walk: step ${x.i + 1} (${x.s.do}) ended ${x.s.end} after ${x.s.ticks} ticks.`),
  ];
}
