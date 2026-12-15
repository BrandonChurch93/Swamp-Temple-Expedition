// What each face of a room is (src/sound/faces.ts), by the lead's ruling of Dec 14, 2026, 3:57 PM MT, point 5: "the
// layout's solids say what a face is, read by code; words fill in only the material." And by the lead's rulings of
// Dec 14, 2026, 4:34 PM MT: "sum by what the ear meets. Wall, floor and ceiling of stone count as one kind, stone.";
// "the three faces of trees (boardwalk z+, crossing x+, crossing z+) are open; the two faces of roots in the hall of
// roots (z- and z+) are stone."; "No fourth kind is made now."
//
// First the measure, on made-up boxes whose answer can be worked by hand: a face no solid closes is open; the first
// solid met from the middle closes its part; a solid of kind `void` closes nothing; a turned solid counts by the box
// about it; the shares of a face sum to the whole; the largest sum names the face, wall, floor and ceiling of stone
// summed as one; water is water; wall, floor and ceiling are stone where the words name stone or there are none;
// anything else stops, unless a ruling names that room, that face and that kind.
//
// Then the layout as it lies: six faces a room, each either a row or a stop, never both and never neither; a stop
// is exactly a face whose largest sum is none of the three and that no ruling names; each of the lead's five rulings
// is met by a face, and no face stops; the table is printed. Nothing of the layout's own numbers is pinned here: the
// layout is another's, and may change.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { worldOf } from '../../src/perform/perform-node.ts';
import { FACE_NAMES, HOLE, OPEN, SIDE_NAMES, STONE_KINDS, WATER_KIND, closingOf, faceIs, faceOf, floorUnderWater, holdingBox, keepsOf, roomFaces, sumsOf, type Box, type Closing, type FaceRuling, type RoomFaceRows } from '../../src/sound/faces.ts';
import { RULED_BY, RULED_FACES, facesOf } from '../../src/sound/of-walk.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NEAR = 9;

/** A room of 10 by 4 by 6 about the origin's corner: x 0 to 10, y 0 to 4, z 0 to 6. */
const ROOM: Box = { min: [0, 0, 0], max: [10, 4, 6] };
const solid = (name: string, kind: string, min: [number, number, number], max: [number, number, number], area = 'a'): Closing => ({ area, name, kind, box: { min, max } });
const sharesOf = (read: { shares: { kind: string; share: number }[] }) => Object.fromEntries(read.shares.map((s) => [s.kind, s.share]));

describe('the box that holds a solid', () => {
  it('its size about its centre', () => {
    expect(holdingBox({ name: 's', kind: 'wall', centre: [1, 2, 3], size: [2, 4, 6] })).toEqual({ min: [0, 0, 0], max: [2, 4, 6] });
  });

  it('turned a quarter about y, its two sizes on the plan change places; its height stays', () => {
    const box = holdingBox({ name: 's', kind: 'wall', centre: [0, 0, 0], size: [2, 4, 6], turn_y_deg: 90 });
    expect(box.max[0]).toBeCloseTo(3, NEAR);
    expect(box.max[1]).toBeCloseTo(2, NEAR);
    expect(box.max[2]).toBeCloseTo(1, NEAR);
  });

  it('turned by half a quarter, the box about it is wider than either size', () => {
    const box = holdingBox({ name: 's', kind: 'wall', centre: [0, 0, 0], size: [2, 4, 2], turn_y_deg: 45 });
    expect(box.max[0]).toBeCloseTo(Math.SQRT2, NEAR);
    expect(box.max[2]).toBeCloseTo(Math.SQRT2, NEAR);
  });

  it('a solid with no centre or size of three numbers is refused', () => {
    expect(() => holdingBox({ name: 's', kind: 'wall', centre: [0, 0], size: [1, 1, 1] })).toThrow(/three numbers/);
    expect(() => holdingBox({ name: 's', kind: 'wall', centre: [0, 0, 0], size: [1, Number.NaN, 1] })).toThrow(/three numbers/);
  });

  it('every solid of every area is taken, with the unit of the area that lists it', () => {
    const got = closingOf([{ unit: 'a', solids: [{ name: 'one', kind: 'wall', centre: [0, 0, 0], size: [1, 1, 1] }] }, { unit: 'b', solids: [{ name: 'two', kind: 'water', centre: [0, 0, 0], size: [1, 1, 1] }] }]);
    expect(got.map((s) => `${s.area}: ${s.name} ${s.kind}`)).toEqual(['a: one wall', 'b: two water']);
  });
});

