// Where the placed beds play from (src/sound/places.ts): the lead's ruling SB-12 of Dec 14, 2026, rows 7 to 10,
// "starting places, not heard, heard again when the sound is judged at the end". What is held:
//   the table is the ruling's rows, and every unit and solid it names stands in the layout, once;
//   the point of a solid nearest to a head, on a plain solid and on a turned one, by the walk's own turn;
//   of several solids taken together the nearest of their points; its height is the water's surface of the unit as
//   the layout gives it, and where the layout gives none the solid's lowest face, which is told;
//   the fixed point of a unit's box: the middle of its longer floor side, one quarter across its shorter from the
//   face of the lower number, at the floor or the water's surface, whichever is the higher; a solid it lies inside
//   is told and the point is left there;
//   the middle of a solid; straight above the head, the top of the box of the room the head is in, handed in with
//   the tick (the lead's ruling SB-13, point 5), and refused where no top is handed in;
//   the file is sums and one table: it reaches for nothing, reads no clock, names no device, page or file.
// The places of the real layout are printed, not pinned: the layout is another builder's and may change.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { turned } from '../../src/walk/geometry.ts';
import { BEDS } from '../../src/sound/beds.ts';
import { PLACES_RULED_BY, RULED_PLACES, holds, nearestOn, placeAt, placedVoices, turnedOnPlan, voiceId, type PlaceArea, type PlaceBox, type RuledPlace } from '../../src/sound/places.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NEAR = 9;
const layout = JSON.parse(readFileSync(resolve(ROOT, 'world/layout.json'), 'utf8')) as { areas: PlaceArea[] };
const areaOf = (unit: string) => layout.areas.find((a) => a.unit === unit)!;
type Vec3 = [number, number, number];
const near = (got: readonly number[], want: readonly number[], what = '') => got.forEach((v, i) => expect(v, `${what} [${i}]`).toBeCloseTo(want[i], NEAR));

describe('the table of the ruling', () => {
  it('says whose ruling it is and as what: starting places, not heard', () => {
    expect(PLACES_RULED_BY).toBe("the lead's ruling of Dec 14, 2026: starting places, not heard, heard again when the sound is judged at the end");
  });

  it('has the rows of the ruling: A04 by three units with four voices, A10 by five units, A11 at the beam, A18 above the head', () => {
    const rows = (bed: string) => RULED_PLACES.filter((r) => r.bed === bed);
    expect(rows('A04').map((r) => [r.unit, r.voices.length])).toEqual([['landing', 1], ['boardwalk', 1], ['causeway', 2]]);
    expect(rows('A04').flatMap((r) => r.voices.map((v) => (v.at === 'nearest' ? v.solids : null)))).toEqual([
      ['Landing platform of the dock'], ['Boardwalk, bend 1', 'Boardwalk, bend 2', 'Boardwalk, last run to the break'], ['Kerb, left'], ['Kerb, right'],
    ]);
    expect(rows('A10').map((r) => r.unit)).toEqual(['logrun', 'roots', 'flooded', 'sideroom', 'heart']);
    for (const r of rows('A10')) expect(r.voices).toEqual([{ at: 'point of the box', along: 1 / 2, across: 1 / 4 }]);
    expect(rows('A11')).toEqual([{ bed: 'A11', unit: 'logrun', voices: [{ at: 'middle', solid: 'Beam between the piers' }] }]);
    expect(rows('A18')).toEqual([{ bed: 'A18', unit: 'escape', voices: [{ at: 'above the head' }] }]);
    expect([...new Set(RULED_PLACES.map((r) => r.bed))]).toEqual(['A04', 'A10', 'A11', 'A18']);
  });

  it('each row is a unit the table of beds gives that bed, every unit of the bed has a row, and the bed is one the list calls placed', () => {
    for (const bed of new Set(RULED_PLACES.map((r) => r.bed))) {
      const row = BEDS.find((b) => b.id === bed)!;
      expect(RULED_PLACES.filter((r) => r.bed === bed).map((r) => r.unit).sort(), bed).toEqual([...row.units].sort());
    }
  });

  it('a voice is named by its bed and unit, and by its number where the unit has two', () => {
    expect(voiceId('A04', 'landing', 0, 1)).toBe('bed/A04/landing');
    expect([voiceId('A04', 'causeway', 0, 2), voiceId('A04', 'causeway', 1, 2)]).toEqual(['bed/A04/causeway/1', 'bed/A04/causeway/2']);
  });
});

