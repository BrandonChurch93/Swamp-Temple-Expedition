// Why no headset session can start at this address, as far as the page itself can read it (the lead's words
// SP-8 and SP-28 of Dec 14, 2026). The first view tells three cases apart:
//   (a) the browser has no headset interface at all, or it answers no: the page is a computer's or a phone's,
//       as it was;
//   (b) the browser has the interface, and this page is not allowed to use it: the page's policy forbids the
//       feature a session needs (./host.ts, readHost), or the browser refuses the question itself. The first
//       view then says so in one sentence (./first-view.ts, notAllowedWords); where the page stands inside
//       another page, with a link to its own address;
//   (c) the page is allowed and the browser answers yes: Begin asks the session, as it did.
// What the text of WebXR says of the refusal (W3C, WebXR Device API, isSessionSupported, step 3, read Dec 14,
// 2026): where the mode is an immersive one and the document is not allowed the feature "xr-spatial-tracking",
// the question is not answered with no: its promise is rejected with a SecurityError.
//
// Pure: the browser's interface, the page's policy and the page's address are handed in. Nothing is started
// here and no session is asked for.

/** The part of the browser's headset interface (navigator.xr) that is asked here. */
export interface XrAsked {
  isSessionSupported?: (mode: string) => Promise<unknown>;
}

/**
 * What the browser says of a headset session at this page:
 *   none: it has no headset interface (a);
 *   no: it has one and answers no (a);
 *   forbidden: it has one, and the page's policy forbids the feature a session needs; it was not asked (b);
 *   refused: it has one, and it refused the question (b);
 *   yes: it offers a session (c).
 */
export type SessionAnswer = 'none' | 'no' | 'forbidden' | 'refused' | 'yes';

/**
 * Asks, and starts nothing. `allowed` is what the page's policy says of the feature (./host.ts, readHost):
 * where it is false the browser is not asked, because asking there makes it write an error into the console
 * (tests/core/headset-quiet.test.ts), and the answer is known. Where it is true, or could not be read (null),
 * the browser is asked; a question it refuses, by whatever name, is told apart from the answer no.
 */
export async function sessionAnswer(allowed: boolean | null, xr: XrAsked | null | undefined, mode: string): Promise<SessionAnswer> {
  if (!xr || typeof xr.isSessionSupported !== 'function') return 'none';
  if (allowed === false) return 'forbidden';
  try {
    return (await xr.isSessionSupported(mode)) === true ? 'yes' : 'no';
  } catch {
    return 'refused';
  }
}

/** Case (b): the browser has the interface, and this page may not use it. */
export function notAllowedHere(answer: SessionAnswer): answer is 'forbidden' | 'refused' {
  return answer === 'forbidden' || answer === 'refused';
}

/**
 * The page's own address as a link can hold it, or null where it has none that opens by itself.
 *
 * What a page inside a frame can know of its own address: all of it. `location.href` is the address of the
 * frame's own document, whole, with its search and its hash; the browser hides from it only the address of the
 * page around it. So the link holds this page's address as it stands. A document that was written into its
 * frame and has no address of the web (about:srcdoc, about:blank, blob:, data:) gets no link: there is nothing
 * to open. Whether the address answers the same when it is opened by itself is not known to the page.
 */
export function ownAddress(href: string): string | null {
  return /^https?:\/\/[^/\s]/i.test(href) && !/\s/.test(href) ? href : null;
}
