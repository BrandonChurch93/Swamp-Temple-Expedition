// Which bed runs in which area (src/sound/beds.ts), held against the kit's own table. The table of the code is a
// copy of kit/12-SOUND.md, 8. In the world, "Beds by area"; this test reads the kit's file and holds every row of
// the code's table against the kit's words: the id, the name, the list's words, the words after "Units:", the units
// those words name, where the bed plays from, and what the row waits for. Then the beds that run in each area, and
// the cross-over at an edge. The width of the cross-over is the test's own number.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEDS, BED_ASKS, CARRIED_UNIT, bedShares, bedsFor, crossAt, type Bed } from '../../src/sound/beds.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const KIT = readFileSync(resolve(ROOT, 'kit/12-SOUND.md'), 'utf8').split('\n');
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { units: Record<string, unknown> };

// The kit's table: found by its head, not by a row number, so a row added above it does not hide it.
const head = KIT.findIndex((l) => l === '| Bed | Where it plays (the list\'s words, with the units) |');
const kitRows: string[] = [];
for (let i = head + 2; i < KIT.length && KIT[i].startsWith('| '); i += 1) kitRows.push(KIT[i]);
const read = (row: string) => {
  const m = /^\| (A\d\d) (.+?) \| (.+) Units: (.+) \|$/.exec(row);
  if (!m) throw new Error(`a row of the kit's table is not read: ${row}`);
  return { id: m[1], name: m[2], words: m[3], unitsWords: m[4] };
};
const kit = kitRows.map(read);
const ids = (beds: readonly Bed[]) => beds.map((b) => b.id);
const NONE = { [BED_ASKS.outside]: false, [BED_ASKS.headUnder]: false, [BED_ASKS.atTheBoat]: false, [BED_ASKS.atTheEnd]: false };

