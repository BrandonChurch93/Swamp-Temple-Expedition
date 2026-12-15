// The flooded room, shut at its walls (the lead's rulings FF-32 and FF-37 of Dec 14, 2026: "The room is shut at its
// walls: the holes are closed at the room's own walls, floor and doors"). A walker who stands in the room, on the way
// in with the far door shut, sees no part of another unit through or under a wall of the room. This file measures it
// with no picture: it casts looks from eyes at the room's standing places at the feet and the upright edges of the
// room's walls, against the made files of the whole world as the page's list places them on the way in, in the film
// set and in the rough set.
//   1. The walls are the layout's own: the things of the room of the kind wall, and the far door, which stands shut on
//      the floor on the way in.
//   2. The eyes stand where the walk lets a body stand (src/walk/state.ts, `standAt`, and the walls by the walk's own
//      rule), on a grid of the body's width, at the walker's eye height, at a half and at a quarter of it: in a
//      headset the walker's own height is used, and he may stoop or kneel.
//   3. The looks are aimed at the faces of the walls' boxes that are turned to the eye: a band at each wall's foot, a
//      step's rise under it and over it, and columns beside every upright edge of a face, up to the wall's top. Each
//      look runs on through its aim to the first face it meets, of whichever side (the page draws both sides).
//   4. A look RUNS UNDER OR THROUGH A WALL when the first face it meets is a face of another unit and, on its way
//      there, it runs through or under the walls deeper than `proudM` from their free sides. Where two walls that
//      stand on the floor meet only at an upright edge, the corner behind that edge, as wide as the one wall is thick
//      and as deep as the other, is wall too: the layout leaves it empty, and a look through the edge runs through
//      it (the lead's ruling FF-39, point 1). A look that leaves through the stair mouth, the side doorway or an
//      opening of the roof runs through no wall: what leaves through an opening is said by two numbers of the row
//      of the openings (point 11), not by `proudM`. Neither does a look that grazes the worn edge of a jamb within
//      `proudM` run through a wall: `proudM` is how far a made file of THIS room may stand off its thing's box, and
//      made.test.ts holds this room's files to it. It holds no file of another unit, and unit roots, which lies
//      beyond the stair's mouth, has no `proudM` at all.
//   5. Such a look is WITHIN THE REACH OF THE WALLS' FILES where it runs no lower than `proudM` under the foot of the
//      wall it runs under, which is as low as that wall's made file may reach; lower, it is UNDER THE REACH.
//   6. Three cases a set, on one casting (the lead's ruling FF-39, point 4):
//      (a) within the reach of the walls' files no look passes a wall: THE COUNT MUST READ 0;
//      (b) the looks under the reach are held by a ceiling, set by set, at what was measured when the walls were
//          shut (`UNDER_THE_REACH_MAY`), so that the band cannot grow unseen; the row UNDER THE REACH OF THE WALLS'
//          FILES prints the number;
//      (c) the whole rule, no look under or through a wall at all, stands as an expected fail: the open band below
//          the foot course of the left wall by the pool (the plan FF-36, row 11), which no file of the room may
//          reach and only a thing of the layout at the pool's left side would close, was left to the quality pass
//          by the lead's ruling FF-37, point 6. When that pass closes the band, case (c) turns, its mark comes off
//          and the ceilings of (b) go to 0.
//   7. The broken copy: with the made file of the shut far door taken out of the list, looks are counted at that door.
//   8. THE FURTHER ROWS (the lead's rulings FF-41, point 4 (3), FF-43, points 2, 3 and 5, and FF-44, points 4 and 5, of
//      Dec 14, 2026). Every look that ends on another unit stands in exactly one printed row, and the rows add up to
//      the count of such looks. Beside the looks that run deep through or under a wall (points 4 to 6), a look, asked
//      in this order:
//      - runs ACROSS THE BOX OF A THIN WALL: a wall thinner than twice `proudM`, in which no point lies deep, so that
//        the rows of point 4 can never count it;
//      - leaves THROUGH AN OPENING THE LAYOUT NAMES: it crosses the plane of one of the area's three openings (its
//        list `doors`, the same three as its list `openings`), or the foot of the void of its roof, within the
//        opening's rectangle widened by `shutBesideOpeningM` (0.10); or it ends no farther than
//        `shutShortOfOpeningM` (0.10) short of that plane, on a thing of the next unit that stands into the opening.
//        Such a look is allowed, and counted. Neither number is `proudM`, and neither is held by made.test.ts:
//        point 11 says what each rests on;
//      - runs THROUGH A WALL'S HEAD: a point of it lies in the plan of a wall or of a corner, no lower than `proudM`
//        under its top and no higher than its top (the stretch that point 4 leaves free), where the place does not
//        lie deep in taller walls that stand on it: THROUGH A WALL'S TOP WHERE NO ROOF STANDS over that place, or
//        THROUGH A WALL'S HEAD UNDER A ROOF where a roof of the layout stands on it;
//      - leaves THROUGH THE ROOF'S OPENING BESIDE THE VOID: it crosses the level of the void's foot inside the
//        rectangle of the roofs of that level, under no roof and over no wall. The layout leaves that part of the
//        roof open and names it by no void: the count is printed apart and held by nothing (the lead holds that
//        opening open, FF-43, point 3);
//      - THE REST, which is held to none.
//   9. THE FURTHER AIMS, cast apart, so that the kept rows, their aims and their numbers stay as they are: a band of
//      `HEAD_ROWS` rows of the grid under the top of every wall, and aims over the middle of every wall's face on a
//      grid of the body's width; the walls over an opening and the thin wall are aimed at with the others.
//  10. Five cases more a set, on both castings: (d) no look through a wall's top where no roof stands; (e) no look
//      through a wall's head under a roof; (f) no look across the box of a thin wall, with its broken copy, the made
//      file of the thin wall taken out of the list; (g) the rows add up and the rest is none; (h) the further aims
//      find no look that runs deep through or under a wall. A look that ends on nothing is counted and held by
//      nothing (the lead's ruling FF-43, point 4).
//  11. THE ROW OF THE OPENINGS (the lead's rulings FF-58, row 3, and FF-61, point 4, of Dec 14, 2026). Two numbers of
//      this case's own say which looks leave through an opening. Both are keys of the unit's build in
//      config/showcase.json, each with its note, and this file alone reads them. Until that day the row read
//      `proudM` (0.15) for both.
//      - `shutBesideOpeningM`, 0.10 (0.15 until Dec 15, 2026, when the lead's ruling FF-73, point 4 narrowed it
//        after the end sheets named below; FF-61, point 4 (b) had kept 0.15): how far beside an opening's rectangle
//        a look may cross its plane, or stand when it ends short of it. IT IS A KEPT
//        NUMBER AND NOT A MEASURED MOST. The most found beside a rectangle, on that day, was 0.0859 on this file's
//        own grid (by the further aims; 0.0615 in the film set and 0.0620 in the rough set by the kept aims). On a
//        grid 3 times as fine it was 0.0984 in the film set and 0.1245 in the rough set, and it still grew at that
//        last step. A slit at the stair's mouth sets it, not a jamb's corner: the slit stands open between this
//        room's made stone and unit roots' made stone, on the hall's side of the mouth's plane, from 0.0025 to
//        about 0.06 m behind it.
//        SINCE DEC 15, 2026 THREE END SHEETS SHUT THAT SLIT FROM THIS ROOM'S SIDE (FF-69, FF-70): one on the end
//        face of each stair side wall and one on the end face of the stair roof, all along -28.6. With them no
//        look crosses the mouth's plane beside its rectangle: 0 in both sets on this file's own grid and on a grid
//        3 times as fine, where 0.0984 in the film set and 0.1245 in the rough set stood before. What is still
//        found beside the rectangle is of the looks that ended short: 0.0615 (0.0620 in the rough set) on this
//        file's own grid, 0.0758 at most on the finer one, and it grew at that last step. The margin of 0.10 over
//        that most is 0.024. With 0.10 no row of this case moves in either set; with 0.05 the rest is not none.
//      - `shutShortOfOpeningM`, 0.10: how far short of an opening's plane a look may end, on a thing of the next
//        unit that stands into the opening. The farthest found, all at the stair's mouth and alike in both sets:
//        0.0638 by the kept aims and 0.0617 by the further aims on this file's own grid; 0.0647 and 0.0642 on a
//        grid 3 times as fine. The margin over the farthest is 0.035.
//      No row of made.test.ts holds either number: that file holds this room's own files, and the things that stand
//      into an opening are the next unit's. Unit roots, beyond the stair's mouth, has no `proudM`. The side doorway
//      leads onto unit sideroom, whose `proudM` is 0.15: a thing of that unit that stands 0.10 to 0.15 proud into
//      the doorway would turn case (e) or case (g) red with no hole in this room. That is a red that asks for a
//      look, and it is accepted (FF-58, row 3 (c)).
//      THE ALLOWED ROW IS PRINTED IN THREE PARTS for each opening, set and casting, after the kept rows: the looks
//      that cross the plane INSIDE THE OPENING'S OWN RECTANGLE; those that cross it BESIDE the rectangle, within
//      the allowance; those that ENDED SHORT OF THE PLANE, wherever they stand in the widened rectangle (how many
//      of them stand beside the rectangle too is printed with them); with the farthest of each.
//      Case (i), one case more a set, on both castings: the two parts outside the rectangle are no more than their
//      ceilings (`OUTSIDE_THE_RECTANGLE_MAY`, at the day's counts, as case (b) holds the band under the reach), no
//      part reaches past its allowance, and the three parts add up to the allowed row. WHAT THE CEILING GUARDS: it
//      turns red when a bake adds such a look on this file's own grid. WHAT IT DOES NOT GUARD: it does not see a
//      look between the sample points, and that is where every look that ended on another unit farther than 0.10
//      beside a rectangle was found before the end sheets stood.
//      Four cases on MADE LOOKS, at the foot of this file, cast at no file: they read the two numbers and the
//      ceilings, and for every opening of the layout they ask the row itself whether a look that ends 0.01 nearer
//      than the allowance, or crosses 0.01 nearer beside the rectangle, is allowed, and whether one 0.01 farther is
//      refused and falls into a row that a case holds to none.
//      What stays open about the openings stands in one row of SHUT.md on the line agent/flooded-floor-shut-bake
//      (THE ONE OPEN ROW OF THE OPENINGS).
// THE LIMITS OF THE GRID, measured on Dec 14, 2026. The eyes stand on a grid of the body's width: a set casts 2623614
// looks. At half that grid a set casts 12949170 looks and takes about 90 s, too near the limit of one test; it found
// the same holes, and two things this grid passes: under the foot course 7 looks of the film set and 4 of the rough
// set where this grid finds 2 and 1; and, in the film set, 2 looks through a notch at the head of the side doorway,
// between the end of the wall above the doorway (its made end at along -36.11) and the near jamb (made at along -36.04
// to -36.07), 0.04 to 0.07 m wide above height 0.5, which ended on the side passage's own roof 0.3 m behind it.
// THAT NOTCH, AND ITS LIKE AT THE FAR TOP CORNER OF THE SIDE DOORWAY, measured again on Dec 14, 2026 (the lead's ruling
// FF-64, points 4, 5 and 8).
//   BEFORE THE MEND. Both were joints that stood open through the whole thickness of the wall, over the head of the
//   doorway: the near one 0.02 to 0.10 m wide, between the made files of the wall above the doorway and of the left
//   wall's near part; the far one 0.0045 to 0.0083 m wide at the room's face and 0.03 to 0.10 m inside, between the
//   made files of the left wall beyond the doorway and of the wall above the doorway. They did not lead onto the side
//   passage's roof alone, as this head said until then. Through a grid 0.005 m apart on the doorway's plane, from this
//   file's own 291 eyes, 530 looks of the film set and 536 of the rough set passed the near joint from one standing
//   place (across 1.2, along -36) and ended ON NOTHING: over the side passage's roof and out of the world. 95 and 107
//   passed the far joint from 3 standing places and ended on nothing. This file's own grid cast 10 such looks in each
//   set, 8 at the near corner and 2 at the far one; they ended on nothing, so no row held them (point 10), and 23
//   looks of the film set and 18 of the rough set that the two sheets stop today ended on the side passage's stone and
//   stood in the allowed row of the side doorway.
//   AFTER THE MEND, one upright sheet at each corner in left-wall-above-the-doorway.glb, at across -2.6 and height 0.5
//   to 1.6 (the table pipeline/blender/flooded/shut.json of the line agent/flooded-floor-shut-bake): the grid 0.005 m
//   apart finds 0 looks on nothing at both corners in both sets, this file's own grid finds 0, and the allowed row of
//   the side doorway reads 1151 and 1159 where it read 1174 and 1177. No check, no bound and no count of a case was
//   changed for it: 18 cases a run, 16 passed and 2 expected fails, before and after.
// Left out, and said by the print: the things of the list that name a node or bones of their file (a body on a rig
// stands where its rig puts it, not where its file does), and the walker's own hands, which ride with him.
// Nothing here is a typed copy of a place: the walls, the floors, the body and the grids are read from the layout,
// the blockout and the config.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { bottomOf, gapOrDepth, inside, topOf } from '../../walk/geometry.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, standAt } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { drawAll, gatherDrawings } from '../../capture/world.ts';
import { areaOf, boundsOf, groundOf, thingsOf, walkShape } from '../logrun/blockout.ts';
import { KIND } from '../logrun/words.ts';
import { sinkersOf, standsOnTheFloor, UNIT } from './system.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
/** The whole world, as `npm run walk` plays it: every system of every folder. */
const world = makeWorld(sources, gatherSystems());
const walk = sources.config.walk;
/** The body as the walk's moving reads it (src/walk/state.ts, `Body`): half its width, a step's rise, the head over the feet. */
const body = { halfM: walk.bodyWidthM / 2, riseM: walk.build.stepRiseM, headM: walk.eyeHeightM };
/** The grid of the looks: an eighth of the body's width, the grid of whole-width.test.ts. */
const GRID_M = walk.bodyWidthM / 8;
/** The grid of the eyes: the body's width. */
const EYE_GRID_M = walk.bodyWidthM;
/** The heights of the eyes over the feet, as shares of the walker's eye height: standing, stooping, kneeling. */
const EYE_SHARES: readonly number[] = [1, 1 / 2, 1 / 4];
const EPS = 1e-6;
const area = areaOf(sources, UNIT);
const box = boundsOf(area);
const ground = groundOf(sources, UNIT, []);
interface MadeBuild { proudM: number; shutBesideOpeningM: number; shutShortOfOpeningM: number; files?: Record<string, string> }
const madeBuild = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { units: Record<string, { build: MadeBuild }> }).units[UNIT].build;
/** The sets of made files: the film set (no tier's own) and each smaller set that the config names, by its tier. */
const madeSets = (): (string | undefined)[] => [undefined, ...Object.keys(madeBuild.files ?? {})];
/** The units of the list whose things ride with the walker and have no place of their own in the world. */
const WITH_THE_WALKER: readonly string[] = ['hands'];
/** The two allowances of the row of the openings (the head of this file, point 11), each a key of the unit's build in the config: how far beside an opening's rectangle a look may cross its plane, and how far short of that plane it may end. */
const BESIDE_M = madeBuild.shutBesideOpeningM;
const SHORT_M = madeBuild.shutShortOfOpeningM;
/** The preset of the way in: the walker enters this room, its far door shut. */
const WAY_IN = UNIT;
const round = (n: number): number => Math.round(n * 1000) / 1000;
/** The name of a set of made files in this file's rows: its tier, or these words for the film set. */
const nameOf = (tier: string | undefined): string => tier ?? 'the film set';
/** The ceilings of case (b): the looks under the reach of the walls' files, set by set, as measured when the walls were shut (Dec 14, 2026). They go to 0 when the quality pass closes the open band below the foot course. */
const UNDER_THE_REACH_MAY: Readonly<Record<string, number>> = { 'the film set': 2, rough: 1 };
/** The ceilings of case (i): the looks of the allowed row that lie outside an opening's rectangle, set by set, casting by casting and opening by opening, as counted on Dec 14, 2026 after the two sheets at the top corners of the side doorway: `beside` the rectangle within `BESIDE_M`, and ended `short` of the plane within `SHORT_M`. An opening that is not named has the ceiling 0 for both. A ceiling goes down when a bake closes what lets such looks pass (the slit at the stair's mouth); it goes up by no hand but the lead's. THE BESIDE CEILINGS AT THE STAIR'S MOUTH WENT DOWN TO 0 on Dec 15, 2026, when the three end sheets were laid along -28.6 (FF-70): from 8750 by the kept aims and 76 by the further aims in the film set, and from 9452 and 90 in the rough set. The short ceilings stand as counted: those looks end on unit roots' stone before the plane, and no sheet of this room stands there. */
type OutsideMay = Readonly<Record<string, { beside: number; short: number }>>;
const OUTSIDE_THE_RECTANGLE_MAY: Readonly<Record<string, { kept: OutsideMay; further: OutsideMay }>> = {
  'the film set': { kept: { 'From the hall, down the stair': { beside: 0, short: 17999 } }, further: { 'From the hall, down the stair': { beside: 0, short: 2847 } } },
  rough: { kept: { 'From the hall, down the stair': { beside: 0, short: 16617 } }, further: { 'From the hall, down the stair': { beside: 0, short: 2836 } } },
};
const outsideMay = (set: string, casting: 'kept' | 'further', opening: string): { beside: number; short: number } => OUTSIDE_THE_RECTANGLE_MAY[set]?.[casting]?.[opening] ?? { beside: 0, short: 0 };
const round4 = (n: number): number => Math.round(n * 10000) / 10000;

