// One rule for what the path of the first view's still may hold (the lead's word SP-24 of Dec 14, 2026, point
// 3), kept here alone and used by both who read the config's `page.still`: the build (src/build/page-still.ts,
// stillOf, which stands before the page's facts and before the step that writes the path into the page's own
// markup) and the tool that makes the still (tools/page-still.mjs, pathOfStill).
//
// The path is written into the markup between two quote signs, asked of the site as an address, and joined to a
// folder of the disk. So it holds nothing any of the three could read as more than a name: no quote sign, no
// space, no sign of an address, no step up or aside.
//
// A plain module with no import: node runs it for the tool, and the build takes it as it stands.

/**
 * The rule. Parts joined by single slashes; each part is letters a to z and A to Z, digits, the underscore, the
 * hyphen and the dot, and begins with none of the dot. So: no empty part, no leading or closing slash, no `.`
 * and no `..`, no file whose name begins with a dot, and no other sign at all.
 *
 * Two things more, which the reader's note of Dec 14, 2026 named (built on the lead's word SP-30, point 7): no
 * part ends in a dot, and no part is hyphens alone. The grounds, as the builder reads them: Windows drops a
 * closing dot from a name, so the name written and the name that stands would differ; and a command that is
 * handed a name of hyphens alone reads it as an option, or as its standard input.
 */
export const STILL_PATH = /^(?!-+(?:\/|$))[A-Za-z0-9_-](?:[A-Za-z0-9_.-]*[A-Za-z0-9_-])?(?:\/(?!-+(?:\/|$))[A-Za-z0-9_-](?:[A-Za-z0-9_.-]*[A-Za-z0-9_-])?)*$/;

/** The rule in words, for the errors of those who use it. */
export const STILL_PATH_WORDS = 'its parts, joined by single slashes, hold letters a to z and A to Z, digits, the underscore, the hyphen and the dot alone, no part begins or ends with a dot, and no part is hyphens alone';

/**
 * Whether the still's path may be this.
 * @param {unknown} path
 * @returns {boolean}
 */
export function mayBeStillPath(path) {
  return typeof path === 'string' && STILL_PATH.test(path);
}
