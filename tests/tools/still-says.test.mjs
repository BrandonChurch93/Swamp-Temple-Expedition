// Tests of the two sentences `npm run still` prints of a still of the world (the lead's note n2410, Dec 4, 2026,
// point 3; tools/lib/still-says.mjs): each takes its word from the record of the still. No page is opened.
// tests/tools/still.test.mjs holds the tool itself to the same sentences, through a page of its own.
import { describe, expect, it } from 'vitest';
import { cameraLine, placeOf, standInLine, thingsOf } from '../../tools/lib/still-says.mjs';

const part = (pieces, models, sheets = 0) => ({ part: `p${pieces}.${models}.${sheets}`, unit: 'a unit', pieces, models, sheets, ball: null });
const WHOLE = '  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.';

describe('what a still of the world holds', () => {
  it('is counted from the page\'s list: stand-in pieces and their parts, built models and their parts, and the models left out', () => {
    expect(thingsOf([part(2, 0), part(1, 0), part(0, 3), part(1, 1)], [{ file: 'f', why: 'w' }])).toEqual({ standInPieces: 4, standInParts: 3, builtModels: 4, builtParts: 2, builtSheets: 0, builtSheetParts: 0, builtLeftOut: 1 });
    expect(thingsOf([], [])).toEqual({ standInPieces: 0, standInParts: 0, builtModels: 0, builtParts: 0, builtSheets: 0, builtSheetParts: 0, builtLeftOut: 0 });
    expect(thingsOf([part(1, 0)], undefined).builtLeftOut).toBe(null);
  });
  it('is not counted from what is no such list: nothing, an object, a list with a row that has no counts', () => {
    for (const broken of [null, undefined, { tick: 0 }, 'parts', [part(1, 0), { part: 'x' }], [{ part: 'x', pieces: '2', models: 0 }]]) expect(thingsOf(broken, [])).toBe(null);
  });
});

describe('the line that says what stands in', () => {
  const record = { standIn: true };
  it('says the whole world is drawn grey only where the list names no built thing', () => {
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(2, 0), part(1, 0)], []) })).toBe(WHOLE);
    // The broken copies: one built model in the list, and the sentence of the whole world is gone.
    for (const list of [[part(2, 0), part(0, 1)], [part(1, 1)], [part(0, 1)]]) expect(standInLine({ drawsWorld: true, record, things: thingsOf(list, []) })).not.toBe(WHOLE);
  });
  it('counts both where the list names stand-ins and built things, each one and many in their own words, and names what is left out', () => {
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(1, 0), part(0, 1)], []) })).toBe('  STAND-IN in part: the list the picture is drawn from names 1 built model of 1 part, and 1 stand-in piece of 1 part drawn grey beside them, which stand in for what is not built yet.');
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(2, 0), part(3, 0), part(0, 2), part(0, 1)], [{}, {}]) })).toBe('  STAND-IN in part: the list the picture is drawn from names 3 built models of 2 parts, and 5 stand-in pieces of 2 parts drawn grey beside them, which stand in for what is not built yet. 2 built models the list names are left out of the picture (modelsLeftOut in the record).');
  });
  it('claims no stand-in where the list holds none, and nothing of what is built where the page gave no list', () => {
    expect(standInLine({ drawsWorld: true, record, things: thingsOf([part(0, 2)], []) })).toBe('  No stand-in piece is in the list the picture is drawn from: it names 2 built models of 1 part.');
    expect(standInLine({ drawsWorld: true, record, things: null })).toMatch(/^  STAND-IN: the page flags the world as a stand-in and gave no list/);
    expect(standInLine({ drawsWorld: true, record: { standIn: false }, things: null })).toBe(null);
    expect(standInLine({ drawsWorld: true, record: { standIn: false }, things: thingsOf([], []) })).toBe(null);
  });
  it('keeps the heavy test scene\'s line as it was', () => {
    expect(standInLine({ drawsWorld: false, record: { standIn: true, standsInFor: null }, things: null })).toBe('  STAND-IN: this is the heavy test scene.');
    expect(standInLine({ drawsWorld: false, record: { standIn: true, standsInFor: 'a.view' }, things: null })).toBe('  STAND-IN: this is the heavy test scene, standing in for the view a.view, which is not built.');
    expect(standInLine({ drawsWorld: false, record: { standIn: false }, things: null })).toBe(null);
  });
});

describe('the line that says where the still is taken from', () => {
  const standing = { x: 1.5, z: -2, yawDeg: 12.3456 };
  it('goes by what the view names: its camera; its place; and only with neither, the walker\'s eyes with no camera', () => {
    expect(cameraLine({ camera: { key: 'S02', area: 2 } })).toBe('from the camera of S02 in area 2');
    expect(cameraLine({ camera: null, place: placeOf({ place: { standing, lookAt: [0, 1, 2] } }) })).toBe('from the eyes of a walker who stands at the place the view names (x 1.5, z -2, facing 12.35 degrees), looking at the point [0,1,2]');
    expect(cameraLine({ camera: null, place: placeOf({ place: { standing, lookAt: null } }) })).toBe('from the eyes of a walker who stands at the place the view names (x 1.5, z -2, facing 12.35 degrees), looking straight ahead');
    expect(cameraLine({ camera: null })).toBe('from the walker\'s eyes (the page has no camera for this view)');
    // A camera stands before a place where a record has both.
    expect(cameraLine({ camera: { key: 'S02', area: 2 }, place: placeOf({ place: { standing } }) })).toBe('from the camera of S02 in area 2');
  });
  it('reads a place only from a record that says where the walker stands', () => {
    expect(placeOf({ place: { standing, lookAt: [0, 1, 2] } })).toEqual({ ...standing, lookAt: [0, 1, 2] });
    for (const broken of [null, {}, { place: null }, { place: {} }, { place: { standing: { x: 1, z: 2 } } }, { place: { standing: { x: 1, z: 2, yawDeg: '3' } } }]) expect(placeOf(broken)).toBe(null);
  });
});
