// The end of the walk on the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The table of the walk has a
// last state, which no act leaves (the seam's `ended`, ./walked.ts). There the page tells the visitor once that
// the walk is over, and one key starts it again from the start; before the end the key does nothing. This file
// also keeps a first ending from the run it is given. It reads no device and draws nothing, on node or on the
// page (./interface.ts makes the ticks and reads the key). In a headset's session the same end has words and an
// act of its own (SESSION_ENDED_WORDS, SessionEnding, below); the page's words and its key stand as they stood.
// The session's other words stand here beside them: the line of a rest and the line that names the turn (below).

import { SMOOTH_TURNING_WORDS } from '../copy.ts';
import type { Side } from './hand-side.ts';
import { PAUSED_WORDS } from './pause.ts';
import { START_PRESET } from './presets.ts';

/** The key that starts the walk again at its end, by where it lies on the keyboard (KeyboardEvent.code). */
export const AGAIN_KEY = 'Enter';

/** What the page tells the visitor once, when the walk has ended. */
export const ENDED_WORDS = `The expedition is over: you are away from the temple. Press ${AGAIN_KEY} to walk it again from the landing.`;

/**
 * The end in a headset's session (the lead's ruling SS-2 of Dec 14, 2026, thing 3), where the page's words are not
 * seen and no key is at hand: the first sentence stands in the world as one more line of words
 * (../core/ending-session.ts) from the tick the walk has ended; while both controllers' triggers are held down the
 * line says the second; held through the whole length, the walk starts again, as AGAIN_KEY starts it on the page.
 */
export const SESSION_ENDED_WORDS = 'The expedition is over. Hold both triggers to walk it again.';
export const SESSION_HOLDING_WORDS = 'Keep holding to walk it again.';

/**
 * The rest in a headset's session (the lead's rulings SS-10 of Dec 14, 2026, point 4, and SS-12, point 7): the
 * other hand's upper face button holds the walk and lets it go on, by the rule of ./pause.ts. While it is held a
 * line of words stands in the world: the first sentence of the page's own words as it stands (PAUSED_WORDS: 'The
 * walk is held still.'), and one sentence of the session's own that names the control which ends the rest, in the
 * manner of the end's words. It names no key of a keyboard. The control is named by the side of the controller it
 * is on, which is the side of the OTHER hand: the words swap with the map for a left-handed walker.
 * PAUSED_WORDS and src/copy.ts stand as they stood.
 */
export const SESSION_RESTING_FIRST = PAUSED_WORDS.slice(0, PAUSED_WORDS.indexOf('.') + 1);
export const sessionRestingWords = (otherSide: Side): string => `${SESSION_RESTING_FIRST} Press the upper button on the ${otherSide} controller to go on.`;

/**
 * The line that names the way of turning in a headset's session, for a time after the main hand's upper face
 * button has changed it (the lead's rulings SS-10 of Dec 14, 2026, point 5, and SS-12, point 8): 'Smooth turning'
 * when the turn becomes smooth, the existing words of the start panel's box (src/copy.ts, SMOOTH_TURNING_WORDS),
 * and 'Snap turning' when it becomes the snap, new words of the session. The start panel's box keeps its words.
 */
export const SESSION_SNAP_TURNING_WORDS = 'Snap turning';
export const sessionTurnWords = (smooth: boolean): string => (smooth ? SMOOTH_TURNING_WORDS : SESSION_SNAP_TURNING_WORDS);
export const SESSION_SETTLE_WORDS = 'Let your view settle before reaching.';

/**
 * The colour the eyes of a session go to at the start-again, red, green and blue of 255: the session's own dark,
 * the same the set-back's sign has (./flash.ts, SESSION_FLASH_COLOUR) and the darkest there is, whatever ground the
 * flat page keeps (the lead's ruling SS-35 of Dec 15, 2026, point 2; held by tests/core/ending-session.test.ts).
 */
export const AGAIN_DARK_COLOUR: readonly [number, number, number] = [0, 0, 0];

type EndingRun = { readonly preset: string; readonly tick: number; readonly inputCount: number; readonly state: unknown } | null;
type FirstEndingRecord = Readonly<{
  endedAt: number;
  restart: 'Enter' | 'triggers' | null;
  acceptedAt: number | null;
  landingAt: 0 | null;
}>;

