// The canopy opened to the far end of the look picture (the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 3):
// by frames of the look view with each part hidden in turn, the dark pixels in the upper left of its far end are
// the far wall of the boardwalk's canopy, seen through the fog. No triangle of the canopy has its middle inside
// the window of that view's frame the config names (`units.boardwalk.build.openFarEnd`), where the picture is pale
// fog; left of the window the wall still stands. The camera is the layout's; no number stands here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { farEndOf } from '../../../tests/scenes/far-end.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { builtModels, type ModelTable } from './models.ts';
import { UNIT } from './system.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const tablePath = json<{ units: Record<string, { build: { models: string } }> }>('config', 'showcase.json').units[UNIT].build.models;
const far = farEndOf(UNIT);
const open = far.open;

/** The triangles whose middle the camera sees inside the window, and those it sees left of it, past the ragged rim, as high and as low as the window. */
function inTheWindow(tris: ArrayLike<number>): { inside: number; leftOfIt: number } {
  let inside = 0; let leftOfIt = 0;
  for (let i = 0; i < tris.length; i += 9) {
    const at = far.seen([(tris[i] + tris[i + 3] + tris[i + 6]) / 3, (tris[i + 1] + tris[i + 4] + tris[i + 7]) / 3, (tris[i + 2] + tris[i + 5] + tris[i + 8]) / 3]);
    if (!at) continue;
    if (far.outside(at) <= 0) inside += 1;
    else if (at.across >= 0 && at.across < open.across01[0] - open.ragged01 && at.down >= open.down01[0] && at.down <= open.down01[1]) leftOfIt += 1;
  }
  return { inside, leftOfIt };
}

describe('the canopy before the far end of the look picture', () => {
  const canopy = builtModels(json<ModelTable>(tablePath), tablePath).filter((thing) => thing.part === open.part);
  const tris = canopy.length === 1 ? trianglesOf(readGlb(resolve(ROOT, canopy[0].file))) : new Float32Array(0);

  it('names one built file, and a window that lies inside the frame of its view', () => {
    expect(canopy.length).toBe(1);
    expect(tris.length).toBeGreaterThan(0);
    for (const span of [open.across01, open.down01]) {
      expect(span[0]).toBeGreaterThanOrEqual(0);
      expect(span[1]).toBeLessThanOrEqual(1);
      expect(span[1]).toBeGreaterThan(span[0]);
    }
    expect(open.ragged01).toBeGreaterThan(0);
  });

  it('has no triangle with its middle inside the window, keeps the wall left of it, and finds a copy with one triangle put back', () => {
    const found = inTheWindow(tris);
    expect(found.inside).toBe(0);
    expect(found.leftOfIt).toBeGreaterThan(0);
    // The broken copy: one triangle more, in the middle of the window, as far off as the furthest point of the file.
    let furthest = 0;
    for (let i = 0; i < tris.length; i += 3) furthest = Math.max(furthest, Math.hypot(tris[i] - far.p[0], tris[i + 1] - far.p[1], tris[i + 2] - far.p[2]));
    const mid = far.pointAt({ across: (open.across01[0] + open.across01[1]) / 2, down: (open.down01[0] + open.down01[1]) / 2 }, furthest);
    const more = new Float32Array(tris.length + 9);
    more.set(tris as ArrayLike<number>);
    more.set([mid[0] - 1, mid[1], mid[2], mid[0] + 1, mid[1], mid[2], mid[0], mid[1] + 1, mid[2]], tris.length);
    expect(inTheWindow(more).inside).toBe(1);
  });
});
