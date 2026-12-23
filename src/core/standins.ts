// The drawer of stand-ins (kit/03-METHOD.md, line 71; addendum 005, rule 55). It draws a list of the
// drawing contract (src/core/draw.ts) plain and unlit: one pass a sample, no light of the world, no shadow,
// no mirror, no fog and no surface. Each face has one fixed flat grey by the way it looks (up, down, to a
// side), so that the shape of a room can be read; nothing is added for the look, and no shape stands here
// that the data of a folder does not hold. The diagnostic views that a blockout can show are drawn from
// the same list: `standins`, `ids`, `colliders`, `water`, `path` and `messages`.
//
// Nothing here reads a clock or a random number: the picture is a function of what it is handed.
import * as THREE from 'three';
import { flaggedOf, PARTICLES_MOST, particlesOf, standInsOf, wordsForEyes, type BuiltModel, type BuiltWater, type Carried, type DrawList, type Lights, type Particles, type PlanPoint, type Pose, type StandIn, type StandInShape, type Vec3, type WaterMark, type Words } from './draw.ts';
import type { ModelFile, ModelsDrawer } from './models.ts';
import { Moved, ballOfShape, boxOfShape, isBall, roundHolds, type Ball, type Box, type Stood } from './moved.ts';
import { PARTICLE_NUMBERS, countOf, particlesAt } from './particles.ts';
import { countWhite } from './count-white.ts';
import type { LookHook } from './look-hook.ts';
import { WordsDrawer, type WordsNumbers } from './words.ts';
import { wordsFont } from './words-font.ts';
import { SESSION_PASS_FLASH, SessionFlash, type SessionFlashAsk } from './session-flash.ts';
import { countedBetween, type EyeDrawn, type SessionDrawn } from './session-measure.ts';
import { SampleSpare, type SessionSpared, type SpareAsk, type SpareModels } from './session-spare.ts';
import { DISPLAY_GLSL, viewHeightDegrees, type DrawableScene, type FrameRenderer, type GradeNumbers, type SampleContext } from './renderer.ts';

/** The views this drawer can show beside the clean picture. */
export const STANDIN_VIEWS = ['standins', 'ids', 'colliders', 'water', 'path', 'messages'] as const;
export type StandInView = (typeof STANDIN_VIEWS)[number];

/** The engine's numbers for the grey of a stand-in, from `engine` in the config. */
export interface StandInNumbers {
  /** The width of the view in degrees (formats.captureFovDegrees; addendum 005, rule 19). */
  fovWidthDegrees: number;
  nearM: number;
  farM: number;
  /** The grey of a face that looks to no side, and what is added for a face that looks up, to +x and to +z. */
  greyMiddle01: number;
  greyUp01: number;
  greyRight01: number;
  greyBack01: number;
  /** The one grey of a sheet of water. */
  greyWater01: number;
  /**
   * The share of those greys that a rig which moves by itself is drawn with (engine.standInRigGreyShare01):
   * a set of greys of its own, still one fixed flat grey for each face by its direction.
   */
  rigGreyShare01: number;
  /** How many flat sides a round stand-in is drawn with. */
  roundSides: number;
  /** The look of the words that float in the world. Left out, the words of a list are counted and not drawn. */
  words?: WordsNumbers;
  /**
   * The ticks of a second of the fixed clock (clock.tickHz): where the particles of a source are at a tick is
   * reckoned by it (./particles.ts). Left out, the sources of a list are counted and none of their particles is drawn.
   */
  tickHz?: number;
}

/** A shape that stops the walker or a thing, as the `colliders` view is handed it. */
export interface ColliderPicture {
  shape: StandInShape;
  pose: Pose;
}

/**
 * What the drawer is handed for one tick: the list, the walker's eyes, and what the views show. With it, by
 * `Carried` of ./draw.ts: where the walker's own flame is at this tick. This drawer draws nothing for it: the look reads it.
 */
export interface WorldPicture extends Carried {
  things: DrawList;
  /** The walker's eyes: the camera. */
  eyes: Pose;
  /**
   * The height of the view in degrees, where the picture is drawn from a camera with a view of its own (the
   * camera of a judged view, ./view-camera.ts). Left out, the view is formats.captureFovDegrees wide.
   */
  viewHeightDegrees?: number;
  /**
   * The walker's rig, from the state: its point on the floor and its heading. In a session the eyes are laid
   * on it from the device's own head pose, every display frame; the flat view does not read it.
   */
  rig?: Pose;
  /**
   * The ids of the parts of the rigs that move by themselves at this tick (the creatures): the engine knows
   * them by the folder their drawing lies in, and no folder writes anything for it. Their stand-ins are drawn
   * in the rig's own set of greys, so that the walker tells them from the floor and the walls.
   */
  rigParts?: readonly string[];
  /** For `colliders`: the shapes that stop, and the walker's own round shape. */
  colliders?: readonly ColliderPicture[];
  walker?: { feet: Vec3; headY: number; widthM: number };
  /** For `path`: the performer's path as runs of points, and the allowed floor as outlines at a height. */
  path?: readonly (readonly Vec3[])[];
  floor?: readonly { outline: readonly PlanPoint[]; y: number }[];
  /** For `messages`: the distance a message is sized to be read at (messages.readDistanceM). */
  readDistanceM?: number;
  /** The tick of the state this picture is of, where the seam says it. */
  tick?: number;
  /**
   * The marks on the water at this tick, as the folders hand them in (./draw.ts, WaterMark and FolderDrawing.marks):
   * the look draws them in the water's own surface, and the drawer draws nothing of them. Left out where no folder
   * has the member: the picture is then the same bytes as before the field.
   */
  waterMarks?: readonly WaterMark[];
  /** The light at this tick, by group, where the look hands it in (./draw.ts, WorldLook): the built models stand under it. */
  lights?: Lights;
  /**
   * Where the list was made without the walker's hands and tools (a still that sits beside a picture): the parts of the
   * hands' folder that are not in `things`, and how many of its lines of words; and in `waiting` the parts of
   * that folder that are in `things`, since they are not on the walker: they wait or lie in the world.
   */
  handsLeftOut?: { parts: readonly string[]; words: number; waiting: readonly string[] };
  /**
   * Only in a picture asked with `leave.standing` (a still that sits beside a picture) and holding a carried
   * light: how its place was found. `state`: the lantern is not on the walker (it hangs or lies in the world),
   * and the light is at the lantern where the state has it (kit/04-LOOK.md: "it lights from where it is").
   * `eyes`: he carries it, and the camera is taken as his eyes: the light is where the hands' folder has it for
   * a walker whose eyes are at the camera (the lead's note n2190, Dec 4, 2026, 12:56 AM MT, points 1 and 2).
   * `stands`: he carries it, and the camera is not his eyes (a view whose camera is low, one of a pair with a
   * walker's still): the light is where the hands' folder has it on a walker who stands on the floor at the
   * camera's place in plan, facing as it looks, the place the walker's still of the pair has it (the lead's note
   * n2205, Dec 4, 2026, 1:08 AM MT, point 4).
   */
  carriedBy?: 'state' | 'eyes' | 'stands';
  /**
   * Only in a picture that was asked for a walker who stands at a place of his own (a still beside no picture
   * whose view names a place): where his feet are, on the floor under that place. `eyes` are then his, at the
   * config's eye height over it, looking straight ahead, and the hands' things and the carried light are his too.
   */
  stoodAt?: Vec3;
  /**
   * Only in a picture that was asked for a still of a folder's own view (a still beside no picture whose view
   * names the folder's unit), and only where that folder's drawing knows how (`heldUp`, src/core/draw.ts): the
   * slots whose part is drawn held up into the walker's own view, in place of how the state has it.
   */
  heldUp?: readonly string[];
  /**
   * The slots whose part is drawn where the device has the hands at this frame, in place of where the tick left
   * them: there only in a picture of a frame of a session, and only where that folder's drawing knows how
   * (`tracked`, src/core/draw.ts): the hands'. Left out everywhere else: the same bytes as before the field.
   */
  tracked?: readonly string[];
}

// The colours of the diagnostic views. They are marks, no setting of the world and no part of the look:
// a view is read by which colour a thing has, never by how the colour looks.
const MARK_STANDIN: Vec3 = [1.0, 0.12, 0.55];
const MARK_WALKER: Vec3 = [1.0, 0.85, 0.1];
const MARK_COLLIDER: Vec3 = [0.2, 0.75, 0.9];
const MARK_PATH: Vec3 = [1.0, 0.55, 0.05];
const MARK_FLOOR: Vec3 = [0.15, 0.6, 0.25];
const MARK_WORDS: Vec3 = [1.0, 0.95, 0.8];
const MARK_READ: Vec3 = [0.55, 0.35, 0.9];
const MARK_SHALLOW: Vec3 = [0.35, 0.8, 0.95];
const MARK_DEEP: Vec3 = [0.02, 0.1, 0.45];
/** How far a thing that a view is not about is dimmed, so that the marks stand out. No setting: a view's own. */
const DIM = 0.3;
/** The width of the ribbon that marks the path and the height of the marks above what they lie on, in metres. A view's own, drawn in no clean picture. */
const RIBBON_M = 0.12;
const LIFT_M = 0.02;
/** The depth at which the `water` view reaches its deepest mark, in metres. A view's own. */
const DEEP_M = 3;

