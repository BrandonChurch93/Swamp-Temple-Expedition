// The sound's events of a take (kit/12-SOUND.md, 7. How the world plays sound). The walk writes a cue down as an
// event of a tick: its id in the sound list, who sent it, and where. This file reads that list and nothing else:
// for each cue event its tick, its time (the tick times the length of a tick, both handed in), its cue, its sender,
// its place, and the pose of the walker's head at that tick. It decides nothing of the walk, draws nothing, reads no
// clock and no device, and holds no number of its own: every number is an argument. The same list gives the same
// events, and `textOf` gives them as the same bytes.
//
// An event the sound cannot place is not dropped in silence and not placed by a guess: it is a fault with its
// reason, and the list of the events holds only what has a tick, a place and a head.
import type { Pose, TickEvent, Vec3, WorldState } from '../walk/contract.ts';

/** A tick's event with the tick it happened at, as the walk's own playing keeps it (src/walk/play.ts, TimedEvent). */
export type LoggedEvent = TickEvent & { tick: number };

/** The head of the walker at a tick, in the world's frame, or null where it is not known. */
export type HeadAt = (tick: number) => Pose | null;

/** One cue as the sound takes it up. */
export interface SoundEvent {
  /** Its number among the cue events of the list, from 0, a fault counted too. */
  index: number;
  tick: number;
  /** The tick times the length of a tick. */
  seconds: number;
  /** Its id in the sound list (sound/cues.json). */
  cue: string;
  /** The row or the system that sent it, word for word as the walk wrote it. */
  from: string;
  /** Where it sounds, in the world's frame, in metres. */
  p: Vec3;
  /** The walker's head at that tick, in the world's frame. */
  head: Pose;
}

/** A cue event the sound cannot take up, with the reason. */
export interface SoundFault { index: number; tick: number | null; cue: string; from: string; why: string }

export interface SoundEvents {
  tickSeconds: number;
  /** Every event of the list, of any kind. */
  read: number;
  /** The cue events among them: `events` and `faults` together. */
  cues: number;
  events: SoundEvent[];
  faults: SoundFault[];
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isVec3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length === 3 && v.every(finite);
const isQuat = (v: unknown): v is Pose['q'] => Array.isArray(v) && v.length === 4 && v.every(finite);
const isPose = (v: unknown): v is Pose => typeof v === 'object' && v !== null && isVec3((v as Pose).p) && isQuat((v as Pose).q);

/**
 * The cue events of a list, in the order of the list. `numbers.tickSeconds` is the length of a tick (the world's
 * own, `world.tickSeconds`); `headAt` gives the head at a tick. A cue event with no place, with a tick that is no
 * whole number from 0, with a tick before the one in front of it, or with no head known at its tick is a fault.
 */
export function soundEvents(log: readonly LoggedEvent[], numbers: { tickSeconds: number }, headAt: HeadAt): SoundEvents {
  const { tickSeconds } = numbers;
  if (!finite(tickSeconds) || !(tickSeconds > 0)) throw new Error(`The sound's events: the length of a tick is ${String(tickSeconds)}; it is a number above 0, handed in.`);
  const events: SoundEvent[] = [];
  const faults: SoundFault[] = [];
  let index = 0;
  let before = 0;
  for (const e of log) {
    if (e.kind !== 'cue') continue;
    const at = index;
    index += 1;
    const fault = (why: string): void => { faults.push({ index: at, tick: Number.isInteger(e.tick) ? e.tick : null, cue: String(e.cue), from: String(e.from), why }); };
    if (typeof e.cue !== 'string' || e.cue === '') { fault('it names no cue'); continue; }
    if (typeof e.from !== 'string' || e.from === '') { fault('it names no sender'); continue; }
    if (!Number.isInteger(e.tick) || e.tick < 0) { fault('its tick is no whole number from 0'); continue; }
    if (e.tick < before) { fault(`its tick ${e.tick} stands before the tick ${before} of the cue in front of it`); continue; }
    before = e.tick;
    if (e.p === undefined) { fault('it has no place'); continue; }
    if (!isVec3(e.p)) { fault('its place is not three numbers'); continue; }
    const head = headAt(e.tick);
    if (head === null) { fault('the head is not known at its tick'); continue; }
    if (!isPose(head)) { fault('the head at its tick is not a place of three numbers and a turn of four'); continue; }
    events.push({ index: at, tick: e.tick, seconds: e.tick * tickSeconds, cue: e.cue, from: e.from, p: [e.p[0], e.p[1], e.p[2]], head: { p: [head.p[0], head.p[1], head.p[2]], q: [head.q[0], head.q[1], head.q[2], head.q[3]] } });
  }
  return { tickSeconds, read: log.length, cues: index, events, faults };
}

/** A keeper of the head by tick. `watch` is handed to the performer or to any play that tells each tick's state. */
export interface HeadKeeper {
  /** Called once a tick with the state before, the inputs and the state after: keeps the head of the state after. */
  watch: (was: WorldState, inputs: unknown, state: WorldState) => void;
  headAt: HeadAt;
  /** How many ticks it holds a head for. */
  kept: () => number;
}

/** A keeper that holds the head of every tick it is shown, under that state's own tick. */
export function headKeeper(): HeadKeeper {
  const heads = new Map<number, Pose>();
  return {
    watch: (_was, _inputs, state) => {
      const h = state.walker.head;
      heads.set(state.tick, { p: [h.p[0], h.p[1], h.p[2]], q: [h.q[0], h.q[1], h.q[2], h.q[3]] });
    },
    headAt: (tick) => heads.get(tick) ?? null,
    kept: () => heads.size,
  };
}

/** How many events each cue has, and how many each sender sent, by name in the order of the alphabet. */
export function countsOf(events: readonly SoundEvent[]): { byCue: Record<string, number>; bySender: Record<string, number> } {
  const count = (key: (e: SoundEvent) => string): Record<string, number> => {
    const all = new Map<string, number>();
    for (const e of events) all.set(key(e), (all.get(key(e)) ?? 0) + 1);
    return Object.fromEntries([...all].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  };
  return { byCue: count((e) => e.cue), bySender: count((e) => e.from) };
}

/** The events as text, one a line, the same bytes for the same events: for a file and for a comparison. */
export function textOf(result: SoundEvents): string {
  const rows = result.events.map((e) => JSON.stringify([e.index, e.tick, e.seconds, e.cue, e.from, e.p, e.head.p, e.head.q]));
  const faults = result.faults.map((f) => JSON.stringify(['fault', f.index, f.tick, f.cue, f.from, f.why]));
  return [`sound events 1; tick ${result.tickSeconds} s; ${result.read} events read; ${result.cues} cues; ${result.events.length} taken; ${result.faults.length} faults`, ...rows, ...faults, ''].join('\n');
}