describe('the nearest point of a solid', () => {
  const plain: PlaceBox = { centre: [4, -0.75, -6], half: [1, 0.05, 2], turnYDeg: 0 };

  it('on a plain solid: each of the three is held within the solid; a point inside it is its own nearest', () => {
    expect(nearestOn(plain, [0, 1.6, 0])).toEqual([3, -0.7, -4]);
    expect(nearestOn(plain, [4.5, 1.6, -9])).toEqual([4.5, -0.7, -8]);
    expect(nearestOn(plain, [9, -3, -6])).toEqual([5, -0.8, -6]);
    expect(nearestOn(plain, [4.2, -0.76, -5])).toEqual([4.2, -0.76, -5]);
  });

  it('the turn about y is the walk\'s own (src/walk/geometry.ts, turned), for every turn of the layout\'s solids and more', () => {
    const turns = new Set<number>([0, 30, 90, -164.4, 180, 270, -45]);
    for (const a of layout.areas) for (const s of a.solids) if (typeof s.turn_y_deg === 'number') turns.add(s.turn_y_deg);
    expect(turns.size).toBeGreaterThan(7);
    for (const deg of turns) for (const [x, z] of [[1, 0], [0, 1], [2.5, -3.25]]) near(turnedOnPlan(x, z, deg), turned(x, z, deg), `turn ${deg}`);
  });

  it('on a turned solid: the point is the plain solid\'s, turned with it', () => {
    for (const deg of [90, -164.4, -153.4, 180, 37]) {
      const box: PlaceBox = { centre: [2, 0, -1], half: [1, 0.05, 4], turnYDeg: deg };
      for (const local of [[5, 1, 0], [0.5, 2, 9], [-3, 0, -7], [0.2, 0, 0.3]] as Vec3[]) {
        // A head given in the solid's own frame, set into the world by the walk's turn.
        const [wx, wz] = turned(local[0], local[2], deg);
        const got = nearestOn(box, [box.centre[0] + wx, local[1], box.centre[2] + wz]);
        const hold = (v: number, half: number) => Math.min(half, Math.max(-half, v));
        const [nx, nz] = turned(hold(local[0], box.half[0]), hold(local[2], box.half[2]), deg);
        near(got, [box.centre[0] + nx, hold(local[1], box.half[1]), box.centre[2] + nz], `turn ${deg}`);
        // No corner or middle of the solid is nearer to the head than the point given.
        const head: Vec3 = [box.centre[0] + wx, local[1], box.centre[2] + wz];
        const far = (p: readonly number[]) => Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2]);
        for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
          const [cx, cz] = turned(sx * box.half[0], sz * box.half[2], deg);
          expect(far(got)).toBeLessThanOrEqual(far([box.centre[0] + cx, box.half[1], box.centre[2] + cz]) + 1e-9);
        }
      }
    }
  });

  it('inside a solid is inside; on its face and outside it is not; a turned solid holds what the plain one holds, turned', () => {
    expect(holds(plain, [4, -0.75, -6])).toBe(true);
    expect(holds(plain, [5, -0.75, -6])).toBe(false);
    expect(holds(plain, [4, -0.6, -6])).toBe(false);
    const quarter: PlaceBox = { centre: [0, 0, 0], half: [1, 1, 4], turnYDeg: 90 };
    expect(holds(quarter, [3, 0, 0])).toBe(true);
    expect(holds(quarter, [0, 0, 3])).toBe(false);
  });

  it('a point on the top face of a floor is on the face and not inside, though the layout\'s decimal numbers do not meet to the last digit', () => {
    const paving: PlaceBox = { centre: [0, -1.15, 0], half: [5, 0.3 / 2, 5], turnYDeg: 0 };
    // The sum the machine makes of the two is not -1 to the last digit, which is why the face has a width.
    expect(-1.15 + 0.3 / 2).not.toBe(-1);
    expect(holds(paving, [1, -1, 1])).toBe(false);
    expect(holds(paving, [1, -1.001, 1])).toBe(true);
  });
});