/** A wall of the room, as its box in the layout: its corners, and whether it stands on the room's floor (a look under its foot runs under the wall). */
interface Wall { name: string; part: string; min: number[]; max: number[]; stands: boolean }

/** The far door: the sinker that stands on the floor. */
const doors = sinkersOf(sources, world.table).filter((t) => standsOnTheFloor(sources, t));
const floorY = area.floor_y ?? Number.NaN;
const walls: Wall[] = [...thingsOf(sources, UNIT).filter((t) => t.solid.kind === KIND.wall && !t.solid.moves), ...doors].map((t) => {
  const shape = walkShape(t.solid);
  if (shape.kind !== 'box' || shape.turnYDeg !== 0) throw new Error(`${t.name}: this file reads a wall as a box that is not turned`);
  const min = shape.centre.map((c, i) => c - shape.size[i] / 2);
  const max = shape.centre.map((c, i) => c + shape.size[i] / 2);
  return { name: t.name, part: t.part, min, max, stands: bottomOf(shape) <= floorY + body.riseM };
});

/** The corners behind the upright edges at which two standing walls meet with no face in common: as wide as the one wall is thick, as deep as the other, as high as the lower of the two. */
const corners: Wall[] = [];
walls.forEach((a, i) => {
  walls.slice(i + 1).forEach((b) => {
    if (!a.stands || !b.stands) return;
    // The plans share one point: no length across and no length along.
    const shared = [0, 2].map((k) => Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]));
    if (!shared.every((v) => Math.abs(v) < EPS)) return;
    const thin = (w: Wall): 0 | 2 => (w.max[0] - w.min[0] <= w.max[2] - w.min[2] ? 0 : 2);
    if (thin(a) === thin(b)) return;
    const [onX, onZ] = thin(a) === 0 ? [a, b] : [b, a];
    corners.push({ name: `The corner of ${a.name} and ${b.name}`, part: '', min: [onX.min[0], Math.max(a.min[1], b.min[1]), onZ.min[2]], max: [onX.max[0], Math.min(a.max[1], b.max[1]), onZ.max[2]], stands: true });
  });
});
/** The walls and the corners between them: what a look must not run through. */
const shell: readonly Wall[] = [...walls, ...corners];

