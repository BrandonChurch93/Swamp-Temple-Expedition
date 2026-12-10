// Tests of a built sheet of water in what `npm run still` says of a still of the world (the lead's rulings of
// Dec 9, 2026, 8:32 PM MT: C3, S1, S2; tools/lib/still-says.mjs). The page's list names a part's built sheets
// `sheets` (src/core/standins.ts, partsOfList). No page is opened.
import { describe, expect, it } from 'vitest';
import { standInLine, thingsOf } from '../../tools/lib/still-says.mjs';

const row = (part, pieces, models, sheets) => ({ part, unit: 'a unit', pieces, models, flaggedModels: 0, sheets, ball: null });
const WHOLE = '  STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.';
const record = { standIn: true };

describe('a built sheet of water in what a still of the world holds', () => {
  it('is counted beside the stand-in pieces and the built models: the sheets and the parts they are of', () => {
    expect(thingsOf([row('a.post', 1, 0, 0), row('a.water', 0, 0, 1)], [])).toEqual({ standInPieces: 1, standInParts: 1, flaggedModels: 0, builtModels: 0, builtParts: 0, builtSheets: 1, builtSheetParts: 1, builtLeftOut: 0 });
    expect(thingsOf([row('a.water', 0, 0, 2), row('a.pool', 0, 0, 1), row('a.rail', 0, 2, 0)], [])).toEqual({ standInPieces: 0, standInParts: 0, flaggedModels: 0, builtModels: 2, builtParts: 1, builtSheets: 3, builtSheetParts: 2, builtLeftOut: 0 });
  });
  it('does not say the whole world is drawn grey of a list that names a built sheet and no built model', () => {
    const line = standInLine({ drawsWorld: true, record, things: thingsOf([row('a.post', 1, 0, 0), row('a.water', 0, 0, 1)], []) });
    expect(line).not.toBe(WHOLE);
    expect(line).toBe('  STAND-IN in part: the list the picture is drawn from names 1 built sheet of water of 1 part, and 1 stand-in piece of 1 part drawn grey beside them, which stand in for what is not built yet.');
  });
  it('names the sheets beside the models where no stand-in piece is in the list', () => {
    expect(standInLine({ drawsWorld: true, record: { standIn: false }, things: thingsOf([row('a.water', 0, 0, 1), row('a.rail', 0, 2, 0)], []) })).toBe('  No stand-in piece is in the list the picture is drawn from: it names 2 built models of 1 part and 1 built sheet of water of 1 part.');
    expect(standInLine({ drawsWorld: true, record: { standIn: false }, things: thingsOf([row('a.water', 0, 0, 2)], []) })).toBe('  No stand-in piece is in the list the picture is drawn from: it names 2 built sheets of water of 1 part.');
  });
  it('is not counted from a row that does not say how many sheets it has, or says it in no whole number', () => {
    expect(thingsOf([{ part: 'a.water', unit: 'a unit', pieces: 0, models: 0, flaggedModels: 0, ball: null }], [])).toBe(null);
    expect(thingsOf([{ part: 'a.water', unit: 'a unit', sheets: 1, ball: null }], [])).toBe(null);
    expect(thingsOf([row('a.water', 0, 0, '1')], [])).toBe(null);
  });
});