describe('the voices, read against a layout', () => {
  const made: PlaceArea[] = [
    { unit: 'wet', water_level_y: -1.2, floor_y: -2.2, bounds: { min: [-4, -3, 10], max: [6, 5, 14] }, solids: [{ name: 'a', centre: [-3, -0.75, 0], size: [2, 0.1, 2] }, { name: 'b', centre: [6, -0.75, 0], size: [2, 0.1, 2], turn_y_deg: 90 }] },
    { unit: 'dry', floor_y: 0.5, bounds: { min: [0, 0, -12], max: [4, 4, 0] }, solids: [{ name: 'a', centre: [1, 0.25, -6], size: [1, 0.5, 1] }, { name: 'pier', centre: [1, 1, -6], size: [0.5, 2, 0.5] }] },
  ];

  it('nearest: of several solids the nearest of their points, set to the water\'s surface of the unit', () => {
    const [v] = placedVoices(made, [{ bed: 'X', unit: 'wet', voices: [{ at: 'nearest', solids: ['a', 'b'] }] }]);
    expect(v.id).toBe('bed/X/wet');
    expect(v.told).toEqual([]);
    expect(placeAt(v.rule, [0, 1.6, 0])).toEqual([-2, -1.2, 0]);
    near(placeAt(v.rule, [3, 1.6, 0.5]), [5, -1.2, 0.5]);
    expect(placeAt(v.rule, [6, 1.6, 0])).toEqual([6, -1.2, 0]);
    // Half way between the two, the first named is given.
    expect(placeAt(v.rule, [1.5, 1.6, 0])).toEqual([-2, -1.2, 0]);
  });

  it('nearest, where the layout gives no water\'s surface: the lowest face of its solids, and that is told', () => {
    const [v] = placedVoices(made, [{ bed: 'X', unit: 'dry', voices: [{ at: 'nearest', solids: ['a', 'pier'] }] }]);
    expect(placeAt(v.rule, [3, 1.6, -6])[1]).toBe(0);
    expect(v.told).toEqual(["the layout gives no water's surface in dry: the place of bed/X/dry is set to the lowest face of its solid, 0"]);
  });

  it('a point of the box: along the longer floor side, across the shorter, from the faces of the lower number; at the higher of the floor and the water', () => {
    const words = { at: 'point of the box', along: 1 / 2, across: 1 / 4 } as const;
    const [wet, dry] = placedVoices(made, [{ bed: 'X', unit: 'wet', voices: [words] }, { bed: 'X', unit: 'dry', voices: [words] }]);
    // The box of wet is 10 along x and 4 along z; that of dry 4 along x and 12 along z.
    expect(placeAt(wet.rule, [9, 9, 9])).toEqual([1, -1.2, 11]);
    expect(placeAt(dry.rule, [9, 9, 9])).toEqual([1, 0.5, -6]);
    expect(wet.told).toEqual([]);
    // The point of dry lies on the top face of the solid a (not inside it) and inside the pier: left there, and told.
    expect(dry.told).toEqual(['the place of bed/X/dry lies inside the solid "pier"']);
    const low = placedVoices([{ ...made[0], water_level_y: -2.5 }], [{ bed: 'X', unit: 'wet', voices: [words] }])[0];
    expect(placeAt(low.rule, [0, 0, 0])[1]).toBe(-2.2);
  });

  it('the middle of a solid, wherever the head is; straight above the head, the top of the room handed in with the tick, whatever the unit\'s own box is', () => {
    const [mid, top] = placedVoices(made, [{ bed: 'X', unit: 'dry', voices: [{ at: 'middle', solid: 'pier' }] }, { bed: 'Y', unit: 'wet', voices: [{ at: 'above the head' }] }]);
    expect(top.rule).toEqual({ kind: 'above' });
    for (const head of [[0, 0, 0], [7, 2, -30]] as Vec3[]) {
      expect(placeAt(mid.rule, head)).toEqual([1, 1, -6]);
      // The top of the room of the tick: one room is low, the next is high, and the voice goes with it.
      for (const roomTop of [3.4, 22]) expect(placeAt(top.rule, head, roomTop)).toEqual([head[0], roomTop, head[2]]);
    }
    // The unit's own box is not read: a unit with no box has the voice all the same.
    expect(placedVoices([{ unit: 'wet', solids: [] }], [{ bed: 'Y', unit: 'wet', voices: [{ at: 'above the head' }] }])[0].rule).toEqual({ kind: 'above' });
  });

  it('a voice above the head is refused where no top of a room is handed in: no height is set by guess', () => {
    expect(() => placeAt({ kind: 'above' }, [0, 0, 0])).toThrow(/handed no top of the room the head is in/);
    expect(() => placeAt({ kind: 'above' }, [0, 0, 0], Number.NaN)).toThrow(/handed no top of the room the head is in/);
  });

  it('what the ruling names and the layout does not have is refused, never guessed', () => {
    const one = (r: RuledPlace) => () => placedVoices(made, [r]);
    expect(one({ bed: 'X', unit: 'none', voices: [{ at: 'above the head' }] })).toThrow(/the layout has no such unit/);
    expect(one({ bed: 'X', unit: 'wet', voices: [{ at: 'nearest', solids: ['c'] }] })).toThrow(/has 0 of that name there/);
    expect(() => placedVoices([{ ...made[0], solids: [made[0].solids[0], made[0].solids[0]] }], [{ bed: 'X', unit: 'wet', voices: [{ at: 'middle', solid: 'a' }] }])).toThrow(/has 2 of that name there/);
    expect(() => placedVoices([{ unit: 'wet', solids: [] }], [{ bed: 'X', unit: 'wet', voices: [{ at: 'point of the box', along: 1 / 2, across: 1 / 4 }] }])).toThrow(/gives that unit no box/);
    expect(() => placedVoices([{ unit: 'sq', floor_y: 0, bounds: { min: [0, 0, 0], max: [4, 4, 4] }, solids: [] }], [{ bed: 'X', unit: 'sq', voices: [{ at: 'point of the box', along: 1 / 2, across: 1 / 4 }] }])).toThrow(/two floor sides are alike/);
    expect(() => placedVoices([{ unit: 'nf', bounds: { min: [0, 0, 0], max: [4, 4, 8] }, solids: [] }], [{ bed: 'X', unit: 'nf', voices: [{ at: 'point of the box', along: 1 / 2, across: 1 / 4 }] }])).toThrow(/gives that unit no floor/);
    expect(() => placeAt({ kind: 'nearest', boxes: [], yM: 0 }, [0, 0, 0])).toThrow(/handed no solid/);
  });
});

