// The bound on what a fallen head hides (the lead's note n2680 of Dec 4, 2026, point 2; ruled in n2740, point 2):
// from the camera of the unit's approved picture, a fallen head covers a third of the far head's face behind it
// at most (`fallenCoverMost` of head.json). Until Dec 5, 2026 the bound was held by hand alone
// (pipeline/blender/causeway/sample/cover_fallen.py, run and read); here the same measure runs on the things as
// the scene poses them, at every tier. Shown to fail on a broken copy: a fallen head laid before the far face.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import type { HeadData } from './checks.ts';
import { FACE, FALLEN, PLINTH, covered, farHeadPieces, nearest, piecesOf, waterPieces, type Sight } from './cover.ts';
import { fallenHead, fallenHeadRecord, fallenHeadSolids, otherHead, otherHeadRecord, otherHeadSolids, plinth, plinthRecord, plinthSolids, tierNames } from './head.ts';

const data = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'blender', UNIT, 'sample', 'head.json'), 'utf8')) as HeadData & { materials: { stone: string } };
const numberOf = (name: string): number => data.numbers[name].v as number;
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
const area = areaOf(sources, UNIT);
const TIERS = tierNames(sources);

/** The camera of the unit's approved picture, as the layout has it: the picture the unit's judged view sits beside. */
function picturesSight(): Sight {
  const views = sources.config.views as unknown as Record<string, { unit?: string; beside?: string }>;
  const view = Object.values(views).find((v) => typeof v === 'object' && v !== null && v.unit === UNIT && v.beside !== undefined);
  const key = (sources.config.keys as unknown as Record<string, { file: string }>)[view?.beside ?? ''];
  const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
  const cameras = (area as unknown as { cameras?: { picture: string; p: number[]; look_at: number[]; vfov_deg: number; picture_size: [number, number] }[] }).cameras ?? [];
  const cam = cameras.find((c) => key !== undefined && last(c.picture) === last(key.file));
  if (!cam) throw new Error(`the layout has no camera of the picture the judged view of ${UNIT} sits beside.`);
  return { p: cam.p, lookAt: cam.look_at, vfovDeg: cam.vfov_deg, width: cam.picture_size[0], height: cam.picture_size[1] };
}

describe('the fallen heads of the causeway: what they hide of the far heads', () => {
  it('from the camera of the unit\'s approved picture each covers fallenCoverMost of the far head\'s face behind it at most, at every tier; told from a fallen head laid before that face', () => {
    const sight = picturesSight();
    const most = numberOf('fallenCoverMost');
    const kinds = (sources.config.units as unknown as Record<string, { build: { kinds: { waters: string[] } } }>)[UNIT].build.kinds;
    const water = waterPieces(area.solids.filter((s) => kinds.waters.includes(s.kind)));
    const plan = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
    const fallen = fallenHeadSolids(sources);
    expect(fallen.length).toBeGreaterThan(0);
    for (const solid of fallen) {
      // the far head: the standing head nearest to the fallen one, seen from above; its plinth: the one it stands on
      const far = otherHeadSolids(sources).reduce((a, b) => (plan(b.centre, solid.centre) < plan(a.centre, solid.centre) ? b : a));
      const under = plinthSolids(sources).find((q) => q.size !== undefined && far.size !== undefined && Math.abs(q.centre[1] + q.size[1] / 2 - (far.centre[1] - far.size[1] / 2)) < 1e-6 && Math.abs(far.centre[0] - q.centre[0]) <= q.size[0] / 2 && Math.abs(far.centre[2] - q.centre[2]) <= q.size[2] / 2);
      expect(under, `${solid.name}: the plinth under ${far.name}`).toBeDefined();
      for (const t of TIERS) {
        const behind = nearest([
          ...farHeadPieces(otherHead(sources, far.name, t), bytesOf(otherHeadRecord(sources, far.name, t).file), data.materials.stone, numberOf('fallenCoverFaceDeg'), (data.measured.bandBottomZ as { v: number }).v),
          ...piecesOf(plinth(sources, under!.name, t), bytesOf(plinthRecord(sources, under!.name, t).file), PLINTH),
          ...water,
        ], sight);
        const thing = fallenHead(sources, solid.name, t);
        const bytes = bytesOf(fallenHeadRecord(sources, solid.name, t).file);
        const face = covered(behind, nearest(piecesOf(thing, bytes, FALLEN), sight), FACE);
        expect(face.seen, `${solid.name} ${t}: pixels of the far face in the picture's frame`).toBeGreaterThan(0);
        expect(face.covered / face.seen, `${solid.name} ${t}: ${face.covered} of ${face.seen} pixels of the face of ${far.name} covered`).toBeLessThanOrEqual(most);
        // the broken copy: the same head a metre before the far head's middle, on the camera's side of it
        const d = [sight.p[0] - far.centre[0], sight.p[2] - far.centre[2]];
        const len = Math.hypot(d[0], d[1]);
        const before = { ...thing, pose: { ...thing.pose, p: [far.centre[0] + d[0] / len, thing.pose.p[1], far.centre[2] + d[1] / len] as [number, number, number] } };
        const broken = covered(behind, nearest(piecesOf(before, bytes, FALLEN), sight), FACE);
        expect(broken.covered / broken.seen, `${solid.name} ${t}: laid before the far face`).toBeGreaterThan(most);
      }
    }
  });
});
