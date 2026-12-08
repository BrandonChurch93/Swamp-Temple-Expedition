// The torrents' top (the deputy's note n3086 of Dec 8, 2026: "the file's top y at 3.000 or under, in both sets").
// The layout's own words for the hall the torrents burst into give the two heights ("water bursts in through both
// side walls about 2.5 to 3 m up"): no point of the torrents' file stands higher over that hall's floor than the
// upper one, in the full set and in every smaller set. Where the water leaves each wall (the points of the file
// that lie in that wall's face) and the file's top are read from the file itself and printed, so that the heights
// are measured and not taken from the recipe.
//
// Run alone: npx vitest run src/scenes/escape/torrents-top.test.ts
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { bake, handedIn } from './made.ts';
import { UNIT } from './system.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const stone = json<{ units: Record<string, { build: { stone: { models: string; files: Record<string, string> } } }> }>('config', 'showcase.json').units[UNIT].build.stone;

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};
/** The points that stand higher over a floor than they may. */
const over = (points: number[][], floorY: number, topM: number): number[][] => points.filter((p) => p[1] - floorY > topM);
/** Between which heights over the floor the water leaves a wall: the points of one side that lie in that wall's face (the side's outermost, to a millimetre). */
function lip(points: number[][], midX: number, side: -1 | 1, floorY: number): { lowM: number; highM: number; points: number } {
  const mine = points.filter((p) => (p[0] - midX) * side > 0);
  const face = Math.max(...mine.map((p) => (p[0] - midX) * side));
  const inFace = mine.filter((p) => (p[0] - midX) * side >= face - 1e-3).map((p) => p[1] - floorY);
  return { lowM: Math.min(...inFace), highM: Math.max(...inFace), points: inFace.length };
}

describe('the torrents through the side walls of the hall, their top', () => {
  it('stand no higher over the hall\'s floor than the layout\'s words have the water burst in, in the full set and in every smaller one; a point one millimetre over it is caught', () => {
    expect(bake.dressing.length).toBeGreaterThan(0);
    for (const d of bake.dressing) {
      const area = sources.layout.areas.find((a) => a.id === d.area) as unknown as { note: string; floor_y: number; bounds: { min: number[]; max: number[] } };
      const words = /through both side walls about ([\d.]+) to ([\d.]+) m up/.exec(area.note);
      expect(words, 'the layout\'s words on where the water bursts in').not.toBeNull();
      const [fromM, topM] = [Number(words![1]), Number(words![2])];
      expect(topM).toBeGreaterThan(fromM);
      const midX = (area.bounds.min[0] + area.bounds.max[0]) / 2;
      const row = handedIn.find((r) => r.part === d.part);
      expect(row, d.part).toBeDefined();
      const tables = [['full', stone.models], ...Object.entries(stone.files)];
      expect(tables.length).toBeGreaterThan(1);
      for (const [set, table] of tables) {
        const points = allPoints(readGlb(resolve(ROOT, dirname(table), row!.file)));
        expect(points.length, set).toBeGreaterThan(0);
        const top = Math.max(...points.map((p) => p[1] - area.floor_y));
        const [left, right] = [lip(points, midX, -1, area.floor_y), lip(points, midX, 1, area.floor_y)];
        console.log(`${row!.file}, the ${set} set, MEASURED from the file: top ${top.toFixed(3)} m over the hall's floor (the layout: ${fromM} to ${topM}); the left lip from ${left.lowM.toFixed(3)} to ${left.highM.toFixed(3)} m (${left.points} points in the wall's face); the right lip from ${right.lowM.toFixed(3)} to ${right.highM.toFixed(3)} m (${right.points} points)`);
        expect(over(points, area.floor_y, topM), `${set}: points over ${topM} m`).toEqual([]);
        expect(left.highM, `${set}: the left lip`).toBeLessThanOrEqual(topM);
        expect(right.highM, `${set}: the right lip`).toBeLessThanOrEqual(topM);
        expect(left.points, set).toBeGreaterThan(0);
        expect(right.points, set).toBeGreaterThan(0);
        // Red on a broken copy: one point a millimetre over the height.
        expect(over([...points, [midX, area.floor_y + topM + 1e-3, points[0][2]]], area.floor_y, topM).length, set).toBe(1);
      }
    }
  });
});
