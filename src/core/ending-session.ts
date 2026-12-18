// The end of the walk in a headset's session (the lead's ruling SS-2 of Dec 14, 2026, thing 3). On the flat page
// the end is told by the page's own words and one key starts the walk again (src/capture/ending.ts); neither is
// seen or reached in a session. There the end is one more line of words in the world (./draw.ts, Words), the kind
// the line of the next owed act is (./hint-session.ts), drawn by the drawer that draws those. This file holds
// where that line stands, and nothing else: it reads no clock and no device, writes no state and draws nothing,
// so it runs in node as it runs on the page (src/capture/interface.ts makes the ticks and hands the head in).
//
// Where it stands (3f): before the walker's HEAD, the way the head is turned, laid level, at the tick the line
// first shows; as far as the world's words are read from (messages.readDistanceM), at the height the line of the
// next owed act has in a session (./hint-session.ts, sessionWordsHeightM), its letters as tall as the world's
// words. It then stays where it stands: it does not follow the head. It is laid anew before the head once the head
// has been turned more than engine.headsetEndingAwayDegrees away from it, in plan, through
// engine.headsetEndingAwaySeconds without a break: so a walker who has turned his own body at the end still finds
// it. Nothing is fixed to the eyes. How it reads in a real headset is UNKNOWN.
//
// Where it stays: on the floor that carries the walker. At the walk's end that floor moves (the performer's whole
// take, measured Dec 14, 2026: from the tick the walk has ended the boat carries the rig on for about 1,020 ticks,
// some 20 m, and turns it some 20 degrees, and then stands). A line that stood still in the world would be left
// behind at the first tick. So the line keeps its place against the walker's rig, as the line of the next owed act
// does: while the rig stands, that is one place in the world, to the last bit; while the rig is carried or turned,
// the line is carried and turned with it.
import type { Pose, Vec3, Words } from './draw.ts';
import { hintWordsAt, unitOfState, type HintWordsNumbers } from './hint-session.ts';

/** The id of the line among the words the drawer draws: no message of the config has it. */
export const ENDING_WORDS_ID = 'ending';

/** Why the line shows, for the `messages` view. */
export const ENDING_WORDS_WHY = "the walk's end, said in a session";

/** The two numbers the line is laid anew by. */
export interface EndingLineNumbers {
  /** engine.headsetEndingAwayDegrees. */
  awayDegrees: number;
  /** engine.headsetEndingAwaySeconds, in whole ticks (ticksOfSeconds). */
  awayTicks: number;
}

/** A length of the config in seconds as whole ticks, the nearest; never less than none. */
export function ticksOfSeconds(seconds: number, tickHz: number): number {
  return seconds > 0 && tickHz > 0 ? Math.round(seconds * tickHz) : 0;
}

/** The way a pose looks, (0, 0, -1) turned by its turn, laid level and of length 1; null where it looks straight up or down. */
export function levelAheadOf(q: Pose['q']): [x: number, z: number] | null {
  const [x, y, z, w] = q;
  const ahead: [number, number] = [-2 * (x * z + w * y), -(1 - 2 * (x * x + y * y))];
  const long = Math.hypot(ahead[0], ahead[1]);
  return long > 1e-6 ? [ahead[0] / long, ahead[1] / long] : null;
}

/**
 * How far, in degrees and in plan, a head is turned away from a place: 0 where it looks straight at it, 180 where
 * the place lies behind it. Null where it cannot be said: the head looks straight up or down, or stands over the place.
 */
export function turnedAwayDegrees(head: Pose, place: Vec3): number | null {
  const ahead = levelAheadOf(head.q);
  const to: [number, number] = [place[0] - head.p[0], place[2] - head.p[2]];
  const far = Math.hypot(to[0], to[1]);
  if (ahead === null || !(far > 1e-6)) return null;
  const cos = Math.max(-1, Math.min(1, (ahead[0] * to[0] + ahead[1] * to[1]) / far));
  return (Math.acos(cos) * 180) / Math.PI;
}

/**
 * Where a state of the world has the walker's head, in the world's frame, and the floor his rig stands his eyes on
 * (src/walk/types.ts, Walker: `head`, `rig`, lower by `sunkM` under a low roof, as the picture's rig is); null
 * where the state has none. Read by its shape, as tableAtOf of ./hint-session.ts reads the table's state.
 */