/** The wall, or the corner, a point lies in: in its plan and under its top; a wall that stands on the floor reaches down without end (a look under its foot runs under the wall), a wall over an opening begins at its foot. Its number in `shell`, -1 where it lies in none. */
const inWalls = (x: number, y: number, z: number): number =>
  shell.findIndex((w) => x >= w.min[0] - EPS && x <= w.max[0] + EPS && z >= w.min[2] - EPS && z <= w.max[2] + EPS && y < w.max[1] && (w.stands || y > w.min[1]));
/** The wall a point lies deep in: every point within `proudM` of it, to the sides, over it and under it, lies in the walls too. -1 where it does not. */
function deepIn(x: number, y: number, z: number): number {
  const m = madeBuild.proudM;
  for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) for (const dz of [-m, 0, m]) if (inWalls(x + dx, y + dy, z + dz) < 0) return -1;
  return inWalls(x, y, z);
}

/** A standing place of the room and the eyes over it. */
interface Eye { x: number; y: number; z: number; overM: number }
/** The eyes: at every place of the grid where the walk lets a body stand with the far door shut, at each height. */
function eyesOf(): Eye[] {
  const out: Eye[] = [];
  const stops = [...ground.solids.map((s) => s.shape), ...doors.map((t) => walkShape(t.solid))];
  const mid = (box.min[0] + box.max[0]) / 2;
  const across = Math.floor((box.max[0] - mid) / EYE_GRID_M);
  for (let kx = -across; kx <= across; kx += 1) {
    for (let kz = 0; ; kz += 1) {
      const x = mid + kx * EYE_GRID_M;
      const z = box.max[2] - (kz + 0.5) * EYE_GRID_M;
      if (z < box.min[2]) break;
      const tops = [...new Set(ground.floors.filter((f) => inside(f.shape, x, z)).map((f) => topOf(f.shape)))];
      for (const y of tops) {
        if (standAt(ground.floors, x, z, y, body) !== y) continue;
        const inTheWay = stops.filter((s) => topOf(s) > y + body.riseM + EPS && bottomOf(s) < y + body.headM);
        if (inTheWay.some((s) => inside(s, x, z)) || !inTheWay.every((s) => gapOrDepth(s, x, z) >= body.halfM - 1e-9)) continue;
        for (const share of EYE_SHARES) out.push({ x, y: y + share * walk.eyeHeightM, z, overM: share * walk.eyeHeightM });
      }
    }
  }
  return out;
}

/** An aim: a point of a wall's face (or under its foot), the side the face is turned to, and the wall. */
interface Aim { p: number[]; axis: 0 | 2; side: number; wall: number }
/** The aims of every wall: the band at its foot and the columns beside its upright edges. An aim that lies against another wall's box is left out: no eye sees it but through that wall, at that wall's own aims. */
function aimsOf(): Aim[] {
  const out: Aim[] = [];
  walls.forEach((w, wall) => {
    for (const axis of [0, 2] as const) {
      const other = axis === 0 ? 2 : 0;
      for (const side of [-1, 1]) {
        const at = side < 0 ? w.min[axis] : w.max[axis];
        const push = (a: number, y: number): void => {
          const p = [0, y, 0];
          p[axis] = at;
          p[other] = a;
          const beyond = [p[0], p[1], p[2]];
          beyond[axis] += side * GRID_M / 2;
          if (walls.some((v, i) => i !== wall && beyond[0] > v.min[0] && beyond[0] < v.max[0] && beyond[2] > v.min[2] && beyond[2] < v.max[2])) return;
          if (beyond[0] < box.min[0] || beyond[0] > box.max[0] || beyond[2] < box.min[2] || beyond[2] > box.max[2]) return;
          out.push({ p, axis, side, wall });
        };
        const a0 = w.min[other];
        const a1 = w.max[other];
        // The band at the foot: a step's rise under the foot and over it.
        for (let i = 0; a0 + (i + 0.5) * GRID_M < a1; i += 1) {
          for (let j = 0; (j + 0.5) * GRID_M < 2 * body.riseM; j += 1) push(a0 + (i + 0.5) * GRID_M, w.min[1] - body.riseM + (j + 0.5) * GRID_M);
        }
        // The columns beside the two upright edges, from the band to the top.
        const from = w.min[1] + body.riseM;
        for (const edge of [a0, a1]) {
          const inward = edge === a0 ? 1 : -1;
          for (let i = 0; i < 3; i += 1) {
            for (let j = 0; from + (j + 0.5) * 2 * GRID_M < w.max[1]; j += 1) push(edge + inward * (i + 0.5) * GRID_M / 2, from + (j + 0.5) * 2 * GRID_M);
          }
        }
      }
    }
  });
  return out;
}

/** The made files of the list as one heap of faces: nine numbers a face, the face's normal (not of length one), the unit of each face, and what was left out. */
interface Heap { tri: Float32Array; nrm: Float32Array; unitOf: Uint8Array; partOf: Uint16Array; units: string[]; parts: string[]; files: number; leftOut: Record<string, number> }

const turned = (q: readonly number[], v: readonly number[]): number[] => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};

function heapOf(list: DrawList, tier: string | undefined): Heap {
  const leftOut: Record<string, number> = {};
  const say = (why: string): void => { leftOut[why] = (leftOut[why] ?? 0) + 1; };
  const read = new Map<string, Float32Array>();
  const drawn: { t: BuiltModel; faces: Float32Array }[] = [];
  let total = 0;
  for (const t of list) {
    if (t.is !== 'model') continue;
    if (WITH_THE_WALKER.includes(t.unit)) { say(`${t.unit}: rides with the walker`); continue; }
    if (t.node !== undefined || t.bones !== undefined) { say(`${t.unit}: names a node or bones of its file`); continue; }
    const file = (tier === undefined ? undefined : t.files?.[tier]) ?? t.file;
    if (!read.has(file)) read.set(file, trianglesOf(readGlb(resolve(ROOT, file))));
    const faces = read.get(file)!;
    drawn.push({ t, faces });
    total += faces.length / 9;
  }
  const tri = new Float32Array(total * 9);
  const nrm = new Float32Array(total * 3);
  const unitOf = new Uint8Array(total);
  const partOf = new Uint16Array(total);
  const units: string[] = [];
  const parts: string[] = [];
  let k = 0;
  for (const { t, faces } of drawn) {
    if (!units.includes(t.unit)) units.push(t.unit);
    if (!parts.includes(t.part)) parts.push(t.part);
    const u = units.indexOf(t.unit);
    const part = parts.indexOf(t.part);
    const { p, q } = t.pose;
    const still = p.every((v) => v === 0) && q[0] === 0 && q[1] === 0 && q[2] === 0 && q[3] === 1;
    for (let i = 0; i < faces.length; i += 9, k += 1) {
      const o = k * 9;
      if (still) for (let j = 0; j < 9; j += 1) tri[o + j] = faces[i + j];
      else for (let v = 0; v < 9; v += 3) { const r = turned(q, [faces[i + v], faces[i + v + 1], faces[i + v + 2]]); for (let a = 0; a < 3; a += 1) tri[o + v + a] = r[a] + p[a]; }
      const ux = tri[o + 3] - tri[o], uy = tri[o + 4] - tri[o + 1], uz = tri[o + 5] - tri[o + 2];
      const vx = tri[o + 6] - tri[o], vy = tri[o + 7] - tri[o + 1], vz = tri[o + 8] - tri[o + 2];
      nrm[k * 3] = uy * vz - uz * vy; nrm[k * 3 + 1] = uz * vx - ux * vz; nrm[k * 3 + 2] = ux * vy - uy * vx;
      unitOf[k] = u;
      partOf[k] = part;
    }
  }
  return { tri, nrm, unitOf, partOf, units, parts, files: read.size, leftOut };
}

/** A tree of boxes over the faces of a heap. */
interface Tree { idx: Uint32Array; lo: Float32Array; hi: Float32Array; left: Int32Array; right: Int32Array; start: Int32Array; count: Int32Array }

