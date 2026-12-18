// The end of the walk on the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The table of the walk has a
// last state, which no act leaves (the seam's `ended`, ./walked.ts). There the page tells the visitor once that
// the walk is over, and one key starts it again from the start; before the end the key does nothing. This file
// holds only that rule: it reads no device and no state and draws nothing, so it runs in node as it runs on the
// page (./interface.ts makes the ticks and reads the key). In a headset's session the same end has words and an
// act of its own (SESSION_ENDED_WORDS, SessionEnding, below); the page's words and its key stand as they stood.
// The session's other words stand here beside them: the line of a rest and the line that names the turn (below).

import { SMOOTH_TURNING_WORDS } from '../copy.ts';
import type { Side } from './hand-side.ts';
import { PAUSED_WORDS } from './pause.ts';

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