describe('the table of the beds, against the kit\'s words', () => {
  it('the kit\'s table is found under its head, with 19 rows, A01 to A19, on the rows the code names', () => {
    expect(head).toBeGreaterThan(0);
    expect(KIT[head + 1]).toBe('|---|---|');
    expect(kit.map((r) => r.id)).toEqual(Array.from({ length: 19 }, (_, i) => `A${String(i + 1).padStart(2, '0')}`));
    // "kit/12-SOUND.md rows 155 to 173", as the code's note says (rows counted from 1).
    expect(head + 2 + 1).toBe(155);
    expect(head + 2 + kit.length).toBe(173);
  });

  it('every row of the code\'s table is the kit\'s row, word for word, and neither has a row the other lacks', () => {
    expect(BEDS.length).toBe(kit.length);
    BEDS.forEach((bed, i) => {
      expect({ id: bed.id, name: bed.name, words: bed.words, unitsWords: bed.unitsWords }, bed.id).toEqual(kit[i]);
    });
  });

  it('the units of each row are the units its words name, in their order, and each is a unit of the config', () => {
    for (const bed of BEDS) {
      expect([...bed.units], bed.id).toEqual([...bed.unitsWords.matchAll(/`([a-z]+)`/g)].map((m) => m[1]));
      expect(bed.units.length, bed.id).toBeGreaterThan(0);
      for (const unit of bed.units) expect(Object.keys(config.units), `${bed.id} ${unit}`).toContain(unit);
    }
  });

  it('where a bed plays from is what its words say: placed, on the lantern, or everywhere in its area', () => {
    for (const bed of BEDS) {
      const from = /\bplaced\b/i.test(bed.words) ? 'its place' : /\bOn the lantern\b/.test(bed.words) ? 'the lantern' : 'everywhere in its area';
      expect(bed.from, bed.id).toBe(from);
    }
    expect(ids(BEDS.filter((b) => b.from === 'its place'))).toEqual(['A04', 'A06', 'A10', 'A11', 'A18']);
    expect(ids(BEDS.filter((b) => b.from === 'the lantern'))).toEqual(['A07', 'A08']);
    // The lantern's beds are the beds of the unit that is no area, and no other bed is.
    expect(ids(BEDS.filter((b) => b.units.includes(CARRIED_UNIT)))).toEqual(['A07', 'A08']);
    for (const bed of BEDS.filter((b) => b.units.includes(CARRIED_UNIT))) expect([...bed.units]).toEqual([CARRIED_UNIT]);
  });

  it('what a row waits for is the kit\'s own words of that row, and no word of the kit after a unit is dropped', () => {
    for (const bed of BEDS) {
      // Each thing waited for is of a unit of the row, and stands word for word in the row.
      for (const [unit, ask] of Object.entries(bed.asks)) {
        expect([...bed.units], `${bed.id} ${unit}`).toContain(unit);
        expect(`${bed.words} ${bed.unitsWords}`, `${bed.id} ${ask}`).toContain(ask);
        expect(Object.values(BED_ASKS), `${bed.id} ${ask}`).toContain(ask);
      }
      // The words after the last unit of the row: none, or "everywhere" (it waits for nothing), or what the last unit waits for.
      const tail = bed.unitsWords.slice(bed.unitsWords.lastIndexOf('`') + 1).replace(/^,?\s*/, '');
      const lastUnit = bed.units[bed.units.length - 1];
      if (tail === '') continue;
      if (tail === 'everywhere') { expect(bed.asks, bed.id).toEqual({}); continue; }
      expect(bed.asks[lastUnit], bed.id).toBe(tail);
    }
    // The rows with words after a unit, by name: the code keeps all four.
    expect(ids(BEDS.filter((b) => !b.unitsWords.endsWith('`')))).toEqual(['A06', 'A07', 'A08', 'A19']);
    // Between two units of a row stand only a comma, a space and the word "and": no other word hides there.
    for (const bed of BEDS) {
      const between = bed.unitsWords.slice(0, bed.unitsWords.lastIndexOf('`') + 1).replace(/`[a-z]+`/g, '');
      expect(between.replace(/[, ]|and/g, ''), bed.id).toBe('');
    }
  });

  it('the head under the water: the one row whose own words say it, and the kit\'s sentence that the bed A13 takes over', () => {
    expect(ids(BEDS.filter((b) => b.words.includes(BED_ASKS.headUnder)))).toEqual(['A13']);
    expect(BEDS.find((b) => b.id === 'A13')!.asks).toEqual({ crossing: BED_ASKS.headUnder, flooded: BED_ASKS.headUnder });
    expect(KIT.some((l) => l.includes('with the walker\'s head under the water everything above it is muffled and the bed A13 takes over'))).toBe(true);
    expect(ids(BEDS.filter((b) => Object.keys(b.asks).length > 0))).toEqual(['A06', 'A08', 'A13', 'A19']);
  });

  it('the kit\'s sentences this file follows stand in the kit', () => {
    const text = KIT.join('\n');
    expect(text).toContain('Each area plays the beds the table gives it, all at once, each of a different length, so the pattern does not come round.');
    expect(text).toContain('A bed the list calls placed plays from its place; the others are everywhere in their area.');
    expect(text).toContain('Beds cross over at the edges of areas with no cut.');
  });

  it('the table cannot be changed by one who reads it', () => {
    expect(Object.isFrozen(BEDS)).toBe(true);
    for (const bed of BEDS) { expect(Object.isFrozen(bed)).toBe(true); expect(Object.isFrozen(bed.units)).toBe(true); expect(Object.isFrozen(bed.asks)).toBe(true); }
  });
});

