// Two sentences `npm run still` prints of a still of the world, each taken from the record of the still (the lead's
// note n2410, Dec 4, 2026, point 3; found by engine_builder): what is drawn grey, and where the still is taken from.
// Before, the tool said the whole world was drawn grey also of a still that holds built things, and that the page
// has no camera for a view that names a place. No page is asked here: tools/still.mjs reads the page and hands in
// what it said; tests/tools/still-says.test.mjs holds the sentences to their words.

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * What a still of the world holds, counted from the list the page says its picture is drawn from (each part with its
 * stand-in `pieces`, its `models`, how many of those carry the flag of a stand-in, `flaggedModels`, and its built
 * `sheets` of water; src/core/standins.ts, partsOfList) and from the record's `modelsLeftOut`. A model that carries
 * the flag is a made file drawn for a part that is still a stand-in: it is counted as a stand-in piece, never as a
 * built model (kit/addenda, addendum 005, rule 54; the lead's ruling of Dec 9, 2026, note n3645), and `flaggedModels`
 * says how many of the stand-in pieces are such files. A row that does not say how many of its models carry the
 * flag, or does not name its sheets, is no row of such a list: it is refused, never read as none.
 * Null where the page gave no such list: then nothing is said of what is built. The list is the whole world's, not
 * only what lies inside the picture's edges, and the lines say "the list", never "the picture". Which state it is of
 * is the caller's to say (tools/still.mjs; tools/lib/record-list.mjs): the still's own draw where the page's record
 * of the draw holds the list.
 */
export function thingsOf(parts, modelsLeftOut) {
  const whole = (n) => Number.isInteger(n) && n >= 0;
  if (!Array.isArray(parts) || parts.some((p) => !isObject(p) || !whole(p.pieces) || !whole(p.models) || !whole(p.flaggedModels) || p.flaggedModels > p.models || !Number.isInteger(p.sheets))) return null;
  const standIn = parts.filter((p) => p.pieces + p.flaggedModels > 0);
  const built = parts.filter((p) => p.models - p.flaggedModels > 0);
  const sheets = parts.filter((p) => p.sheets > 0);
  return {
    standInPieces: standIn.reduce((n, p) => n + p.pieces + p.flaggedModels, 0),
    standInParts: standIn.length,
    // How many of the stand-in pieces are made files that carry the flag: these are not drawn grey.
    flaggedModels: parts.reduce((n, p) => n + p.flaggedModels, 0),
    builtModels: built.reduce((n, p) => n + p.models - p.flaggedModels, 0),
    builtParts: built.length,
    // The built sheets of water (a thing that says it is water and is no stand-in) and the parts they are of.
    builtSheets: sheets.reduce((n, p) => n + p.sheets, 0),
    builtSheetParts: sheets.length,
    // The built models the list names that the picture does not hold, as the page's record of the still counts them.
    builtLeftOut: Array.isArray(modelsLeftOut) ? modelsLeftOut.length : null,
  };
}

/**
 * The line that says what stands in, or null where nothing does. `record` is the page's record of the still,
 * `things` what thingsOf made of the page's list. Grey is said of the whole world only where no built thing is drawn
 * and no stand-in piece is a made file; a made file that carries the flag is named among the stand-in pieces, and
 * the line says how many of the stand-in pieces are drawn grey and how many are such files. The record's
 * `modelsLeftOut` names files and not their flags: where the list holds a flagged model, the models left out are
 * not called built.
 */
export function standInLine({ drawsWorld, record, things }) {
  if (!drawsWorld) return record?.standIn ? `  STAND-IN: this is the heavy test scene${record.standsInFor ? `, standing in for the view ${record.standsInFor}, which is not built` : ''}.` : null;
  if (things === null || things === undefined) return record?.standIn ? '  STAND-IN: the page flags the world as a stand-in and gave no list of what its picture is drawn from: which of its things are built is not said here.' : null;
  const leftOut = things.builtLeftOut ? ` ${count(things.builtLeftOut, things.flaggedModels ? 'model' : 'built model')} the list names ${things.builtLeftOut === 1 ? 'is' : 'are'} left out of the picture (modelsLeftOut in the record${things.flaggedModels ? ', which does not say whether a model left out carries the flag' : ''}).` : '';
  const models = `${count(things.builtModels, 'built model')} of ${count(things.builtParts, 'part')}`;
  const sheets = `${count(things.builtSheets, 'built sheet of water', 'built sheets of water')} of ${count(things.builtSheetParts, 'part')}`;
  const built = things.builtSheets === 0 ? models : things.builtModels === 0 ? sheets : `${models} and ${sheets}`;
  const grey = `${count(things.standInPieces, 'stand-in piece')} of ${count(things.standInParts, 'part')}`;
  const flagged = things.flaggedModels ? ` (${things.standInPieces - things.flaggedModels} drawn grey, ${things.flaggedModels} ${things.flaggedModels === 1 ? 'a made file that carries' : 'made files that carry'} the flag of a stand-in)` : '';
  if (things.builtModels === 0 && things.builtSheets === 0 && flagged) return `  STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: ${grey}${flagged}.${leftOut}`;
  if (things.builtModels === 0 && things.builtSheets === 0) return things.standInPieces > 0 || record?.standIn ? '  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.' : null;
  if (things.standInPieces === 0) return `  No stand-in piece is in the list the picture is drawn from: it names ${built}.${leftOut}`;
  return `  STAND-IN in part: the list the picture is drawn from names ${built}, and ${grey}${flagged ? ` beside them${flagged}` : ' drawn grey beside them'}, which stand in for what is not built yet.${leftOut}`;
}

/** The place a view names, as the page's record of the still has it (`place`), or null: where the walker stands and what he looks at. */
export function placeOf(record) {
  const place = isObject(record) && isObject(record.place) ? record.place : null;
  const standing = place && isObject(place.standing) ? place.standing : null;
  if (!standing || ![standing.x, standing.z, standing.yawDeg].every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
  return { x: standing.x, z: standing.z, yawDeg: standing.yawDeg, lookAt: Array.isArray(place.lookAt) ? [...place.lookAt] : null };
}

/**
 * Where the still of a view is taken from, by what the view names: its camera; or its place, from the eyes of a
 * walker who stands there; or, where the record has neither, the walker's eyes, with the reason. `view` is what
 * viewStill (tools/lib/preset-core.mjs) read from the page's record.
 */
export function cameraLine(view) {
  if (view.camera) return `from the camera of ${view.camera.key} in area ${view.camera.area}`;
  if (view.place) return `from the eyes of a walker who stands at the place the view names (x ${view.place.x}, z ${view.place.z}, facing ${Number(view.place.yawDeg.toFixed(2))} degrees), ${view.place.lookAt ? `looking at the point ${JSON.stringify(view.place.lookAt)}` : 'looking straight ahead'}`;
  return 'from the walker\'s eyes (the page has no camera for this view)';
}
