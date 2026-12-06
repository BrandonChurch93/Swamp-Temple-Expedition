// The eyes of a camera that stands at one point and looks at another, as a pose of the drawing contract
// (./draw.ts): a camera looks along its own -z with +y up, and this one is upright, with no roll. Plain numbers,
// no three: the cameras of the judged views come from world/layout.json as two points (src/build/view-cameras.ts).
import type { Pose, Quat, Vec3 } from './draw.ts';

/** The camera of one judged view, as the layout has it. */
export interface ViewCamera {
  /** The key whose picture the camera was solved from. */
  key: string;
  /** The area of the layout the camera stands in. */
  area: string;
  /** Where it stands, and the point it looks at, in the world's frame, in metres. */
  p: [number, number, number];
  lookAt: [number, number, number];
  /** The height of its view, in degrees. */
  vfovDeg: number;
  /**
   * How far `p` stands back from the layout's own place for that camera, in metres, on the same line of sight
   * (`views.<view>.setBackM` of the config). Left out where the view stands at the layout's place.
   */
  setBackM?: number;
}

/**
 * The state a judged view is drawn in, the state its picture shows (`views.<view>.state` of the config; the
 * lead's ruling of 10:04 AM MT, Dec 3, 2026): the world made anew from a preset, with the config's seed and no
 * inputs, at a tick after it. A view that names none is drawn of the world as it stands.
 */
export interface ViewState {
  /** A name of the page's list of presets (src/capture/presets.ts). */
  preset: string;
  /** How many ticks after the preset is entered: a whole number, 0 or more. */
  tick: number;
}

/**
 * Where the still of a view beside no picture is taken from (`views.<view>.place` of the config; the lead's note
 * n2160, Dec 4, 2026, 12:30 AM MT, point 1b): a walker's eyes, at the config's eye height over the floor.
 */
export interface ViewPlace {
  /** x and z of where he stands, in metres; null: where the view's state has the walker. */
  at: [number, number] | null;
  /**
   * How he looks: straight ahead, along a direction in plan (x, z); or at a point of the world; null: straight ahead, as the
   * walker of the view's state faces.
   */
  look: { along: [number, number] } | { point: [number, number, number] } | null;
}

/**
 * The cameras of the views that have one in the layout, by the view's name; and, for a view that names a key and
 * has none, why. With them, the states of the views that name one; and, for a view whose `state` cannot be read, why.
 */
export interface ViewCameras {
  cameras: Record<string, ViewCamera>;
  without: Record<string, string>;
  states: Record<string, ViewState>;
  statesWithout: Record<string, string>;
  /**
   * The views whose stills draw no hands, no tools and no messages (kit/04-LOOK.md, 4. The lens and camera: "A
   * still that sits beside a picture is made as the picture was made"): the views whose `beside` names a key of
   * the config. Left out where there is none.
   */
  handsLeftOut?: readonly string[];
  /**
   * The unit of each view that sits beside no picture and names one (`views.<view>.unit`): a still of such a view
   * shows the things of that unit's own folder held up, where the folder's drawing knows how (`heldUp`,
   * src/core/draw.ts). Left out where there is none.
   */
  ownUnits?: Record<string, string>;
  /** The places of the views that name one, and for a view whose `place` cannot be read, why. Left out where there is none. */
  places?: Record<string, ViewPlace>;
  placesWithout?: Record<string, string>;
  /**
   * The pairs: a view that sits beside a picture, and the walker's still whose place is that view's camera in plan
   * (its `place.ofView`): the view beside the picture -> the walker's still. In such a view the camera is not the
   * walker's eyes: the light he carries stands where the walker's still of the pair has it (the lead's note
   * n2205, Dec 4, 2026, 1:08 AM MT, point 4). Left out where there is none.
   */
  pairs?: Record<string, string>;
  /**
   * The box of each unit that an area of the layout names as its own (`areas[].unit` with `bounds`), in the
   * world's frame, in metres; a unit of several areas has the box round them all. A visitor's page asks for the
   * models of the unit nearest the walker first by these (src/core/models.ts). Left out where the build hands none.
   */
  unitBoxes?: Record<string, { min: [number, number, number]; max: [number, number, number] }>;
}

/** How far a point lies from a box, in metres: 0 inside it. */
export function distanceToBox(p: readonly number[], box: { min: readonly number[]; max: readonly number[] }): number {
  return Math.hypot(...[0, 1, 2].map((i) => Math.max(box.min[i] - p[i], 0, p[i] - box.max[i])));
}

/**
 * The walker whose eyes a camera is taken as, for the light of a still that sits beside a picture: where he
 * stands in plan, the way he faces (`yawDeg`, as the walk's `yawOf` reads the camera's turn) and how high his
 * eyes are: the camera's own height.
 */
