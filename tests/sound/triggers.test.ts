// The words the beds wait for, as they hold at a tick (src/sound/triggers.ts), by the lead's ruling of Dec 14, 2026,
// 3:57 PM MT, and for the beds of the escape by his ruling SB-12 of the same day, row 12. What is held:
//   outside (A08): the unit of the state, or its room where the row has one, is a unit of A01, read from the one
//   table of beds; a table whose row A01 is another gives another outside, so there is no second copy;
//   Head under (A13): the walk's own field;
//   at the boat (A06): from the state escape.flight on, through escape.boat and escape.away;
//   the escape's five beds (A15 to A19), at its end among them: "by the walk, not by the unit alone ... Flood roar,
//   Rising water and Falling grit from take to squeeze; Collapse rumble from take to look; After from look to the
//   end." Each runs at the states the walk comes to after the act its row starts at, and not after an act that ends
//   it. (Until that ruling A19 began at the cue of the wave that has passed the boat, or at the state escape.away
//   where a walk reached that first; the cases that held that order are replaced by the cases below.)
// The ids of the states, the acts and the bed rows are held against the walk's own table, built here from the files.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { buildWalkTable } from '../../src/walk/table.ts';
import { BEDS, BED_ASKS, bedsFor, type Bed } from '../../src/sound/beds.ts';
import { BOAT_STATES, OUTSIDE_BED, atTheBoat, bedHolds, isOutside, outsideUnits, runsAtOf, runsByTheWalk, statesAfter, type ActOf, type Stands } from '../../src/sound/triggers.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const table = buildWalkTable(readWalkSources(ROOT));
const states = table.areas.flatMap((a) => a.states);
const standsOf = (id: string): Stands => {
  const row = states.find((s) => s.id === id);
  if (!row) throw new Error(`the walk's table has no state ${id}`);
  return row.room === undefined ? { at: row.id, unit: row.unit } : { at: row.id, unit: row.unit, room: row.room };
};
const acts = table.areas.flatMap((a) => a.acts);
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

