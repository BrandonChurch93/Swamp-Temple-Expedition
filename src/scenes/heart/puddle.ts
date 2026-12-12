// The puddle in front of the altar: its rim. The layout gives the puddle as a box (2.3 long, 0.6 wide, ESTIMATED),
// and the stand-in sheet is that box's rectangle. The picture of the heart (S12) has an uneven pool with no straight
// edge: broad at the left and the middle, pressed in by the slabs on the altar's side, and narrowing to a point at
// the right. The rim here is that pool's: 26 points of its edge read by eye from S12 (to about 20 px of 2720), cast
// through the layout's camera of S12 onto the plane of the sheet, and kept in the measure of the pool's own box
// (x and z from -1 to 1). It is laid into the rectangle of the stand-in sheet, never past it: the ground the walker
// wades is the layout's box, and no water is drawn where the ground is dry. The place, the height and the depth
// are the stand-in sheet's own. The surface is the look's (src/world/): it draws a room's water from the sheet's
// own triangles, so the rim handed in is the rim drawn. A first pass, unjudged.
import { builtWaterOf, type BuiltWater, type PlanPoint, type StandIn } from '../../core/draw.ts';
import { partOf } from '../area.ts';
import { UNIT } from './system.ts';

/** The puddle's part. */
export const PUDDLE = partOf(UNIT, 'Puddle in front of the altar');

/**
 * The rim of the pool as S12 has it, in the measure of its own box: x from -1 (the left of the picture) to 1, z
 * from -1 (the altar's side) to 1 (the walker's side). In order round the pool, from its left end by the altar's side.
 */
export const RIM: readonly PlanPoint[] = [
  [-1.0, -0.242], [-0.999, -0.851], [-0.798, -0.925], [-0.574, -1.0], [-0.411, -0.852], [-0.251, -0.929], [-0.008, -0.829],
  [0.176, -0.734], [0.377, -0.524], [0.483, -0.358], [0.643, -0.149], [0.828, 0.082], [1.0, 0.398], [0.99, 0.53],
  [0.834, 0.713], [0.663, 0.802], [0.455, 0.815], [0.338, 0.905], [0.139, 0.976], [-0.055, 1.0], [-0.286, 0.987],
  [-0.411, 0.886], [-0.523, 0.797], [-0.658, 0.566], [-0.763, 0.405], [-0.921, 0.263],
];

/** How many points the rim has between each two of `RIM`, itself counted: the curve through them, so that no corner shows. */
export const BETWEEN = 3;

const round = (v: number) => Math.round(v * 1e4) / 1e4;

/**
 * The rim laid into a rectangle in plan (its least and most x and z): a closed curve through the points of `RIM`
 * (Catmull-Rom, `BETWEEN` points to a span), laid inside the rectangle so that it touches each of its four sides.
 */
export function rimIn(box: { min: PlanPoint; max: PlanPoint }): PlanPoint[] {
  const n = RIM.length;
  const ring: PlanPoint[] = [];
  for (let i = 0; i < n; i += 1) {
    const [p0, p1, p2, p3] = [RIM[(i + n - 1) % n], RIM[i], RIM[(i + 1) % n], RIM[(i + 2) % n]];
    for (let k = 0; k < BETWEEN; k += 1) {
      const t = k / BETWEEN;
      const at = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
      ring.push([at(0), at(1)]);
    }
  }
  // The curve swings a little past its points: it is brought back to its own box, so that it touches each side at one point and runs along none.
  const own = [0, 1].map((j) => [Math.min(...ring.map((p) => p[j])), Math.max(...ring.map((p) => p[j]))]);
  const unit = (v: number, j: number) => (2 * (v - own[j][0])) / (own[j][1] - own[j][0]) - 1;
  const [cx, cz] = [(box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2];
  const [hx, hz] = [(box.max[0] - box.min[0]) / 2, (box.max[1] - box.min[1]) / 2];
  return ring.map(([x, z]) => [round(cx + unit(x, 0) * hx), round(cz + unit(z, 1) * hz)]);
}

/** The puddle's built sheet: the stand-in sheet's place, height and depth, and the pool's rim inside the sheet's own rectangle. */
export function puddleOf(sheet: StandIn): BuiltWater {
  const built = builtWaterOf(sheet);
  const xs = built.shape.outline.map((p) => p[0]);
  const zs = built.shape.outline.map((p) => p[1]);
  const outline = rimIn({ min: [Math.min(...xs), Math.min(...zs)], max: [Math.max(...xs), Math.max(...zs)] });
  return { ...built, shape: { ...built.shape, outline } };
}