describe('the ruling against the layout as it stands', () => {
  const voices = placedVoices(layout.areas);
  const voice = (id: string) => voices.find((v) => v.id === id)!;
  const head: Vec3 = [0, 1.6, 0];

  it('every unit and solid the ruling names stands in the layout, once: eleven voices', () => {
    expect(voices.map((v) => v.id)).toEqual([
      'bed/A04/landing', 'bed/A04/boardwalk', 'bed/A04/causeway/1', 'bed/A04/causeway/2',
      'bed/A10/logrun', 'bed/A10/roots', 'bed/A10/flooded', 'bed/A10/sideroom', 'bed/A10/heart', 'bed/A11/logrun', 'bed/A18/escape',
    ]);
  });

  it('A04: the layout gives the water\'s surface in each of its three units, so no place is set to a solid\'s lowest face', () => {
    for (const v of voices.filter((x) => x.bed === 'A04')) {
      expect(v.told, v.id).toEqual([]);
      expect(v.rule.kind).toBe('nearest');
      if (v.rule.kind === 'nearest') expect(v.rule.yM, v.id).toBe(areaOf(v.unit).water_level_y);
    }
    const boardwalk = voice('bed/A04/boardwalk').rule;
    expect(boardwalk.kind === 'nearest' && boardwalk.boxes.length).toBe(RULED_PLACES.find((r) => r.unit === 'boardwalk')!.voices.flatMap((w) => (w.at === 'nearest' ? w.solids : [])).length);
  });

  it('A04: the point given lies on its solid in plan, and no nearer point of the solid\'s corners and middles is passed over', () => {
    for (const v of voices.filter((x) => x.bed === 'A04')) {
      if (v.rule.kind !== 'nearest') continue;
      for (const from of [head, [3, 1.6, 50], [-6, 1.2, 12]] as Vec3[]) {
        const p = placeAt(v.rule, from);
        const onOne = v.rule.boxes.some((b) => { const n = nearestOn(b, [p[0], b.centre[1], p[2]]); return Math.hypot(n[0] - p[0], n[2] - p[2]) < 1e-9; });
        expect(onOne, v.id).toBe(true);
        const far = (q: readonly number[]) => Math.hypot(q[0] - from[0], q[1] - from[1], q[2] - from[2]);
        const best = Math.min(...v.rule.boxes.map((b) => far(nearestOn(b, from))));
        for (const b of v.rule.boxes) for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
          const [cx, cz] = turned(sx * b.half[0], sz * b.half[2], b.turnYDeg);
          expect(best, v.id).toBeLessThanOrEqual(far([b.centre[0] + cx, b.centre[1] + b.half[1], b.centre[2] + cz]) + 1e-9);
        }
      }
    }
  });

  it('A10: each point lies in its unit\'s box, at the higher of the floor and the water\'s surface, half along the longer floor side and a quarter across the shorter', () => {
    for (const v of voices.filter((x) => x.bed === 'A10')) {
      const area = areaOf(v.unit);
      const { min, max } = area.bounds!;
      const p = placeAt(v.rule, head);
      const [x, z] = [max[0] - min[0], max[2] - min[2]];
      const [fx, fz] = [(p[0] - min[0]) / x, (p[2] - min[2]) / z];
      near(x > z ? [fx, fz] : [fz, fx], [1 / 2, 1 / 4], v.id);
      const water = area.water_level_y;
      expect(p[1], v.id).toBe(typeof water === 'number' ? Math.max(area.floor_y as number, water) : area.floor_y);
    }
  });

  it('A11 is at the middle of the beam; A18 is straight above the head at the top of the room handed in, and reads nothing of the box of the escape', () => {
    const beam = areaOf('logrun').solids.find((s) => s.name === 'Beam between the piers')!;
    expect(placeAt(voice('bed/A11/logrun').rule, head)).toEqual(beam.centre);
    expect(voice('bed/A18/escape').rule).toEqual({ kind: 'above' });
    for (const room of ['heart', 'flooded', 'roots', 'logrun']) {
      const top = areaOf(room).bounds!.max[1];
      expect(placeAt(voice('bed/A18/escape').rule, [3, 1.6, -8], top), room).toEqual([3, top, -8]);
    }
  });

  it('the places, and what the ruling asks to be told, printed and not pinned', () => {
    const fixed = voices.filter((v) => v.rule.kind === 'fixed').map((v) => `${v.id} at ${JSON.stringify(placeAt(v.rule, head))}`);
    const told = voices.flatMap((v) => v.told);
    console.log([
      `THE PLACED BEDS, ${PLACES_RULED_BY}: ${voices.length} voices`,
      `  fixed: ${fixed.join('; ')}`,
      `  nearest, the height: ${voices.filter((v) => v.rule.kind === 'nearest').map((v) => `${v.id} ${v.rule.kind === 'nearest' ? v.rule.yM : ''}`).join('; ')}`,
      `  above the head, at the top of the room of the tick: ${voices.filter((v) => v.rule.kind === 'above').map((v) => v.id).join('; ')}`,
      `  to be told (${told.length}): ${told.length ? told.join('; ') : 'nothing'}`,
    ].join('\n'));
    expect(voices.length).toBeGreaterThan(0);
  });
});