export function standingOf(state: unknown): { head: Pose; floorY: number; rig: RigPlace } | null {
  const walker = (state as { walker?: { head?: { p?: unknown; q?: unknown }; rig?: { p?: unknown; yawDeg?: unknown }; sunkM?: unknown } } | null)?.walker;
  const [p, q, rig, yawDeg] = [walker?.head?.p, walker?.head?.q, walker?.rig?.p, walker?.rig?.yawDeg];
  const numbers = (list: unknown, n: number): list is number[] => Array.isArray(list) && list.length === n && list.every((v) => typeof v === 'number' && Number.isFinite(v));
  if (!numbers(p, 3) || !numbers(q, 4) || !numbers(rig, 3) || typeof yawDeg !== 'number' || !Number.isFinite(yawDeg)) return null;
  const sunk = typeof walker?.sunkM === 'number' && Number.isFinite(walker.sunkM) ? walker.sunkM : 0;
  return { head: { p: [p[0], p[1], p[2]], q: [q[0], q[1], q[2], q[3]] }, floorY: rig[1] - sunk, rig: { p: [rig[0], rig[1], rig[2]], yawDeg } };
}

/** Where the walker's rig stands and how it is turned about the upright, in degrees, as the walk's state has it (src/walk/types.ts, Walker: `rig`). */
export interface RigPlace {
  p: Vec3;
  yawDeg: number;
}

/** A rig that stands at the world's own middle, unturned: the floor of a caller that names none. */
export const STILL_RIG: RigPlace = { p: [0, 0, 0], yawDeg: 0 };

/** A place of the rig's own frame, in the world: turned by the rig's turn about the upright and moved to the rig's place (src/walk/geometry.ts, turned). */
export function onRig(rig: RigPlace, at: Vec3): Vec3 {
  const [c, s] = [Math.cos((rig.yawDeg * Math.PI) / 180), Math.sin((rig.yawDeg * Math.PI) / 180)];
  return [rig.p[0] + at[0] * c + at[2] * s, rig.p[1] + at[1], rig.p[2] - at[0] * s + at[2] * c];
}

/** A place of the world, in the rig's own frame: what onRig undoes. */
export function inRig(rig: RigPlace, at: Vec3): Vec3 {
  const [c, s] = [Math.cos((rig.yawDeg * Math.PI) / 180), Math.sin((rig.yawDeg * Math.PI) / 180)];
  const [x, z] = [at[0] - rig.p[0], at[2] - rig.p[2]];
  return [x * c - z * s, at[1] - rig.p[1], x * s + z * c];
}

/**
 * A pose of the rig's own frame, in the world: its place by onRig, its turn the rig's turn about the upright and
 * then its own. A head as a device has it over the floor of a session is laid into the world so.
 */
export function poseOnRig(rig: RigPlace, pose: Pose): Pose {
  const half = (rig.yawDeg * Math.PI) / 360;
  const [s, c] = [Math.sin(half), Math.cos(half)];
  const [x, y, z, w] = pose.q;
  // The turn about the upright, (0, s, 0, c), times the pose's own.
  return { p: onRig(rig, pose.p), q: [c * x + s * z, c * y + s * w, c * z - s * x, c * w - s * y] };
}

/** Where a line stands that is laid before a head now: by the rule of the line of the next owed act (hintWordsAt), from the head's place in plan over the floor, the way the head looks. */
export function beforeHead(head: Pose, floorY: number, numbers: HintWordsNumbers): Vec3 {
  return hintWordsAt({ p: [head.p[0], floorY, head.p[2]], q: head.q }, numbers);
}

/** The place of the ending's line from tick to tick, on the floor that carries the walker. One of it stands behind a page; it reads what it is handed and nothing else. */
export class EndingLine {
  /** Where the line was laid, in the world, and the rig as it stood at that tick; null while the line does not show. */
  private at: Vec3 | null = null;
  private laidOn: RigPlace = STILL_RIG;
  /** The line's place in the frame of the rig it was laid on: what the floor carries. */
  private held: Vec3 = [0, 0, 0];
  /** For how many ticks, without a break, the head has been turned further away than the angle. */
  private away = 0;
  private readonly n: EndingLineNumbers;

  constructor(numbers: EndingLineNumbers) {
    if (!(numbers.awayDegrees > 0) || !(numbers.awayDegrees <= 180)) throw new Error(`engine.headsetEndingAwayDegrees is ${String(numbers.awayDegrees)}: an angle over 0, to 180.`);
    if (!Number.isInteger(numbers.awayTicks) || numbers.awayTicks < 1) throw new Error(`engine.headsetEndingAwaySeconds gives ${String(numbers.awayTicks)} ticks: a whole number of ticks, 1 or more.`);
    this.n = numbers;
  }

  /** Where the line was laid, in the world; null while it does not show. While the rig stands as it stood then, that is where it stands. */
  get place(): Vec3 | null {
    return this.at;
  }