/** The triangles of a shape in its own frame: nine numbers a triangle, wound so that the outside faces out. */
export function trianglesOf(shape: StandInShape, roundSides: number): Float32Array {
  const out: number[] = [];
  const tri = (a: Vec3, b: Vec3, c: Vec3) => out.push(...a, ...b, ...c);
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => {
    tri(a, b, c);
    tri(a, c, d);
  };
  /** The outline, turned so that it runs anticlockwise seen from above (+y toward the eye, +x right, +z down the page). */
  const anticlockwise = (outline: readonly PlanPoint[]) => {
    let twice = 0;
    outline.forEach(([x, z], i) => {
      const [nx, nz] = outline[(i + 1) % outline.length];
      twice += x * nz - nx * z;
    });
    // Seen from above with +z toward the viewer's feet, a positive sum runs clockwise.
    return twice > 0 ? [...outline].reverse() : [...outline];
  };
  /** A flat face inside an outline at a height; `up` says which way it faces. */
  const face = (outline: readonly PlanPoint[], y: number, up: boolean) => {
    const ring = anticlockwise(outline);
    const flat = ring.map(([x, z]) => new THREE.Vector2(x, -z));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) {
      const p = (i: number): Vec3 => [ring[i][0], y, ring[i][1]];
      if (up) tri(p(a), p(b), p(c));
      else tri(p(a), p(c), p(b));
    }
  };
  switch (shape.kind) {
    case 'box': {
      const [x, y, z] = [shape.size[0] / 2, shape.size[1] / 2, shape.size[2] / 2];
      quad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]);
      quad([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]);
      quad([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]);
      quad([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]);
      quad([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]);
      quad([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]);
      break;
    }
    case 'cylinder': {
      // Built about its own y, then its axes are changed places so that the round runs about `axis`.
      const order = shape.axis === 'y' ? [0, 1, 2] : shape.axis === 'x' ? [1, 0, 2] : [0, 2, 1];
      const half = [shape.size[order[0]] / 2, shape.size[order[1]] / 2, shape.size[order[2]] / 2];
      const place = (u: number, v: number, w: number): Vec3 => {
        const p = [0, 0, 0];
        p[order[0]] = u * half[0];
        p[order[1]] = v * half[1];
        p[order[2]] = w * half[2];
        return p as unknown as Vec3;
      };
      // Changing two axes for each other turns the winding over: it is turned back.
      const flip = shape.axis !== 'y';
      const t = (a: Vec3, b: Vec3, c: Vec3) => (flip ? tri(a, c, b) : tri(a, b, c));
      for (let i = 0; i < roundSides; i += 1) {
        const a0 = (2 * Math.PI * i) / roundSides;
        const a1 = (2 * Math.PI * (i + 1)) / roundSides;
        const [c0, s0, c1, s1] = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)];
        t(place(c0, -1, s0), place(c0, 1, s0), place(c1, 1, s1));
        t(place(c0, -1, s0), place(c1, 1, s1), place(c1, -1, s1));
        t(place(0, 1, 0), place(c1, 1, s1), place(c0, 1, s0));
        t(place(0, -1, 0), place(c0, -1, s0), place(c1, -1, s1));
      }
      break;
    }
    case 'floor': {
      const ring = anticlockwise(shape.outline);
      face(ring, 0, true);
      face(ring, -shape.thicknessM, false);
      ring.forEach(([x, z], i) => {
        const [nx, nz] = ring[(i + 1) % ring.length];
        quad([x, -shape.thicknessM, z], [nx, -shape.thicknessM, nz], [nx, 0, nz], [x, 0, z]);
      });
      break;
    }
    case 'wall': {
      const points = shape.outline;
      const runs = shape.closed ? points.length : points.length - 1;
      const h = shape.thicknessM / 2;
      for (let i = 0; i < runs; i += 1) {
        const [ax, az] = points[i];
        const [bx, bz] = points[(i + 1) % points.length];
        const length = Math.hypot(bx - ax, bz - az);
        if (length === 0) continue;
        // Along the run and across it. Each run reaches half a thickness past its ends, so that a corner is filled.
        const [ux, uz] = [(bx - ax) / length, (bz - az) / length];
        const [vx, vz] = [-uz, ux];
        const corner = (along: number, across: number, y: number): Vec3 => [
          (along < 0 ? ax - ux * h : bx + ux * h) + vx * across * h,
          y,
          (along < 0 ? az - uz * h : bz + uz * h) + vz * across * h,
        ];
        const H = shape.heightM;
        const [p00, p10, p11, p01] = [corner(-1, -1, 0), corner(1, -1, 0), corner(1, 1, 0), corner(-1, 1, 0)];
        const [q00, q10, q11, q01] = [corner(-1, -1, H), corner(1, -1, H), corner(1, 1, H), corner(-1, 1, H)];
        quad(q00, q01, q11, q10);
        quad(p00, p10, p11, p01);
        quad(p00, q00, q10, p10);
        quad(p10, q10, q11, p11);
        quad(p11, q11, q01, p01);
        quad(p01, q01, q00, p00);
      }
      break;
    }
    case 'water':
      face(shape.outline, 0, true);
      break;
    default:
      throw new Error(`The drawer of stand-ins knows no shape "${String((shape as { kind?: unknown }).kind)}".`);
  }
  return new Float32Array(out);
}

/** A colour from a name alone: the same name gives the same colour on every machine (FNV-1a over its letters). */
export function colourOfName(name: string): Vec3 {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i += 1) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  // Three bytes of the sum, kept away from black so that a part is never lost against nothing.
  const byte = (shift: number) => 0.25 + (0.75 * ((h >>> shift) & 0xff)) / 255;
  return [byte(0), byte(8), byte(16)];
}

const VERT = /* glsl */ `
precision highp float;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
in vec3 position;
in vec3 normal;
out vec3 vNormal;
void main() {
  // A stand-in's sizes are in its triangles: the model matrix turns and places and never scales.
  vNormal = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec4 uGrey;   // middle, up, right, back
uniform vec3 uTint;   // the colour the grey is multiplied by
uniform float uFlat;  // 1: the tint alone, with no grey by the face
uniform float uMark;  // 1: a diagnostic view, where the grey is a share of its lightest so that a mark keeps its colour
uniform float uDisplay;  // 1: a session's draw, where no last pass runs: the flat view's curve and the display's transfer are applied here
in vec3 vNormal;
out vec4 outColor;
${DISPLAY_GLSL}
void main() {
  vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  float grey = uGrey.x + uGrey.y * n.y + uGrey.z * n.x + uGrey.w * n.z;
  if (uMark > 0.5) grey /= uGrey.x + abs(uGrey.y) + abs(uGrey.z) + abs(uGrey.w);
  vec3 c = uFlat > 0.5 ? uTint : uTint * grey;
  outColor = vec4(uDisplay > 0.5 ? toSrgb(filmic(c)) : c, 1.0);
}
`;

/** What the drawer keeps a shape of its own for: a stand-in, and a built sheet of water (the same flat shape a stand-in sheet has). */
type Laid = StandIn | BuiltWater;
const laidOf = (list: DrawList): Laid[] => list.filter((thing): thing is Laid => thing.is === 'standin' || thing.is === 'water');

interface Kept {
  mesh: THREE.Mesh;
  shapeKey: string;
  thing: Laid;
  /** Where the stand-in stood when it was laid last, as the gathering of frames is told it (./moved.ts). */
  stood: Stood | null;
}

/** What the drawer keeps for a source of particles (./draw.ts, Particles): one mesh, filled whole for each picture. */
interface KeptSource {
  mesh: THREE.Mesh;
  source: Particles;
  /** How many particles the mesh has room for. */
  room: number;
  /** How many of them it draws in the picture shown last. */
  drawn: number;
  /** What it was filled from last, as one word: the same word is the same triangles. */
  filledOf: string;
  /** The box round the particles it draws, as six numbers (the least corner, the greatest); null where it draws none. */
  box: [number, number, number, number, number, number] | null;
}

/** How many particles a mesh of a source has room for: what it can have in the air at once, and never over the cap of one source. */
export const roomOfSource = (source: Pick<Particles, 'perSecond' | 'lifeS'>): number => {
  const most = Math.ceil(source.perSecond * source.lifeS) + 2;
  return Number.isFinite(most) && most > 0 ? Math.min(PARTICLES_MOST, most) : 1;
};

/** How many numbers the triangles of one particle are: two triangles, three corners each, three numbers a corner. */
export const PARTICLE_TRIANGLE_NUMBERS = 18;

/**
 * The triangles of the particles of a source into `out`: for each, a square of `sizeM` about its place, turned to
 * the eyes (`eyesQ`, the turn of the picture's eyes), as two triangles. `numbers` is what `particlesAt` gave
 * (./particles.ts). Answers how many particles it wrote: no more than `out` has room for. It adds, takes away
 * and multiplies, and nothing else, so the same numbers and the same eyes are the same triangles on any machine.
 */
export function particleTriangles(numbers: Float32Array, sizeM: number, eyesQ: Pose['q'], out: Float32Array): number {
  const [x, y, z, w] = eyesQ;
  // The eyes' own right and up, in the world: the turn laid on [1, 0, 0] and on [0, 1, 0].
  const h = sizeM / 2;
  const right = [(1 - 2 * (y * y + z * z)) * h, 2 * (x * y + w * z) * h, 2 * (x * z - w * y) * h];
  const up = [2 * (x * y - w * z) * h, (1 - 2 * (x * x + z * z)) * h, 2 * (y * z + w * x) * h];
  const count = Math.min(countOf(numbers), Math.floor(out.length / PARTICLE_TRIANGLE_NUMBERS));
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < count; i += 1) {
    for (let c = 0; c < 6; c += 1) {
      for (let axis = 0; axis < 3; axis += 1) {
        out[i * PARTICLE_TRIANGLE_NUMBERS + c * 3 + axis] = numbers[i * PARTICLE_NUMBERS + axis] + corners[c][0] * right[axis] + corners[c][1] * up[axis];
      }
    }
  }
  return count;
}

