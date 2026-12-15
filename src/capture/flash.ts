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
 * has it (held to that rule by tests/core/flash-session.test.ts). The flat page's alone: a session's own picture
 * is covered with SESSION_FLASH_COLOUR, below.
 */
export const FLASH_COLOUR: readonly [number, number, number] = [255, 255, 255];

/**
 * The colour of the set-back's sign in a headset's session, red, green and blue of 255: the page's own dark, as the
 * rule of `html, body` in index.html has it (held to that rule by tests/core/flash-dark.test.ts). The lead's ruling
 * SS-12 of Dec 14, 2026, point 10: in a session the sign is a dip to the dark and never the flat page's white. The
 * cover is mixed over what stands in each eye by its strength, so with this colour every part of every pixel can
 * only fall or stay: a dimming and never a brightening. Where the walk lays a flash for a set-back
 * (`walker.flashTicks` at its whole count at that tick), the cover is whole at the frame that first shows the new
 * place. Where the walk sets him back and lays none, the eyes move to the new place with no dip at all: the sign
 * reads the walk's count and nothing else, so the walk's own floor between two flashes is the session's too
 * (inside the 2 s of the last flash's beginning the walk lays none: the walk's number, src/walk/, none of this
 * file's; the lead's ruling SS-17 of Dec 14, 2026, point 6).
 * ./interface.ts hands it to the drawer with the strength; ../core/session-flash.ts lays it. How it feels in a
 * real headset is UNKNOWN.
 */
export const SESSION_FLASH_COLOUR: readonly [number, number, number] = [0, 0, 0];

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
