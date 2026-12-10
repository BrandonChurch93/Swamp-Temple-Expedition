// Whether the look draws a surface of water for a built sheet (../core/draw.ts, `BuiltWater`) in the clean picture
// of a tick, with the eyes in a given area. One plain function: no state, no camera, nothing drawn. It says what the
// sample of ./index.ts and the room's water of ./pool.ts do today, in the order they do it, and nothing they do not:
//   - Eyes in no area of the layout: the room's pass runs with no room, and no water is laid.
//   - Eyes under the open sky: the outside lays its water from the stand-in sheets alone (./outside.ts,
//     `standInTriangles`). It reads no built sheet, so none has a surface there.
//   - Eyes in a room: the room holds water where a sheet of the picture is the room's by the ground plan
//     (`wetRoomOf`). Then the look lays its own sheets and hides the drawer's flat shape for the parts whose every
//     stand-in and every built sheet is a sheet of that water (`roomSheetsOf`). A sheet of such a part has a surface;
//     a sheet of any other part keeps the drawer's own drawing and has none.
// The answer is the same for an eye over the water and for an eye under it: the first sees the look's two sheets,
// the second the water's top from below. Nothing here says how either looks.
// Nothing calls this yet but its test (tests/world/built-surface.test.ts), which holds it against the draw itself.
import type { BuiltWater } from '../core/draw.ts';
import type { WorldPicture } from '../core/standins.ts';
import { roomSheetsOf, wetRoomOf } from './pool.ts';

/** The area the eyes stand in, as ./index.ts has the areas of world/layout.json (`areasOf`, `areaAt`). */
export interface EyesArea {
  bounds: { min: readonly number[]; max: readonly number[] };
  /** True for an area under the open sky. */
  outside: boolean;
  /** The height of its water, where the layout names one. */
  waterY: number | null;
  /** The height of the bed under its water, where the layout names one. */
  bedY?: number | null;
  /** The height of its floor, where the layout names one. */
  floorY?: number | null;
}

/**
 * True where the look draws a surface of water for `sheet` in the clean picture `picture`, with the eyes in `area`
 * (null: the eyes stand in no area). `sheet` is a built sheet of the picture's own list, known by its part and its
 * piece; for a sheet the picture does not hold as built the answer is no. `roundSides` and `nearM` are the two
 * numbers the room's water is read with (`engine.standInRoundSidesCount`; `water.mirrorKeepUnderM` of the look file).
 */
export function builtSurfaceDrawn(picture: WorldPicture, sheet: BuiltWater, area: EyesArea | null, roundSides: number, nearM: number): boolean {
  const held = picture.things.some((thing) => thing.is === 'water' && thing.part === sheet.part && (thing.piece ?? null) === (sheet.piece ?? null));
  if (!held) return false;
  if (area === null) return false;
  if (area.outside) return false;
  const room = wetRoomOf(picture, roundSides, area, nearM);
  if (room === null) return false;
  const { triangles, parts } = roomSheetsOf(picture, roundSides, room, nearM);
  return triangles.length > 0 && parts.includes(sheet.part);
}