export function walkerAtCamera(eyes: Pose, yawDeg: number): { x: number; z: number; yawDeg: number; eyesY: number } {
  return { x: eyes.p[0], z: eyes.p[2], yawDeg, eyesY: eyes.p[1] };
}

/**
 * The walker by whom the still of a view that sits beside a picture is lit. The camera is taken as his eyes
 * (walkerAtCamera), but for a view that is one of a pair with a walker's still (`pairs`): there the camera is not
 * his eyes, and he is the walker of that still, standing on the floor at its place and facing as it has him: no
 * height of the eyes is handed on, and the light is where it is on him there. `headingOf` is the walk's reading
 * of a direction in plan (x, z) as a heading.
 */
export function lightWalkerOf(views: ViewCameras | null | undefined, view: string, eyes: Pose, yawDeg: number, headingOf: (x: number, z: number) => number): { x: number; z: number; yawDeg: number; eyesY?: number } {
  const pair = views?.pairs?.[view];
  const place = pair === undefined ? undefined : views?.places?.[pair];
  if (place && place.at !== null && place.look !== null && 'along' in place.look) return { x: place.at[0], z: place.at[1], yawDeg: headingOf(place.look.along[0], place.look.along[1]) };
  return walkerAtCamera(eyes, yawDeg);
}

const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / length, a[1] / length, a[2] / length];
};

/**
 * The pose of eyes at `p` that look at `lookAt`, upright. Throws where the two are one point; where the look is
 * straight up or straight down, the eyes' right is the world's +x.
 */
export function eyesLookingAt(p: Vec3, lookAt: Vec3): Pose {
  const back = minus(p, lookAt);
  if (Math.hypot(back[0], back[1], back[2]) === 0) throw new Error('A camera cannot look at the point it stands at.');
  const z = unit(back);
  const side = cross([0, 1, 0], z);
  const x: Vec3 = Math.hypot(side[0], side[1], side[2]) < 1e-9 ? [1, 0, 0] : unit(side);
  const y = cross(z, x);
  // The quaternion of the turn whose columns are x, y and z.
  const [m00, m10, m20] = x;
  const [m01, m11, m21] = y;
  const [m02, m12, m22] = z;
  const trace = m00 + m11 + m22;
  let q: [number, number, number, number];
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    q = [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  } else if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    q = [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  } else {
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
    q = [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
  }
  return { p: [p[0], p[1], p[2]], q: q as unknown as Quat };
}

/** The ball a part fills in the world as it is drawn: its middle, and how far its farthest corner lies from it, in metres. */
export interface PartBall {
  middle: Vec3;
  radiusM: number;
}

/** The camera a look of one part is drawn from, and how it came from the camera it started at. */
export interface LookCamera {
  /** Where it stands and the point it looks at: the part's middle, where it was turned. */
  p: Vec3;
  lookAt: Vec3 | null;
  /** How far it stands from the part's middle, and how far the part's ball just fills the picture from, in metres. */
  awayM: number;
  fitsFromM: number;
  /** Whether it was moved along its line to the part, and whether it was turned to the part. */
  moved: boolean;
  turned: boolean;
}

/**
 * The camera of a look of one part (`npm run look -- --part <id>`; kit/05-ARCHITECTURE.md, The helper commands:
 * "A look is a low-tier still that an agent draws to see what it is tuning"). It starts where the still's own
 * camera stands and keeps that camera's height of view; it is turned to the part's middle and brought along
 * that line to where the part's ball just fills the picture, across its narrower side. It has no number of its
 * own. A camera that stands nearer than that is turned and not moved; one that stands inside the part's ball
 * (a sheet of water, a bed, a floor around it) is left as it is: the whole view is the look of such a part.
 */
export function lookCamera(from: Vec3, viewHeightDeg: number, aspect: number, ball: PartBall): LookCamera {
  const line: Vec3 = [ball.middle[0] - from[0], ball.middle[1] - from[1], ball.middle[2] - from[2]];
  const awayM = Math.hypot(line[0], line[1], line[2]);
  const halfHeight = (viewHeightDeg * Math.PI) / 360;
  // The narrower half of the view: its height in a wide picture, its width in a tall one.
  const half = Math.min(halfHeight, Math.atan(Math.tan(halfHeight) * aspect));
  const fitsFromM = ball.radiusM / Math.sin(half);
  if (!(awayM > ball.radiusM) || !(ball.radiusM > 0)) return { p: from, lookAt: null, awayM, fitsFromM, moved: false, turned: false };
  if (awayM <= fitsFromM) return { p: from, lookAt: ball.middle, awayM, fitsFromM, moved: false, turned: true };
  const back = fitsFromM / awayM;
  const p: Vec3 = [ball.middle[0] - line[0] * back, ball.middle[1] - line[1] * back, ball.middle[2] - line[2] * back];
  return { p, lookAt: ball.middle, awayM: fitsFromM, fitsFromM, moved: true, turned: true };
}
