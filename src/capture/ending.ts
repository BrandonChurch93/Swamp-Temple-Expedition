// The end of the walk on the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The table of the walk has a
// last state, which no act leaves (the seam's `ended`, ./walked.ts). There the page tells the visitor once that
// the walk is over, and one key starts it again from the start; before the end the key does nothing. This file
// holds only that rule: it reads no device and no state and draws nothing, so it runs in node as it runs on the
// page (./interface.ts makes the ticks and reads the key).

/** The key that starts the walk again at its end, by where it lies on the keyboard (KeyboardEvent.code). */
export const AGAIN_KEY = 'Enter';

/** What the page tells the visitor once, when the walk has ended. */
export const ENDED_WORDS = `The expedition is over: you are away from the temple. Press ${AGAIN_KEY} to walk it again from the landing.`;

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
