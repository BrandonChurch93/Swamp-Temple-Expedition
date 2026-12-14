// What each face of a room is (src/sound/faces.ts), by the lead's ruling of Dec 14, 2026, 3:57 PM MT, point 5: "the
// layout's solids say what a face is, read by code; words fill in only the material."
//
// First the measure, on made-up boxes whose answer can be worked by hand: a face no solid closes is open; the first
// solid met from the middle closes its part; a solid of kind `void` closes nothing; a turned solid counts by the box
// about it; the shares of a face sum to the whole; the largest share names the face; water is water; wall, floor and
// ceiling are stone where the words name stone or there are none; anything else stops.
//
// Then the layout as it lies: six faces a room, each either a row or a stop, never both and never neither; a stop
// is exactly a face whose largest share is none of the three; the table is printed. Nothing of the layout's own
// numbers is pinned here: the layout is another's, and may change.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { worldOf } from '../../src/perform/perform-node.ts';
import { FACE_NAMES, HOLE, OPEN, SIDE_NAMES, STONE_KINDS, WATER_KIND, closingOf, faceIs, faceOf, floorUnderWater, holdingBox, keepsOf, roomFaces, type Box, type Closing, type RoomFaceRows } from '../../src/sound/faces.ts';
import { facesOf } from '../../src/sound/of-walk.ts';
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

  it('a row is stone, water or open by its largest share; a stop is a face whose largest share is none of the three', () => {
    for (const room of got.rooms) {
      for (const f of room.faces) {
        expect(f.kind, `${room.unit} ${f.face}`).toBe(f.shares[0].kind);
        if (f.kind === OPEN) expect(f.is).toBe('open');
        else if (f.kind === WATER_KIND) expect(f.is).toBe('water');
        else { expect(STONE_KINDS, `${room.unit} ${f.face}`).toContain(f.kind); expect(f.is).toBe('stone'); }
      }
    }
    for (const s of got.stops) expect([OPEN, WATER_KIND, ...STONE_KINDS], `${s.unit} ${s.face}`).not.toContain(s.kind);
  });

  it('the table, one row a room, printed and not pinned', () => {
    const pct = (v: number) => (v * 100).toFixed(1);
    const lines = got.rooms.map((room) => {
      const cells = FACE_NAMES.map((face) => {
        const f = room.faces.find((x) => x.face === face);
        if (f) return `${face} ${f.is}${f.byDefault ? '*' : ''} (${f.kind} ${pct(f.share)})`;
        const s = got.stops.find((x) => x.unit === room.unit && x.face === face)!;
        return `${face} STOP (${s.shares.map((x) => `${x.kind} ${pct(x.share)}`).join(', ')})`;
      });
      return `${room.unit}: ${cells.join('; ')}`;
    });
    const byDefault = got.rooms.flatMap((r) => r.faces.filter((f) => f.byDefault).map((f) => `${r.unit} ${f.face}`));
    const named = got.rooms.flatMap((r) => r.faces.filter((f) => f.is === 'stone' && !f.byDefault).map((f) => `${r.unit} ${f.face}`));
    console.log(['THE FACES (a star: stone by default, the inventory names no material)', ...lines, `stone by default: ${byDefault.length}: ${byDefault.join(', ')}`, `stone by the inventory's words: ${named.length}: ${named.join(', ')}`, `stops: ${got.stops.length}`, `solids the inventory names a material for: ${got.materials}`].join('\n'));
    expect(lines.length).toBe(got.rooms.length);
    for (const side of SIDE_NAMES) expect(FACE_NAMES).toContain(side);
  });
});
