// The still of the first view (kit/02-SUBJECT.md, The page: "First view: a still of the landing, as a frame of
// the world itself"), where the config names one. The key is `page.still`: the path of a picture under the
// public folder (src/core/public-dir.ts), as the site serves it from its own root. Where the config names none
// the answer is null, and the first view stands on its ground with its words alone. No picture is made
// or chosen here. Pure: the config as it was read and a way to ask whether a file stands are handed in.
//
// The build writes the path into the page's own markup too (markupWithStill, below; the lead's word SP-11 of
// Dec 14, 2026, point 4): the built page asks for the still as its markup is read, before any script of the
// page has come, and not by a script after the world has begun to load. index.html as it is written holds no
// address: the one img of the first view gains it in the build alone.

import { STILL_PATH_WORDS, mayBeStillPath } from './still-path.mjs';

/** The key of the config that names the still, as a path of keys. */
export const STILL_KEY = 'page.still';

/**
 * The path the config names, or null where it names none (no `page`, or no `still` in it). Fails loudly, and so
 * fails the build, where the key holds anything but a path of a file that stands under the public folder: a
 * path that leaves the folder, an address, an empty word, or a file that is not there. What the path may hold
 * is the one rule of src/build/still-path.mjs, which the tool that makes the still uses too: the step below
 * writes the path between quote signs, so a path with a quote sign, a space or any other sign ends the build
 * here, with an error that names the key.
 */
export function stillOf(raw: unknown, stands: (pathUnderPublic: string) => boolean): string | null {
  const page = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>).page : undefined;
  if (page === undefined) return null;
  if (page === null || typeof page !== 'object' || Array.isArray(page)) throw new Error('The config\'s `page` is not an object: it holds the keys of the page, `still` among them (src/build/page-still.ts).');
  const still = (page as Record<string, unknown>).still;
  if (still === undefined || still === null) return null;
  if (typeof still !== 'string' || still === '') throw new Error(`The config's \`${STILL_KEY}\` is not a path: it names the picture of the first view under the public folder, or is left out.`);
  if (!mayBeStillPath(still)) throw new Error(`The config's \`${STILL_KEY}\` ("${still}") is not a path under the public folder: ${STILL_PATH_WORDS}. So no address, no leading slash, no step up or aside, no question or hash sign, no quote sign and no space.`);
  if (!stands(still)) throw new Error(`The config's \`${STILL_KEY}\` names "${still}", and no such file stands under the public folder.`);
  return still;
}

/** The id of the first view's one img in index.html (src/capture/first-view.ts, FIRST_VIEW_IDS.still): written here too, since the build loads no code of the page. */
export const STILL_IMG_ID = 'firstStill';

/**
 * The page's markup with the still's path written into the first view's one img, as its `src`; the markup as it
 * was where the config names no still. The img stays hidden: the page's own script shows it, with its alt text,
 * when the first view stands. Fails loudly, and so fails the build, where the markup does not hold that img
 * once, or where the img holds an address already.
 */
export function markupWithStill(html: string, still: string | null): string {
  if (still === null) return html;
  const imgs = html.match(new RegExp(`<img\\b[^>]*\\bid="${STILL_IMG_ID}"[^>]*>`, 'g')) ?? [];
  if (imgs.length !== 1) throw new Error(`The page's markup holds ${imgs.length} img of the id "${STILL_IMG_ID}", and the still is written into one (src/build/page-still.ts).`);
  const img = imgs[0];
  if (/\ssrc\s*=/.test(img)) throw new Error(`The page's markup gives the img "${STILL_IMG_ID}" an address of its own; the build writes the one the config names (${STILL_KEY}).`);
  return html.replace(img, () => img.replace(/\s*\/?>$/, () => ` src="./${still}" />`));
}