/** Virtual feet, travel and ownership on one desktop tick. No input or pose history. */
type FirstDeparture = Readonly<{
  tick: number;
  at: 'escape.away';
  feet: readonly [number, number, number] | null;
  boatM: number | null;
  tableHand: boolean | null;
  thingHand: boolean | null;
  pose: boolean | null;
  mainIdol: boolean | null;
  otherIdol: boolean | null;
}>;

// The run's seam is opaque. Copy only plain own values; do not keep a reference to a slot.
function field(value: unknown, key: string): unknown {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? Object.getOwnPropertyDescriptor(value, key)?.value : undefined;
}

function vector(value: unknown, length: number): number[] | null {
  if (!Array.isArray(value) || value.length !== length) return null;
  const out: number[] = [];
  for (let i = 0; i < length; i++) {
    const n: unknown = Object.getOwnPropertyDescriptor(value, i)?.value;
    if (typeof n !== 'number' || !Number.isFinite(n)) return null;
    out.push(n);
  }
  return out;
}

function inHand(place: unknown): boolean | null {
  if (place === 'hand') return true;
  return typeof place === 'string' && ['found', 'rides', 'down', 'lost', 'done'].includes(place) ? false : null;
}

function holdsIdol(palm: unknown): boolean | null {
  const holds = field(palm, 'holds');
  if (holds === null) return false;
  return typeof holds === 'string' && holds.trim() !== '' ? holds === 'idol' : null;
}

function heldIdolPose(thingHand: boolean | null, pose: unknown): boolean | null {
  if (pose === null || thingHand === false) return false;
  if (thingHand === null || !vector(field(pose, 'p'), 3)) return null;
  const q = vector(field(pose, 'q'), 4);
  // A held idol has a unit turn. A broken turn is not evidence of an empty hand.
  return q && Math.abs(Math.hypot(...q) - 1) < 1e-6 ? true : null;
}

function departureAt(state: unknown, tick: number): FirstDeparture | null {
  const walker = field(state, 'walker'), table = field(walker, 'table');
  if (!Number.isSafeInteger(tick) || field(state, 'tick') !== tick || field(state, 'preset') !== START_PRESET ||
      field(table, 'at') !== 'escape.away') return null;
  const slots = field(state, 'slots'), hands = field(slots, 'hands');
  const idol = field(field(hands, 'things'), 'idol'), palms = field(hands, 'hands');
  const thingHand = inHand(field(idol, 'place'));
  const p = vector(field(walker, 'feet'), 3);
  const boatM = field(field(slots, 'escape'), 'boatM');
  // Keep contrary facts and zeroes. Deck margins belong to a later comparison with this build's layout.
  return Object.freeze({
    tick, at: 'escape.away' as const,
    feet: p ? Object.freeze([p[0]!, p[1]!, p[2]!] as const) : null,
    boatM: typeof boatM === 'number' && Number.isFinite(boatM) ? boatM : null,
    tableHand: inHand(field(field(table, 'tools'), 'idol')), thingHand,
    pose: heldIdolPose(thingHand, field(idol, 'pose')),
    mainIdol: holdsIdol(field(palms, 'main')), otherIdol: holdsIdol(field(palms, 'other')),
  });
}

function tableAt(state: unknown): unknown {
  if (!state || typeof state !== 'object' || !('walker' in state)) return null;
  const { walker } = state;
  if (!walker || typeof walker !== 'object' || !('table' in walker)) return null;
  const { table } = walker;
  return table && typeof table === 'object' && 'at' in table ? table.at : null;
}

function freshLanding(run: EndingRun): boolean {
  return run !== null && run.preset === START_PRESET && run.tick === 0 && run.inputCount === 0 &&
    tableAt(run.state) === 'landing.boat';
}

function awayTick(run: EndingRun): number | null {
  return run !== null && run.preset === START_PRESET && Number.isInteger(run.tick) && run.tick > 0 &&
    tableAt(run.state) === 'escape.away' ? run.tick : null;
}

/** The first ordinary ending and restart. A separate desktop observation can survive the same restart. */
export class FirstWalkEnding {
  private sealed: boolean;
  private desktopOnly = true;
  private departure: FirstDeparture | null = null;
  private value: FirstEndingRecord | null = null;

