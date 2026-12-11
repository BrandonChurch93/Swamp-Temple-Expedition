// A person's limits laid on the performer's whole take (the deputy's note n3788 of Dec 10, 2026, 5:44 PM MT, point 1).
// The performer's hands are driven by code to the exact points of the reaches, and his head as low as the way asks.
// A person has a body: an arm of one length, hands that do not go under the floor he stands on, a head he lowers
// only so far. Here the inputs of the take are held to such limits, tick by tick, and played again through the
// walk's own playing (src/walk/play.ts, playList). What comes of it is named, not judged: the first act of the
// take's own acts that no longer comes, and where he stood then. Node only: nothing here draws.
//
// Every limit is a NECESSARY one: it lets through all a person of these measures could do and some more (the reach
// is counted from the point between the shoulders, whichever way his body is turned). So an act named here as lost
// is lost to such a person for certain as the take does it; an act that still comes is not proven easy.
import type { HandName, TickInputs, Vec3, World } from '../walk/contract.ts';
import { INPUT_LIST_FORMAT, type InputList } from '../walk/inputs.ts';
import { playList, type Played } from '../walk/play.ts';

/** The limits of one row. `null` leaves that limit out. All in metres, in the rig's frame (the floor he stands on at 0). */
export interface PersonLimits {
  /** The head is never lower over the rig's floor than this. */
  headLeastM: number | null;
  /** A hand is never lower over the rig's floor than this. */
  handLeastM: number | null;
  /** A hand is never farther than this from the point between the shoulders (`neckBelowEyesM` under the eyes). */
  reachMostM: number | null;
  neckBelowEyesM: number;
}

/** The numbers of a person, each from the config, with the key it is read from. */
export interface PersonNumbers {
  /** walk.eyeHeightM: the eyes of a walker who stands. */
  eyeHeightM: number;
  /** engine.desktopLoweredHeadM: the head of a person at a desktop while the key that lowers it is held (a crouch). */
  loweredHeadM: number;
  /** performer.build.duckM: how far the performer lowers his head where the way asks him to duck. */
  duckM: number;
  /** units.logrun.build.armStepLengths x walk.stepLengthM: an arm from the shoulder to the hand. */
  armM: number;
  /** hands.build.arm.shoulderToSideM, shoulderBehindM, shoulderBelowEyesM: where a shoulder is from the eyes. */
  shoulderToSideM: number;
  shoulderBehindM: number;
  shoulderBelowEyesM: number;
  /** The farthest a hand of such an arm is from the point between the shoulders: the arm and the shoulder's own offset from that point. */
  reachMostM: number;
}

const numberAt = (config: unknown, path: string): number => {
  let at: unknown = config;
  for (const key of path.split('.')) at = (at as Record<string, unknown> | undefined)?.[key];
  if (typeof at !== 'number' || !Number.isFinite(at)) throw new Error(`A person's limits: config/showcase.json has no number at ${path}.`);
  return at;
};

export function personNumbers(world: Pick<World, 'sources'>): PersonNumbers {
  const config = world.sources.config;
  const armM = numberAt(config, 'units.logrun.build.armStepLengths') * numberAt(config, 'walk.stepLengthM');
  const shoulderToSideM = numberAt(config, 'hands.build.arm.shoulderToSideM');
  const shoulderBehindM = numberAt(config, 'hands.build.arm.shoulderBehindM');
  return {
    eyeHeightM: numberAt(config, 'walk.eyeHeightM'),
    loweredHeadM: numberAt(config, 'engine.desktopLoweredHeadM'),
    duckM: numberAt(config, 'performer.build.duckM'),
    armM, shoulderToSideM, shoulderBehindM,
    shoulderBelowEyesM: numberAt(config, 'hands.build.arm.shoulderBelowEyesM'),
    reachMostM: armM + Math.hypot(shoulderToSideM, shoulderBehindM),
  };
}

const HAND_NAMES: readonly HandName[] = ['main', 'other'];

/** The inputs of one tick held to the limits: the head first, then each hand to the floor, then to the reach from the (limited) head. */
export function limited(inputs: TickInputs, limits: PersonLimits): TickInputs {
  let head = inputs.head;
  if (limits.headLeastM !== null && head.p[1] < limits.headLeastM) head = { ...head, p: [head.p[0], limits.headLeastM, head.p[2]] };
  const neck: Vec3 = [head.p[0], head.p[1] - limits.neckBelowEyesM, head.p[2]];
  const hands = { ...inputs.hands };
  for (const name of HAND_NAMES) {
    let p: Vec3 = hands[name].p;
    if (limits.handLeastM !== null && p[1] < limits.handLeastM) p = [p[0], limits.handLeastM, p[2]];
    if (limits.reachMostM !== null) {
      const d: Vec3 = [p[0] - neck[0], p[1] - neck[1], p[2] - neck[2]];
      const far = Math.hypot(d[0], d[1], d[2]);
      if (far > limits.reachMostM) {
        const k = limits.reachMostM / far;
        p = [neck[0] + d[0] * k, neck[1] + d[1] * k, neck[2] + d[2] * k];
        // Drawn in toward the shoulders, a hand that was at the floor may not go under it.
        if (limits.handLeastM !== null && p[1] < limits.handLeastM) p = [p[0], limits.handLeastM, p[2]];
      }
    }
    if (p !== hands[name].p) hands[name] = { ...hands[name], p };
  }
  return head === inputs.head && hands.main === inputs.hands.main && hands.other === inputs.hands.other ? inputs : { ...inputs, head, hands };
}