function treeOf(tri: Float32Array): Tree {
  const n = tri.length / 9;
  const idx = new Uint32Array(n);
  const cen = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) { idx[i] = i; for (let a = 0; a < 3; a += 1) cen[i * 3 + a] = (tri[i * 9 + a] + tri[i * 9 + 3 + a] + tri[i * 9 + 6 + a]) / 3; }
  const cap = 2 * n + 2;
  const lo = new Float32Array(cap * 3), hi = new Float32Array(cap * 3);
  const left = new Int32Array(cap), right = new Int32Array(cap), start = new Int32Array(cap), count = new Int32Array(cap);
  /** The boxes are held in single numbers: each is widened by more than the rounding of a single number at this size. */
  const PAD = 1e-4;
  let nodes = 1;
  const stack: number[][] = [[0, 0, n]];
  while (stack.length > 0) {
    const [node, s, e] = stack.pop()!;
    const l = [Infinity, Infinity, Infinity], h = [-Infinity, -Infinity, -Infinity], c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity];
    for (let q = s; q < e; q += 1) {
      const t = idx[q] * 9;
      for (let v = 0; v < 9; v += 1) { const a = v % 3; const c = tri[t + v]; if (c < l[a]) l[a] = c; if (c > h[a]) h[a] = c; }
      for (let a = 0; a < 3; a += 1) { const c = cen[idx[q] * 3 + a]; if (c < c0[a]) c0[a] = c; if (c > c1[a]) c1[a] = c; }
    }
    for (let a = 0; a < 3; a += 1) { lo[node * 3 + a] = l[a] - PAD; hi[node * 3 + a] = h[a] + PAD; }
    const leaf = (): void => { left[node] = -1; start[node] = s; count[node] = e - s; };
    if (e - s <= 4) { leaf(); continue; }
    const ext = [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]];
    const axis = ext[0] >= ext[1] && ext[0] >= ext[2] ? 0 : ext[1] >= ext[2] ? 1 : 2;
    const mid = (c0[axis] + c1[axis]) / 2;
    let i = s, j = e - 1;
    while (i <= j) { if (cen[idx[i] * 3 + axis] < mid) i += 1; else { const w = idx[i]; idx[i] = idx[j]; idx[j] = w; j -= 1; } }
    let split = i;
    if (split === s || split === e) {
      if (ext[axis] === 0) { leaf(); continue; }
      const sub = Array.from(idx.subarray(s, e)).sort((p, q) => cen[p * 3 + axis] - cen[q * 3 + axis]);
      idx.set(sub, s);
      split = (s + e) >> 1;
    }
    left[node] = nodes; right[node] = nodes + 1; nodes += 2;
    stack.push([left[node], s, split], [right[node], split, e]);
  }
  return { idx, lo, hi, left, right, start, count };
}

/** The first face a look meets, of whichever side: its number (or -1) and how far along the look it lies, in lengths of the look's own arrow. Faces of the part `without` are not there. */
function caster(heap: Heap, tree: Tree): (o: readonly number[], d: readonly number[], without: number) => { face: number; t: number } {
  const { tri, partOf } = heap;
  const { idx, lo, hi, left, right, start, count } = tree;
  const st = new Int32Array(256);
  return (o, d, without) => {
    const ox = o[0], oy = o[1], oz = o[2], dx = d[0], dy = d[1], dz = d[2];
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    let best = -1, bt = Infinity, sp = 0;
    st[sp++] = 0;
    while (sp > 0) {
      const node = st[--sp];
      const b = node * 3;
      let t0 = (lo[b] - ox) * ix, t1 = (hi[b] - ox) * ix;
      if (t0 > t1) { const w = t0; t0 = t1; t1 = w; }
      let u0 = (lo[b + 1] - oy) * iy, u1 = (hi[b + 1] - oy) * iy;
      if (u0 > u1) { const w = u0; u0 = u1; u1 = w; }
      if (u0 > t0) t0 = u0;
      if (u1 < t1) t1 = u1;
      u0 = (lo[b + 2] - oz) * iz; u1 = (hi[b + 2] - oz) * iz;
      if (u0 > u1) { const w = u0; u0 = u1; u1 = w; }
      if (u0 > t0) t0 = u0;
      if (u1 < t1) t1 = u1;
      if (!(t1 >= t0) || t1 < 0 || t0 > bt) continue;
      if (left[node] < 0) {
        for (let q = start[node], e = q + count[node]; q < e; q += 1) {
          const f = idx[q], t = f * 9;
          if (partOf[f] === without) continue;
          const e1x = tri[t + 3] - tri[t], e1y = tri[t + 4] - tri[t + 1], e1z = tri[t + 5] - tri[t + 2];
          const e2x = tri[t + 6] - tri[t], e2y = tri[t + 7] - tri[t + 1], e2z = tri[t + 8] - tri[t + 2];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
          const det = e1x * px + e1y * py + e1z * pz;
          if (det > -1e-18 && det < 1e-18) continue;
          const inv = 1 / det;
          const sx = ox - tri[t], sy = oy - tri[t + 1], sz = oz - tri[t + 2];
          const u = (sx * px + sy * py + sz * pz) * inv;
          if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
          const v = (dx * qx + dy * qy + dz * qz) * inv;
          if (v < 0 || u + v > 1) continue;
          const tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
          if (tt > 1e-7 && tt < bt) { bt = tt; best = f; }
        }
        continue;
      }
      st[sp++] = left[node];
      st[sp++] = right[node];
    }
    return { face: best, t: bt };
  };
}

/** The wall a look runs through or under, deep, between the eye and the place where it ends, read at steps of the grid along the look while it is in the room's box: `within`, the first within the reach of the walls' files (no lower than `proudM` under the foot of a wall that stands on the floor); `under`, where there is none within, the first under that reach. Each a number of `shell`, or -1. */
function wallOnTheWay(o: readonly number[], d: readonly number[], t: number): { within: number; under: number } {
  const length = Math.hypot(d[0], d[1], d[2]) * t;
  const steps = Math.ceil(length / GRID_M);
  let under = -1;
  for (let i = 1; i < steps; i += 1) {
    const s = (i / steps) * t;
    const x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s;
    if (x < box.min[0] || x > box.max[0] || z < box.min[2] || z > box.max[2]) break;
    const deep = deepIn(x, y, z);
    if (deep < 0) continue;
    if (!shell[deep].stands || y >= shell[deep].min[1] - madeBuild.proudM) return { within: deep, under: -1 };
    if (under < 0) under = deep;
  }
  return { within: -1, under };
}

/** The looks that run under or through a wall, of one kind: their number, by wall and by the unit they end on, and the first of them in words. */
interface Passed { count: number; byWall: Record<string, number>; first: string[] }
/** The count of one set: the looks cast, how they end, and the looks that pass a wall, within the reach of the walls' files and under it. */
interface Count { looks: number; onNothing: number; onTheRoom: number; onOthersPastNoWall: Record<string, number>; within: Passed; under: Passed }

function countOf(heap: Heap, tree: Tree, eyes: readonly Eye[], aims: readonly Aim[], without = -1): Count {
  const cast = caster(heap, tree);
  const own = heap.units.indexOf(UNIT);
  const out: Count = { looks: 0, onNothing: 0, onTheRoom: 0, onOthersPastNoWall: {}, within: { count: 0, byWall: {}, first: [] }, under: { count: 0, byWall: {}, first: [] } };
  for (const eye of eyes) {
    const o = [eye.x, eye.y, eye.z];
    for (const aim of aims) {
      // The face is turned to the eye.
      if ((o[aim.axis] - aim.p[aim.axis]) * aim.side <= 0) continue;
      const d = [aim.p[0] - o[0], aim.p[1] - o[1], aim.p[2] - o[2]];
      out.looks += 1;
      const { face, t } = cast(o, d, without);
      if (face < 0) { out.onNothing += 1; continue; }
      if (heap.unitOf[face] === own) { out.onTheRoom += 1; continue; }
      const unit = heap.units[heap.unitOf[face]];
      const wall = wallOnTheWay(o, d, t);
      tellFurther(out, wall, o, d, t, aim, unit, heap.parts[heap.partOf[face]]);
      if (wall.within < 0 && wall.under < 0) { out.onOthersPastNoWall[unit] = (out.onOthersPastNoWall[unit] ?? 0) + 1; continue; }
      const passed = wall.within >= 0 ? out.within : out.under;
      passed.count += 1;
      const key = `${shell[Math.max(wall.within, wall.under)].name}, onto ${unit}`;
      passed.byWall[key] = (passed.byWall[key] ?? 0) + 1;
      if (passed.first.length < 6) passed.first.push(`eye [${o.map(round).join(', ')}] aimed at [${aim.p.map(round).join(', ')}] ends at [${o.map((c, a) => round(c + d[a] * t)).join(', ')}] on ${heap.parts[heap.partOf[face]]}`);
    }
  }
  return out;
}

// The further rows and the further aims (the head of this file, points 8 to 10).

