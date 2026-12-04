// A TRIAL on the branch agent/scenes-near-farend (the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 4): the
// roof tree thinned to a bare fork before the look picture. Where the camera of the view the config names sees
// them inside the window of its frame (`units.gate.build.bareFork`), the built file of the tree holds no more leaf
// pieces than the share the config keeps, and its bark still stands there: the trunk, the fork and the limbs. The
// twigs that carried the leaves are held by the row's count of triangles in the bake's table (models.test.ts).
// The camera is the layout's; no number stands here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { farEndOf } from '../../../tests/scenes/far-end.ts';
import { readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { UNIT } from './system.ts';

interface BareFork { view: string; part: string; leaves: string; across01: [number, number]; down01: [number, number]; leavesKept01: number; twigsOfAtMostTriangles: number }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const build = json<{ units: Record<string, { build: { models: string; bareFork: BareFork } }> }>('config', 'showcase.json').units[UNIT].build;
const bare = build.bareFork;
const far = farEndOf(UNIT, 'bareFork');

/** The middles of the triangles of the file that wear a material, or of those that do not. */
function middles(glb: Glb, material: string, wearsIt: boolean): number[][] {
  const out: number[][] = [];
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    if (((glb.json.materials ?? [])[prim.material ?? -1]?.name === material) !== wearsIt || prim.indices === undefined) continue;
    const pa = glb.json.accessors[prim.attributes.POSITION]; const pv = glb.json.bufferViews[pa.bufferView];
    const stride = pv.byteStride ?? 12; const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0);
    const ia = glb.json.accessors[prim.indices]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
    const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : glb.bin.readUInt16LE(i0 + i * 2));
    for (let i = 0; i + 2 < ia.count; i += 3) {
      const mid = [0, 0, 0];
      for (let k = 0; k < 3; k += 1) for (let o = 0; o < 3; o += 1) mid[o] += glb.bin.readFloatLE(p0 + index(i + k) * stride + o * 4) / 3;
      out.push(mid);
    }
  }
  return out;
}

/** How many of the middles the camera sees inside the window. */
function inTheWindow(mids: number[][]): number {
  let inside = 0;
  for (const mid of mids) { const at = far.seen(mid); if (at && far.outside(at) <= 0) inside += 1; }
  return inside;
}

describe('the roof tree before the look picture, thinned to a bare fork (a trial)', () => {
  const tree = builtModels(json<ModelTable>(build.models), build.models).filter((thing) => thing.part === bare.part);
  const glb = tree.length === 1 ? readGlb(resolve(ROOT, tree[0].file)) : undefined;

  it('names one built file that has leaf pieces by that name, and a window that lies inside the frame of its view', () => {
    expect(tree.length).toBe(1);
    expect((glb?.json.materials ?? []).map((m) => m.name)).toContain(bare.leaves);
    for (const span of [bare.across01, bare.down01]) {
      expect(span[0]).toBeGreaterThanOrEqual(0);
      expect(span[1]).toBeLessThanOrEqual(1);
      expect(span[1]).toBeGreaterThan(span[0]);
    }
    expect(bare.leavesKept01).toBeGreaterThanOrEqual(0);
    expect(bare.leavesKept01).toBeLessThan(1);
    expect(bare.twigsOfAtMostTriangles).toBeGreaterThan(0);
  });

  it('holds no more leaf pieces inside the window than the share kept, keeps its bark there, and finds a copy with one leaf piece put back', () => {
    if (!glb) throw new Error('The roof tree has no built file.');
    const leaves = middles(glb, bare.leaves, true); const bark = middles(glb, bare.leaves, false);
    const inside = inTheWindow(leaves);
    // Where none is kept, none is there; where a share is kept, no more than that share of what the file holds inside and outside the window.
    expect(inside).toBeLessThanOrEqual(Math.ceil(bare.leavesKept01 * (leaves.length + 1) / (1 - bare.leavesKept01)));
    expect(inTheWindow(bark)).toBeGreaterThan(bare.twigsOfAtMostTriangles);
    // The broken copy: one leaf piece more, in the middle of the window, as far off as the tree's own bark.
    const farM = Math.hypot(bark[0][0] - far.p[0], bark[0][1] - far.p[1], bark[0][2] - far.p[2]);
    const mid = far.pointAt({ across: (bare.across01[0] + bare.across01[1]) / 2, down: (bare.down01[0] + bare.down01[1]) / 2 }, farM);
    const broken = inTheWindow([...leaves, mid]);
    expect(broken).toBe(inside + 1);
    if (bare.leavesKept01 === 0) expect(broken).toBeGreaterThan(0);
  });
});
