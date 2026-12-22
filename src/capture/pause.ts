// A pause on the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). One key holds the walk still: the clock
// stops following real time, so no tick runs and nothing happens to the walker, however long it is held. The same
// key lets it go, and the ticks go on from the tick the clock stood at: the time held is not made up. This file
// holds only that rule: it reads no device and no state and draws nothing, so it runs in node as it runs on the
// page (./interface.ts reads the key and hands it the page's clock).

import { keyLine } from './desktop.ts';

/** The key that holds the walk and lets it go, by where it lies on the keyboard (KeyboardEvent.code). */
export const PAUSE_KEY = 'KeyP';

/** What the page tells the visitor while the walk is held. */
export const PAUSED_WORDS = 'The walk is held still. Press P to go on.';

/**
 * The pause's line in the list of keys: a row as the list's own rows are made (./desktop.ts, keyLine), its key
 * as wide as the keys' column, so that what it does begins in the list's second column and not right after the key.
 */
export const PAUSE_LINE = keyLine('P', 'holds the walk still, and lets it go on at the next press');

/** The part of the clock a pause needs (src/core/clock.ts): to stop following real time, and to follow it again. */
export interface HeldClock {
  step(ticks: number): number;
  resume(): void;
}

/** The part of a device a pause needs (./desktop.ts): told while the walk is held, it hears no mouse, so nothing made meanwhile reaches the first tick after. */
export interface HeldDevice {
  held: boolean;
}

export class Pause {
  private holds = false;
  private resumePending = false;

  /** True while the walk is held. */
  get held(): boolean {
    return this.holds;
  }

  /** Only a release by the flat page's key breaks the display interval. */
  pressFlat(code: string, clock: HeldClock, device?: HeldDevice | null): string | null | undefined {
    const words = this.press(code, clock, device);
    if (words === null) this.resumePending = true;
    return words;
  }

  /** A session or a lost display has its own time baseline on return. */
  clearFlatResume(): void {
    this.resumePending = false;
  }

  /** The first callback after release can reach back before the pause. Only the walk drops that interval. */
  flatSeconds(seconds: number): number {
    if (!this.resumePending) return seconds;
    this.resumePending = false;
    return 0;
  }

  /**
   * A key went down. By PAUSE_KEY the walk is held (the clock stops following; the words to tell are answered)
   * or let go (the clock follows again from its tick; null is answered, which takes the words away). Every
   * other key is left alone: undefined. A device handed beside the clock is told whether the walk is held.
   */
  press(code: string, clock: HeldClock, device?: HeldDevice | null): string | null | undefined {
    if (code !== PAUSE_KEY) return undefined;
    this.holds = !this.holds;
    if (device) device.held = this.holds;
    if (this.holds) {
      clock.step(0);
      return PAUSED_WORDS;
    }
    clock.resume();
    return null;
  }
}