/** A box of the layout that is not turned: its name and its corners. */
interface Slab { name: string; min: number[]; max: number[] }
const slabOf = (name: string, centre: readonly number[], size: readonly number[]): Slab => ({ name, min: centre.map((c, i) => c - size[i] / 2), max: centre.map((c, i) => c + size[i] / 2) });
/** The roofs of the room: its things of the kind ceiling. */
const roofs: Slab[] = thingsOf(sources, UNIT).filter((t) => t.solid.kind === KIND.ceiling).map((t) => {
  const shape = walkShape(t.solid);
  if (shape.kind !== 'box' || shape.turnYDeg !== 0) throw new Error(`${t.name}: this file reads a roof as a box that is not turned`);
  return slabOf(t.name, shape.centre, shape.size);
});
/** The voids of the room: the holes the layout names in its roof. */
const voids: Slab[] = area.solids.filter((s) => s.kind === KIND.void).map((s) => {
  if (s.size === undefined || (s.turn_y_deg ?? 0) !== 0) throw new Error(`${s.name}: this file reads a void as a box that is not turned`);
  return slabOf(s.name, s.centre, s.size);
});
/** An opening the layout names: the plane it lies in (the axis square to it, and its place on that axis) and its rectangle in that plane, as the least and the most of the two other axes. A void lies flat: its plane is its foot, the roof's underside. */
interface Opening { name: string; axis: 0 | 1 | 2; at: number; min: number[]; max: number[] }
/** The planes of the faces of the walls and of the room's box, square to one axis. */
const facePlanes = (k: 0 | 2): number[] => [box.min[k], box.max[k], ...walls.flatMap((w) => [w.min[k], w.max[k]])];
const openings: Opening[] = [
  ...(area.doors ?? []).map((door): Opening => {
    const p = door.p;
    if (p === null || door.width === null || door.height === null) throw new Error(`${door.name}: the layout gives this opening no place or no size`);
    // An opening stands upright in the plane of a face of a wall or of the room's box: the one axis on which its place lies in such a plane is square to it.
    const axes = ([0, 2] as const).filter((k) => facePlanes(k).some((v) => Math.abs(v - p[k]) < EPS));
    if (axes.length !== 1) throw new Error(`${door.name}: this file reads an opening as lying in the plane of one face of a wall or of the room's box`);
    const axis = axes[0];
    const other = axis === 0 ? 2 : 0;
    const min = [0, p[1] - door.height / 2, 0];
    const max = [0, p[1] + door.height / 2, 0];
    min[axis] = p[axis]; max[axis] = p[axis];
    min[other] = p[other] - door.width / 2; max[other] = p[other] + door.width / 2;
    return { name: door.name, axis, at: p[axis], min, max };
  }),
  ...voids.map((v): Opening => ({ name: v.name, axis: 1, at: v.min[1], min: v.min, max: v.max })),
];
/** The thin walls: thinner than twice `proudM`, so that no point lies deep in them. Their numbers in `walls`. */
const thinWalls: number[] = walls.map((_, i) => i).filter((i) => Math.min(walls[i].max[0] - walls[i].min[0], walls[i].max[2] - walls[i].min[2]) < 2 * madeBuild.proudM);
/** The rows of the band of the further aims under the top of a wall. */
const HEAD_ROWS = 6;

/** The further aims of every wall: the band under its top and the aims over the middle of its faces, left out where the kept aims are left out. */
function furtherAimsOf(): { band: Aim[]; middles: Aim[] } {
  const band: Aim[] = [];
  const middles: Aim[] = [];
  walls.forEach((w, wall) => {
    for (const axis of [0, 2] as const) {
      const other = axis === 0 ? 2 : 0;
      for (const side of [-1, 1]) {
        const at = side < 0 ? w.min[axis] : w.max[axis];
        const push = (to: Aim[], a: number, y: number): void => {
          const p = [0, y, 0];
          p[axis] = at;
          p[other] = a;
          const beyond = [p[0], p[1], p[2]];
          beyond[axis] += side * GRID_M / 2;
          if (walls.some((v, i) => i !== wall && beyond[0] > v.min[0] && beyond[0] < v.max[0] && beyond[2] > v.min[2] && beyond[2] < v.max[2])) return;
          if (beyond[0] < box.min[0] || beyond[0] > box.max[0] || beyond[2] < box.min[2] || beyond[2] > box.max[2]) return;
          to.push({ p, axis, side, wall });
        };
        const a0 = w.min[other];
        const a1 = w.max[other];
        // The band at the head: rows of the grid under the top.
        for (let i = 0; a0 + (i + 0.5) * GRID_M < a1; i += 1) {
          for (let j = 0; j < HEAD_ROWS; j += 1) push(band, a0 + (i + 0.5) * GRID_M, w.max[1] - (j + 0.5) * GRID_M);
        }
        // The middle of the face: a grid of the body's width, from the foot to the top.
        for (let i = 0; a0 + (i + 0.5) * EYE_GRID_M < a1; i += 1) {
          for (let j = 0; w.min[1] + (j + 0.5) * EYE_GRID_M < w.max[1]; j += 1) push(middles, a0 + (i + 0.5) * EYE_GRID_M, w.min[1] + (j + 0.5) * EYE_GRID_M);
        }
      }
    }
  });
  return { band, middles };
}

/** The stretch of a look that lies in a box, in lengths of the look's own arrow between the eye (0) and the place where it ends (t); nothing where it runs past the box. */
function stretchIn(o: readonly number[], d: readonly number[], t: number, min: readonly number[], max: readonly number[]): [number, number] | undefined {
  let s0 = 0;
  let s1 = t;
  for (let a = 0; a < 3; a += 1) {
    if (d[a] === 0) { if (o[a] < min[a] || o[a] > max[a]) return undefined; continue; }
    const u = (min[a] - o[a]) / d[a];
    const v = (max[a] - o[a]) / d[a];
    s0 = Math.max(s0, Math.min(u, v));
    s1 = Math.min(s1, Math.max(u, v));
    if (s0 > s1) return undefined;
  }
  return [s0, s1];
}

const inPlanOf = (b: { min: number[]; max: number[] }, x: number, z: number): boolean => x >= b.min[0] - EPS && x <= b.max[0] + EPS && z >= b.min[2] - EPS && z <= b.max[2] + EPS;

/** How a look leaves through an opening of the layout (the head of this file, point 11): the opening's number in `openings`; whether the look ended short of the opening's plane, and how far short; and how far beside the opening's rectangle it crossed the plane, or ended (nothing where it stands inside the rectangle). */
interface Leaving { opening: number; short: boolean; shortM: number; besideM: number }
/** The opening of the layout a look leaves through, and how: it crosses the opening's plane, or ends no farther than `SHORT_M` short of it, within the opening's rectangle widened by `BESIDE_M`. The first such opening of `openings`; nothing where there is none. */
function leavingOf(o: readonly number[], d: readonly number[], t: number): Leaving | undefined {
  for (let opening = 0; opening < openings.length; opening += 1) {
    const op = openings[opening];
    if (d[op.axis] === 0) continue;
    const s = (op.at - o[op.axis]) / d[op.axis];
    if (s <= 0) continue;
    const u = Math.min(s, t);
    const p = [o[0] + d[0] * u, o[1] + d[1] * u, o[2] + d[2] * u];
    const shortM = Math.abs(p[op.axis] - op.at);
    if (shortM > SHORT_M) continue;
    if (![0, 1, 2].every((a) => a === op.axis || (p[a] >= op.min[a] - BESIDE_M && p[a] <= op.max[a] + BESIDE_M))) continue;
    const besideM = Math.max(0, ...[0, 1, 2].filter((a) => a !== op.axis).map((a) => Math.max(op.min[a] - p[a], p[a] - op.max[a])));
    return { opening, short: t < s, shortM: t < s ? shortM : 0, besideM };
  }
  return undefined;
}
/** The opening of the layout a look leaves through (`leavingOf`): its number in `openings`, or -1. */
function openingOnTheWay(o: readonly number[], d: readonly number[], t: number): number {
  return leavingOf(o, d, t)?.opening ?? -1;
}

/** The head of a wall, or of a corner, a look runs through: a point of the look lies in its plan, no lower than `proudM` under its top and no higher than its top, where the place does not lie deep in taller walls that stand on it; read at the two ends and the middle of the look's stretch in that head. The first such head along the look, and whether a roof of the layout stands on it there; nothing where there is none. */
function headOnTheWay(o: readonly number[], d: readonly number[], t: number): { wall: number; roofed: boolean } | undefined {
  const m = madeBuild.proudM;
  let best: { wall: number; roofed: boolean } | undefined;
  let bestAt = Infinity;
  shell.forEach((w, wall) => {
    const top = w.max[1];
    const stretch = stretchIn(o, d, t, [w.min[0], top - m, w.min[2]], [w.max[0], top, w.max[2]]);
    if (!stretch) return;
    for (const s of [stretch[0], (stretch[0] + stretch[1]) / 2, stretch[1]]) {
      if (s >= bestAt) return;
      const x = o[0] + d[0] * s;
      const z = o[2] + d[2] * s;
      // Taller walls that stand on this place hold it where it lies deep in them, by the rule of point 4: the head is no free side there.
      if (deepIn(x, top + m + EPS, z) >= 0) continue;
      // A roof stands on the place where the place lies inside the roof's plan, not on its edge, and the roof's foot is no higher than `proudM` over the top.
      best = { wall, roofed: roofs.some((r) => x > r.min[0] + EPS && x < r.max[0] - EPS && z > r.min[2] + EPS && z < r.max[2] - EPS && r.min[1] <= top + m && r.max[1] > top) };
      bestAt = s;
      return;
    }
  });
  return best;
}

/** Whether a look leaves through the part of the roof's opening that no void names: it crosses the level of a void's foot inside the rectangle of the roofs of that level, under no roof and over no wall. */
function besideTheVoid(o: readonly number[], d: readonly number[], t: number): boolean {
  if (d[1] === 0) return false;
  return voids.some((v) => {
    const s = (v.min[1] - o[1]) / d[1];
    if (!(s > 0 && s < t)) return false;
    const x = o[0] + d[0] * s;
    const z = o[2] + d[2] * s;
    const level = roofs.filter((r) => r.min[1] <= v.min[1] + EPS && r.max[1] > v.min[1]);
    if (level.length === 0) return false;
    const within = (k: 0 | 2, c: number): boolean => c >= Math.min(...level.map((r) => r.min[k])) && c <= Math.max(...level.map((r) => r.max[k]));
    return within(0, x) && within(2, z) && !level.some((r) => inPlanOf(r, x, z)) && !shell.some((w) => inPlanOf(w, x, z));
  });
}