  constructor(run: EndingRun, ordinary: boolean) {
    this.sealed = !ordinary || !freshLanding(run);
  }

  ended(run: EndingRun, liveDesktop = false): void {
    if (this.sealed || this.value) return;
    const endedAt = awayTick(run);
    if (endedAt !== null) this.value = Object.freeze({ endedAt, restart: null, acceptedAt: null, landingAt: null });
    // A restart may be accepted on this very tick. Inspect once, never from a later state or a read.
    if (endedAt === null || !liveDesktop || !this.desktopOnly) return;
    try {
      if (run?.inputCount === 0) this.departure = departureAt(run.state, endedAt);
    } catch {
      // A bad optional slot must not withhold the ending words or interfere with a restart.
      this.departure = null;
    }
  }

  accepted(run: EndingRun, by: 'Enter' | 'triggers'): void {
    if (this.sealed) return;
    const acceptedAt = awayTick(run);
    // The caller has already accepted a restart. A missed end cannot be supplied by a later walk.
    if (!this.value || this.value.restart !== null || acceptedAt === null || acceptedAt < this.value.endedAt) {
      this.exclude();
      return;
    }
    this.value = Object.freeze({ ...this.value, restart: by, acceptedAt });
  }

  landed(run: EndingRun): void {
    if (this.sealed) return;
    // Only the run made by that restart can confirm the return.
    this.sealed = true;
    if (this.value && this.value.restart !== null && freshLanding(run)) {
      this.value = Object.freeze({ ...this.value, landingAt: 0 as const });
    }
  }

  exclude(): void {
    this.sealed = true;
  }

  /** A headset visit or display override rules out a future desktop sample, not the restart note. */
  excludeDeparture(): void {
    this.desktopOnly = false;
  }

  readDeparture(): FirstDeparture | null {
    return this.departure;
  }

  read(): FirstEndingRecord | null {
    return this.value;
  }
}

export class Ending {
  /** True once the words of this end were given: they are given once, not at every tick that follows. */
  private said = false;

  /** After a tick: the words to tell, where the walk has ended at this tick and they were not told yet; null at every other tick. */
  after(ended: boolean): string | null {
    if (!ended) {
      this.said = false;
      return null;
    }
    if (this.said) return null;
    this.said = true;
    return ENDED_WORDS;
  }

  /** A key went down: true where the walk starts again by it, which is at the end and by AGAIN_KEY alone. */
  again(code: string, ended: boolean): boolean {
    if (!ended || code !== AGAIN_KEY) return false;
    this.said = false;
    return true;
  }
}

/**
 * The end in a session, from tick to tick: what the line says, and whether the walk starts again. It reads no
 * device: it is handed, after each tick, whether the walk has ended and whether both triggers are down.
 */
export class SessionEnding {
  /** For how many ticks, without a break, both triggers have been down at the end. */
  private held = 0;
  private readonly holdTicks: number;

  /** `holdTicks`: the length both triggers are held through, in ticks (engine.headsetAgainHoldSeconds at the clock's ticks). */
  constructor(holdTicks: number) {
    if (!Number.isInteger(holdTicks) || holdTicks < 1) throw new Error(`engine.headsetAgainHoldSeconds gives ${String(holdTicks)} ticks: a whole number of ticks, 1 or more.`);
    this.holdTicks = holdTicks;
  }

  /**
   * After a tick. Before the end: no words, nothing starts, and no hold is counted, however long the triggers
   * are down. At the end: the first sentence; while both triggers are down, the second, and the ticks are
   * counted; let go, the count is none again and the first sentence stands. At the tick that makes the length
   * the walk starts again: `again` is true, once, and there are no words.
   */
  after(ended: boolean, bothDown: boolean): { words: string | null; again: boolean } {
    if (!ended) {
      this.held = 0;
      return { words: null, again: false };
    }
    if (!bothDown) {
      this.held = 0;
      return { words: SESSION_ENDED_WORDS, again: false };
    }
    this.held += 1;
    if (this.held < this.holdTicks) return { words: SESSION_HOLDING_WORDS, again: false };
    this.held = 0;
    return { words: null, again: true };
  }
}

/** A new visit can begin before the next tick. No hold or line crosses that boundary. */
export function clearSessionEnding(held: SessionEnding, line: { clear(): void }): null {
  held.after(false, false);
  line.clear();
  return null;
}
