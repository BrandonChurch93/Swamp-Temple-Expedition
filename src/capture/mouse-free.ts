// The page that does not hold the mouse: what the build for the working address takes in the place of
// ./mouse-held.ts (vite.config.ts, WORKING_MODE; the lead's note n2420 of 7:06 AM MT, Dec 4, 2026). The
// working address is shown inside the hosting's frame, and that frame gives the mouse over to no page; so
// this build asks for nothing, and its scripts do not hold the browser's interface for the asking at all.
// The mouse turns the view while it moves over the page, as it does today in a frame after the refusal.
import type { MouseHold } from './mouse-held.ts';

export const mouseHold: MouseHold = {
  holds: false,
  words: 'The page does not hold the mouse here: it turns the view while it moves over the page',
  isHeld: () => false,
  ask: (_canvas, refused) => refused(),
  onRefused: () => () => undefined,
};