/** The further rows of one casting: the looks that end on another unit, each in exactly one row. `deep`: under or through a wall (the kept rows). */
interface Further { onOthers: number; deep: number; thin: Passed; byOpening: Record<string, number>; top: Passed; head: Passed; beside: Passed; rest: Passed; parts: Record<string, Parts> }
/** The allowed row of one opening in its three parts (the head of this file, point 11): the looks that cross the plane inside the opening's own rectangle; those that cross it beside the rectangle, within `BESIDE_M`, with the farthest of them; those that end short of the plane, within `SHORT_M`, with the farthest of them, and how many of these end beside the rectangle too, with the farthest. */
interface Parts { inside: number; beside: number; besideFarthestM: number; short: number; shortFarthestM: number; shortBeside: number; shortBesideFarthestM: number }
const noParts = (): Parts => ({ inside: 0, beside: 0, besideFarthestM: 0, short: 0, shortFarthestM: 0, shortBeside: 0, shortBesideFarthestM: 0 });
/** The count of one set carries its further rows, where a look ends on another unit. */
interface Count { further?: Further }
const noFurther = (): Further => ({ onOthers: 0, deep: 0, thin: { count: 0, byWall: {}, first: [] }, byOpening: {}, top: { count: 0, byWall: {}, first: [] }, head: { count: 0, byWall: {}, first: [] }, beside: { count: 0, byWall: {}, first: [] }, rest: { count: 0, byWall: {}, first: [] }, parts: {} });
const furtherOf = (count: Count): Further => count.further ?? noFurther();
const sumOf = (row: Record<string, number>): number => Object.values(row).reduce((a, b) => a + b, 0);
/** A row of looks in words: its number, by wall and unit, and the first of them. */
const rowOfPassed = (p: Passed): string => `${p.count} ${JSON.stringify(p.byWall)}${p.first.length > 0 ? `; the first: ${p.first.join(' | ')}` : ''}`;

/** A look that ends on another unit is told to its one further row (the head of this file, point 8). */
function tellFurther(out: Count, wall: { within: number; under: number }, o: readonly number[], d: readonly number[], t: number, aim: Aim, unit: string, on: string): void {
  const f = (out.further ??= noFurther());
  f.onOthers += 1;
  if (wall.within >= 0 || wall.under >= 0) { f.deep += 1; return; }
  const tell = (p: Passed, key: string): void => {
    p.count += 1;
    p.byWall[key] = (p.byWall[key] ?? 0) + 1;
    if (p.first.length < 3) p.first.push(`eye [${o.map(round).join(', ')}] aimed at [${aim.p.map(round).join(', ')}] ends at [${o.map((c, a) => round(c + d[a] * t)).join(', ')}] on ${on}`);
  };
  const thin = thinWalls.find((i) => stretchIn(o, d, t, walls[i].min, walls[i].max) !== undefined);
  if (thin !== undefined) { tell(f.thin, `${walls[thin].name}, onto ${unit}`); return; }
  const leaving = leavingOf(o, d, t);
  if (leaving) {
    const key = `${openings[leaving.opening].name}, onto ${unit}`;
    f.byOpening[key] = (f.byOpening[key] ?? 0) + 1;
    const part = (f.parts[openings[leaving.opening].name] ??= noParts());
    if (leaving.short) {
      part.short += 1;
      part.shortFarthestM = Math.max(part.shortFarthestM, leaving.shortM);
      if (leaving.besideM > EPS) { part.shortBeside += 1; part.shortBesideFarthestM = Math.max(part.shortBesideFarthestM, leaving.besideM); }
    } else if (leaving.besideM > EPS) {
      part.beside += 1;
      part.besideFarthestM = Math.max(part.besideFarthestM, leaving.besideM);
    } else part.inside += 1;
    return;
  }
  const head = headOnTheWay(o, d, t);
  if (head) { tell(head.roofed ? f.head : f.top, `${shell[head.wall].name}, onto ${unit}`); return; }
  if (besideTheVoid(o, d, t)) { tell(f.beside, `onto ${unit}`); return; }
  tell(f.rest, `aimed at ${walls[aim.wall].name}, onto ${unit}`);
}

const drawings = gatherDrawings();
/** The page's whole list on the way in: every folder's drawing of the state the preset of this room enters. */
const listOnTheWayIn = (): DrawList => {
  const state = makeState(world, sources.config.seed, WAY_IN);
  return drawAll(drawings, state.slots, state.tick, world);
};