/** An act of the table as a play came past it: its row and the tick. */
export interface ActAt { act: string; tick: number }

export const actsOf = (played: Pick<Played, 'events'>): ActAt[] =>
  played.events.flatMap((e) => (e.kind === 'table' && typeof e.act === 'string' ? [{ act: e.act, tick: e.tick }] : []));

/** The state of the table he stood in at a tick. */
export const stoodAt = (played: Pick<Played, 'stood'>, tick: number): string => {
  let at = played.stood[0]?.at ?? '';
  for (const row of played.stood) { if (row.tick > tick) break; at = row.at; }
  return at;
};

export interface PersonResult {
  /** The ticks at which a limit moved the head or a hand, of the ticks that were held to the limits. */
  changedTicks: number;
  /** How many of the take's acts came, in the take's own order, before the first that did not. */
  came: number;
  of: number;
  /** The first act of the take that did not come in its turn: its row, the tick the take has it at, the state the take stood in then; null where every act came. */
  lost: { act: string; tick: number; stoodIn: string; before: ActAt | null } | null;
  /** Where the limited play stood at its end, its set-backs and the asks the walk refused. */
  endedIn: string;
  setBacks: number;
  /** The first set-back of the play: the obstacle's row, what asked for it, its tick in this play and the state he stood in. */
  firstSetBack: { id: string; by: string; tick: number; stoodIn: string } | null;
  refused: number;
  played: Played;
}

export type Take = { preset: string; seed: number; inputs: readonly TickInputs[]; acts: readonly ActAt[]; stood: Played['stood'] };

/** Plays a list of inputs made from the take's and names the first of the take's acts that does not come in its turn. */
function playAgain(world: World, take: Take, inputs: TickInputs[], changedTicks: number, what: string): PersonResult {
  const list: InputList = { format: INPUT_LIST_FORMAT, what, preset: take.preset, seed: take.seed, steps: [{ do: 'ticks', inputs }] };
  const played = playList(world, list);
  const got = actsOf(played);
  let came = 0;
  while (came < take.acts.length && came < got.length && got[came].act === take.acts[came].act) came++;
  const first = came < take.acts.length ? take.acts[came] : null;
  const setBack = played.events.find((e) => e.kind === 'setBack');
  return {
    changedTicks, came, of: take.acts.length,
    lost: first ? { act: first.act, tick: first.tick, stoodIn: stoodAt(take, first.tick), before: came > 0 ? take.acts[came - 1] : null } : null,
    endedIn: played.state.walker.table.at,
    setBacks: played.events.filter((e) => e.kind === 'setBack').length,
    firstSetBack: setBack && setBack.kind === 'setBack' ? { id: setBack.id, by: setBack.by, tick: setBack.tick, stoodIn: stoodAt(played, setBack.tick) } : null,
    refused: played.events.filter((e) => e.kind === 'refused').length,
    played,
  };
}

/**
 * Plays the take's inputs again with the limits laid on every tick but those of `free` (spans of ticks, both ends
 * in), and names the first of the take's acts that does not come in its turn.
 */
export function playAsPerson(world: World, take: Take, limits: PersonLimits, free: readonly [number, number][] = []): PersonResult {
  let changedTicks = 0;
  const inputs = take.inputs.map((row, tick) => {
    if (free.some(([from, to]) => tick >= from && tick <= to)) return row;
    const held = limited(row, limits);
    if (held !== row) changedTicks++;
    return held;
  });
  return playAgain(world, take, inputs, changedTicks, 'The whole take, held to the limits of a person.');
}

/**
 * Every act the limits take, as far as `rounds` plays find them: each play frees the ticks from the act before the
 * lost one up to the lost one (so that the take's own motion brings it), and looks for the next. Where an act is
 * still lost with its own ticks free, the span is widened back by `widenTicks` once; lost again, the search ends
 * there and says so.
 */
export function everyLost(world: World, take: Take, limits: PersonLimits, rounds: number, widenTicks: number): { lost: NonNullable<PersonResult['lost']>[]; ended: 'every act came' | 'the rounds ran out' | 'an act stays lost with its own ticks free'; last: PersonResult } {
  const free: [number, number][] = [];
  const lost: NonNullable<PersonResult['lost']>[] = [];
  let last = playAsPerson(world, take, limits, free);
  for (let round = 0; round < rounds; round++) {
    if (last.lost === null) return { lost, ended: 'every act came', last };
    const again = lost.length > 0 && lost[lost.length - 1].act === last.lost.act && lost[lost.length - 1].tick === last.lost.tick;
    const from = (last.lost.before?.tick ?? -1) + 1;
    if (again) {
      const span = free[free.length - 1];
      if (span[0] < from) return { lost, ended: 'an act stays lost with its own ticks free', last };
      span[0] = Math.max(0, from - widenTicks);
    } else {
      lost.push(last.lost);
      free.push([from, last.lost.tick]);
    }
    last = playAsPerson(world, take, limits, free);
  }
  return { lost, ended: last.lost === null ? 'every act came' : 'the rounds ran out', last };
}
