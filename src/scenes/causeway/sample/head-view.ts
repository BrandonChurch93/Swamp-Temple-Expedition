// A candidate for the camera of the close view of the head (addendum 012, rule 6; the lead's note of Dec 3,
// 2026, 6:55 PM MT): worked out from world/layout.json and the config by code, held to them by the test beside
// this file. A candidate only: this folder places no view, adds no row of `views` and records nothing; the
// view is placed in Phase 3. Plain data in and out; nothing here draws.
//
// The view's own words (config, `views`, the view of this unit whose look targets name the head's sheet):
// the camera stands at the walker's eye height over the floor, at a place where the walker can stand, in
// front of the head and no further than so many metres from its face, looking at the face. Of all such
// places this takes the one that looks at the face most squarely: the least angle, seen from above, between
// the way the face looks and the line from the face's middle to the eye.
import { turned } from '../../../walk/geometry.ts';
import type { LayoutArea, LayoutSolid, WalkSources } from '../../../walk/sources.ts';
import { areaOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { walkedGround } from './checks.ts';
import { headTable, fullTier, sampleHeadSolid } from './head.ts';
import { heightOfView, type WorkingCamera } from './working-frame.ts';

type Triple = [number, number, number];

/** The candidate: a camera, and the numbers that say how it stands to the face. */
export interface HeadViewCandidate extends WorkingCamera {
  /** The key of the view whose words it follows, as `views` of the config has it. */
  view: string;
  /** The thing of the layout the eye stands on, by its name there, and the height of its top. */
  standsOn: string;
  floorY: number;
  /** From the eye to the middle of the face, in metres, and the most the view's words allow. */
  distanceM: number;
  mostM: number;
  /** Seen from above, the angle between the way the face looks and the line from its middle to the eye, in degrees. */
  offFrontDeg: number;
  /** How far the eye looks up (above zero) or down to the middle of the face, in degrees. */
  upDeg: number;
}

/** The middle of the face of a block: the middle of its own +z side, turned as the layout turns it. */
export function faceMiddle(solid: LayoutSolid): Triple {
  const size = solid.size;
  if (!size) throw new Error(`"${solid.name}" has no size in the layout: it has no face.`);
  const [dx, dz] = turned(0, size[2] / 2, solid.turn_y_deg ?? 0);
  return [solid.centre[0] + dx, solid.centre[1], solid.centre[2] + dz];
}

/** The way the face of a block looks, seen from above: its own +z, turned as the layout turns it. */
export function faceLooks(solid: LayoutSolid): [number, number] {
  return turned(0, 1, solid.turn_y_deg ?? 0);
}

/** A place where the walker can stand, and the thing of the layout under his feet. */
export interface Standing { x: number; z: number; floorY: number; on: string }

/**
 * The places where the walker can stand in an area, from the layout alone, as a lattice `stepM` apart: on a
 * thing his path runs over (./checks.ts, walkedGround), with his whole body on such things (half of
 * `bodyWidthM` to each side along x and along z is on one too). Where two meet, he stands on the higher.
 */
export function standingPlaces(area: LayoutArea, bodyWidthM: number, stepM: number): Standing[] {
  if (!(stepM > 0)) throw new Error('The lattice of standing places needs a step above zero.');
  const tops = new Map(area.solids.filter((s) => s.size).map((s) => [s.name, s.centre[1] + (s.size as number[])[1] / 2]));
  const ground = walkedGround(area, 0).map((b) => ({ ...b, top: tops.get(b.name) as number }));
  const near = 1e-9;
  const on = (x: number, z: number) => ground.filter((b) => x >= b.x[0] - near && x <= b.x[1] + near && z >= b.z[0] - near && z <= b.z[1] + near);
  const half = bodyWidthM / 2;
  const places: Standing[] = [];
  const seen = new Set<string>();
  for (const box of ground) {
    for (let i = 0; box.x[0] + i * stepM <= box.x[1] + near; i += 1) {
      for (let k = 0; box.z[0] + k * stepM <= box.z[1] + near; k += 1) {
        const [x, z] = [box.x[0] + i * stepM, box.z[0] + k * stepM];
        const key = `${x.toFixed(6)} ${z.toFixed(6)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (![[half, 0], [-half, 0], [0, half], [0, -half]].every(([dx, dz]) => on(x + dx, z + dz).length > 0)) continue;
        const under = on(x, z).reduce((a, b) => (b.top > a.top ? b : a));
        places.push({ x, z, floorY: under.top, on: under.name });
      }
    }
  }
  return places;
}

/**
 * Of the places handed in, the one whose eye looks at the face most squarely and is no further than `mostM`
 * from its middle; of two equally square the nearer. Undefined where no place is in front of the face and near enough.
 */
export function squarest(places: readonly Standing[], solid: LayoutSolid, eyeHeightM: number, mostM: number): (Standing & { distanceM: number; offFrontDeg: number }) | undefined {
  const face = faceMiddle(solid);
  const [lx, lz] = faceLooks(solid);
  let best: (Standing & { distanceM: number; offFrontDeg: number }) | undefined;
  for (const place of places) {
    const [dx, dy, dz] = [place.x - face[0], place.floorY + eyeHeightM - face[1], place.z - face[2]];
    const ahead = dx * lx + dz * lz;
    if (!(ahead > 0)) continue;
    const distanceM = Math.hypot(dx, dy, dz);
    if (distanceM > mostM) continue;
    const offFrontDeg = (Math.atan2(Math.abs(dx * lz - dz * lx), ahead) * 180) / Math.PI;
    const tie = 1e-9;
    if (!best || offFrontDeg < best.offFrontDeg - tie || (Math.abs(offFrontDeg - best.offFrontDeg) <= tie && distanceM < best.distanceM)) best = { ...place, distanceM, offFrontDeg };
  }
  return best;
}

/** The view of this unit whose look targets name the head's sheet: its key in `views` and the most metres its words allow from the face. */
export function headViewWords(sources: WalkSources): { view: string; mostM: number } {
  const sheet = (headTable.tiers[fullTier(sources)] as unknown as { sheetKey: string }).sheetKey;
  const views = sources.config.views as unknown as Record<string, { unit?: string; camera?: string; lookTargets?: string[] }>;
  const found = Object.entries(views).filter(([, v]) => v && typeof v === 'object' && v.unit === UNIT && (v.lookTargets ?? []).includes(sheet));
  if (found.length !== 1) throw new Error(`src/scenes/${UNIT}/sample: ${found.length} views of the unit ${UNIT} name the sheet ${sheet} as a look target; the close view of the head is one.`);
  const [view, { camera }] = found[0];
  const most = /no further than ([0-9.]+) m\b/.exec(camera ?? '');
  if (!most) throw new Error(`src/scenes/${UNIT}/sample: the camera's words of the view ${view} name no most distance from the face.`);
  return { view, mostM: Number(most[1]) };
}

/** The candidate camera of the close view of the head, for a frame of the shape `width` to `height`, on a lattice `stepM` apart. */
export function headViewCandidate(sources: WalkSources, width: number, height: number, stepM: number): HeadViewCandidate {
  const solid = sampleHeadSolid(sources);
  const { eyeHeightM, bodyWidthM } = sources.config.walk as { eyeHeightM: number; bodyWidthM: number };
  const { captureFovDegrees } = sources.config.formats as { captureFovDegrees: number };
  const { view, mostM } = headViewWords(sources);
  const at = squarest(standingPlaces(areaOf(sources, UNIT), bodyWidthM, stepM), solid, eyeHeightM, mostM);
  if (!at) throw new Error(`src/scenes/${UNIT}/sample: the walker can stand nowhere in front of "${solid.name}" within ${mostM} m of its face.`);
  const face = faceMiddle(solid);
  const eye: Triple = [at.x, at.floorY + eyeHeightM, at.z];
  return {
    what: `A candidate for the view ${view}, no placed view: the walker's eyes on "${at.on}", where he looks most squarely at the face of "${solid.name}" within ${mostM} m of its middle, looking at that middle.`,
    view,
    p: eye,
    lookAt: face,
    vfovDeg: heightOfView(captureFovDegrees, width, height),
    standsOn: at.on,
    floorY: at.floorY,
    distanceM: at.distanceM,
    mostM,
    offFrontDeg: at.offFrontDeg,
    upDeg: (Math.asin((face[1] - eye[1]) / at.distanceM) * 180) / Math.PI,
  };
}