describe('the flooded room is shut at its walls', () => {
  const eyes = eyesOf();
  const aims = aimsOf();
  const further = furtherAimsOf();
  /** The further aims, cast apart from the kept ones: the bands at the heads, then the middles of the faces. */
  const furtherAims: Aim[] = [...further.band, ...further.middles];

  it('reads its walls, its eyes and its aims from the layout', () => {
    expect(Number.isFinite(floorY)).toBe(true);
    expect(doors.length).toBe(1);
    // The walls close the room on four sides: some stand on the floor, some over an opening.
    expect(walls.filter((w) => w.stands).length).toBeGreaterThan(0);
    expect(walls.filter((w) => !w.stands).length).toBeGreaterThan(0);
    expect(walls.find((w) => w.part === doors[0].part)?.stands).toBe(true);
    expect(eyes.length).toBeGreaterThan(0);
    for (const share of EYE_SHARES) expect(eyes.filter((e) => Math.abs(e.overM - share * walk.eyeHeightM) < EPS).length).toBe(eyes.length / EYE_SHARES.length);
    // The corners lie in the room's box, and in no wall.
    for (const c of corners) {
      expect(c.min[0] >= box.min[0] - EPS && c.max[0] <= box.max[0] + EPS && c.min[2] >= box.min[2] - EPS && c.max[2] <= box.max[2] + EPS, c.name).toBe(true);
      expect(walls.some((w) => (c.min[0] + c.max[0]) / 2 > w.min[0] && (c.min[0] + c.max[0]) / 2 < w.max[0] && (c.min[2] + c.max[2]) / 2 > w.min[2] && (c.min[2] + c.max[2]) / 2 < w.max[2]), c.name).toBe(false);
    }
    // No eye stands in a wall or behind the shut door.
    for (const e of eyes) expect(inWalls(e.x, e.y, e.z), `eye at ${round(e.x)}, ${round(e.z)}`).toBe(-1);
    // Every wall that stands on the floor is aimed at.
    for (const w of walls.filter((v) => v.stands)) expect(aims.filter((a) => walls[a.wall] === w).length, w.name).toBeGreaterThan(0);
    // On the way in the far door stands in its place.
    const door = listOnTheWayIn().find((t): t is BuiltModel => t.is === 'model' && t.part === doors[0].part);
    expect(door?.pose.p).toEqual([0, 0, 0]);
    // Every set has its ceiling, and no ceiling names a set that is none.
    expect(Object.keys(UNDER_THE_REACH_MAY).sort()).toEqual(madeSets().map(nameOf).sort());
    console.log(`SHUT: ${walls.length} walls (${walls.filter((w) => w.stands).length} on the floor, the far door one of them), ${corners.length} corners (${corners.map((c) => c.name).join('; ')}), ${eyes.length} eyes at ${eyes.length / EYE_SHARES.length} places, ${aims.length} aims; proudM ${madeBuild.proudM}`);
  });

  it('reads its roofs, its openings, its thin walls and its further aims from the layout', () => {
    // The roofs stand over the room, and the layout names a void in them.
    expect(roofs.length).toBeGreaterThan(0);
    expect(voids.length).toBeGreaterThan(0);
    for (const v of voids) expect(roofs.some((r) => r.min[1] <= v.min[1] + EPS && r.max[1] > v.min[1]), v.name).toBe(true);
    // The openings are the area's own: its list `doors` names the same openings, at the same places, as its list `openings`.
    const named = (area as unknown as { openings?: { name: string; centre: number[]; width: number; height: number }[] }).openings ?? [];
    expect(named.length).toBeGreaterThan(0);
    expect((area.doors ?? []).map((door) => ({ name: door.name, centre: door.p, width: door.width, height: door.height }))).toEqual(named.map((o) => ({ name: o.name, centre: o.centre, width: o.width, height: o.height })));
    expect(openings.length).toBe(named.length + voids.length);
    // The far door's own opening is one of them: its plane is the door's face to the room.
    const doorWall = walls.find((w) => w.part === doors[0].part)!;
    expect(openings.filter((op) => op.axis === 2 && Math.abs(op.at - doorWall.max[2]) < EPS && op.min[0] >= doorWall.min[0] - EPS && op.max[0] <= doorWall.max[0] + EPS).length).toBe(1);
    // A thin wall is a wall in which no point lies deep; every other wall has a deep point at its middle.
    expect(thinWalls.length).toBeGreaterThan(0);
    walls.forEach((w, i) => {
      const mid = [0, 1, 2].map((a) => (w.min[a] + w.max[a]) / 2);
      expect(deepIn(mid[0], mid[1], mid[2]) >= 0, w.name).toBe(!thinWalls.includes(i));
    });
    // Every wall is aimed at by the further aims, at its head and over the middle of a face: the walls over an opening and the thin walls with the others.
    walls.forEach((w, i) => {
      expect(further.band.filter((a) => a.wall === i).length, w.name).toBeGreaterThan(0);
      expect(further.middles.filter((a) => a.wall === i).length, w.name).toBeGreaterThan(0);
    });
    // No further aim is a kept aim: the kept casting is not cast twice.
    const kept = new Set(aims.map((a) => `${a.wall} ${a.axis} ${a.side} ${a.p.map(round).join(' ')}`));
    expect(furtherAims.filter((a) => kept.has(`${a.wall} ${a.axis} ${a.side} ${a.p.map(round).join(' ')}`)).length).toBe(0);
    console.log(`SHUT FURTHER: ${roofs.length} roofs (${roofs.map((r) => r.name).join('; ')}), ${openings.length} openings (${openings.map((op) => `${op.name}: square to axis ${op.axis} at ${round(op.at)}`).join('; ')}), ${thinWalls.length} thin walls (${thinWalls.map((i) => walls[i].name).join('; ')}), ${furtherAims.length} further aims (${further.band.length} in the bands of ${HEAD_ROWS} rows at the heads, ${further.middles.length} over the middles of the faces)`);
  });

  for (const tier of madeSets()) {
    const set = nameOf(tier);
    /** The one casting of this set, made by the first case that asks for it. */
    let made: { heap: Heap; tree: Tree; count: Count } | undefined;
    const casting = (): { heap: Heap; tree: Tree; count: Count } => {
      if (!made) {
        const heap = heapOf(listOnTheWayIn(), tier);
        const tree = treeOf(heap.tri);
        const count = countOf(heap, tree, eyes, aims);
        const rowOf = (p: Passed): string => `${p.count} ${JSON.stringify(p.byWall)}${p.first.length > 0 ? `; the first: ${p.first.join(' | ')}` : ''}`;
        console.log(`SHUT ${set}: ${heap.tri.length / 9} faces of ${heap.files} files of ${heap.units.length} units (left out: ${JSON.stringify(heap.leftOut)}); ${count.looks} looks: ${count.onTheRoom} end on the room, ${count.onNothing} on nothing, ${JSON.stringify(count.onOthersPastNoWall)} on another unit past no wall`);
        console.log(`SHUT ${set}: WITHIN THE REACH OF THE WALLS' FILES ${rowOf(count.within)}`);
        console.log(`SHUT ${set}: UNDER THE REACH OF THE WALLS' FILES ${rowOf(count.under)} (the ceiling ${UNDER_THE_REACH_MAY[set]})`);
        made = { heap, tree, count };
      }
      return made;
    };

    it(`(a) within the reach of the walls' files no look from the room ends on another unit through or under a wall: ${set}`, () => {
      const { heap, tree, count } = casting();
      // The measure measures: looks were cast, most end on the room, and the other units stand in the heap.
      expect(count.looks).toBeGreaterThan(0);
      expect(count.onTheRoom).toBeGreaterThan(count.looks / 2);
      expect(heap.units.length).toBeGreaterThan(1);
      expect(count.within.byWall, set).toEqual({});
      expect(count.within.count, set).toBe(0);
      // The broken copy: without the made file of the shut far door, looks at that door end on another unit.
      const doorPart = heap.parts.indexOf(doors[0].part);
      expect(doorPart).toBeGreaterThanOrEqual(0);
      const doorWall = walls.findIndex((w) => w.part === doors[0].part);
      const broken = countOf(heap, tree, eyes, aims.filter((a) => a.wall === doorWall), doorPart);
      console.log(`SHUT ${set}, the broken copy without ${doors[0].part}: ${broken.looks} looks at the door, WITHIN THE REACH ${broken.within.count} ${JSON.stringify(broken.within.byWall)}`);
      expect(broken.within.count, set).toBeGreaterThan(0);
    });

    it(`(b) the looks that pass under a wall lower than its made file may reach are no more than the ceiling: ${set}`, () => {
      const { count } = casting();
      expect(count.under.count, `${set}: ${JSON.stringify(count.under.byWall)}`).toBeLessThanOrEqual(UNDER_THE_REACH_MAY[set]);
    });

    // The open band below the foot course of the left wall by the pool (the plan FF-36, row 11): no file of the room may
    // reach it, and it was left to the quality pass by the lead's ruling FF-37, point 6. An expected fail by the lead's
    // ruling FF-39, point 4 (c): when the quality pass closes the band this case turns, the mark comes off and the
    // ceilings of (b) go to 0.
    it.fails(`(c) the whole rule, an expected fail while the band below the foot course stands open: no look from the room ends on another unit through or under a wall at all: ${set}`, () => {
      const { count } = casting();
      expect(count.within.count + count.under.count, set).toBe(0);
    });

    /** The second casting of this set, of the further aims, made by the first case that asks for it; and the further rows of both castings. */
    let second: Count | undefined;
    const furtherRows = (): { own: Further; more: Further; count: Count; second: Count } => {
      const { heap, tree, count } = casting();
      if (!second) {
        second = countOf(heap, tree, eyes, furtherAims);
        console.log(`SHUT ${set}, THE FURTHER AIMS: ${second.looks} looks: ${second.onTheRoom} end on the room, ${second.onNothing} on nothing, ${JSON.stringify(second.onOthersPastNoWall)} on another unit past no wall; WITHIN THE REACH OF THE WALLS' FILES ${rowOfPassed(second.within)}; UNDER THE REACH OF THE WALLS' FILES ${rowOfPassed(second.under)}`);
        for (const [aimsName, f] of [['THE KEPT AIMS', furtherOf(count)], ['THE FURTHER AIMS', furtherOf(second)]] as const) {
          console.log(`SHUT ${set}, ${aimsName}: ${f.onOthers} looks end on another unit = ${f.deep} deep under or through a wall + ${f.top.count} through a wall's top where no roof stands + ${f.head.count} through a wall's head under a roof + ${f.thin.count} across the box of a thin wall + ${sumOf(f.byOpening)} through an opening the layout names + ${f.beside.count} through the roof's opening beside the void + ${f.rest.count} the rest`);
          console.log(`SHUT ${set}, ${aimsName}: THROUGH A WALL'S TOP WHERE NO ROOF STANDS ${rowOfPassed(f.top)}`);
          console.log(`SHUT ${set}, ${aimsName}: THROUGH A WALL'S HEAD UNDER A ROOF ${rowOfPassed(f.head)}`);
          console.log(`SHUT ${set}, ${aimsName}: ACROSS THE BOX OF A THIN WALL ${rowOfPassed(f.thin)}`);
          console.log(`SHUT ${set}, ${aimsName}: THROUGH AN OPENING THE LAYOUT NAMES (allowed) ${sumOf(f.byOpening)} ${JSON.stringify(f.byOpening)}`);
          console.log(`SHUT ${set}, ${aimsName}: THROUGH THE ROOF'S OPENING BESIDE THE VOID (counted apart, held by nothing) ${rowOfPassed(f.beside)}`);
          console.log(`SHUT ${set}, ${aimsName}: THE REST ${rowOfPassed(f.rest)}`);
        }
        // The allowed row in its three parts, opening by opening (the head of this file, point 11): printed after the kept rows, which stay as they are.
        for (const [aimsName, casting2, f] of [['THE KEPT AIMS', 'kept', furtherOf(count)], ['THE FURTHER AIMS', 'further', furtherOf(second)]] as const) {
          for (const op of openings) {
            const part = f.parts[op.name] ?? noParts();
            const may = outsideMay(set, casting2, op.name);
            console.log(`SHUT ${set}, ${aimsName}: THE ALLOWED ROW IN THREE PARTS, ${op.name}: ${part.inside + part.beside + part.short} = ${part.inside} inside the opening's own rectangle + ${part.beside} beside it within ${BESIDE_M} (the farthest ${round4(part.besideFarthestM)}; the ceiling ${may.beside}) + ${part.short} ended short of the plane within ${SHORT_M} (the farthest ${round4(part.shortFarthestM)}; the ceiling ${may.short}; ${part.shortBeside} of them beside the rectangle too, the farthest ${round4(part.shortBesideFarthestM)})`);
          }
        }
      }
      return { own: furtherOf(count), more: furtherOf(second), count, second };
    };

    it(`(d) no look from the room ends on another unit through a wall's top where no roof stands: ${set}`, () => {
      const { own, more } = furtherRows();
      expect(own.top.byWall, `${set}, the kept aims`).toEqual({});
      expect(more.top.byWall, `${set}, the further aims`).toEqual({});
      expect(own.top.count + more.top.count, set).toBe(0);
    });

    it(`(e) no look from the room ends on another unit through a wall's head under a roof: ${set}`, () => {
      const { own, more } = furtherRows();
      expect(own.head.byWall, `${set}, the kept aims`).toEqual({});
      expect(more.head.byWall, `${set}, the further aims`).toEqual({});
      expect(own.head.count + more.head.count, set).toBe(0);
    });

    it(`(f) no look from the room ends on another unit across the box of a thin wall: ${set}`, () => {
      const { own, more } = furtherRows();
      const { heap, tree } = casting();
      expect(own.thin.byWall, `${set}, the kept aims`).toEqual({});
      expect(more.thin.byWall, `${set}, the further aims`).toEqual({});
      expect(own.thin.count + more.thin.count, set).toBe(0);
      // The broken copy: without the made file of a thin wall, looks at that wall end on another unit across its box.
      for (const i of thinWalls) {
        const part = heap.parts.indexOf(walls[i].part);
        expect(part, walls[i].name).toBeGreaterThanOrEqual(0);
        const broken = furtherOf(countOf(heap, tree, eyes, furtherAims.filter((a) => a.wall === i), part));
        console.log(`SHUT ${set}, the broken copy without ${walls[i].part}: ${broken.onOthers} looks at that wall end on another unit, ACROSS THE BOX OF A THIN WALL ${broken.thin.count} ${JSON.stringify(broken.thin.byWall)}`);
        expect(broken.thin.count, `${set}: ${walls[i].name}`).toBeGreaterThan(0);
      }
    });

    it(`(g) every look that ends on another unit stands in one row, the rows add up, and the rest is none: ${set}`, () => {
      const { own, more, count, second: further2 } = furtherRows();
      for (const [f, c] of [[own, count], [more, further2]] as const) {
        expect(f.deep + f.top.count + f.head.count + f.thin.count + sumOf(f.byOpening) + f.beside.count + f.rest.count, set).toBe(f.onOthers);
        // The further rows hold the kept rows: the looks deep under or through a wall, and the looks on another unit past no wall.
        expect(f.deep, set).toBe(c.within.count + c.under.count);
        expect(f.onOthers - f.deep, set).toBe(sumOf(c.onOthersPastNoWall));
        expect(f.onOthers, set).toBe(c.looks - c.onNothing - c.onTheRoom);
      }
      expect(own.rest.byWall, `${set}, the kept aims`).toEqual({});
      expect(more.rest.byWall, `${set}, the further aims`).toEqual({});
      expect(own.rest.count + more.rest.count, set).toBe(0);
    });

    it(`(h) the further aims find no look from the room that ends on another unit deep under or through a wall: ${set}`, () => {
      const { second: further2 } = furtherRows();
      expect(further2.looks).toBeGreaterThan(0);
      expect(further2.onTheRoom).toBeGreaterThan(further2.looks / 2);
      expect(further2.within.byWall, set).toEqual({});
      expect(further2.under.byWall, set).toEqual({});
      expect(further2.within.count + further2.under.count, set).toBe(0);
    });

    // The row of the openings (the head of this file, point 11; the lead's rulings FF-58, row 3 (d), and FF-61,
    // point 4, of Dec 14, 2026). The two parts of the allowed row that lie outside an opening's rectangle are held by
    // a ceiling at the day's count, as case (b) holds the band under the reach. A ceiling turns red when a bake adds
    // such a look on this file's own grid; it does not see a look between the sample points.
    it(`(i) the looks that leave through an opening beside its rectangle, or end short of its plane, are no more than the ceilings, and the three parts add up to the allowed row: ${set}`, () => {
      const { own, more } = furtherRows();
      for (const [casting2, f] of [['kept', own], ['further', more]] as const) {
        // Every part is the part of an opening of the layout, and the parts of an opening add up to its allowed row.
        expect(Object.keys(f.parts).filter((name) => !openings.some((op) => op.name === name)), `${set}, the ${casting2} aims`).toEqual([]);
        for (const op of openings) {
          const part = f.parts[op.name] ?? noParts();
          const allowed = sumOf(Object.fromEntries(Object.entries(f.byOpening).filter(([key]) => key.startsWith(`${op.name}, onto `))));
          expect(part.inside + part.beside + part.short, `${set}, the ${casting2} aims, ${op.name}`).toBe(allowed);
          const may = outsideMay(set, casting2, op.name);
          expect(part.beside, `${set}, the ${casting2} aims, ${op.name}: beside the rectangle`).toBeLessThanOrEqual(may.beside);
          expect(part.short, `${set}, the ${casting2} aims, ${op.name}: ended short of the plane`).toBeLessThanOrEqual(may.short);
          // No part reaches past its allowance.
          expect(Math.max(part.besideFarthestM, part.shortBesideFarthestM), `${set}, the ${casting2} aims, ${op.name}`).toBeLessThanOrEqual(BESIDE_M);
          expect(part.shortFarthestM, `${set}, the ${casting2} aims, ${op.name}`).toBeLessThanOrEqual(SHORT_M);
        }
        expect(Object.values(f.parts).reduce((a, part) => a + part.inside + part.beside + part.short, 0), `${set}, the ${casting2} aims`).toBe(sumOf(f.byOpening));
      }
    });
  }
});