  /** Where the line stands in the world on a rig: where it was laid while the rig stands as it stood then, to the last bit; carried and turned with the rig where the rig was. */
  private on(rig: RigPlace): Vec3 {
    const was = this.laidOn;
    if (rig.yawDeg === was.yawDeg && rig.p[0] === was.p[0] && rig.p[1] === was.p[1] && rig.p[2] === was.p[2]) return this.at!;
    return onRig(rig, this.held);
  }

  /**
   * After a tick at which the line shows. `head` is the walker's head in the world's frame at this tick, `floorY`
   * the floor his rig stands on; `numbers.eyeHeightM` is the height over that floor a line laid at this tick has.
   * `rig` is the walker's rig at this tick, which the floor carries; left out, a floor that stands still.
   * At the first such tick the line is laid before the head; after that it stands on the rig, and is laid anew
   * before the head at the tick that makes awayTicks ticks, without a break, of a head turned more than
   * awayDegrees away from it. A head whose turn cannot be said (turnedAwayDegrees: null) counts as not turned away.
   * Answers the place in the world at this tick, and whether this tick laid it.
   */
  after(head: Pose, floorY: number, numbers: HintWordsNumbers, rig: RigPlace = STILL_RIG): { at: Vec3; laid: boolean } {
    if (this.at !== null) {
      const now = this.on(rig);
      const turned = turnedAwayDegrees(head, now);
      this.away = turned !== null && turned > this.n.awayDegrees ? this.away + 1 : 0;
      if (this.away < this.n.awayTicks) return { at: now, laid: false };
    }
    this.at = beforeHead(head, floorY, numbers);
    this.laidOn = { p: [rig.p[0], rig.p[1], rig.p[2]], yawDeg: rig.yawDeg };
    this.held = inRig(rig, this.at);
    this.away = 0;
    return { at: this.at, laid: true };
  }

  /** The line shows no more: the next tick it shows at lays it anew. */
  clear(): void {
    this.at = null;
    this.away = 0;
  }
}

/**
 * The ending's sentence as a line of words in the world, or null where there is none. `at` is the state of the
 * table the walker stands in (tableAtOf of ./hint-session.ts): the line is of that state's unit.
 */
export function endingWordsOf(text: string | null, at: string | null, place: Vec3 | null, letterHeightM: number): Words | null {
  if (text === null || text === '' || at === null || place === null) return null;
  return { is: 'words', id: ENDING_WORDS_ID, unit: unitOfState(at), text, at: place, letterHeightM, why: ENDING_WORDS_WHY };
}

/**
 * The lines of a session's buttons (the lead's rulings SS-10 and SS-12 of Dec 14, 2026): the line of a rest, which
 * stands while the walk is held, and the line that names the way of turning, which stands for a time after it was
 * changed. The returning wearer's lift cue follows both. Each is laid before the head as the end's line is. The ids are
 * theirs among the words the drawer draws: no message of the config has them.
 */
export const SESSION_SAYS = {
  rest: { id: 'rest', why: 'the walk is held still, said in a session' },
  turn: { id: 'turn', why: 'the way of turning was changed, said in a session' },
  settle: { id: 'settle', why: 'the returning wearer is waiting for the view to settle' },
} as const;
export type SessionSaysKind = keyof typeof SESSION_SAYS;

/** A line of a session's button as a line of words in the world, or null where there is none. `at` is the state of the table the walker stands in: the line is of that state's unit. */
export function sessionSaysOf(kind: SessionSaysKind, text: string | null, at: string | null, place: Vec3 | null, letterHeightM: number): Words | null {
  if (text === null || text === '' || at === null || place === null) return null;
  return { is: 'words', id: SESSION_SAYS[kind].id, unit: unitOfState(at), text, at: place, letterHeightM, why: SESSION_SAYS[kind].why };
}

/** The name of the pass among the passes a frame of a session says it ran: there only in a frame the dark of a start-again was laid in. */
export const SESSION_PASS_DARK = 'dark';

/**
 * How dark the eyes of a session stand after the walk was started again in it (3h): whole at the tick of the
 * start-again, and less by an even share at each tick after it, to none after `wholeTicks` ticks
 * (engine.headsetAgainDarkSeconds). `ticksLeft` is how many of those ticks are still to come. No count, no dark.
 */
export function againDarkStrength(ticksLeft: number, wholeTicks: number): number {
  if (!(ticksLeft > 0) || !(wholeTicks > 0)) return 0;
  return Math.min(1, ticksLeft / wholeTicks);
}
