// Where the film command keeps the joined film of a tier and its record, in one place: the writer
// (tools/lib/film-command.mjs, tools/lib/film-run.mjs) and every reader of that record, the gate among them, take the
// path from here, so that no name is typed a second time (the lead's FC-50 of Dec 14, 2026).
//
// This file imports nothing, on purpose: a reader that only needs a path loads this one file and no other. It reads no
// file and no config either: the folder is handed in as the config holds it at `tools.film.folder`.
//
// The paths are as they were before this file: `tools.film.folder`, its closing strokes taken off, then the tier, then
// the name. Nothing moves.

/** The joined film of a tier, in that tier's folder. */
export const FILM_FILE = 'film.mp4';
/** The record of the joined film, beside it. */
export const FILM_RECORD = 'film.json';

const isWord = (s) => typeof s === 'string' && s.trim() !== '';

/**
 * The folder of a tier: `folder` is `tools.film.folder` as the config holds it, `tier` the tier's name. Each tier keeps
 * a folder of its own in it, so that a preview run and the final never write over each other's chunks. Throws in words
 * where either is no word, or where the tier is not one plain name.
 */
export function filmTierFolder(folder, tier) {
  if (!isWord(folder)) throw new Error(`tools.film.folder is not named (${JSON.stringify(folder ?? null)}): the folder of a tier of the film lies under it`);
  if (!isWord(tier) || /[\\/]/.test(tier) || tier === '.' || tier === '..') throw new Error(`the tier of the film is one plain name; ${JSON.stringify(tier ?? null)} was given`);
  return `${folder.replace(/\/+$/, '')}/${tier}`;
}

/** The path of the joined film in a tier's folder (`tierFolder` is filmTierFolder's, or the `folder` of a run's settings). */
export function filmFileIn(tierFolder) {
  if (!isWord(tierFolder)) throw new Error(`the folder of a tier of the film is not named (${JSON.stringify(tierFolder ?? null)})`);
  return `${tierFolder}/${FILM_FILE}`;
}

/** The path of the record of the joined film in a tier's folder (`tierFolder` as for filmFileIn). */
export function filmRecordIn(tierFolder) {
  if (!isWord(tierFolder)) throw new Error(`the folder of a tier of the film is not named (${JSON.stringify(tierFolder ?? null)})`);
  return `${tierFolder}/${FILM_RECORD}`;
}

/** The path of the joined film of a tier, from `tools.film.folder` and the tier. */
export function filmFilePath(folder, tier) {
  return filmFileIn(filmTierFolder(folder, tier));
}

/** The path of the record of the joined film of a tier, from `tools.film.folder` and the tier. */
export function filmRecordPath(folder, tier) {
  return filmRecordIn(filmTierFolder(folder, tier));
}