describe('the beds that run in an area', () => {
  it('every area of the config but the hands has beds, and each bed of an area is one the table gives that unit or one that goes with the walker', () => {
    const areas = Object.keys(config.units).filter((u) => u !== CARRIED_UNIT && BEDS.some((b) => b.units.includes(u)));
    expect(areas).toEqual(['landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'logrun', 'roots', 'flooded', 'sideroom', 'heart', 'escape']);
    for (const unit of areas) {
      const beds = bedsFor({ unit, holds: NONE });
      expect(beds.length, unit).toBeGreaterThan(0);
      for (const bed of beds) expect(bed.units.includes(unit) || bed.units.includes(CARRIED_UNIT), `${unit} ${bed.id}`).toBe(true);
      // In the table's order, each once.
      expect(ids(beds)).toEqual(ids(BEDS).filter((id) => ids(beds).includes(id)));
    }
  });

  it('with nothing waited for holding: the beds of each area by name', () => {
    const at = (unit: string, holds: Record<string, boolean> = NONE) => ids(bedsFor({ unit, holds }));
    expect(at('landing')).toEqual(['A01', 'A02', 'A03', 'A04', 'A06', 'A07']);
    expect(at('boardwalk')).toEqual(['A01', 'A02', 'A03', 'A04', 'A07']);
    expect(at('crossing')).toEqual(['A01', 'A02', 'A03', 'A05', 'A07']);
    expect(at('causeway')).toEqual(['A01', 'A02', 'A03', 'A04', 'A07']);
    expect(at('gate')).toEqual(['A01', 'A02', 'A03', 'A07']);
    expect(at('logrun')).toEqual(['A07', 'A09', 'A10', 'A11']);
    expect(at('roots')).toEqual(['A07', 'A09', 'A10']);
    expect(at('flooded')).toEqual(['A07', 'A09', 'A10', 'A12']);
    expect(at('sideroom')).toEqual(['A07', 'A09', 'A10']);
    expect(at('heart')).toEqual(['A07', 'A09', 'A10', 'A14']);
    expect(at('escape')).toEqual(['A07', 'A15', 'A16', 'A17', 'A18']);
  });

  it('a bed that waits runs only while its own words hold, and only in the units that wait for them', () => {
    const at = (unit: string, holds: Record<string, boolean>) => ids(bedsFor({ unit, holds }));
    // The lantern's flame always; the insects at the glass while "outside" holds, wherever the walker is.
    for (const unit of ['landing', 'heart', 'escape']) {
      expect(at(unit, NONE)).toContain('A07');
      expect(at(unit, NONE)).not.toContain('A08');
      expect(at(unit, { ...NONE, [BED_ASKS.outside]: true })).toContain('A08');
    }
    // Under the water: in the crossing and the flooded room, and in no other area whatever is handed in.
    expect(at('crossing', { ...NONE, [BED_ASKS.headUnder]: true })).toContain('A13');
    expect(at('flooded', { ...NONE, [BED_ASKS.headUnder]: true })).toContain('A13');
    expect(at('landing', { ...NONE, [BED_ASKS.headUnder]: true })).not.toContain('A13');
    // The boat's hull: at the landing always; in the escape only where the walker reaches the boat.
    expect(at('landing', NONE)).toContain('A06');
    expect(at('escape', NONE)).not.toContain('A06');
    expect(at('escape', { ...NONE, [BED_ASKS.atTheBoat]: true })).toContain('A06');
    // After: the escape, at its end.
    expect(at('escape', { ...NONE, [BED_ASKS.atTheEnd]: true })).toContain('A19');
    expect(at('landing', { ...NONE, [BED_ASKS.atTheEnd]: true })).not.toContain('A19');
    // With everything holding, every bed of the table runs somewhere.
    const all = Object.fromEntries(Object.values(BED_ASKS).map((a) => [a, true]));
    const somewhere = new Set(Object.keys(config.units).filter((u) => u !== CARRIED_UNIT && BEDS.some((b) => b.units.includes(u))).flatMap((u) => at(u, all)));
    expect([...somewhere].sort()).toEqual(ids(BEDS));
  });

  it('decides nothing by a guess: a word waited for and not handed in is refused, and so is no unit and the unit that is no area', () => {
    expect(() => bedsFor({ unit: 'escape', holds: { [BED_ASKS.outside]: false, [BED_ASKS.atTheEnd]: false } })).toThrow(/A06 waits for "at the causeway, where the walker reaches it"/);
    expect(() => bedsFor({ unit: 'gate', holds: {} })).toThrow(/A08 waits for "outside"/);
    expect(() => bedsFor({ unit: 'crossing', holds: { [BED_ASKS.outside]: true } })).toThrow(/A13 waits for "Head under"/);
    expect(() => bedsFor({ unit: 'gate', holds: { [BED_ASKS.outside]: 'yes' as unknown as boolean } })).toThrow(/is not handed in/);
    expect(() => bedsFor({ unit: '', holds: NONE })).toThrow(/unit of the area/);
    expect(() => bedsFor({ unit: CARRIED_UNIT, holds: NONE })).toThrow(/is no area/);
    // A unit the table does not know has the walker's beds and no other.
    expect(ids(bedsFor({ unit: 'nowhere', holds: NONE }))).toEqual(['A07']);
  });
});

describe('the cross-over at the edge of two areas', () => {
  const N = { crossM: 4 };
  it('goes from the area left to the area entered over the width handed in, half on each side of the edge, by equal power', () => {
    expect(crossAt(-2, N)).toEqual({ share: 0, leaving: 1, entering: 0 });
    expect(crossAt(-50, N).share).toBe(0);
    expect(crossAt(0, N).share).toBe(0.5);
    expect(crossAt(0, N).leaving).toBeCloseTo(Math.SQRT1_2, 12);
    expect(crossAt(0, N).entering).toBeCloseTo(Math.SQRT1_2, 12);
    expect(crossAt(2, N).share).toBe(1);
    expect(crossAt(2, N).entering).toBe(1);
    expect(crossAt(2, N).leaving).toBeCloseTo(0, 12);
    let last = crossAt(-3, N);
    for (let d = -3; d <= 3; d += 0.01) {
      const c = crossAt(d, N);
      expect(c.leaving ** 2 + c.entering ** 2).toBeCloseTo(1, 12);
      // No cut: no step from one place to the next.
      expect(Math.abs(c.entering - last.entering)).toBeLessThan(0.01);
      expect(c.entering).toBeGreaterThanOrEqual(last.entering);
      last = c;
    }
  });

  it('holds no number of its own: the width moves it, a width of 0 is a step at the edge, and a missing width is refused', () => {
    expect(crossAt(1, { crossM: 8 }).share).toBe(0.625);
    expect(crossAt(1, { crossM: 2 }).share).toBe(1);
    expect(crossAt(-0.001, { crossM: 0 }).share).toBe(0);
    expect(crossAt(0, { crossM: 0 }).share).toBe(1);
    expect(() => crossAt(1, {} as never)).toThrow(/crossM/);
    expect(() => crossAt(1, { crossM: -1 })).toThrow(/crossM/);
    expect(() => crossAt(Number.NaN, N)).toThrow(/no number/);
  });

  it('a bed of both areas runs on whole; a bed of the area left goes out; a bed of the area entered comes in; each once', () => {
    const gate = bedsFor({ unit: 'gate', holds: NONE });
    const logrun = bedsFor({ unit: 'logrun', holds: NONE });
    const half = bedShares(gate, logrun, crossAt(0, N));
    expect(half.map((s) => s.id)).toEqual(['A01', 'A02', 'A03', 'A07', 'A09', 'A10', 'A11']);
    const of = (id: string) => half.find((s) => s.id === id)!.share;
    expect(of('A07')).toBe(1);
    for (const id of ['A01', 'A02', 'A03']) expect(of(id)).toBeCloseTo(Math.SQRT1_2, 12);
    for (const id of ['A09', 'A10', 'A11']) expect(of(id)).toBeCloseTo(Math.SQRT1_2, 12);
    const before = bedShares(gate, logrun, crossAt(-2, N));
    expect(before.filter((s) => s.share > 0).map((s) => s.id)).toEqual(['A01', 'A02', 'A03', 'A07']);
    const after = bedShares(gate, logrun, crossAt(2, N));
    expect(after.filter((s) => s.share > 1e-9).map((s) => s.id)).toEqual(['A07', 'A09', 'A10', 'A11']);
    // Two areas with the same beds: nothing moves at their edge.
    const same = bedShares(bedsFor({ unit: 'boardwalk', holds: NONE }), bedsFor({ unit: 'causeway', holds: NONE }), crossAt(0.3, N));
    expect(same.every((s) => s.share === 1)).toBe(true);
  });
});
