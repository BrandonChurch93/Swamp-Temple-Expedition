// What may lie over the canvas, and when: the one written table (the lead's words SP-9 of Dec 14, 2026, points 6
// to 8). The walk is an adventure walk through a world, like a ride: the page lays no board of a game over it.
// Two checks read this table and nothing else for what is allowed: tests/core/over-canvas.test.ts, by reading the
// tree's text, and tests/core/over-canvas-page.test.mjs, on a page of the light site. A new element over the
// canvas is red in both until it has a row here, with its states.
//
// The states a page can be in:
export const STATES: Record<string, string> = {
  first: 'a plain address before the press of Begin: the first view stands',
  walk: 'a plain address after the press: a flat live walk',
  review: 'a review address, one that holds a word of the page, and is no capture',
  capture: 'a capture address, as the film and still tools open it (mode=capture)',
  session: 'the flat window while a session in a headset runs',
};

// What a row may say of a state:
//   MAY    it may show there (it need not: a hint is owed or not, a fault falls or not).
//   UNDER  it may have a box there only under the first view, which covers the window, and inert: not to be
//          seen, pressed or met by Tab (src/capture/first-view.ts, UNDER_FIRST_VIEW).
//   NEVER  it does not show there.
export const MAY = 'may';
export const UNDER = 'under the first view';
export const NEVER = 'never';

// The elements of the page beside the stage and its canvas, in the order they stand in index.html. "Shows": it has
// a box, is visible and has a strength above nothing (the flash has a box always and shows by its strength alone).
export const OVER_CANVAS: Record<string, Record<string, string>> = {
  // The plan's own set-back sign (kit/02-SUBJECT.md): wherever a walk runs, at a flat live walk and on the flat
  // window of a session (SP-9 point 6).
  flash: { first: NEVER, walk: MAY, review: MAY, capture: NEVER, session: MAY },
  // A fault's words, a refused press, the ending's words: wherever one falls.
  notice: { first: MAY, walk: MAY, review: MAY, capture: MAY, session: MAY },
  // The list of keys. KNOWN below names its one case at a capture address.
  keys: { first: UNDER, walk: MAY, review: MAY, capture: NEVER, session: MAY },
  // Paging guide for the eligible, visible live desktop list only while its lines overflow.
  keyGuide: { first: NEVER, walk: MAY, review: MAY, capture: NEVER, session: NEVER },
  // The line of the next owed act, beside the list of keys.
  hint: { first: NEVER, walk: MAY, review: MAY, capture: NEVER, session: MAY },
  // The old button of a headset and its box, where a session is offered.
  startPanel: { first: UNDER, walk: MAY, review: MAY, capture: NEVER, session: MAY },
  // Review tools: at a review address alone, never at a plain one (SP-9 point 6).
  stats: { first: NEVER, walk: NEVER, review: MAY, capture: NEVER, session: NEVER },
  probe: { first: NEVER, walk: NEVER, review: MAY, capture: NEVER, session: NEVER },
  // The visitor's first view: before the press, at a plain address alone.
  firstView: { first: MAY, walk: NEVER, review: NEVER, capture: NEVER, session: NEVER },
  // The loading line and its count: they count with the first view (SP-9 point 6); a review address that walks
  // shows the line too until its world is in.
  loading: { first: MAY, walk: NEVER, review: MAY, capture: NEVER, session: NEVER },
  loadingFiles: { first: MAY, walk: NEVER, review: MAY, capture: NEVER, session: NEVER },
};

// The cover is no element: a rule of the style on the stage (#stage.covered::after). It lies over the canvas
// until the press at a plain address, and until the world is in at a review address.
export const COVER = { on: 'stage', className: 'covered', states: { first: MAY, walk: NEVER, review: MAY, capture: NEVER, session: NEVER } };

// Known cases, named and not mended (SP-9 point 7): at a capture address with device=desktop the key H shows the
// list of keys on the page. No tool presses a key, and a capture takes the canvas's own pixels, never a picture
// of the page, so the list is in no frame and in no still.
export const KNOWN = { captureKeyH: { state: 'capture', id: 'keys', address: { device: 'desktop' }, key: 'h' } };

// Words of a game's board that the page never says, as whole words in any case: in its body, in src/copy.ts, in
// the lines of the hint, the ending's words and the list of keys.
export const NEVER_SAID: string[] = ['health', 'score', 'lives', 'points', 'game over'];
