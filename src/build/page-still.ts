// The still of the first view (kit/02-SUBJECT.md, The page: "First view: a still of the landing, as a frame of
// the world itself"), where the config names one. The key is `page.still`: the path of a picture under the
// public folder (src/core/public-dir.ts), as the site serves it from its own root. The config names none yet:
// then the answer is null, and the first view stands on its ground with its words alone. No picture is made
// or chosen here. Pure: the config as it was read and a way to ask whether a file stands are handed in.

/** The key of the config that names the still, as a path of keys. */
export const STILL_KEY = 'page.still';

/**
 * The path the config names, or null where it names none (no `page`, or no `still` in it). Fails loudly, and so
 * fails the build, where the key holds anything but a path of a file that stands under the public folder: a
 * path that leaves the folder, an address, an empty word, or a file that is not there.
 */
export function stillOf(raw: unknown, stands: (pathUnderPublic: string) => boolean): string | null {
  const page = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>).page : undefined;
  if (page === undefined) return null;
  if (page === null || typeof page !== 'object' || Array.isArray(page)) throw new Error('The config\'s `page` is not an object: it holds the keys of the page, `still` among them (src/build/page-still.ts).');
  const still = (page as Record<string, unknown>).still;
  if (still === undefined || still === null) return null;
  if (typeof still !== 'string' || still === '') throw new Error(`The config's \`${STILL_KEY}\` is not a path: it names the picture of the first view under the public folder, or is left out.`);
  if (/^[a-z][a-z0-9+.-]*:|^\/|\\|(^|\/)\.\.?(\/|$)|[?#]/i.test(still)) throw new Error(`The config's \`${STILL_KEY}\` ("${still}") is not a path under the public folder: no address, no leading slash, no step up or aside, no question or hash sign.`);
  if (!stands(still)) throw new Error(`The config's \`${STILL_KEY}\` names "${still}", and no such file stands under the public folder.`);
  return still;
}