describe('the file, read as text', () => {
  const text = readFileSync(resolve(ROOT, 'src/sound/places.ts'), 'utf8');
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, '')).join('\n');

  it('reaches for no other file, reads no clock of the machine, draws no chance, and names no device, page, file or net', () => {
    expect(code).not.toMatch(/^\s*import\b/m);
    expect(code).not.toMatch(/\brequire\s*\(|\bimport\s*\(/);
    for (const word of [/\bDate\b/, /\bperformance\b/, /Math\.random/, /\bcrypto\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\brequestAnimationFrame\b/, /AudioContext/, /\bAudio(Buffer|Node|Param|Worklet)\w*/,
      /\bwindow\b/, /\bdocument\b/, /\bnavigator\b/, /\bglobalThis\b/, /\bprocess\b/, /\bfetch\b/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /node:/, /\bfs\b/, /readFile|writeFile/, /\bconsole\b/, /\blocalStorage\b/, /\bStream\b/]) expect(code, String(word)).not.toMatch(word);
  });

  it('holds no number of the mix: the numbers that run are 0 to 4 and the quarter turn, the ruling\'s middle and quarter among them, and how near to a face is on it', () => {
    const bare = code.replace(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g, "''");
    const numbers = [...new Set([...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]))].sort();
    expect(numbers).toEqual(['0', '1', '1e-9', '2', '3', '4', '90']);
    expect(code).toMatch(/const ON_FACE_M = 1e-9;/);
    expect(code).toMatch(/const HALF = 1 \/ 2;/);
    expect(code).toMatch(/const QUARTER = 1 \/ 4;/);
    expect(code).not.toMatch(/\bdB\b|\bgain|levelDb|\bDb\b/i);
  });

  it('carries the ruling word for word, and says it is not heard', () => {
    for (const words of ['starting places, not heard, heard again', 'the posts are not counted', 'so that the two are not one sound', 'counted from the face of the lower', 'the point of the top of the unit\'s box straight above the head', 'A18 stands at the top of the box of the room the stretch runs through, as the config\'s own note on the escape reads.', 'Grit and dust pouring from the ceiling.']) expect(text.replace(/\n\/\/\s+/g, ' '), words).toContain(words);
  });
});
