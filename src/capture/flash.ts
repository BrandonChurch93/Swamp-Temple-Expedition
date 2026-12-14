// The set-back's sign on the visitor's page (kit/02-SUBJECT.md, How danger works: the picture flashes and the
// walker is set back; one short flash of the whole picture, never a strobe). A set-back lays the ticks of
// danger.flashSeconds into the state (`walker.flashTicks`, src/walk/) and the walk counts them down by one a tick.
// This file reads that count and nothing else: how strong the flash stands, and what the page is handed. It reads
// no device and draws nothing, so it runs in node as it runs on the page (./walked.ts says the strength of a
// state, ./interface.ts hands it to the page at each tick).

/**
 * How strong the flash stands: the share of its ticks that are still to come, from 1 (the tick of the set-back)
 * down to 0 (none). It only falls while the walk counts down, so a set-back is one flash. No count, no flash.
 */
export function flashStrength(flashTicks: number, wholeTicks: number): number {
  if (!(flashTicks > 0) || !(wholeTicks > 0)) return 0;
  return Math.min(1, flashTicks / wholeTicks);
}

/**
 * The colour of the cover, red, green and blue of 255: the flat page's own, as the rule of `#flash` in index.html
 * has it (held to that rule by tests/core/flash-session.test.ts). A session's own picture is covered with the same
 * (./interface.ts hands it to the drawer with the strength; ../core/session-flash.ts lays it).
 */
export const FLASH_COLOUR: readonly [number, number, number] = [255, 255, 255];

export class Flash {
  /** The strength the page was handed last; none before the first. */
  private shown = 0;

  /** After a tick: the strength to hand the page, where it is another than it was handed last; null where it stands as it stood. */
  after(strength: number): number | null {
    if (strength === this.shown) return null;
    this.shown = strength;
    return strength;
  }
}
