// The words the beds wait for, as they hold at a tick (src/sound/triggers.ts), by the lead's ruling of Dec 14, 2026,
// 3:57 PM MT. What is held:
//   outside (A08): the unit of the state, or its room where the row has one, is a unit of A01, read from the one
//   table of beds; a table whose row A01 is another gives another outside, so there is no second copy;
//   Head under (A13): the walk's own field;
//   at the boat (A06): from the state escape.flight on, through escape.boat and escape.away;
//   at its end (A19): from the cue of the wave that has passed the boat, or from the state escape.away where a walk
//   reaches that first, and from then to the end of the walk. A test for each order.
// The ids of the states and the row of the wave are held against the walk's own table, built here from the files.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { buildWalkTable } from '../../src/walk/table.ts';
import { BEDS, BED_ASKS, bedsFor, type Bed } from '../../src/sound/beds.ts';
import { BOAT_STATES, END_STATE, OUTSIDE_BED, WAVE_PASSED, atTheBoat, atTheEnd, bedHolds, isOutside, outsideUnits, wavePassedCue, type Stands } from '../../src/sound/triggers.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const table = buildWalkTable(readWalkSources(ROOT));
const states = table.areas.flatMap((a) => a.states);
const standsOf = (id: string): Stands => {
  const row = states.find((s) => s.id === id);
  if (!row) throw new Error(`the walk's table has no state ${id}`);
  return row.room === undefined ? { at: row.id, unit: row.unit } : { at: row.id, unit: row.unit, room: row.room };
};
const PASSED = wavePassedCue(table.areas.flatMap((a) => a.mechanisms));
const ids = (beds: Bed[]) => beds.map((b) => b.id);

describe('outside', () => {
  it('the units that are outside are the units of the row A01 of the table of beds, the list itself', () => {
    const a01 = BEDS.find((b) => b.id === OUTSIDE_BED)!;
    expect(outsideUnits()).toBe(a01.units);
  });

  it('a table whose row A01 has other units gives another outside: nothing is copied', () => {
    const other = BEDS.map((b) => (b.id === OUTSIDE_BED ? { ...b, units: ['heart'] } : b));
    expect(isOutside({ at: 'x', unit: 'heart' }, other)).toBe(true);
    expect(isOutside({ at: 'x', unit: 'landing' }, other)).toBe(false);
    expect(isOutside({ at: 'x', unit: 'heart' })).toBe(false);
    expect(isOutside({ at: 'x', unit: 'landing' })).toBe(true);
    expect(() => outsideUnits(BEDS.filter((b) => b.id !== OUTSIDE_BED))).toThrow(/no row A01/);
  });

  it('every state of the walk\'s table is outside where its unit, or its room where the row has one, is a unit of A01', () => {
    const a01 = BEDS.find((b) => b.id === OUTSIDE_BED)!.units;
    let withRoom = 0;
    for (const s of states) {
      const stands = standsOf(s.id);
      expect(isOutside(stands), s.id).toBe(a01.includes(s.room ?? s.unit));
      if (s.room !== undefined) withRoom += 1;
    }
    // The escape runs through the rooms of the way in: its rows have rooms, and by them some are outside and some are not.
    expect(withRoom).toBeGreaterThan(0);
    const escape = states.filter((s) => s.unit === 'escape' && s.room !== undefined);
    expect(escape.some((s) => isOutside(standsOf(s.id)))).toBe(true);
    expect(escape.some((s) => !isOutside(standsOf(s.id)))).toBe(true);
  });

  it('the room goes before the unit: a state of the escape in a room of the temple is not outside, one in a room before the gate is', () => {
    expect(isOutside({ at: 'x', unit: 'escape', room: 'roots' })).toBe(false);
    expect(isOutside({ at: 'x', unit: 'escape', room: 'causeway' })).toBe(true);
    expect(isOutside({ at: 'x', unit: 'escape' })).toBe(false);
    expect(() => isOutside({ at: 'x', unit: '' })).toThrow(/not handed in/);
  });

  it('A08 runs with the walker where he stands outside and nowhere else', () => {
    for (const s of states) {
      const stands = standsOf(s.id);
      const beds = ids(bedsFor({ unit: s.unit, holds: bedHolds({ stands, headUnder: false, atTheEnd: false }) }));
      expect(beds.includes('A08'), s.id).toBe(isOutside(stands));
      expect(beds, s.id).toContain('A07');
    }
  });
});

describe('Head under', () => {
  it('A13 runs while the walk\'s own field says the head is under, in the two units the table gives it', () => {
    for (const unit of ['crossing', 'flooded']) {
      const stands = { at: 'x', unit };
      expect(ids(bedsFor({ unit, holds: bedHolds({ stands, headUnder: true, atTheEnd: false }) }))).toContain('A13');
      expect(ids(bedsFor({ unit, holds: bedHolds({ stands, headUnder: false, atTheEnd: false }) }))).not.toContain('A13');
    }
    expect(ids(bedsFor({ unit: 'heart', holds: bedHolds({ stands: { at: 'x', unit: 'heart' }, headUnder: true, atTheEnd: false }) }))).not.toContain('A13');
  });
});

