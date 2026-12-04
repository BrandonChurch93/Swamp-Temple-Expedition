// The door of the tools that draw the built page (`still`, `seq`, `determinism`, `budget`): the site in dist/ is
// drawn only where it was built from the tree's head (the lead's note n2450 of Dec 4, 2026, 11:31 AM MT, point 3).
// A tool that draws dist/ draws the code of the commit the site was built from, whatever the tree holds now: a
// picture, a run of frames or a count made that way is of an older world and says so nowhere. The page names the
// commit it was built from (window.showcase.info().hashes.commit, written by the build); git names the head.
// Where the two are not the same the tool closes the page, draws nothing and names both.
//
// The head is read once for a tool's run, at its first page: a commit made under a long run does not stop it.
// Nothing here reaches a pixel.
import { readCommit } from './record.mjs';

/** The tools that take this door, by the names of their commands. */
export const TOOLS_OF_HEAD = ['still', 'seq', 'determinism', 'budget'];

/** A commit as a word, or null where none is named. */
function commitOf(value) {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/** The refusal of a site that is not of the head. Its message names the two commits, whole. */
export class SiteNotOfHead extends Error {
  constructor(message, { built, head }) {
    super(message);
    this.name = 'SiteNotOfHead';
    this.built = built;
    this.head = head;
  }
}

/**
 * Null where the site was built from the tree's head; else the words of the refusal, which name the two commits.
 * `built` is the commit the page names, `head` the one git names. Where neither is named (a copy with no git
 * under it) there is nothing to set against anything, and the site is let through.
 */
export function siteRefusal({ built, head }) {
  const of = commitOf(built);
  const at = commitOf(head);
  if (of === at) return null;
  const site = of === null ? 'dist/ names no commit it was built from' : `dist/ was built from the commit ${of}`;
  const tree = at === null ? 'git names no head for the tree' : `the tree's head is the commit ${at}`;
  return `nothing was drawn: ${site}, and ${tree}. Build the site from the head (npm run build) and run this again.`;
}

/**
 * The opening of the page with the door behind it. `open` is openShowcase of the capture module; what comes back
 * opens the page the same way, reads the commit the page names and, where the site is not of the head, closes the
 * page and throws SiteNotOfHead. `readHead` is asked once, at the first page.
 */
export function ofHead(open, readHead = () => readCommit().commit) {
  let head;
  let asked = false;
  return async (options) => {
    const session = await open(options);
    if (!asked) { head = readHead(); asked = true; }
    const built = session?.info?.hashes?.commit;
    const refusal = siteRefusal({ built, head });
    if (refusal === null) return session;
    await session.close();
    throw new SiteNotOfHead(refusal, { built: commitOf(built), head: commitOf(head) });
  };
}

/** A capture module as it is, with the door behind its openShowcase. */
export function captureOfHead(capture, readHead) {
  return { ...capture, openShowcase: ofHead(capture.openShowcase, readHead) };
}