describe('the beds of the escape, by the walk\'s own rows', () => {
  const ESCAPE_BEDS = ['A15', 'A16', 'A17', 'A18', 'A19'];
  const rowOf = (bed: string) => table.beds.filter((r) => r.cue === bed);
  const actOf = (id: string) => acts.find((a) => a.id === id)!;
  const escape = states.filter((s) => s.unit === 'escape').map((s) => s.id);
  const runsAt = new Map(ESCAPE_BEDS.map((bed) => [bed, runsAtOf(rowOf(bed)[0], acts)]));
  /** The beds of the table that run at a state of the walk: by the unit, the words they wait for, and the walk's rows. */
  const bedsAt = (at: string, rows: ReadonlyMap<string, ReadonlySet<string>> = runsAt): string[] => {
    const stands = standsOf(at);
    const end = runsByTheWalk('A19', stands, rows);
    return ids(bedsFor({ unit: stands.unit, holds: bedHolds({ stands, headUnder: false, atTheEnd: end }) }).filter((b) => runsByTheWalk(b.id, stands, rows)));
  };

  it('the five are the beds the table of beds gives to the escape alone, and the walk\'s table has one row for each', () => {
    expect(BEDS.filter((b) => b.units.length === 1 && b.units[0] === 'escape').map((b) => b.id)).toEqual(ESCAPE_BEDS);
    for (const bed of ESCAPE_BEDS) expect(rowOf(bed).length, bed).toBe(1);
  });

  it('the rows name the acts the ruling names: three from take to squeeze, the rumble from take to look, After from look with no end', () => {
    const words = (bed: string) => { const row = rowOf(bed)[0]; return { starts: actOf(row.starts).verb, ends: row.ends.map((e) => actOf(e).verb) }; };
    for (const bed of ['A15', 'A16', 'A18']) expect(words(bed), bed).toEqual({ starts: 'take', ends: ['squeeze through'] });
    expect(words('A17')).toEqual({ starts: 'take', ends: ['look back'] });
    expect(words('A19')).toEqual({ starts: 'look back', ends: [] });
    // The three acts are of the escape, and each leads into a state of it.
    for (const bed of ESCAPE_BEDS) for (const id of [rowOf(bed)[0].starts, ...rowOf(bed)[0].ends]) expect(escape, id).toContain(actOf(id).to);
  });

  it('the states after an act: the state it leads to and every state the acts lead on to from there, a way round counted once', () => {
    const made: ActOf[] = [{ id: 'a', from: 's0', to: 's1' }, { id: 'b', from: 's1', to: 's2' }, { id: 'back', from: 's2', to: 's1' }, { id: 'c', from: 's2', to: 's3' }, { id: 'd', from: 's9', to: 's0' }];
    expect([...statesAfter('a', made)].sort()).toEqual(['s1', 's2', 's3']);
    expect([...statesAfter('c', made)]).toEqual(['s3']);
    expect([...runsAtOf({ cue: 'X', starts: 'a', ends: ['c'] }, made)].sort()).toEqual(['s1', 's2']);
    expect([...runsAtOf({ cue: 'X', starts: 'a', ends: [] }, made)].sort()).toEqual(['s1', 's2', 's3']);
    expect(() => statesAfter('none', made)).toThrow(/no act none/);
  });

  it('by the walk\'s table: the three run in every state of the escape up to the gap and in none after it; the rumble in every state but the last; After in the last alone', () => {
    const after = (verb: string) => statesAfter(acts.find((a) => a.verb === verb && escape.includes(a.to))!.id, acts);
    const pastGap = after('squeeze through');
    const pastLook = after('look back');
    expect(escape.filter((s) => pastGap.has(s))).toEqual(['escape.forecourt', 'escape.flight', 'escape.boat', 'escape.away']);
    expect([...pastLook]).toEqual(['escape.away']);
    for (const bed of ['A15', 'A16', 'A18']) expect([...runsAt.get(bed)!].sort(), bed).toEqual(escape.filter((s) => !pastGap.has(s)).sort());
    expect([...runsAt.get('A17')!].sort()).toEqual(escape.filter((s) => !pastLook.has(s)).sort());
    expect([...runsAt.get('A19')!]).toEqual(['escape.away']);
    // Every state of the escape comes after the act take, and no state of another unit does.
    expect([...after('take')].sort()).toEqual([...escape].sort());
  });

  it('a walk out: at each state of the escape the beds of the five that run are those of the ruling', () => {
    for (const at of escape) {
      const got = bedsAt(at).filter((b) => ESCAPE_BEDS.includes(b));
      const want = at === 'escape.away' ? ['A19'] : ['escape.forecourt', 'escape.flight', 'escape.boat'].includes(at) ? ['A17'] : ['A15', 'A16', 'A17', 'A18'];
      expect(got, at).toEqual(want);
    }
  });

  it('a walker set back in the escape, or who turns back through a doorway, stands at a state before the gap: the beds run on', () => {
    for (const at of escape.filter((s) => s.includes('behind'))) expect(bedsAt(at).filter((b) => ESCAPE_BEDS.includes(b)), at).toEqual(['A15', 'A16', 'A17', 'A18']);
    expect(escape.filter((s) => s.includes('behind')).length).toBeGreaterThan(0);
  });

  it('a bed the walk\'s rows are not handed in for runs by the unit alone, and the bed of the end is then at its end through the whole unit', () => {
    const none = new Map<string, Set<string>>();
    expect(runsByTheWalk('A15', standsOf('escape.away'), none)).toBe(true);
    expect(bedsAt('escape.flight', none).filter((b) => ESCAPE_BEDS.includes(b))).toEqual(ESCAPE_BEDS);
  });

  it('in no state of another unit does one of the five run', () => {
    for (const s of states.filter((x) => x.unit !== 'escape')) expect(bedsAt(s.id).filter((b) => ESCAPE_BEDS.includes(b)), s.id).toEqual([]);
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