describe('a face, measured from the solids', () => {
  it('a room with no solid has six open faces', () => {
    for (const face of FACE_NAMES) {
      const read = faceOf(ROOM, face, []);
      expect(read.kind, face).toBe(OPEN);
      expect(sharesOf(read), face).toEqual({ [OPEN]: 1 });
    }
  });

  it('the areas of the faces are those of the box', () => {
    const areas = Object.fromEntries(FACE_NAMES.map((f) => [f, faceOf(ROOM, f, []).areaM2]));
    expect(areas).toEqual({ floor: 60, top: 60, 'x-': 24, 'x+': 24, 'z-': 40, 'z+': 40 });
  });

  it('a slab under the whole room closes the floor and no other face', () => {
    const slab = [solid('slab', 'floor', [0, -1, 0], [10, 0, 6])];
    expect(sharesOf(faceOf(ROOM, 'floor', slab))).toEqual({ floor: 1 });
    for (const face of FACE_NAMES.filter((f) => f !== 'floor')) expect(faceOf(ROOM, face, slab).kind, face).toBe(OPEN);
  });

  it('a wall over three tenths of a side closes three tenths of it; the rest is open; the shares sum to the whole', () => {
    const read = faceOf(ROOM, 'z+', [solid('wall', 'wall', [0, 0, 6], [3, 4, 7])]);
    expect(read.shares.map((s) => s.kind)).toEqual([OPEN, 'wall']);
    expect(sharesOf(read).wall).toBeCloseTo(3 / 10, NEAR);
    expect(read.shares.reduce((sum, s) => sum + s.share, 0)).toBeCloseTo(1, NEAR);
    expect(read.kind).toBe(OPEN);
  });

  it('the first solid met from the middle closes its part: water lying over a floor is water there', () => {
    const both = [solid('floor', 'floor', [0, -1, 0], [10, 0, 6]), solid('water', WATER_KIND, [0, 0, 0], [7, 1, 6])];
    const read = faceOf(ROOM, 'floor', both);
    expect(sharesOf(read)[WATER_KIND]).toBeCloseTo(7 / 10, NEAR);
    expect(sharesOf(read).floor).toBeCloseTo(3 / 10, NEAR);
    expect(read.kind).toBe(WATER_KIND);
    // The order they are handed in changes nothing.
    expect(sharesOf(faceOf(ROOM, 'floor', [...both].reverse()))[WATER_KIND]).toBeCloseTo(7 / 10, NEAR);
  });

  it('a solid beyond the face, not reaching its plane, closes nothing; one that stands in the plane does', () => {
    expect(faceOf(ROOM, 'x+', [solid('far', 'wall', [11, 0, 0], [12, 4, 6])]).kind).toBe(OPEN);
    expect(faceOf(ROOM, 'x+', [solid('at', 'wall', [10, 0, 0], [12, 4, 6])]).kind).toBe('wall');
    // One that lies on the other side of the middle is not on the way to this face.
    expect(faceOf(ROOM, 'x+', [solid('behind', 'wall', [0, 0, 0], [1, 4, 6])]).kind).toBe(OPEN);
    expect(faceOf(ROOM, 'x-', [solid('behind', 'wall', [0, 0, 0], [1, 4, 6])]).kind).toBe('wall');
  });

  it('a solid of kind void is a hole: it closes nothing, and what lies beyond it does', () => {
    const read = faceOf(ROOM, 'top', [solid('hole', HOLE, [0, 3, 0], [10, 4, 6]), solid('roof', 'ceiling', [0, 4, 0], [10, 5, 6])]);
    expect(sharesOf(read)).toEqual({ ceiling: 1 });
    expect(faceOf(ROOM, 'top', [solid('hole', HOLE, [0, 3, 0], [10, 4, 6])]).kind).toBe(OPEN);
  });

  it('a solid of another area closes a face as one of the room\'s own does', () => {
    const read = faceOf(ROOM, 'z-', [solid('next door', 'wall', [0, 0, -1], [10, 4, 0], 'b')]);
    expect(read.kind).toBe('wall');
    expect(read.shares[0].solids).toEqual(['b: next door']);
  });

  it('a room that is no box is refused', () => {
    expect(() => faceOf({ min: [0, 0, 0], max: [0, 4, 6] }, 'floor', [])).toThrow(/no box/);
  });
});