// THE ROW OF THE OPENINGS ON MADE LOOKS (the lead's rulings FF-58, row 3 (e), and FF-61, point 4, of Dec 14, 2026): the
// made hole of this file's point 11. No file is cast at: each look is made from an opening of the layout, from 1 m
// before its plane on the room's side, square to the plane, and is said to end on a thing of another unit. The rule of
// the row is asked as the castings ask it (`tellFurther`).
describe('the row of the openings of the flooded room, on made looks', () => {
  /** A made look at an opening: from 1 m before its plane, square to it, through the place `off` beside the middle of its rectangle, ending `shortM` short of the plane (or 1 m behind it, where `shortM` is nothing). Told to its row as a look that ends on another unit past no wall. */
  const toldOf = (op: Opening, off: readonly number[], shortM: number | undefined): Further => {
    const mid = [0, 1, 2].map((a) => (a === op.axis ? op.at : (op.min[a] + op.max[a]) / 2 + off[a]));
    const toward = op.at >= (box.min[op.axis] + box.max[op.axis]) / 2 ? 1 : -1;
    const o = [mid[0], mid[1], mid[2]];
    o[op.axis] = op.at - toward;
    const d = [0, 0, 0];
    d[op.axis] = toward;
    const count: Count = { looks: 0, onNothing: 0, onTheRoom: 0, onOthersPastNoWall: {}, within: { count: 0, byWall: {}, first: [] }, under: { count: 0, byWall: {}, first: [] } };
    tellFurther(count, { within: -1, under: -1 }, o, d, shortM === undefined ? 2 : 1 - shortM, { p: mid, axis: op.axis === 1 ? 0 : op.axis, side: toward, wall: 0 }, 'a made unit', 'a made thing');
    return furtherOf(count);
  };
  const STEP_M = 0.01;

  it('reads the two allowances of the row from the config, each no wider than a made file may stand out of its box', () => {
    expect(BESIDE_M).toBeGreaterThan(0);
    expect(SHORT_M).toBeGreaterThan(0);
    expect(BESIDE_M).toBeLessThanOrEqual(madeBuild.proudM);
    expect(SHORT_M).toBeLessThanOrEqual(madeBuild.proudM);
    console.log(`SHUT OPENINGS: beside the rectangle ${BESIDE_M} (shutBesideOpeningM), short of the plane ${SHORT_M} (shutShortOfOpeningM); proudM ${madeBuild.proudM}`);
  });

  it('reads the ceilings of case (i): a row for every set of made files, and every opening it names is an opening of the layout', () => {
    expect(Object.keys(OUTSIDE_THE_RECTANGLE_MAY).sort()).toEqual(madeSets().map(nameOf).sort());
    expect(Object.keys(UNDER_THE_REACH_MAY).sort()).toEqual(madeSets().map(nameOf).sort());
    for (const [set, may] of Object.entries(OUTSIDE_THE_RECTANGLE_MAY)) {
      for (const [casting2, row] of Object.entries(may)) {
        for (const [name, n] of Object.entries(row)) {
          expect(openings.some((op) => op.name === name), `${set}, the ${casting2} aims: ${name}`).toBe(true);
          expect(Number.isInteger(n.beside) && n.beside >= 0 && Number.isInteger(n.short) && n.short >= 0, `${set}, the ${casting2} aims: ${name}`).toBe(true);
        }
      }
    }
  });

  it('allows a made look through the middle of every opening, and one that ends short of its plane by less than the allowance; refuses one that ends farther short', () => {
    expect(openings.length).toBeGreaterThan(0);
    for (const op of openings) {
      const through = toldOf(op, [0, 0, 0], undefined);
      expect(through.byOpening, op.name).toEqual({ [`${op.name}, onto a made unit`]: 1 });
      const near = toldOf(op, [0, 0, 0], SHORT_M - STEP_M);
      expect(near.byOpening, `${op.name}, ended ${round(SHORT_M - STEP_M)} short`).toEqual({ [`${op.name}, onto a made unit`]: 1 });
      // The made hole: a thing of the next unit that stands farther into the opening than the allowance. The look is
      // counted, and in no allowed row: it stands in a row that a case holds to none, or beside the void.
      const far = toldOf(op, [0, 0, 0], SHORT_M + STEP_M);
      expect(far.onOthers, op.name).toBe(1);
      expect(far.byOpening, `${op.name}, ended ${round(SHORT_M + STEP_M)} short`).toEqual({});
      expect(far.top.count + far.head.count + far.thin.count + far.beside.count + far.rest.count, op.name).toBe(1);
      console.log(`SHUT OPENINGS, made looks at ${op.name}: ended ${round(SHORT_M - STEP_M)} short of the plane: allowed; ended ${round(SHORT_M + STEP_M)} short: ${far.rest.count ? 'THE REST' : far.head.count ? "THROUGH A WALL'S HEAD UNDER A ROOF" : far.top.count ? "THROUGH A WALL'S TOP WHERE NO ROOF STANDS" : far.thin.count ? 'ACROSS THE BOX OF A THIN WALL' : far.beside.count ? "THROUGH THE ROOF'S OPENING BESIDE THE VOID" : 'no row'}`);
    }
  });

  it('allows a made look that crosses the plane beside the rectangle by less than the allowance, on every side of every opening; refuses one that crosses farther beside it', () => {
    for (const op of openings) {
      for (const a of [0, 1, 2]) {
        if (a === op.axis) continue;
        for (const side of [-1, 1]) {
          const half = (op.max[a] - op.min[a]) / 2;
          const off = (m: number): number[] => [0, 1, 2].map((k) => (k === a ? side * (half + m) : 0));
          expect(toldOf(op, off(BESIDE_M - STEP_M), undefined).byOpening, `${op.name}, ${round(BESIDE_M - STEP_M)} beside, axis ${a}, side ${side}`).toEqual({ [`${op.name}, onto a made unit`]: 1 });
          const far = toldOf(op, off(BESIDE_M + STEP_M), undefined);
          expect(far.onOthers, op.name).toBe(1);
          expect(far.byOpening, `${op.name}, ${round(BESIDE_M + STEP_M)} beside, axis ${a}, side ${side}`).toEqual({});
        }
      }
    }
  });
});