describe('at the boat', () => {
  it('the three states are rows of the walk\'s table, of the escape, in the walk\'s order, and the last three of it', () => {
    const escape = states.filter((s) => s.unit === 'escape').map((s) => s.id);
    expect(escape.slice(-BOAT_STATES.length)).toEqual([...BOAT_STATES]);
    expect(BOAT_STATES[BOAT_STATES.length - 1]).toBe(END_STATE);
  });

  it('A06 runs in the escape from the flight on, and in no state of the escape before it', () => {
    for (const s of states.filter((x) => x.unit === 'escape')) {
      const stands = standsOf(s.id);
      expect(atTheBoat(stands), s.id).toBe(BOAT_STATES.includes(s.id));
      const beds = ids(bedsFor({ unit: 'escape', holds: bedHolds({ stands, headUnder: false, atTheEnd: false }) }));
      expect(beds.includes('A06'), s.id).toBe(BOAT_STATES.includes(s.id));
    }
  });

  it('at the landing A06 runs as built: the table gives it the unit, and it waits for nothing there', () => {
    for (const s of states.filter((x) => x.unit === 'landing')) {
      expect(ids(bedsFor({ unit: 'landing', holds: bedHolds({ stands: standsOf(s.id), headUnder: false, atTheEnd: false }) })), s.id).toContain('A06');
    }
  });
});

describe('at its end', () => {
  it('the cue of the wave that has passed the boat is the one cue of the one row of the walk\'s table that says so', () => {
    const rows = table.areas.flatMap((a) => a.mechanisms).filter((m) => m.changes.startsWith(WAVE_PASSED));
    expect(rows.length).toBe(1);
    expect(rows[0].cuesLater).toBe(true);
    expect(rows[0].cues).toEqual([PASSED]);
    expect(rows[0].area).toBe(table.areas.find((a) => a.unit === 'escape')!.area);
  });

  it('none, two, or a row with two cues is refused', () => {
    expect(() => wavePassedCue([])).toThrow(/0 rows/);
    const row = { changes: `${WAVE_PASSED}: it goes on`, cues: ['X1'], cuesLater: true as const };
    expect(wavePassedCue([row])).toBe('X1');
    expect(() => wavePassedCue([row, row])).toThrow(/2 rows/);
    expect(() => wavePassedCue([{ ...row, cues: ['X1', 'X2'] }])).toThrow(/2 cues/);
    // A row that says so and whose cues come with the act that sets it off is not the one.
    expect(() => wavePassedCue([{ changes: row.changes, cues: ['X1'] }])).toThrow(/0 rows/);
  });

  /** A walk as a list of ticks: where the walker stands and the cues of the tick. Gives whether A19 runs after each. */
  const walk = (ticks: { at: string; cues?: string[] }[]): boolean[] => {
    let held = false;
    return ticks.map((t) => {
      const stands = standsOf(t.at);
      held = atTheEnd(held, stands, t.cues ?? [], PASSED);
      return ids(bedsFor({ unit: stands.unit, holds: bedHolds({ stands, headUnder: false, atTheEnd: held }) })).includes('A19');
    });
  };

  it('the wave first: the bed starts at the tick of the cue, before the state escape.away, and holds through it to the end', () => {
    expect(walk([
      { at: 'escape.flight' }, { at: 'escape.boat' }, { at: 'escape.boat', cues: ['E01', PASSED] }, { at: 'escape.boat' }, { at: 'escape.away' }, { at: 'escape.away' },
    ])).toEqual([false, false, true, true, true, true]);
  });

  it('the state first: a walk that reaches escape.away before the wave has passed starts the bed there, and the cue that comes later changes nothing', () => {
    expect(walk([
      { at: 'escape.flight' }, { at: 'escape.boat' }, { at: 'escape.away' }, { at: 'escape.away', cues: [PASSED] }, { at: 'escape.away' },
    ])).toEqual([false, false, true, true, true]);
  });

  it('a walk in which the wave never passes starts the bed at escape.away', () => {
    expect(walk([{ at: 'escape.boat' }, { at: 'escape.boat', cues: ['E01'] }, { at: 'escape.away' }])).toEqual([false, false, true]);
  });

  it('once it holds it holds, whatever the state: it never ends', () => {
    expect(atTheEnd(true, standsOf('escape.flight'), [], PASSED)).toBe(true);
    expect(atTheEnd(false, standsOf('escape.flight'), [], PASSED)).toBe(false);
    expect(() => atTheEnd(false, standsOf('escape.flight'), [], '')).toThrow(/not handed in/);
  });
});

describe('the words handed to the table of beds', () => {
  it('every word a row of the table waits for is handed in, and no other', () => {
    const asked = new Set(BEDS.flatMap((b) => Object.values(b.asks)));
    const holds = bedHolds({ stands: standsOf('escape.away'), headUnder: false, atTheEnd: true });
    expect(new Set(Object.keys(holds))).toEqual(asked);
    expect(new Set(Object.keys(holds))).toEqual(new Set(Object.values(BED_ASKS)));
    for (const v of Object.values(holds)) expect(typeof v).toBe('boolean');
  });
});