describe('what a kind is', () => {
  it('open is open, water is water, and neither by default', () => {
    expect(faceIs(OPEN, [])).toEqual({ is: 'open', byDefault: false });
    expect(faceIs(WATER_KIND, [])).toEqual({ is: 'water', byDefault: false });
  });

  it.each(STONE_KINDS)('%s is stone where the words name stone, and stone by default where there are none', (kind) => {
    expect(faceIs(kind, ['wet dark block stone with green algae and moss'])).toEqual({ is: 'stone', byDefault: false });
    expect(faceIs(kind, [])).toEqual({ is: 'stone', byDefault: true });
  });

  it('wall, floor or ceiling whose words name something that is not stone stops; so does any other kind', () => {
    expect(faceIs('floor', ['old planks'])).toEqual({ is: null, byDefault: false });
    expect(faceIs('floor', ['block stone', 'old planks'])).toEqual({ is: null, byDefault: false });
    for (const kind of ['tree', 'root', 'wood', 'boat', '']) expect(faceIs(kind, []), kind).toEqual({ is: null, byDefault: false });
  });
});

describe('the faces of rooms', () => {
  const rooms = [{ unit: 'r', box: ROOM }];
  const closed = [
    solid('floor', 'floor', [0, -1, 0], [10, 0, 6]), solid('roof', 'ceiling', [0, 4, 0], [10, 5, 6]),
    solid('west', 'wall', [-1, 0, 0], [0, 4, 6]), solid('east', 'wall', [10, 0, 0], [11, 4, 6]),
    solid('north', 'wall', [0, 0, -1], [10, 4, 0]), solid('south', 'wall', [0, 0, 6], [10, 4, 7]),
  ];

  it('a closed stone room: six rows, all stone, all by default where no words are given, and no stop', () => {
    const got = roomFaces(rooms, closed, () => null);
    expect(got.stops).toEqual([]);
    expect(got.rooms[0].faces.map((f) => f.face)).toEqual([...FACE_NAMES]);
    for (const f of got.rooms[0].faces) expect([f.is, f.byDefault, f.share], f.face).toEqual(['stone', true, 1]);
  });

  it('where the words name stone for the solid that closes a face, that face is stone and not by default', () => {
    const got = roomFaces(rooms, closed, (area, name) => (area === 'a' && name === 'west' ? 'block stone' : null));
    expect(got.rooms[0].faces.filter((f) => !f.byDefault).map((f) => f.face)).toEqual(['x-']);
  });

  it('a face whose largest share is none of the three is a stop, with its shares, and is no row', () => {
    const tree = [...closed.filter((s) => s.name !== 'south'), solid('trunk', 'tree', [0, 0, 6], [6, 4, 7])];
    const got = roomFaces(rooms, tree, () => null);
    expect(got.stops.map((s) => `${s.unit} ${s.face} ${s.kind}`)).toEqual(['r z+ tree']);
    expect(got.stops[0].shares.map((s) => s.kind)).toEqual(['tree', OPEN]);
    expect(got.rooms[0].faces.map((f) => f.face)).toEqual(FACE_NAMES.filter((f) => f !== 'z+'));
    // The same trunk over less than half of the face stops nothing: the face is open.
    const less = [...closed.filter((s) => s.name !== 'south'), solid('trunk', 'tree', [0, 0, 6], [4, 4, 7])];
    expect(roomFaces(rooms, less, () => null).stops).toEqual([]);
  });

  // The lead's ruling of Dec 14, 2026, 4:34 PM MT: "sum by what the ear meets. Wall, floor and ceiling of stone count as one kind, stone."
  const under = (...parts: Closing[]) => [...closed.filter((x) => x.name !== 'floor'), ...parts];
  const floorRow = (got: ReturnType<typeof roomFaces>) => got.rooms[0].faces.find((f) => f.face === 'floor');

  it('wall, floor and ceiling of stone count as one: water over four tenths of a floor, a floor over three and a wall over three is stone', () => {
    const got = roomFaces(rooms, under(solid('pool', 'water', [0, -1, 0], [4, 0, 6]), solid('slab', 'floor', [4, -1, 0], [7, 0, 6]), solid('foot', 'wall', [7, -1, 0], [10, 0, 6])), () => null);
    expect(got.stops).toEqual([]);
    const f = floorRow(got)!;
    // The largest single kind is still the water, as the layout writes it; the face is what the largest sum is.
    expect([f.kind, f.is, f.byDefault, f.ruledBy]).toEqual(['water', 'stone', true, null]);
    expect(f.share).toBeCloseTo(0.4, NEAR);
    expect(f.sums.map((x) => [x.what, x.is, x.kinds])).toEqual([['stone', 'stone', ['floor', 'wall']], ['water', 'water', ['water']]]);
    expect(f.sums[0].share).toBeCloseTo(0.6, NEAR);
    expect(f.sums.reduce((sum, x) => sum + x.share, 0)).toBeCloseTo(1, NEAR);
    // The same water over more than the stone together stays water.
    const more = roomFaces(rooms, under(solid('pool', 'water', [0, -1, 0], [6, 0, 6]), solid('slab', 'floor', [6, -1, 0], [8, 0, 6]), solid('foot', 'wall', [8, -1, 0], [10, 0, 6])), () => null);
    expect(floorRow(more)!.is).toBe('water');
  });

  it('a kind that is none of the three is summed with no other: two of them that together are the most do not stop a face that is open by its largest sum', () => {
    const parts = under(solid('trunk', 'tree', [0, -1, 0], [3, 0, 6]), solid('knot', 'root', [3, -1, 0], [6, 0, 6]));
    const got = roomFaces(rooms, parts, () => null);
    expect(got.stops).toEqual([]);
    expect(floorRow(got)!.is).toBe('open');
    expect(floorRow(got)!.sums.map((x) => x.what)).toEqual(['open', 'tree', 'root']);
    // And a floor the inventory names as planks is not summed with the stone: it stands alone, by its kind.
    const planks = under(solid('deck', 'floor', [0, -1, 0], [4, 0, 6]), solid('slab', 'ceiling', [4, -1, 0], [7.5, 0, 6]), solid('foot', 'wall', [7.5, -1, 0], [10, 0, 6]));
    const words = (_: string, name: string) => (name === 'deck' ? 'old planks' : null);
    const mixed = roomFaces(rooms, planks, words);
    expect(floorRow(mixed)!.is).toBe('stone');
    expect(floorRow(mixed)!.sums.map((x) => [x.what, x.is])).toEqual([['stone', 'stone'], ['floor', null]]);
    const most = roomFaces(rooms, under(solid('deck', 'floor', [0, -1, 0], [6, 0, 6]), solid('foot', 'wall', [6, -1, 0], [10, 0, 6])), words);
    expect(most.stops.map((x) => `${x.unit} ${x.face} ${x.kind}`)).toEqual(['r floor floor']);
  });

  it('the sums stand the largest first, two alike in the order they were first met, and change nothing of the shares', () => {
    const shares = [{ kind: 'tree', areaM2: 3, share: 0.3, solids: [] }, { kind: 'wall', areaM2: 2, share: 0.2, solids: [] }, { kind: OPEN, areaM2: 3, share: 0.3, solids: [] }, { kind: 'ceiling', areaM2: 2, share: 0.2, solids: [] }];
    const before = JSON.stringify(shares);
    const got = sumsOf(shares, (x) => faceIs(x.kind, []));
    expect(got.map((x) => x.what)).toEqual(['stone', 'tree', 'open']);
    expect(got[0].share).toBeCloseTo(0.4, NEAR);
    expect(got[0].byDefault).toBe(true);
    expect(JSON.stringify(shares)).toBe(before);
  });

  it('a ruling says what a face is where its largest sum is none of the three: for that room, that face and that kind alone', () => {
    const tree = [...closed.filter((x) => x.name !== 'south'), solid('trunk', 'tree', [0, 0, 6], [6, 4, 7])];
    const ruling: FaceRuling = { unit: 'r', face: 'z+', kind: 'tree', is: 'open', by: 'a ruling of the test' };
    const got = roomFaces(rooms, tree, () => null, [ruling]);
    expect(got.stops).toEqual([]);
    const f = got.rooms[0].faces.find((x) => x.face === 'z+')!;
    expect([f.kind, f.is, f.byDefault, f.ruledBy]).toEqual(['tree', 'open', false, 'a ruling of the test']);
    expect(f.sums[0].what).toBe('tree');
    expect(roomFaces(rooms, tree, () => null, [{ ...ruling, is: 'stone' }]).rooms[0].faces.find((x) => x.face === 'z+')!.is).toBe('stone');
    // Another room, another face or another kind: the ruling is not that face's, and the face stops as before.
    for (const other of [{ ...ruling, unit: 'q' }, { ...ruling, face: 'z-' as const }, { ...ruling, kind: 'root' }]) {
      expect(roomFaces(rooms, tree, () => null, [other]).stops.map((x) => `${x.unit} ${x.face} ${x.kind}`), JSON.stringify(other)).toEqual(['r z+ tree']);
    }
    // No other face is marked by it.
    expect(got.rooms[0].faces.filter((x) => x.ruledBy !== null).map((x) => x.face)).toEqual(['z+']);
  });

  it('a ruling changes nothing of a face that the measure settles: where the kind it names is no longer the most, the face is what its largest sum is', () => {
    const less = [...closed.filter((x) => x.name !== 'south'), solid('trunk', 'tree', [0, 0, 6], [4, 4, 7])];
    const got = roomFaces(rooms, less, () => null, [{ unit: 'r', face: 'z+', kind: 'tree', is: 'stone', by: 'a ruling of the test' }]);
    const f = got.rooms[0].faces.find((x) => x.face === 'z+')!;
    expect([f.is, f.ruledBy]).toEqual(['open', null]);
    // And where another kind has become the most, the ruling does not reach it: the face stops.
    const root = [...closed.filter((x) => x.name !== 'south'), solid('knot', 'root', [0, 0, 6], [6, 4, 7])];
    expect(roomFaces(rooms, root, () => null, [{ unit: 'r', face: 'z+', kind: 'tree', is: 'open', by: 'a ruling of the test' }]).stops.map((x) => x.kind)).toEqual(['root']);
  });

  it('what the faces keep: the floor and the top by what they are, the four sides by area', () => {
    const keeps = { stone: 0.9, water: 0.6, open: 0 };
    const open = closed.filter((s) => s.name !== 'south' && s.name !== 'roof');
    const row = roomFaces(rooms, open, () => null).rooms[0];
    const got = keepsOf(row, keeps);
    expect(got.floor).toBe(keeps.stone);
    expect(got.top).toBe(keeps.open);
    // Sides: x- 24 and x+ 24 and z- 40 of stone, z+ 40 open, of 128 in all.
    expect(got.walls).toBeCloseTo((88 * keeps.stone) / 128, NEAR);
    expect(keepsOf(row, keeps, 'water').floor).toBe(keeps.water);
    expect(keepsOf(row, keeps, 'water').walls).toBe(got.walls);
  });

  it('a room with a face stopped on gives no sum, and a number not handed in is refused', () => {
    const half: RoomFaceRows = { unit: 'r', box: ROOM, faces: roomFaces(rooms, closed, () => null).rooms[0].faces.filter((f) => f.face !== 'top') };
    expect(() => keepsOf(half, { stone: 1, water: 1, open: 0 })).toThrow(/no face top/);
    expect(() => keepsOf(half, { stone: 1, water: Number.NaN, open: 0 })).toThrow(/water/);
  });

  it('in the escape a floor counts as water from the level that stands over it, and not at it or under it', () => {
    expect(floorUnderWater(null, 0)).toBe(false);
    expect(floorUnderWater(-0.5, 0)).toBe(false);
    expect(floorUnderWater(0, 0)).toBe(false);
    expect(floorUnderWater(0.01, 0)).toBe(true);
    expect(() => floorUnderWater(1, Number.NaN)).toThrow(/not handed in/);
  });
});

