// The dressing of the hall of roots: the strands that picture 07 shows down both wall faces, at the piers and
// clinging to the left wall (the manager's ruling of Dec 3, 2026, 6:21 PM MT; the lead's notes of 6:23 and 6:45 PM
// MT). They are no things of the layout: no point and no solid moves, they carry no state, are never cut and stop
// nobody. Their made shapes lie beside the hall's other made files, in the folder of the table that the config
// names (`units.roots.build.models`), written by the script that the recipe beside the bake names. Until the lead
// has judged the made shapes, each is drawn in the page as one grey stand-in: the box of what the script built,
// read from the bake's table (`dressing.test.ts` holds this file's import to the config's path).
import { NO_TURN, type StandIn } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { areaOf, boundsOf, METHOD, partId, thingsOf, wayOf, type OwnPart } from '../logrun/blockout.ts';
import table from '../../../public/models/roots/models.json';

/** The unit of this folder, as the bake's table names it (the unit's `system.ts` holds the same word; the test holds the two together). */
const UNIT = table.unit;

/** One part of the dressing as the bake built it: its id and name, the layout's solid it lies against, and its box in the layout's frame, in metres. */
export interface Dressed { part: string; name: string; at: string; min: number[]; max: number[] }

/** The bake's table: every made file of the hall, and where each part of the dressing lies. */
export const bake: { unit: string; parts: { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }[]; maps: Record<string, never>; triangles: number; dressing: Dressed[] } = table;

/** The dressing as parts of the unit's own: no things of the layout, shapes of the place made under "The places". */
export const dressing: OwnPart[] = bake.dressing.map((d) => ({ part: d.part, name: d.name, method: METHOD.place }));

const middle = (d: Dressed): [number, number, number] => [(d.min[0] + d.max[0]) / 2, (d.min[1] + d.max[1]) / 2, (d.min[2] + d.max[2]) / 2];
const size = (d: Dressed): [number, number, number] => [d.max[0] - d.min[0], d.max[1] - d.min[1], d.max[2] - d.min[2]];

/** The dressing as it is drawn in the page until the lead has judged the made shapes: one grey box for each part, where the script built it. */
export function dressingStandIns(_sources: WalkSources, list: readonly Dressed[] = bake.dressing): StandIn[] {
  return list.map((d): StandIn => ({ is: 'standin', part: d.part, unit: UNIT, standIn: true, shape: { kind: 'box', size: size(d) }, pose: { p: middle(d), q: [...NO_TURN] } }));
}

/** How far a box stands from a leg of the way, seen from above, in metres: 0 where the leg runs through it. */
export function clearOf(d: Dressed, a: readonly number[], b: readonly number[]): number {
  const far = (x: number, z: number): number => Math.hypot(Math.max(d.min[0] - x, 0, x - d.max[0]), Math.max(d.min[2] - z, 0, z - d.max[2]));
  // The distance to a box along a straight leg has one lowest place: a search by thirds finds it.
  let lo = 0;
  let hi = 1;
  const at = (t: number): number => far(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t);
  for (let i = 0; i < 60; i += 1) {
    const one = lo + (hi - lo) / 3;
    const two = hi - (hi - lo) / 3;
    if (at(one) < at(two)) hi = two; else lo = one;
  }
  return at((lo + hi) / 2);
}

/**
 * The faults of the dressing as drawn: each part is one grey box under its own id, where the bake built it; it
 * stands inside the hall, on the hall's side of the layout's solid it names and no further from that solid's face
 * than it is deep; and the walker's way through the hall stays clear of it by half a body or more.
 */
export function dressingFaults(sources: WalkSources, drawn: readonly StandIn[], bodyWidthM: number, list: readonly Dressed[] = bake.dressing): string[] {
  const faults: string[] = [];
  const bounds = boundsOf(areaOf(sources, UNIT));
  const things = thingsOf(sources, UNIT);
  const way = wayOf(sources, UNIT);
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;
  const hallMiddle = (bounds.min[0] + bounds.max[0]) / 2;
  if (new Set(list.map((d) => d.part)).size !== list.length) faults.push('a part of the dressing stands twice in the bake\'s table');
  for (const d of list) {
    if (d.part !== partId(UNIT, d.name)) faults.push(`${d.part}: its id is not the id of its name`);
    const mine = drawn.filter((s) => s.part === d.part);
    if (mine.length !== 1) { faults.push(`${d.part}: it is drawn ${mine.length} times`); continue; }
    const [s] = mine;
    if (s.shape.kind !== 'box' || s.standIn !== true) { faults.push(`${d.part}: it is not a grey box`); continue; }
    if (![0, 1, 2].every((k) => near(s.pose.p[k], middle(d)[k]) && near((s.shape as { size: number[] }).size[k], size(d)[k]))) faults.push(`${d.part}: it is not drawn where the bake built it`);
    const lo = [0, 1, 2].map((k) => s.pose.p[k] - (s.shape as { size: number[] }).size[k] / 2);
    const hi = [0, 1, 2].map((k) => s.pose.p[k] + (s.shape as { size: number[] }).size[k] / 2);
    if ([0, 1, 2].some((k) => lo[k] < bounds.min[k] - 1e-6 || hi[k] > bounds.max[k] + 1e-6)) faults.push(`${d.part}: it stands outside the hall`);
    const at = things.find((t) => t.name === d.at);
    if (!at || at.solid.size === undefined) { faults.push(`${d.part}: world/layout.json has no solid "${d.at}" for it to lie against`); continue; }
    const left = at.solid.centre[0] < hallMiddle;
    const face = at.solid.centre[0] + (left ? 1 : -1) * at.solid.size[0] / 2;
    const gap = left ? lo[0] - face : face - hi[0];
    if (gap < -1e-6) faults.push(`${d.part}: it reaches ${-gap} m into "${d.at}"`);
    if (gap > hi[0] - lo[0]) faults.push(`${d.part}: it stands ${gap} m off the face of "${d.at}", further than it is deep`);
    const from = { ...d, min: lo, max: hi };
    const least = Math.min(...way.slice(1).map((p, i) => clearOf(from, way[i], p)));
    if (least < bodyWidthM / 2) faults.push(`${d.part}: the walker's way passes it at ${least} m, nearer than half a body (${bodyWidthM / 2} m)`);
  }
  return faults;
}
