// The exposure's blend by place (src/world/index.ts, `exposureAt`; `exposure.blendM` of the look file): allowed by
// the lead's ruling of 7:27 PM MT, Dec 8, 2026 (note n3270, D); offered at the width 0 on the lead's word of 12:00 AM MT, Dec 9, 2026 (note n3345, item f).
// What is held here: with the file's own width, 0, the exposure is the area's own number to the bit, as it was
// before the key; a file without the key reads as 0 and a width under 0 is refused; with a width the exposure
// crosses every wall of the walk by small steps and stands at the area's own number deep inside it; and it is a
// function of the place alone. Nothing here draws.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { areaAt, areasOf, exposureAt } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file) as { exposure: Record<string, unknown> };
const ids = layout.areas.map((a) => String(a.id));
const look = readLook(lookFile, config.look.lightGroups, ids);
const areas = areasOf(layout);
const open = areas.filter((a) => a.outside);
// A height every outside area holds, and the walk's line through them: along z at a few places across.
const y = (Math.max(...open.map((a) => a.bounds.min[1])) + Math.min(...open.map((a) => a.bounds.max[1]))) / 2;
const zFrom = Math.max(...open.map((a) => a.bounds.max[2]));
const zTo = Math.min(...open.map((a) => a.bounds.min[2]));
const across = [-3, 0, 3];
const stepM = 0.01;
// A look with a width and with a number of its own for each outside area, so that every wall is a step to cross.
const trial = (blendM: number) => ({
  ...look,
  exposure: { ...look.exposure, blendM, byArea: { ...look.exposure.byArea, ...Object.fromEntries(open.map((a, i) => [a.id, 1 + (i % 2 === 0 ? 0 : 0.5) + i * 0.1])) } },
});
/** The largest step of the exposure between two places `stepM` apart on the walk's lines, both under the open sky. */
function largestStep(numbers: typeof look): number {
  let largest = 0;
  for (const x of across) {
    let before: number | null = null;
    for (let z = zFrom - stepM; z > zTo; z -= stepM) {
      const p = [x, y, z];
      const area = areaAt(areas, p);
      const now = area?.outside ? exposureAt(numbers, areas, area, p) : null;
      if (now !== null && before !== null) largest = Math.max(largest, Math.abs(now - before));
      before = now;
    }
  }
  return largest;
}

describe('the exposure where the eyes stand, by the place', () => {
  it('is the area\'s own number to the bit while the width is the file\'s own, 0', () => {
    expect(look.exposure.blendM).toBe(0);
    let seen = 0;
    for (const x of across) {
      for (let z = zFrom - stepM; z > zTo; z -= 0.37) {
        const p = [x, y, z];
        const area = areaAt(areas, p);
        if (!area?.outside) continue;
        expect(exposureAt(look, areas, area, p)).toBe(look.exposure.byArea[area.id]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(100);
    // And with numbers that differ from area to area the width 0 is a switch: one step holds a whole difference.
    expect(largestStep(trial(0))).toBeGreaterThan(0.09);
  });

  it('reads a file without the key as the width 0 and refuses a width under 0', () => {
    const without = structuredClone(lookFile);
    delete without.exposure.blendM;
    delete without.exposure.blendMNote;
    expect(readLook(without, config.look.lightGroups, ids).exposure.blendM).toBe(0);
    const under = structuredClone(lookFile);
    under.exposure.blendM = -1;
    expect(() => readLook(under, config.look.lightGroups, ids)).toThrow(/blendM/);
  });

  it('with a width, crosses every wall of the walk by small steps and keeps the area\'s own number deep inside', () => {
    const widthM = 3;
    const numbers = trial(widthM);
    const values = open.map((a) => numbers.exposure.byArea[a.id]);
    const span = Math.max(...values) - Math.min(...values);
    // The smooth share's steepest slope is 1.5 over the width; two walls that meet may add up: twice that holds.
    expect(largestStep(numbers)).toBeLessThan((span * 3 * stepM) / widthM);
    // Deep inside an area (farther from its walls than the width, and the eyes' own area there) its own number stands.
    let deep = 0;
    for (const a of open) {
      const p = [(a.bounds.min[0] + a.bounds.max[0]) / 2, y, (a.bounds.min[2] + a.bounds.max[2]) / 2];
      const depth = Math.min(p[0] - a.bounds.min[0], a.bounds.max[0] - p[0], p[2] - a.bounds.min[2], a.bounds.max[2] - p[2]);
      if (areaAt(areas, p)?.id !== a.id || depth < widthM) continue;
      expect(exposureAt(numbers, areas, a, p), a.id).toBe(numbers.exposure.byArea[a.id]);
      deep += 1;
    }
    expect(deep).toBeGreaterThan(1);
    // By the place alone: the same place gives the same number, whatever was asked before.
    const p = [0, y, (zFrom + zTo) / 2];
    const area = areaAt(areas, p)!;
    const first = exposureAt(numbers, areas, area, p);
    exposureAt(numbers, areas, areaAt(areas, [0, y, zFrom - 1])!, [0, y, zFrom - 1]);
    expect(exposureAt(numbers, areas, area, p)).toBe(first);
  });
});