/**
 * The flat colour of the particles of a source in the plain picture (`null`) or in a view of the drawer's, or
 * null where the view does not show them: lighter than a sheet of water in the plain picture (water that flies
 * is white water), its part's colour in `ids`, away in `colliders`, the shallow mark in `water`, dim elsewhere.
 * A source carries no flag, so `standins` leaves it dim; where `undrawn` says that no look line draws the source
 * (./look-hook.ts, sourceDrawn), `standins` gives it the stand-in's mark: its part reads a stand-in's until then.
 */
export function particlesTintOf(part: string, view: string | null, greyWater01: number, undrawn = false): Vec3 | null {
  if (view === null) return [(1 + greyWater01) / 2, (1 + greyWater01) / 2, (1 + greyWater01) / 2];
  if (view === 'ids') return colourOfName(part);
  if (view === 'colliders') return null;
  if (view === 'water') return MARK_SHALLOW;
  if (view === 'standins' && undrawn) return MARK_STANDIN;
  return [DIM * greyWater01, DIM * greyWater01, DIM * greyWater01];
}

const plain = (v: Vec3): [number, number, number] => [v[0], v[1], v[2]];

/** The grey world: what the frame renderer draws once the page draws the world. */
/** The passes a frame of a session is made of: the scene, once for each eye, and nothing after it. */
export const SESSION_PASSES: readonly string[] = ['scene'];
/** The passes of a frame of a session where a look draws the sample: the look's own passes and the frame's last pass, once for each eye. */
export const SESSION_PASSES_LOOK: readonly string[] = ['look', 'grade'];
/** The cover of a frame of a session as its report says it: the name of the pass among the frame's passes, how strong it was laid, 0 to 1, and its colour, red, green and blue of 255. */
export interface SessionCover {
  pass: string;
  strength: number;
  colour: readonly [number, number, number];
}
/** What a session's draw does to the colour it writes, said where the page says what ran. */
export const SESSION_COLOUR = 'the flat view\'s filmic curve and the display\'s transfer, applied in the drawer\'s own shaders; no grade of a look, no vignette, no pattern against banding';
/**
 * The flat colour of a built model in a view of the drawer's, or null where the view does not show it: its part's
 * colour in `ids`, away in `colliders`, the stand-in's mark in `standins` where it carries the flag, dim elsewhere.
 */
export function modelTintOf(thing: BuiltModel, view: string): Vec3 | null {
  if (view === 'ids') return colourOfName(thing.part);
  if (view === 'colliders') return null;
  if (view === 'standins' && thing.standIn === true) return MARK_STANDIN;
  return [DIM, DIM, DIM];
}

/** The same where a look draws the sample: each eye goes through the flat view's own passes. */
export const SESSION_COLOUR_LOOK = 'the look\'s own sample for each eye and the frame\'s last pass after it: the look\'s grade, the flat view\'s filmic curve and the display\'s transfer, the pattern against banding; no vignette';

/** The drawer and the messages view measure the same lines from the same eyes. */
function pictureWords(picture: WorldPicture): Words[] {
  return picture.things.filter((t): t is Words => t.is === 'words').map((w) => wordsForEyes(w, picture.eyes.p));
}

export class StandInWorld implements DrawableScene {
  readonly name = 'world';
  /** The seed of the state the picture is drawn from: the frame interface sets it with the state. */
  seed = 0;
  readonly camera: THREE.PerspectiveCamera;
  readonly lens = { apertureM: 0, focusM: 1 };
  /** No grade of the drawer's own: the look is the quality team's. Without one the frame's last pass still runs, with these plain numbers. */
  private readonly plain: GradeNumbers = { exposure: 1, shadowTint: [1, 1, 1], highlightTint: [1, 1, 1], saturation: 1, contrast: 1, vignette: 0 };
  get grade(): GradeNumbers {
    return this.look?.grade ?? this.plain;
  }
  private readonly numbers: StandInNumbers;
  private readonly scene = new THREE.Scene();
  private readonly marks = new THREE.Group();
  /** The rig of a session, where the state has the walker's rig, and the camera three lays each eye on. */
  private readonly sessionRig = new THREE.Group();
  private readonly sessionCamera: THREE.PerspectiveCamera;
  /** The camera of each eye of a session where a look draws it: the device's own, copied whole for the look's passes. */
  private readonly eyeCameras: THREE.PerspectiveCamera[] = [];
  /** The set-back's sign in a session's own picture: the cover laid over the eyes (./session-flash.ts). */
  private readonly sessionFlash = new SessionFlash();
  /** The cover the last frame of a session was laid with; null where it laid none (sessionCover, below). */
  private sessionCovered: SessionCover | null = null;
  /** What the last frame of a session drew, by the graphics side's own counter (sessionDrew, below); null before one is drawn. */
  private sessionCounted: SessionDrawn | null = null;
  /** The eyes of the frame of a session that is being drawn, as each is done. */
  private sessionEyes: EyeDrawn[] = [];
  /** What the frames of a session spare, as the page told it last (spareInSession, below); null: nothing, and a frame is as it was. */
  private spareAsked: SpareAsk | null = null;
  /** The maker of what a look's sample is handed in a frame that spares (./session-spare.ts). */
  private readonly sessionSpare = new SampleSpare<THREE.Object3D>();
  private readonly kept = new Map<string, Kept>();
  /** The sources of particles of the picture, each with its one mesh, under its part and piece. */
  private readonly sources = new Map<string, KeptSource>();
  private picture: WorldPicture = { things: [], eyes: { p: [0, 0, 0], q: [0, 0, 0, 1] } };
  /** The raw request: the picture as it was handed in. `picture` is the one that is drawn (`drawnOf`). */
  private asked: WorldPicture = this.picture;
  /** The parts of the picture that are rigs which move by themselves. */
  private rigs: ReadonlySet<string> = new Set();
  private marksOf: string | null = null;
  private marksStale = true;
  /** What moved by itself since it was asked last, as the gathering of frames is told it (`takeMoved`). */
  private readonly moved = new Moved();
  /** The light of the picture shown last, as one word: a light that changed is a change no ball tells. */
  private lightOf: string | null = null;
  /** Whether something changed since it was asked last that no ball tells: the light, or a mark on the water that draws. */
  private untold = true;
  /**
   * What the marks on the water drew in the picture shown last, as balls (the look's `marksMoved`, ./look-hook.ts):
   * none where no mark drew, null where one drew that no ball told. The picture after it is a change there too.
   */
  private marksBefore: readonly (Ball | Box)[] | null = [];
  /** The balls of the marks on the water since it was asked last: where they draw now and where they drew a picture before. */
  private marksTold: (Ball | Box)[] = [];
  /** How many shapes were built since the start: a thing that only moves builds none. */
  private builtCount = 0;
  /** The drawer of the words that float, where the look of the words was handed in, or once they were turned on (`setWords`). */
  private wordsMade: WordsDrawer | null;
  /** Whether the words that float are drawn. The page may turn them off and on (`setWords`). */
  private wordsOn = true;
  /** The drawer of the words while they are drawn. None while they are turned off: the same as where no look of the words was handed in. */
  private get words(): WordsDrawer | null {
    return this.wordsOn ? this.wordsMade : null;
  }
  /** One for every material of the drawer: 1 only while a session's draw runs, 0 for every draw of the flat view. */
  private readonly display = { value: 0 };
  /** The drawer of the built models, where the page handed one in (./models.ts). */
  private readonly models: ModelsDrawer | null;

  /** The look's hook, where the page handed one in (./look-hook.ts): it may draw the sample in the drawer's place. */
  private readonly look: LookHook | null;

