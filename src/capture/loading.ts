// The loading line of the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The world is many files, and
// until they are in the page drew nothing. One sentence stands in index.html itself, so that it is painted before
// any script of the site has run, and the page's start (../main.ts) takes it away when the world is ready or has
// failed. It is a person's page alone: under capture, a take or a probe the start hides it at once, long before a
// frame is made (a frame is read from the canvas, which the line is never part of). This file holds only the
// words and that rule: it reads no device and no state, so it runs in node as it runs on the page.

/** The id of the line's element in index.html. */
export const LOADING_ID = 'loading';

/** What the page says from its first paint until the world is ready. A stand-in sentence; index.html holds the same words. */
export const LOADING_WORDS = 'The swamp is loading: about 170 MB, a minute or more. The walk starts by itself when it is ready.';

/** Whether the line stays for the address the page was opened at (location.search): the plain address and mode=live alone. */
export function loadingShown(search: string): boolean {
  const mode = new URLSearchParams(search).get('mode');
  return mode === null || mode === 'live';
}