describe('the layout as it lies', () => {
  const world = worldOf(ROOT);
  const got = facesOf(world);
  const numbers = soundNumbers(JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')));

  it('every room of the config that the layout gives a box has six faces, each a row or a stop and never both', () => {
    expect(got.rooms.length).toBeGreaterThan(0);
    const layout = world.sources.layout as unknown as { areas: { unit: string; bounds?: unknown }[] };
    const units = numbers.rooms.map((r) => r.unit).filter((u) => layout.areas.some((a) => a.unit === u && a.bounds !== undefined));
    expect(got.rooms.map((r) => r.unit).sort()).toEqual([...units].sort());
    for (const room of got.rooms) {
      const rows = room.faces.map((f) => f.face);
      const stops = got.stops.filter((s) => s.unit === room.unit).map((s) => s.face);
      expect([...rows, ...stops].sort(), room.unit).toEqual([...FACE_NAMES].sort());
      for (const f of room.faces) expect(f.shares.reduce((sum, s) => sum + s.share, 0), `${room.unit} ${f.face}`).toBeCloseTo(1, NEAR);
    }
  });

  it('a row is stone, water or open by its largest sum, or by a ruling of the lead for that face; a stop is a face whose largest sum is none of the three and that no ruling names', () => {
    for (const room of got.rooms) {
      for (const f of room.faces) {
        const at = `${room.unit} ${f.face}`;
        expect(f.kind, at).toBe(f.shares[0].kind);
        expect(f.sums.reduce((sum, x) => sum + x.share, 0), at).toBeCloseTo(1, NEAR);
        for (const later of f.sums.slice(1)) expect(later.share, at).toBeLessThanOrEqual(f.sums[0].share);
        const most = f.sums[0];
        if (f.ruledBy === null) {
          expect(most.is, at).toBe(f.is);
          if (f.is === 'open') expect(most.kinds, at).toEqual([OPEN]);
          else if (f.is === 'water') expect(most.kinds, at).toEqual([WATER_KIND]);
          else for (const kind of most.kinds) expect(STONE_KINDS, at).toContain(kind);
        } else {
          expect(most.is, at).toBeNull();
          const ruling = RULED_FACES.filter((r) => r.unit === room.unit && r.face === f.face && r.kind === most.what);
          expect(ruling.map((r) => [r.is, r.by]), at).toEqual([[f.is, f.ruledBy]]);
        }
      }
    }
    for (const stop of got.stops) {
      expect(stop.sums[0].is, `${stop.unit} ${stop.face}`).toBeNull();
      expect(stop.kind).toBe(stop.sums[0].what);
      expect(RULED_FACES.some((r) => r.unit === stop.unit && r.face === stop.face && r.kind === stop.kind), `${stop.unit} ${stop.face}`).toBe(false);
    }
  });

  it('the lead\'s five rulings of Dec 14, 2026: three faces of trees are open, two faces of roots are stone, each is met by a face of the layout, and no fourth kind is made', () => {
    expect(RULED_FACES.map((r) => `${r.unit} ${r.face} ${r.kind} ${r.is}`)).toEqual(['boardwalk z+ tree open', 'crossing x+ tree open', 'crossing z+ tree open', 'roots z- root stone', 'roots z+ root stone']);
    for (const r of RULED_FACES) expect(r.by).toBe(RULED_BY);
    expect(RULED_BY).toBe("the lead's ruling of Dec 14, 2026");
    const marked = got.rooms.flatMap((room) => room.faces.filter((f) => f.ruledBy !== null).map((f) => `${room.unit} ${f.face} ${f.sums[0].what} ${f.is}`));
    // A ruling the layout no longer meets is named here: the face is then measured again, and the ruling is the lead's to take back.
    expect(marked.sort()).toEqual(RULED_FACES.map((r) => `${r.unit} ${r.face} ${r.kind} ${r.is}`).sort());
    for (const room of got.rooms) for (const f of room.faces) expect(['stone', 'water', 'open'], `${room.unit} ${f.face}`).toContain(f.is);
  });

  it('with the sum and the five rulings no face of the layout stops; without the rulings exactly those five stop', () => {
    expect(got.stops.map((x) => `${x.unit} ${x.face} ${x.kind}`)).toEqual([]);
    const bare = facesOf(world, []);
    expect(bare.stops.map((x) => `${x.unit} ${x.face} ${x.kind}`).sort()).toEqual(RULED_FACES.map((r) => `${r.unit} ${r.face} ${r.kind}`).sort());
  });

  it('by the sum exactly two faces of the layout are another thing than their largest single kind alone would say: the gate\'s floor (water the most, stone together more) and the log run\'s z- face (open the most, stone together more)', () => {
    const alone = (kind: string) => (kind === OPEN ? 'open' : kind === WATER_KIND ? 'water' : STONE_KINDS.includes(kind) ? 'stone' : null);
    const turned = got.rooms.flatMap((room) => room.faces.filter((f) => f.ruledBy === null && alone(f.kind) !== f.is).map((f) => `${room.unit} ${f.face}: ${f.kind} the most, ${f.is} by the sum`));
    expect(turned).toEqual(['gate floor: water the most, stone by the sum', 'logrun z-: open the most, stone by the sum']);
    // Each by a little: the stone together is over half of the face, the largest single kind under it.
    for (const [unit, face] of [['gate', 'floor'], ['logrun', 'z-']]) {
      const f = got.rooms.find((room) => room.unit === unit)!.faces.find((x) => x.face === face)!;
      expect(f.sums[0].share, `${unit} ${face}`).toBeGreaterThan(f.share);
      expect(f.sums[0].share, `${unit} ${face}`).toBeGreaterThan(1 / 2);
    }
  });

  it('the table, one row a room, printed and not pinned', () => {
    const pct = (v: number) => (v * 100).toFixed(1);
    const lines = got.rooms.map((room) => {
      const cells = FACE_NAMES.map((face) => {
        const f = room.faces.find((x) => x.face === face);
        if (f) return `${face} ${f.is}${f.byDefault ? '*' : ''}${f.ruledBy === null ? '' : ' RULED'} (${f.sums[0].kinds.length > 1 || f.sums[0].kinds[0] !== f.kind ? `${f.sums[0].what} together ${pct(f.sums[0].share)} of ${f.shares.map((x) => `${x.kind} ${pct(x.share)}`).join(', ')}` : f.ruledBy === null ? `${f.kind} ${pct(f.share)}` : f.shares.map((x) => `${x.kind} ${pct(x.share)}`).join(', ')})`;
        const s = got.stops.find((x) => x.unit === room.unit && x.face === face)!;
        return `${face} STOP (${s.shares.map((x) => `${x.kind} ${pct(x.share)}`).join(', ')})`;
      });
      return `${room.unit}: ${cells.join('; ')}`;
    });
    const byDefault = got.rooms.flatMap((r) => r.faces.filter((f) => f.byDefault).map((f) => `${r.unit} ${f.face}`));
    const named = got.rooms.flatMap((r) => r.faces.filter((f) => f.is === 'stone' && !f.byDefault).map((f) => `${r.unit} ${f.face}`));
    console.log([`THE FACES (a star: stone by default, the inventory names no material; RULED: by ${RULED_BY})`, ...lines, `stone by default: ${byDefault.length}: ${byDefault.join(', ')}`, `stone by the inventory's words: ${named.length}: ${named.join(', ')}`, `stops: ${got.stops.length}`, `solids the inventory names a material for: ${got.materials}`].join('\n'));
    expect(lines.length).toBe(got.rooms.length);
    for (const side of SIDE_NAMES) expect(FACE_NAMES).toContain(side);
  });
});