  constructor(numbers: StandInNumbers, models: ModelsDrawer | null = null, look: LookHook | null = null) {
    this.numbers = numbers;
    this.models = models;
    this.look = look;
    if (models) this.scene.add(models.group);
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, numbers.nearM, numbers.farM);
    this.scene.add(this.marks);
    this.sessionCamera = new THREE.PerspectiveCamera(40, 1, numbers.nearM, numbers.farM);
    this.sessionRig.add(this.sessionCamera);
    this.scene.add(this.sessionRig);
    this.wordsMade = numbers.words ? new WordsDrawer(numbers.words, wordsFont) : null;
    if (this.wordsMade) this.scene.add(this.wordsMade.group);
  }

  /**
   * Turns the words that float off or on. Off, the words of the list are counted and not drawn, and every draw is
   * the one of a drawer that was handed no look of the words. On, they are drawn with `look`: by the drawer made
   * at the start, or by one made now where none was.
   */
  setWords(on: boolean, look: WordsNumbers): boolean {
    if (on && !this.wordsMade) {
      this.wordsMade = new WordsDrawer(look, wordsFont);
      this.scene.add(this.wordsMade.group);
    }
    this.wordsOn = on;
    if (this.wordsMade) this.wordsMade.group.visible = on;
    // The marks of a view of the words are sized by the letters while they are drawn.
    this.marksStale = true;
    this.words?.show(pictureWords(this.picture), this.picture.eyes.p);
    return on;
  }

  /** Whether the words that float are drawn now. */
  get wordsShown(): boolean {
    return this.words !== null;
  }

  /**
   * True while the list holds a thing that carries the flag, a stand-in or a built model drawn for a part that is
   * still one: the flag is read from the list the picture is drawn from. True as well while it holds a source of
   * particles no look line draws (undrawnSources).
   */
  get standIn(): boolean {
    return flaggedOf(this.picture.things).length > 0 || this.undrawnSources().length > 0;
  }

  /**
   * The sources of particles of the list that no look line draws (./look-hook.ts, sourceDrawn): every one of them
   * with no look, or with a look that says nothing of sources; else the ones the look answers anything but true
   * for. A source carries no flag, and its part reads a stand-in's while it is among these (the lead's ruling of
   * Dec 11, 2026, 4:54 AM MT): in the counts of the list, in the list of stand-in parts, in `standIn` and in the
   * `standins` view.
   */
  private undrawnSources(): Particles[] {
    const sources = particlesOf(this.picture.things);
    const look = this.look;
    return look?.sourceDrawn ? sources.filter((source) => look.sourceDrawn!(source) !== true) : sources;
  }

  private material(tint: Vec3, flat = false): THREE.RawShaderMaterial {
    const n = this.numbers;
    return new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
      uniforms: {
        uGrey: { value: new THREE.Vector4(n.greyMiddle01, n.greyUp01, n.greyRight01, n.greyBack01) },
        uTint: { value: new THREE.Vector3(...plain(tint)) },
        uFlat: { value: flat ? 1 : 0 },
        uMark: { value: 0 },
        uDisplay: this.display,
      },
    });
  }

  private meshOf(shape: StandInShape, tint: Vec3, flat = false): THREE.Mesh {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(trianglesOf(shape, this.numbers.roundSides), 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, this.material(tint, flat));
    this.builtCount += 1;
    return mesh;
  }

  private static place(mesh: THREE.Object3D, pose: Pose): void {
    mesh.position.set(pose.p[0], pose.p[1], pose.p[2]);
    mesh.quaternion.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
  }

  /** Lays the demanded models from the raw request, never from the drawn list. Once per show, once per prepareModels. */
  private layModels(asked: WorldPicture): void {
    this.models?.show(asked.things.filter((t): t is BuiltModel => t.is === 'model'), asked.lights, asked.eyes.p);
  }

  /**
   * The picture that is drawn for the raw request: the request itself where no model is stood in for; else a
   * copy whose list holds, in the model's place, the stand-in the model names (./models.ts, substituteOf).
   * Call it only after layModels of the same request: the answer is of that laying, so a file of another tier
   * or a thing gone from the list leaves no stand-in behind. A drawer of models that cannot say changes nothing.
   */
  private drawnOf(asked: WorldPicture): WorldPicture {
    let things: DrawList[number][] | null = null;
    for (let i = 0; i < asked.things.length; i += 1) {
      const thing = asked.things[i];
      const stead = thing.is === 'model' ? this.models?.substituteOf?.(thing) : null;
      // Only a true stand-in is ever drawn in a model's stead.
      if (stead && stead.is === 'standin' && stead.standIn === true) (things ??= [...asked.things])[i] = stead;
    }
    return things === null ? asked : { ...asked, things };
  }

  /** Lay just the current picture's models so new arrivals can start their sheets under the loading cover. */
  prepareModels(): void {
    const asked = this.asked;
    this.layModels(asked);
    const picture = this.drawnOf(asked);
    const have = this.picture.things;
    // Words, look and stand-ins are left alone unless a substitute came or went.
    if (picture.things.length === have.length && picture.things.every((t, i) => t === have[i])) return;
    this.lay(asked, picture);
  }

  /** Hands the drawer what stands at a tick. What it has built under a part and piece is kept and only moved. */
  show(asked: WorldPicture): void {
    this.layModels(asked);
    this.lay(asked, this.drawnOf(asked));
  }

  /** The full layout but for the models, which are laid before it. It calls neither show nor prepareModels. */
  private lay(asked: WorldPicture, picture: WorldPicture): void {
    this.asked = asked;
    this.picture = picture;
    this.rigs = new Set(picture.rigParts ?? []);
    this.marksStale = true;
    const seen = new Set<string>();
    for (const thing of laidOf(picture.things)) {
      const key = `${thing.part}\u0000${thing.piece ?? ''}`;
      // A built sheet's shape is kept under a key of its own, so that a part that turns from one kind to the other is laid anew.
      const shapeKey = thing.is === 'water' ? `built ${JSON.stringify(thing.shape)}` : JSON.stringify(thing.shape);
      seen.add(key);
      let kept = this.kept.get(key);
      if (kept && kept.shapeKey !== shapeKey) {
        this.drop(kept);
        kept = undefined;
      }
      if (!kept) {
        kept = { mesh: this.meshOf(thing.shape, [1, 1, 1]), shapeKey, thing, stood: null };
        // What a pass of the look tells a mesh by (./look-hook.ts).
        // A built sheet says that it is no stand-in and that it is water: a look that draws its surface hides this flat shape by that.
        kept.mesh.userData = thing.is === 'water'
          ? { part: thing.part, unit: thing.unit, piece: thing.piece ?? null, standIn: false, water: true }
          : { part: thing.part, unit: thing.unit, piece: thing.piece ?? null, standIn: true };
        this.scene.add(kept.mesh);
        this.kept.set(key, kept);
      }
      kept.thing = thing;
      StandInWorld.place(kept.mesh, thing.pose);
      const mesh = kept.mesh;
      // A sheet of water that moves (water that rises) is told as a box, from its face down as deep as it is: a
      // ball round a wide flat sheet holds the room over it too, and often the eyes.
      const deep = thing.shape.kind === 'water' ? thing.shape.depthM : null;
      kept.stood = this.moved.tell(kept.stood, [...thing.pose.p, ...thing.pose.q], shapeKey, () => {
        mesh.updateMatrixWorld();
        const ball = deep === null ? ballOfShape(mesh) : boxOfShape(mesh, deep);
        if (ball === null) this.untold = true;
        return ball ?? [0, 0, 0, 0];
      });
    }
    for (const [key, kept] of this.kept) {
      if (seen.has(key)) continue;
      this.drop(kept);
      this.kept.delete(key);
    }
    this.showSources(picture);
    // What no ball tells: a light that is not the light of the picture before.
    const light = JSON.stringify(picture.lights ?? null);
    if (light !== this.lightOf) this.untold = true;
    this.lightOf = light;
    StandInWorld.place(this.camera, picture.eyes);
    if (picture.rig) StandInWorld.place(this.sessionRig, picture.rig);
    // The words of the list, each turned to the walker's eyes about its own place.
    this.words?.show(pictureWords(picture), picture.eyes.p);
    this.look?.setPicture?.(picture);
    // A mark on the water that draws spreads or moves with the tick (./draw.ts, WaterMark) and is drawn by the
    // look, in the water's own surface: only the look can say where. Where it says (`marksMoved` of its hook),
    // its balls are told with the things that moved, and the balls of the picture before once more unless a ball
    // of this picture holds them: the water a mark drew in lies, a picture later, as it lay before it. Where the
    // look does not say, the water of the picture is told whole, a box round each sheet (sheetsOf): what stands
    // over the water is at rest while a ring spreads on it. Where that cannot be told either, the mark is a
    // change nothing tells, and so is the picture after it.
    const handed = StandInWorld.marksDraw(picture) ? this.look?.marksMoved?.(picture) ?? null : [];
    const marksNow = handed === null ? this.sheetsOf(picture) : StandInWorld.ballsOf(handed);
    const marksBefore = this.marksBefore;
    if (marksNow === null || marksBefore === null) this.untold = true;
    else {
      // Told once each: a picture laid again before the gathering asks (a page that reads its state) tells nothing twice.
      for (const round of [...marksNow, ...marksBefore.filter((before) => !marksNow.some((now) => roundHolds(now, before)))]) {
        if (!this.marksTold.some((told) => roundHolds(told, round))) this.marksTold.push(round);
      }
    }
    this.marksBefore = marksNow;
  }

  /**
   * The water a look draws the picture's marks in, where the look does not say where it draws them: a box round
   * every sheet of water the drawer holds, from its face down as deep as it is. A sheet that names no depth is
   * told by its face alone: from over it, all that lies in it is seen through the face. Null where the eyes lie
   * under such a face, or a mark that draws lies over no sheet in plan: then no box tells where it draws.
   */
  private sheetsOf(picture: Pick<WorldPicture, 'waterMarks' | 'tick' | 'eyes'>): readonly Box[] | null {
    const eyes = picture.eyes.p;
    const boxes: Box[] = [];
    for (const kept of this.kept.values()) {
      if (kept.thing.shape.kind !== 'water') continue;
      const deep = kept.thing.shape.depthM;
      kept.mesh.updateMatrixWorld();
      const box = boxOfShape(kept.mesh, deep ?? 0);
      if (box === null) return null;
      if (deep === null && eyes[1] < box[4] && eyes[0] >= box[0] && eyes[0] <= box[3] && eyes[2] >= box[2] && eyes[2] <= box[5]) return null;
      boxes.push(box);
    }
    const over = (mark: WaterMark): boolean => boxes.some((b) => mark.at[0] >= b[0] && mark.at[0] <= b[3] && mark.at[2] >= b[2] && mark.at[2] <= b[5]);
    return (picture.waterMarks ?? []).every((mark) => !StandInWorld.draws(mark, picture.tick) || over(mark)) ? boxes : null;
  }

  /** What a look handed as the balls of its marks, where each is a ball; null where it handed none or one is no ball. */
  private static ballsOf(handed: readonly (readonly number[])[] | null): readonly Ball[] | null {
    return handed !== null && handed.every(isBall) ? handed : null;
  }

  /**
   * Whether a mark on the water draws in a picture: one that moves (a heading, and a speed over none: a wake), or
   * one that stands and was born before the picture's own tick (a ring that spreads). A mark that stands and was
   * born at the picture's tick is the thing itself where it meets the water now, and no ring has left it yet: the
   * walk hands the mark of a walker who stands in water anew at every tick (src/walk/marks.ts), and the look draws
   * nothing for it (src/world/index.ts, wakesOf and ringMarksOf). Such a mark is no change: a page whose walker
   * stands still in water is at rest like any other. A picture that names no tick cannot say how old a mark is:
   * there every mark counts as one that draws.
   */
  static marksDraw(picture: Pick<WorldPicture, 'waterMarks' | 'tick'>): boolean {
    return (picture.waterMarks ?? []).some((mark) => StandInWorld.draws(mark, picture.tick));
  }

  /** Whether one mark draws at a tick (marksDraw). */
  private static draws(mark: WaterMark, tick: number | undefined): boolean {
    return tick === undefined || mark.bornTick < tick || (mark.headingDeg !== undefined && (mark.speedMps ?? 0) > 0);
  }

  /**
   * What moved by itself since this was asked last (the frame renderer's `takeMoved`): the stand-ins and the
   * built models that are not where they stood, that came or that went, and the marks on the water where the
   * look said what it draws for them: balls, and boxes for sheets of water. Null where something changed that
   * neither tells. What a look moves by the
   * clock in its own passes (the water's waves, the air) is not among them.
   */
  takeMoved(): readonly (Ball | Box)[] | null {
    const own = this.moved.take();
    const built = this.models?.takeMoved() ?? [];
    const marks = this.marksTold;
    this.marksTold = [];
    const untold = this.untold;
    this.untold = false;
    return untold ? null : [...own, ...built, ...marks];
  }

  /**
   * Lays the sources of particles of a picture: one mesh a source, kept under its part and piece, and filled
   * whole from the source and the picture's tick (./particles.ts), so that nothing of the picture before is in
   * it. A picture that names no tick, and a drawer that was handed no `tickHz`, draw none. Particles that fly are
   * a change no ball tells: while a source draws any, and in the picture after its last, the whole frame is
   * gathered anew. A picture laid again as it was laid (the same tick, source and eyes) fills nothing and tells nothing.
   */
  private showSources(picture: WorldPicture): void {
    const seen = new Set<string>();
    const hz = this.numbers.tickHz;
    const undrawn = new Set(this.undrawnSources());
    for (const source of particlesOf(picture.things)) {
      const key = `${source.part}\u0000${source.piece ?? ''}`;
      seen.add(key);
      const room = roomOfSource(source);
      let kept = this.sources.get(key);
      if (kept && kept.room !== room) {
        this.dropSource(kept);
        kept = undefined;
      }
      if (!kept) {
        const geometry = new THREE.BufferGeometry();
        const position = new THREE.BufferAttribute(new Float32Array(room * PARTICLE_TRIANGLE_NUMBERS), 3);
        position.setUsage(THREE.DynamicDrawUsage);
        geometry.setAttribute('position', position);
        // The drawer's one shader reads a normal; a particle is flat in every view, so each corner looks up.
        const normal = new Float32Array(room * PARTICLE_TRIANGLE_NUMBERS);
        for (let i = 1; i < normal.length; i += 3) normal[i] = 1;
        geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
        geometry.setDrawRange(0, 0);
        const mesh = new THREE.Mesh(geometry, this.material([1, 1, 1], true));
        // The triangles are in the world's own frame and change with every picture: the mesh is never placed and never left out by its box.
        mesh.frustumCulled = false;
        mesh.userData = { part: source.part, unit: source.unit, piece: source.piece ?? null, standIn: false, particles: true };
        this.builtCount += 1;
        kept = { mesh, source, room, drawn: 0, filledOf: '', box: null };
        this.scene.add(mesh);
        this.sources.set(key, kept);
      }
      kept.source = source;
      // The mark of a stand-in on the mesh, read anew for each picture: true while no look line draws the source.
      kept.mesh.userData.standIn = undrawn.has(source);
      const filledOf = `${picture.tick} ${JSON.stringify(source)} ${picture.eyes.q.join(' ')}`;
      if (filledOf === kept.filledOf) continue;
      kept.filledOf = filledOf;
      const numbers = hz !== undefined && picture.tick !== undefined ? particlesAt(source, picture.tick, hz) : new Float32Array(0);
      const position = kept.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
      const before = kept.drawn;
      kept.drawn = particleTriangles(numbers, source.sizeM, picture.eyes.q, position.array as Float32Array);
      position.needsUpdate = true;
      kept.mesh.geometry.setDrawRange(0, kept.drawn * 6);
      kept.box = null;
      const half = source.sizeM / 2;
      for (let i = 0; i < kept.drawn; i += 1) {
        const at = [numbers[i * PARTICLE_NUMBERS], numbers[i * PARTICLE_NUMBERS + 1], numbers[i * PARTICLE_NUMBERS + 2]];
        if (kept.box === null) kept.box = [at[0] - half, at[1] - half, at[2] - half, at[0] + half, at[1] + half, at[2] + half];
        else for (let axis = 0; axis < 3; axis += 1) {
          kept.box[axis] = Math.min(kept.box[axis], at[axis] - half);
          kept.box[axis + 3] = Math.max(kept.box[axis + 3], at[axis] + half);
        }
      }
      if (before > 0 || kept.drawn > 0) this.untold = true;
    }
    for (const [key, kept] of this.sources) {
      if (seen.has(key)) continue;
      if (kept.drawn > 0) this.untold = true;
      this.dropSource(kept);
      this.sources.delete(key);
    }
  }

  private dropSource(kept: KeptSource): void {
    this.scene.remove(kept.mesh);
    kept.mesh.geometry.dispose();
    (kept.mesh.material as THREE.Material).dispose();
  }

  private drop(kept: Kept): void {
    this.moved.gone(kept.stood);
    this.scene.remove(kept.mesh);
    kept.mesh.geometry.dispose();
    (kept.mesh.material as THREE.Material).dispose();
  }

  /** The world moves in the state, at a tick: no time moves a thing here. */
  setTime(_seconds: number): void {}

  beginFrame(frame: FrameRenderer, _seconds: number, _tierSamples: number, tier: string): void {
    // formats.captureFovDegrees is the width of the view (addendum 005, rule 19): the height follows the picture's shape.
    const aspect = frame.width / frame.height;
    this.camera.aspect = aspect;
    this.camera.fov = this.picture?.viewHeightDegrees ?? viewHeightDegrees(this.numbers.fovWidthDegrees, aspect);
    this.camera.updateProjectionMatrix();
    this.look?.beginFrame?.(frame, _seconds, _tierSamples, tier);
  }

  /**
   * The colour and the flatness of one stand-in in a view, and whether it is drawn there at all. A built sheet of
   * water is asked here too and is answered as a stand-in sheet of its part and depth is, in every view but
   * `standins`: there it carries no flag, so it lies flat and dim as it does in `path`, without the mark.
   */
  tintOf(thing: StandIn | BuiltWater, view: string | null): { tint: Vec3; flat: boolean; shown: boolean } {
    const water = thing.shape.kind === 'water';
    const grey: Vec3 = [1, 1, 1];
    const dim: Vec3 = [DIM, DIM, DIM];
    const waterGrey: Vec3 = [this.numbers.greyWater01, this.numbers.greyWater01, this.numbers.greyWater01];
    const dimWater: Vec3 = [DIM * this.numbers.greyWater01, DIM * this.numbers.greyWater01, DIM * this.numbers.greyWater01];
    switch (view) {
      case null: {
        if (water) return { tint: waterGrey, flat: true, shown: true };
        // A rig that moves by itself has a set of greys of its own: the grey of each face's direction, times one share.
        const share = this.numbers.rigGreyShare01;
        return { tint: this.rigs.has(thing.part) ? [share, share, share] : grey, flat: false, shown: true };
      }
      case 'standins':
        if (thing.is === 'water') return { tint: dimWater, flat: true, shown: true };
        return { tint: thing.standIn ? MARK_STANDIN : grey, flat: false, shown: true };
      case 'ids':
        return { tint: colourOfName(thing.part), flat: false, shown: true };
      case 'colliders':
        return { tint: dim, flat: false, shown: false };
      case 'water': {
        if (!water) return { tint: dim, flat: false, shown: true };
        const depth = (thing.shape as { depthM: number | null }).depthM;
        const t = depth === null ? 0.5 : Math.min(1, depth / DEEP_M);
        return { tint: [0, 1, 2].map((i) => MARK_SHALLOW[i] + (MARK_DEEP[i] - MARK_SHALLOW[i]) * t) as unknown as Vec3, flat: true, shown: true };
      }
      case 'path':
      case 'messages':
        return water ? { tint: dimWater, flat: true, shown: true } : { tint: dim, flat: false, shown: true };
      default:
        throw new Error(`The grey world cannot draw the view "${view}". It draws: ${STANDIN_VIEWS.join(', ')}.`);
    }
  }

  /** The marks of a view: the shapes it adds to the list's own, each from the data it was handed. */
  marksFor(view: string | null): { shape: StandInShape; pose: Pose; tint: Vec3; what: string }[] {
    const p = this.picture;
    const upright: Pose['q'] = [0, 0, 0, 1];
    const out: { shape: StandInShape; pose: Pose; tint: Vec3; what: string }[] = [];
    if (view === 'colliders') {
      for (const c of p.colliders ?? []) out.push({ shape: c.shape, pose: c.pose, tint: MARK_COLLIDER, what: 'collider' });
      if (p.walker) {
        const tall = p.walker.headY - p.walker.feet[1];
        if (tall > 0) out.push({ shape: { kind: 'cylinder', size: [p.walker.widthM, tall, p.walker.widthM], axis: 'y' }, pose: { p: [p.walker.feet[0], p.walker.feet[1] + tall / 2, p.walker.feet[2]], q: upright }, tint: MARK_WALKER, what: 'walker' });
      }
    }
    if (view === 'path') {
      for (const f of p.floor ?? []) out.push({ shape: { kind: 'water', outline: f.outline, depthM: null }, pose: { p: [0, f.y + LIFT_M, 0], q: upright }, tint: MARK_FLOOR, what: 'floor' });
      for (const run of p.path ?? []) {
        for (let i = 0; i + 1 < run.length; i += 1) {
          const [a, b] = [run[i], run[i + 1]];
          const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const length = Math.hypot(...d);
          if (length === 0) continue;
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(d[0] / length, d[1] / length, d[2] / length));
          out.push({ shape: { kind: 'box', size: [RIBBON_M, LIFT_M, length] }, pose: { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * LIFT_M, (a[2] + b[2]) / 2], q: [q.x, q.y, q.z, q.w] }, tint: MARK_PATH, what: 'path' });
        }
      }
    }
    if (view === 'messages') {
      const words = pictureWords(p);
      for (const w of words) {
        // Where it floats and how large: a sheet as high as its letters and as long as its line at half a letter's height a letter, turned to the walker about the upright.
        const turn = Math.atan2(p.eyes.p[0] - w.at[0], p.eyes.p[2] - w.at[2]);
        // As long as its letters are where the engine draws them; without the words' look, half a letter's height a letter.
        const lineM = this.words ? this.words.sizeOf(w).lineM : Math.max(1, w.text.length) * 0.5 * w.letterHeightM;
        const size: Vec3 = [lineM, w.letterHeightM, LIFT_M];
        out.push({ shape: { kind: 'box', size }, pose: { p: w.at, q: [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)] }, tint: MARK_WORDS, what: `words ${w.id}` });
        if (p.readDistanceM && p.readDistanceM > 0) out.push({ shape: { kind: 'cylinder', size: [2 * p.readDistanceM, LIFT_M, 2 * p.readDistanceM], axis: 'y' }, pose: { p: [w.at[0], (p.walker ? p.walker.feet[1] : w.at[1]) + LIFT_M, w.at[2]], q: upright }, tint: MARK_READ, what: `reading distance ${w.id}` });
      }
    }
    return out;
  }

  private dress(view: string | null): void {
    for (const kept of this.kept.values()) {
      const { tint, flat, shown } = this.tintOf(kept.thing, view);
      const u = (kept.mesh.material as THREE.RawShaderMaterial).uniforms;
      u.uTint.value.set(tint[0], tint[1], tint[2]);
      u.uFlat.value = flat ? 1 : 0;
      u.uMark.value = view === null ? 0 : 1;
      kept.mesh.visible = shown;
    }
    // The particles of a source are flat in every view (particlesTintOf), and away where a view does not show them.
    for (const kept of this.sources.values()) {
      const tint = particlesTintOf(kept.source.part, view, this.numbers.greyWater01, kept.mesh.userData.standIn === true);
      const u = (kept.mesh.material as THREE.RawShaderMaterial).uniforms;
      if (tint) u.uTint.value.set(tint[0], tint[1], tint[2]);
      u.uFlat.value = 1;
      u.uMark.value = view === null ? 0 : 1;
      kept.mesh.visible = tint !== null;
    }
    // A built model wears its file's materials in the picture. A view marks by colour, so there it is flat: its
    // part's colour in `ids`, away in `colliders` as the stand-ins are, the stand-in's mark in `standins` where it
    // carries the flag (a file drawn for a part that is still a stand-in), and dim elsewhere, where the marks are others'.
    this.models?.dress(view === null ? null : (thing) => modelTintOf(thing, view));
    // The letters belong to the picture; a diagnostic view shows its own marks in their place.
    if (this.words) this.words.group.visible = view === null;
    if (!this.marksStale && this.marksOf === view) return;
    for (const child of [...this.marks.children]) {
      this.marks.remove(child);
      (child as THREE.Mesh).geometry.dispose();
      ((child as THREE.Mesh).material as THREE.Material).dispose();
    }
    for (const mark of this.marksFor(view)) {
      const mesh = this.meshOf(mark.shape, mark.tint);
      (mesh.material as THREE.RawShaderMaterial).uniforms.uMark.value = 1;
      StandInWorld.place(mesh, mark.pose);
      this.marks.add(mesh);
    }
    this.marksOf = view;
    this.marksStale = false;
  }

  /**
   * Draws the one scene straight into the layer of a session (kit/08-BUILD-ORDER.md, Phase 2, step 2): the same
   * list as the flat view, plain and unlit, with no full-screen pass and no pass of the look. The rig stands
   * where the picture has it (the state's, tick by tick), and three's own session manager lays each eye on it
   * from the device's head pose of this display frame. It is called only inside a frame of the session, with
   * the session's layer bound. `tier` is the page's tier by its name, handed to a look that draws the eyes.
   * Answers the passes that ran.
   *
   * Where a look draws the sample of the flat view, it draws each eye too (drawEyesWithLook): an eye of a
   * session and the flat view show the same world in the same colours, with a look and without.
   *
   * `flash` is the set-back's sign for this frame, where the page hands one: the cover's colour laid over every
   * pixel of each eye at its strength (./session-flash.ts). Without it, or at no strength, the frame is as it was.
   */
  drawInSession(frame: FrameRenderer, seconds: number, tier: string, ground: readonly [number, number, number] | null = null, flash: SessionFlashAsk | null = null): readonly string[] {
    // The graphics side's counter starts at nothing for this frame, as a frame of the flat view starts it (./renderer.ts, draw).
    const counter = frame.renderer.info;
    counter.reset();
    this.sessionEyes = [];
    this.sessionSpare.forget();
    const passes = this.drawEyesInSession(frame, seconds, tier, ground);
    // The set-back's sign (./session-flash.ts): laid over the eyes after they are drawn, with a look and without, so
    // that it is the last thing of the frame as the flat page's cover lies over the whole page. No strength, no draw.
    const laid = this.sessionFlash.lay(frame.renderer, this.sessionCamera, flash) ? this.sessionFlash.laid : null;
    this.sessionCovered = laid ? { pass: flash?.as ?? SESSION_PASS_FLASH, strength: laid.strength, colour: laid.colour } : null;
    this.sessionCounted = { calls: counter.render.calls, triangles: counter.render.triangles, eyes: this.sessionEyes };
    return this.sessionCovered ? [...passes, this.sessionCovered.pass] : passes;
  }

  /**
   * What the last frame of a session drew (drawInSession), counted by the graphics side as a frame of the flat view
   * is counted (./renderer.ts, lastFrame): its draw calls and its triangles over the whole frame, the cover among
   * them where one was laid, and eye by eye where a look draws each eye by itself (./session-measure.ts). Null
   * before a frame of a session is drawn. Where the page asks the eyes of a frame and draws it twice, it is the
   * count of the second draw alone, the one every frame has.
   */
  get sessionDrew(): SessionDrawn | null {
    return this.sessionCounted;
  }

  /**
   * The cover the last frame of a session was laid with (drawInSession): the name its pass has among that frame's
   * passes, and the strength and the colour the shader was handed (./session-flash.ts, laid). Null where that
   * frame laid none. So a frame's report says how strong the pass it names was, and not only that it ran.
   */
  get sessionCover(): SessionCover | null {
    return this.sessionCovered;
  }

  /**
   * What the frames of a session spare from here on, where the page hands it (./session-spare.ts; the lead's
   * rulings SS-26 and SS-27 of Dec 15, 2026): one ask a frame, told before the frame is drawn, and the same for
   * both draws of a frame that is drawn twice. It reaches a look that draws the eyes, in its sample; without a
   * look, and with null, a frame is as it was.
   */
  spareInSession(ask: SpareAsk | null): void {
    this.spareAsked = ask;
  }

  /**
   * What the last frame of a session spared (spareInSession): how many models the far limit left out of the eyes,
   * and whether the look drew its kept map. Null where the frame was asked nothing, or no look drew its eyes. A
   * look that calls for neither in a frame (a room) says none hidden and no map drawn.
   */
  get sessionSpared(): SessionSpared | null {
    return this.sessionSpare.said;
  }

  /** The models as the maker of a sample's savings asks for them (./session-spare.ts, SpareModels): null where the drawer has none. The things that move are the animals (the rigs' parts), the hands (the tracked slots), and what was laid elsewhere than it stood. */
  private spareModels(): SpareModels<THREE.Object3D> | null {
    const models = this.models;
    if (models === null) return null;
    const tracked = this.picture.tracked ?? [];
    return {
      stillMark: () => models.stillMark,
      calm: () => models.calm(),
      movers: () => models.movers((thing) => this.rigs.has(thing.part) || tracked.includes(thing.unit)),
      beyond: (from, limitM) => models.beyond(from, limitM),
    };
  }

  /** Where the head of the session stands in the world: the device's, on the rig, as `sessionCamera` holds it. */
  private sessionHead(): readonly [number, number, number] {
    const e = this.sessionCamera.matrixWorld.elements;
    return [e[12], e[13], e[14]];
  }

  /** The eyes of a frame of a session, as drawInSession says them: with the look where one draws, plain otherwise. */
  private drawEyesInSession(frame: FrameRenderer, seconds: number, tier: string, ground: readonly [number, number, number] | null): readonly string[] {
    if (!this.picture.rig) throw new Error('The picture names no rig of the walker, so a session has nothing to stand its eyes on.');
    const renderer = frame.renderer;
    this.dress(null);
    this.sessionRig.updateMatrixWorld(true);
    if (this.look?.drawSample) return this.drawEyesWithLook(frame, seconds, tier, ground);
    this.clearLayer(renderer, ground);
    // No last pass runs in a session, so the drawer's own shaders apply the flat view's curve and the display's transfer while this draw runs.
    this.display.value = 1;
    if (this.words) this.words.display.value = 1;
    try {
      renderer.render(this.scene, this.sessionCamera);
    } finally {
      this.display.value = 0;
      if (this.words) this.words.display.value = 0;
    }
    // The eyes are drawn in the one draw of three's own: their sizes are said, and no count of one eye alone.
    for (const eye of renderer.xr.getCamera().cameras) this.sessionEyes.push({ width: eye.viewport.z, height: eye.viewport.w, calls: null, triangles: null });
    return SESSION_PASSES;
  }

  /**
   * The clear of a session's layer before its eyes are drawn: black. With `ground`, red, green and blue of 255,
   * that colour instead: the draw by which the page tells a pixel nothing drew from one drawn black
   * (src/capture/eye-drawn.ts). Its parts are 0 or 255, so that the layer holds them as they are handed in.
   */
  private clearLayer(renderer: THREE.WebGLRenderer, ground: readonly [number, number, number] | null): void {
    if (ground === null) renderer.setClearColor(0x000000, 1);
    else renderer.setClearColor(new THREE.Color(ground[0] / 255, ground[1] / 255, ground[2] / 255), 1);
    renderer.clear();
  }

  /** What a session's draw does to the colour it writes, as it stands now: with a look that draws, or without. */
  get sessionColour(): string {
    return this.look?.drawSample ? SESSION_COLOUR_LOOK : SESSION_COLOUR;
  }

  /**
   * A frame of a session where a look draws: each eye of the device goes through the look's own sample and the
   * frame's last pass (FrameRenderer.drawEye), in buffers of the eye's size, and is laid into its part of the
   * layer. The eyes are the device's, on the rig: their places and their projections are copied whole into
   * cameras of the drawer's own, and three's session manager lays no eye under a draw while the passes run,
   * so that every pass of the look has the one camera it was handed.
   */
  private drawEyesWithLook(frame: FrameRenderer, seconds: number, tier: string, ground: readonly [number, number, number] | null = null): readonly string[] {
    const renderer = frame.renderer;
    const layer = renderer.getRenderTarget();
    if (!layer) throw new Error('No layer of a session is bound, so the eyes have nothing to be drawn into.');
    this.clearLayer(renderer, ground);
    const xr = renderer.xr;
    // The device's head pose of this display frame, laid on the rig: what a draw of three's own would do first.
    xr.updateCamera(this.sessionCamera);
    const eyes = xr.getCamera().cameras;
    const wasEnabled = xr.enabled;
    xr.enabled = false;
    try {
      this.look!.beginFrame?.(frame, seconds, 1, tier);
      // What the frame spares goes to the look in each eye's sample; with no ask the sample is as it was.
      const spared = this.spareAsked === null ? null : this.sessionSpare.of(this.spareAsked, this.spareModels(), this.sessionHead());
      const scene = {
        grade: this.grade,
        drawSample: (ctx: SampleContext) => this.sampleOfLook(spared === null ? ctx : { ...ctx, spared }),
      };
      eyes.forEach((eye, i) => {
        // An eye the device gives no size has nothing to be drawn into: a device that shows one eye lays the first
        // over the whole layer and gives the second no width. No buffer is made for it and no sample is drawn.
        if (!(eye.viewport.z > 0 && eye.viewport.w > 0)) return;
        let camera = this.eyeCameras[i];
        if (!camera) {
          camera = new THREE.PerspectiveCamera();
          // Its place is the device's, set whole below: nothing makes it again from parts.
          camera.matrixAutoUpdate = false;
          camera.matrixWorldAutoUpdate = false;
          this.eyeCameras[i] = camera;
        }
        camera.matrixWorld.copy(eye.matrixWorld);
        camera.matrixWorldInverse.copy(eye.matrixWorldInverse);
        camera.matrix.copy(eye.matrixWorld);
        camera.matrixWorld.decompose(camera.position, camera.quaternion, camera.scale);
        camera.projectionMatrix.copy(eye.projectionMatrix);
        camera.projectionMatrixInverse.copy(eye.projectionMatrixInverse);
        camera.near = this.sessionCamera.near;
        camera.far = this.sessionCamera.far;
        const before = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
        frame.drawEye(scene, { time: seconds, camera, layer, part: [eye.viewport.x, eye.viewport.y, eye.viewport.z, eye.viewport.w] });
        this.sessionEyes.push({ width: eye.viewport.z, height: eye.viewport.w, ...countedBetween(before, { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }) });
      });
    } finally {
      xr.enabled = wasEnabled;
      renderer.setRenderTarget(layer);
    }
    return SESSION_PASSES_LOOK;
  }

  /**
   * A sample drawn by the look. In the clean picture the words that float are no part of what the look draws:
   * a line is in the air of its own place, by its own distance from the eye, and never in the air of the ground
   * behind it (the lead's ruling of Dec 3, 2026, 1:09 PM MT). The look's last pass lays its air by the depth of
   * what it drew, and the letters write none; so the words are hidden for the whole of the look's draw (its
   * mirror too), and where the look adds the sample to the frame they are laid over it line by line, each
   * through the look's own last pass at the line's own depth (./renderer.ts, accumulateUnder). The sample itself
   * goes to the frame as the look hands it, pass for pass: a pixel no letter and no shadow covers has the bytes
   * of the picture without the words. A view of the look's is drawn as it was.
   */
  private sampleOfLook(ctx: SampleContext): void {
    const scene = { group: this.scene, camera: ctx.camera, picture: this.picture };
    const lines = this.words && this.words.group.visible && ctx.diagnostic === null ? this.words.layers(ctx.camera, ctx.width, ctx.height) : [];
    if (!this.words || lines.length === 0) {
      this.look!.drawSample!(ctx, scene);
      return;
    }
    this.words.group.visible = false;
    try {
      this.look!.drawSample!({ ...ctx, accumulate: (material) => ctx.accumulateUnder(material, lines) }, scene);
    } finally {
      this.words.group.visible = true;
    }
  }

  drawSample(ctx: SampleContext): void {
    // The clean picture, and a view that is not the drawer's own, are the look's where it draws: the list is
    // dressed as for the clean picture and handed over, in the drawer's one scene.
    if (this.look?.drawSample && (ctx.diagnostic === null || this.viewsOfLook().includes(ctx.diagnostic))) {
      this.dress(null);
      this.sampleOfLook(ctx);
      return;
    }
    this.dress(ctx.diagnostic);
    const r = ctx.frame.renderer;
    r.setRenderTarget(ctx.sceneTarget);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(this.scene, ctx.camera);
    ctx.accumulate();
  }

  /**
   * How many pixels of a picture of this size are a part's own: where a piece of the part is the nearest thing
   * of the list, through the camera as it stands. Counted by drawing the list once more into a target of its
   * own, the part's pieces white and every other stand-in and built model black, one sample through the middle of each pixel,
   * and counting the white. The picture the page holds is not touched; the words that float and the marks of a
   * view are no stand-ins and hide nothing here. The next draw dresses the list again.
   */
  ownPixels(renderer: THREE.WebGLRenderer, part: string, width: number, height: number): number {
    const marksShown = this.marks.visible;
    try {
      for (const kept of this.kept.values()) {
        const u = (kept.mesh.material as THREE.RawShaderMaterial).uniforms;
        const own = kept.thing.part === part ? 1 : 0;
        u.uTint.value.set(own, own, own);
        u.uFlat.value = 1;
        u.uMark.value = 0;
        kept.mesh.visible = true;
      }
      // The particles of a source are the part's own where the source is: white for it, black for every other part.
      for (const kept of this.sources.values()) {
        const u = (kept.mesh.material as THREE.RawShaderMaterial).uniforms;
        const own = kept.source.part === part ? 1 : 0;
        u.uTint.value.set(own, own, own);
        u.uFlat.value = 1;
        u.uMark.value = 0;
        kept.mesh.visible = true;
      }
      this.models?.dress((thing) => (thing.part === part ? [1, 1, 1] : [0, 0, 0]));
      this.marks.visible = false;
      if (this.words) this.words.group.visible = false;
      const aspect = width / height;
      this.camera.aspect = aspect;
      this.camera.fov = this.picture?.viewHeightDegrees ?? viewHeightDegrees(this.numbers.fovWidthDegrees, aspect);
      this.camera.clearViewOffset();
      this.camera.updateProjectionMatrix();
      return countWhite(renderer, width, height, () => renderer.render(this.scene, this.camera));
    } finally {
      this.marks.visible = marksShown;
    }
  }

  /**
   * Resolves once the files of every built model of the picture are loaded, or have failed, and lays the
   * picture again with them. A frame that is asked for by its tick waits on this, so that it is the same frame
   * on every load; the loop of a visitor's page does not wait, and draws a model from the frame its file is there.
   */
  async settled(): Promise<void> {
    if (this.models) {
      await this.models.settled();
      this.show(this.asked);
    }
    // The look's own loads come after: laying the list dressed every loaded model, and a dressing may have started one.
    await this.look?.settled?.();
  }

  /** The files of the picture's built models, counted (./models.ts, fileCounts); null where the picture draws no built model. */
  modelFiles(): { files: number; loading: number; failed: number } | null {
    return this.models ? this.models.fileCounts() : null;
  }

  /** Fill only the drawer's file cache. The shown picture, its count and its placement stay its own. */
  askAhead(rows: readonly ModelFile[]): void {
    this.models?.askAhead(rows, (file, source, signal) => this.look?.prepareModel?.(file, source, signal));
  }

  stopAhead(): void {
    this.models?.stopAhead();
  }

  /** What stands in the picture, counted from the list it is drawn from. */
  describe(): Record<string, unknown> {
    // What carries the flag: the stand-ins, and the built models drawn for a part that is still one.
    const flagged = flaggedOf(this.picture.things);
    // And the sources of particles no look line draws: they carry no flag, and their parts read stand-ins' all the same.
    const undrawn = this.undrawnSources();
    const parts = [...new Set([...flagged, ...undrawn].map((s) => s.part))];
    const built = this.picture.things.filter((t): t is BuiltWater => t.is === 'water');
    const surfaceOf = this.look?.surfaceOf ? (sheet: BuiltWater) => this.look!.surfaceOf!(sheet) : null;
    return {
      name: this.name,
      standIn: this.standIn,
      things: this.picture.things.length,
      standIns: flagged.length + undrawn.length,
      standInParts: parts,
      // The parts that stand in the picture as built models, as the list names them: a part is a stand-in's, a built model's, or both while a folder hands in the two.
      modelParts: [...new Set(this.picture.things.filter((t) => t.is === 'model').map((t) => t.part))],
      // The parts that stand in the picture as built sheets of water (./draw.ts, BuiltWater), as the list names them. A stand-in sheet's part is among `standInParts`.
      waterParts: [...new Set(built.map((t) => t.part))],
      // The built sheets the look says it draws no surface for (its `surfaceOf`, ./look-hook.ts), each by its part and piece; null where no look can say.
      waterWithout: surfaceOf ? built.filter((t) => surfaceOf(t) !== true).map((t) => ({ part: t.part, piece: t.piece ?? null })) : null,
      // The parts that stand in the picture as sources of particles (./draw.ts, Particles), as the list names them, and how many particles of them the drawer draws in this picture.
      particleParts: [...new Set(particlesOf(this.picture.things).map((t) => t.part))],
      particlesInTheAir: [...this.sources.values()].reduce((sum, kept) => sum + kept.drawn, 0),
      // The sources no look line draws (the look's `sourceDrawn`, ./look-hook.ts), each by its part and piece: every source of the list with no look. Their parts are among `standInParts`.
      sourcesWithout: undrawn.map((t) => ({ part: t.part, piece: t.piece ?? null })),
      // The parts of the rigs that move by themselves, as the picture names them. A stand-in of such a part is drawn in the rig's own set of greys; a built model of one is drawn as the model it is.
      rigParts: [...this.rigs],
      // Whether a look draws the sample of the clean picture, in the flat view and in each eye of a session; where none does, the drawer's plain pass runs.
      lookDraws: Boolean(this.look?.drawSample),
      words: this.picture.things.filter((t) => t.is === 'words').length,
      wordsDrawn: this.words ? this.words.drawn() : [],
      wordsFilled: this.words ? this.words.filled : 0,
      models: this.picture.things.filter((t) => t.is === 'model').length,
      // The built models as they are drawn: how many the list names, how many are drawn, the files on their way and the files that failed; and what the look left out for itself, row for row as the look gives it (a file, or a part it draws no surface for).
      modelsDrawn: this.models ? { ...this.models.describe(), lookWithout: [...(this.look?.without ?? [])] } : null,
      shapesBuilt: this.builtCount,
      passesASample: ['scene'],
      diagnostics: [...STANDIN_VIEWS, ...this.viewsOfLook()],
    };
  }

  /** Where the drawer's camera stands with the picture it holds, how it is turned, and the height of its view as the last frame had it. */
  cameraNow(): { p: number[]; q: number[]; viewHeightDegrees: number } {
    return { p: this.camera.position.toArray(), q: this.camera.quaternion.toArray(), viewHeightDegrees: this.camera.fov };
  }

  /**
   * The ball one part fills in the world as the list has it now: around the box of every stand-in piece and every
   * built model of the part that is drawn. Null where nothing of the part is drawn.
   */
  ballOfPart(part: string): { middle: [number, number, number]; radiusM: number } | null {
    const all = new THREE.Box3();
    const one = new THREE.Box3();
    for (const kept of this.kept.values()) if (kept.thing.part === part) all.union(one.setFromObject(kept.mesh));
    for (const root of this.models?.rootsOf(part) ?? []) all.union(one.setFromObject(root));
    // The particles a source of the part draws now, by the box round them.
    for (const kept of this.sources.values()) {
      if (kept.source.part === part && kept.box) all.union(one.set(new THREE.Vector3(kept.box[0], kept.box[1], kept.box[2]), new THREE.Vector3(kept.box[3], kept.box[4], kept.box[5])));
    }
    if (all.isEmpty()) return null;
    const ball = all.getBoundingSphere(new THREE.Sphere());
    return { middle: [ball.center.x, ball.center.y, ball.center.z], radiusM: ball.radius };
  }

  /** The views the look draws in the drawer's place: its own list, less the drawer's own views. None where the look draws no sample. */
  viewsOfLook(): string[] {
    if (!this.look?.drawSample) return [];
    return (this.look.views ?? []).filter((view) => !(STANDIN_VIEWS as readonly string[]).includes(view));
  }

  /** The list the picture is drawn from, as it stands: every thing with its part, unit, flag, shape and pose. */
  piecesDocument(): Record<string, unknown> {
    return { name: this.name, standIn: this.standIn, seed: this.seed, things: this.picture.things };
  }

  /**
   * The parts the list the picture is drawn from holds, each once with its unit: how many stand-in pieces, how
   * many built models and how many built sheets of water of it the list names, and the ball it fills as it is
   * drawn now (ballOfPart; null where nothing of it is drawn). A part is a stand-in's, a built model's, or both
   * while a folder hands in the two: a look of a part, and the record of a still, read a built part here as they
   * read a stand-in. `flaggedModels` is how many of its models carry the flag of a stand-in (a file drawn for a
   * part that is still one).
   */
  partsOfList(): { part: string; unit: string; pieces: number; models: number; flaggedModels: number; sheets: number; sources?: number; undrawnSources?: number; ball: { middle: [number, number, number]; radiusM: number } | null }[] {
    return this.countsOfList().map((have) => ({ ...have, ball: this.ballOfPart(have.part) }));
  }

  /**
   * `sources` is how many sources of particles of it the list names (./draw.ts, Particles), left out where it names none.
   * `undrawnSources` is how many of them no look line draws (undrawnSources above), left out where every one is drawn:
   * a part with one reads a stand-in's.
   * The same parts in the same order with their counts alone: what `partsOfList` tells without the ball, so with
   * nothing measured of what is drawn. What a record of a draw keeps of the list (src/capture/record-list.ts).
   */
  countsOfList(): { part: string; unit: string; pieces: number; models: number; flaggedModels: number; sheets: number; sources?: number; undrawnSources?: number }[] {
    const out = new Map<string, { part: string; unit: string; pieces: number; models: number; flaggedModels: number; sheets: number; sources?: number; undrawnSources?: number }>();
    const undrawn = new Set(this.undrawnSources());
    for (const thing of this.picture.things) {
      if (thing.is !== 'standin' && thing.is !== 'model' && thing.is !== 'water' && thing.is !== 'particles') continue;
      const have = out.get(thing.part) ?? { part: thing.part, unit: thing.unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0 };
      if (thing.is === 'standin') have.pieces += 1;
      else if (thing.is === 'water') have.sheets += 1;
      // A row of a part with no source carries no such field: it is the row it was before the kind.
      else if (thing.is === 'particles') {
        have.sources = (have.sources ?? 0) + 1;
        if (undrawn.has(thing)) have.undrawnSources = (have.undrawnSources ?? 0) + 1;
      }
      else {
        have.models += 1;
        if (thing.standIn === true) have.flaggedModels += 1;
      }
      out.set(thing.part, have);
    }
    return [...out.values()];
  }

  /**
   * The parts that are stand-ins, each once with its unit, read from the list the picture is drawn from: `pieces`
   * is how many things of the part carry the flag, stand-in pieces and built models drawn for a stand-in part, and
   * how many sources of particles of it no look line draws (undrawnSources): such a part is a stand-in's too.
   */
  standInParts(): { part: string; unit: string; pieces: number }[] {
    const out = new Map<string, { part: string; unit: string; pieces: number }>();
    for (const s of [...flaggedOf(this.picture.things), ...this.undrawnSources()]) {
      const have = out.get(s.part);
      if (have) have.pieces += 1;
      else out.set(s.part, { part: s.part, unit: s.unit, pieces: 1 });
    }
    return [...out.values()];
  }
}
