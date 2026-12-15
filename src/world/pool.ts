// The water that stands in a room (the flooded room, and the water that rises in a room): the same water as the swamp's, under a roof. The drawer
// draws its sheet as a grey stand-in; here the look draws it as water. The room is turned over at the water's
// line and drawn once into a mirror, as the outside does for the swamp; then two sheets of the look's own lie
// where the drawer's sheet lay. The first lets through what lies under the water, in the water's own hue and
// less of it the longer the way down to the bed; the second adds what the surface mirrors, by the angle of the
// eye. Every number is the look file's own (`water`): no number of the look stands here.
// What moves through this water leaves the same V of crests behind it as on the swamp's water (the tick's marks,
// `setWakes`): the crests tilt the surface, so the mirror and the share it mirrors move with them.
// An eye under the surface sees the water's top from below, as the swamp's water shows it: a bright window
// straight overhead where the room above shows by its own light, and round it the surface as a mirror of the
// murk (`beginUnder`); the murk itself, and the shafts' light in it, are the air's pass of the room (./air.ts).
// Not here yet, and said so: a thing that drops into
// this water left no ring on it (here since the lead's ruling LR-12 of Dec 14, 2026, point 6: it leaves the same ring as
// on the swamp's water, by the tick's standing marks, `setRings`, below); a crest has no glint (no bright bank stands low
// under a roof); the net of
// light on the roof.
import * as THREE from 'three';
import type { SampleContext } from '../core/renderer.ts';
import type { WorldPicture } from '../core/standins.ts';
import { BEAM_SHARE, beamOf, gapOf, secondOf, splitOf, type Beam } from './air.ts';
import type { Shaft } from './inside.ts';
import type { LookNumbers, Triple } from './look.ts';
import { standInTriangles, wakeLampLines, wakeLampNumbers, wakeLampOn, wakeSlots, type Wake } from './outside.ts';
import { ringLines, ringNumbers, ringSlots, type Ring } from './outside.ts';
import { waterHue } from './surfaces.ts';

interface Box { min: readonly number[]; max: readonly number[] }

/** A room that holds water: its box, the height of its water and of its bed. */
export interface WetRoom { bounds: Box; waterY: number; bedY: number | null }

/**
 * True where a sheet of water (its triangles, nine numbers each) is a room's by the ground plan: it lies whole in
 * the plan of the room's box, or it lies over the whole of that plan (water that has risen through many rooms is
 * one sheet over them all: each corner of the plan lies in a triangle of it). A sheet that lies over a part of the
 * plan alone is another room's water that reaches in at a doorway, and is not this room's. The corners are taken
 * `nearM` inside the plan, as the first way takes the sheet `nearM` outside it: the risen water ends on the outer
 * wall of the last room, and a sheet's corner is held as a shorter number than the plan's, so a corner of the plan
 * that lies on the sheet's edge would else fall outside the sheet by the rounding alone.
 */
export function sheetInPlan(sheet: ArrayLike<number>, box: Box, nearM: number): boolean {
  if (sheet.length < 9) return false;
  const { min, max } = box;
  let within = true;
  for (let i = 0; within && i < sheet.length; i += 3) within = sheet[i] >= min[0] - nearM && sheet[i] <= max[0] + nearM && sheet[i + 2] >= min[2] - nearM && sheet[i + 2] <= max[2] + nearM;
  if (within) return true;
  const side = (px: number, pz: number, ax: number, az: number, bx: number, bz: number): number => (bx - ax) * (pz - az) - (bz - az) * (px - ax);
  const [x0, x1, z0, z1] = [Math.min(min[0] + nearM, max[0]), Math.max(max[0] - nearM, min[0]), Math.min(min[2] + nearM, max[2]), Math.max(max[2] - nearM, min[2])];
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].every(([x, z]) => {
    for (let i = 0; i + 8 < sheet.length; i += 9) {
      const [a, b, c] = [side(x, z, sheet[i], sheet[i + 2], sheet[i + 3], sheet[i + 5]), side(x, z, sheet[i + 3], sheet[i + 5], sheet[i + 6], sheet[i + 8]), side(x, z, sheet[i + 6], sheet[i + 8], sheet[i], sheet[i + 2])];
      if ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0)) return true;
    }
    return false;
  });
}

/**
 * True where a sheet of water (its triangles, nine numbers each) reaches into the plan of a room's box: one of its
 * triangles and the plan have ground in common (no line parts them: the plan's two ways and each edge of the
 * triangle are tried). A sheet that only comes within `nearM` of the plan from outside does not reach into it.
 */
export function sheetReachesPlan(sheet: ArrayLike<number>, box: Box, nearM: number): boolean {
  const { min, max } = box;
  const lo = [min[0] + nearM, min[2] + nearM];
  const hi = [max[0] - nearM, max[2] - nearM];
  if (!(hi[0] > lo[0]) || !(hi[1] > lo[1])) return false;
  const corners = [[lo[0], lo[1]], [hi[0], lo[1]], [hi[0], hi[1]], [lo[0], hi[1]]];
  for (let i = 0; i + 8 < sheet.length; i += 9) {
    const t = [[sheet[i], sheet[i + 2]], [sheet[i + 3], sheet[i + 5]], [sheet[i + 6], sheet[i + 8]]];
    let apart = false;
    for (let k = 0; !apart && k < 2; k += 1) apart = Math.max(t[0][k], t[1][k], t[2][k]) <= lo[k] || Math.min(t[0][k], t[1][k], t[2][k]) >= hi[k];
    for (let e = 0; !apart && e < 3; e += 1) {
      const [a, b] = [t[e], t[(e + 1) % 3]];
      const [nx, nz] = [b[1] - a[1], a[0] - b[0]];
      if (nx === 0 && nz === 0) continue;
      const own = t.map(([x, z]) => (x - a[0]) * nx + (z - a[1]) * nz);
      const plan = corners.map(([x, z]) => (x - a[0]) * nx + (z - a[1]) * nz);
      apart = Math.max(...own) <= Math.min(...plan) || Math.min(...own) >= Math.max(...plan);
    }
    if (!apart) return true;
  }
  return false;
}

/**
 * The sheets of water of a picture that are a room's at the height of its water: their triangles in the world's
 * frame, and the parts whose every stand-in is such a sheet (the drawer's own sheets of those parts are hidden
 * while the look draws the water). A sheet is the room's where it stands at the height of the room's water and
 * lies in the room's plan (sheetInPlan) or reaches into it (sheetReachesPlan): the water of a passage that stands
 * at the room's own height at its doorway is one water with the room's, and wears its look. A sheet that lies
 * outside the room's plan or at another height is not the room's. Which room holds water at all is another
 * question (wetRoomOf): a sheet that only reaches in makes no room wet. A built sheet of water (src/core/draw.ts,
 * BuiltWater) is read as a stand-in sheet is: it lies as one lies, and its part is the room's the same way.
 */
export function roomSheetsOf(picture: WorldPicture, roundSides: number, room: WetRoom, nearM: number): { triangles: Float32Array; parts: string[] } {
  const triangles: number[] = [];
  const own = new Set<string>();
  const other = new Set<string>();
  for (const thing of picture.things) {
    if (thing.is !== 'standin' && thing.is !== 'water') continue;
    const sheet = thing.shape.kind === 'water' ? standInTriangles({ ...picture, things: [thing] }, roundSides).water : null;
    let inRoom = sheet !== null && (sheetInPlan(sheet, room.bounds, nearM) || sheetReachesPlan(sheet, room.bounds, nearM));
    for (let i = 0; sheet !== null && inRoom && i < sheet.length; i += 3) inRoom = Math.abs(sheet[i + 1] - room.waterY) < nearM;
    if (sheet !== null && inRoom) {
      own.add(thing.part);
      for (const n of sheet) triangles.push(n);
    } else other.add(thing.part);
  }
  return { triangles: new Float32Array(triangles), parts: [...own].filter((part) => !other.has(part)).sort() };
}

/**
 * The water of a room as a tick's picture has it: of the picture's sheets that are the room's by the ground plan
 * (sheetInPlan) and lie at one height in the room's box, the highest (water that rises in a room stands over the
 * room's own). Its height is the sheet's own. Its bed is the room's own where the sheet stands at the room's own
 * line; else it lies the sheet's own depth under the sheet, where the folder knows that depth, and never under the
 * room's floor (water that has risen through many rooms is as deep as the deepest of them). Null where no sheet
 * is the room's, and where the water has not come over the room's floor: a dry room has no water to draw. A built
 * sheet of water makes a room wet as a stand-in sheet does.
 */
export function wetRoomOf(picture: WorldPicture, roundSides: number, area: { bounds: Box; waterY: number | null; bedY?: number | null; floorY?: number | null }, nearM: number): WetRoom | null {
  const { min, max } = area.bounds;
  let top: { y: number; depthM: number | null } | null = null;
  for (const thing of picture.things) {
    if ((thing.is !== 'standin' && thing.is !== 'water') || thing.shape.kind !== 'water') continue;
    const sheet = standInTriangles({ ...picture, things: [thing] }, roundSides).water;
    let inRoom = sheetInPlan(sheet, area.bounds, nearM);
    for (let i = 0; inRoom && i < sheet.length; i += 3) inRoom = sheet[i + 1] >= min[1] - nearM && sheet[i + 1] <= max[1] + nearM && Math.abs(sheet[i + 1] - sheet[1]) < nearM;
    if (inRoom && (top === null || sheet[1] > top.y)) top = { y: sheet[1], depthM: thing.shape.depthM };
  }
  if (top === null) return null;
  const bed = area.bedY ?? null;
  if (area.waterY !== null && Math.abs(top.y - area.waterY) < nearM) return { bounds: area.bounds, waterY: area.waterY, bedY: bed };
  const floor = area.floorY ?? null;
  const under = top.depthM !== null ? top.y - top.depthM : bed;
  const bedY = floor !== null && (under === null || under < floor) ? floor : under;
  if (bedY !== null && top.y <= bedY) return null;
  return { bounds: area.bounds, waterY: top.y, bedY };
}

/**
 * True where the water of a room (wetRoomOf) is water that has risen through the rooms, and not water of the
 * room's own: it stands off the room's own line by `nearM` or more (or the room has no line), and the sheet that
 * stands there is one sheet over many rooms (sheetInPlan's second way): it lies over the whole plan of this room
 * or of another of `areas`, out past it, and off that room's own line. The flood of the escape is such water in
 * every room it stands in, and in the doorways between them. Water at the room's own line is not, whichever sheet
 * lies there; nor is a sheet that lies over no room's whole plan, at whatever height (the heart's water at the
 * foot of its steps and the puddle before its altar). Risen water wears the block `water.risen` of the look file
 * where the file has one (RoomWater.wear).
 */
export function risenOf(picture: WorldPicture, roundSides: number, room: Pick<WetRoom, 'waterY'>, area: { bounds: Box; waterY: number | null }, areas: readonly { bounds: Box; waterY: number | null }[], nearM: number): boolean {
  const off = (of: { waterY: number | null }): boolean => of.waterY === null || Math.abs(room.waterY - of.waterY) >= nearM;
  if (!off(area)) return false;
  // Past a plan: a corner of the sheet lies outside it by `nearM` or more.
  const past = (sheet: ArrayLike<number>, { min, max }: Box): boolean => {
    for (let i = 0; i < sheet.length; i += 3) {
      if (sheet[i] < min[0] - nearM || sheet[i] > max[0] + nearM || sheet[i + 2] < min[2] - nearM || sheet[i + 2] > max[2] + nearM) return true;
    }
    return false;
  };
  for (const thing of picture.things) {
    if ((thing.is !== 'standin' && thing.is !== 'water') || thing.shape.kind !== 'water') continue;
    const sheet = standInTriangles({ ...picture, things: [thing] }, roundSides).water;
    if (sheet.length < 9 || Math.abs(sheet[1] - room.waterY) >= nearM || !sheetInPlan(sheet, area.bounds, nearM)) continue;
    if ([area, ...areas].some((of) => off(of) && sheetInPlan(sheet, of.bounds, nearM) && past(sheet, of.bounds))) return true;
  }
  return false;
}

/** The most places of foam round falling water that the sheets take. */
export const FEET_MOST = 4;

/** A place where water that flies comes down on a room's water: its middle in plan and half its width, in metres. */
export interface Foot { x: number; z: number; halfM: number }

/**
 * Where water that flies comes down on the water of a room at a tick: each source of particles of the picture
 * (src/core/draw.ts, Particles) whose box of birth lies in the plan of the room and holds the height of the room's
 * water within `nearM` (the spray thrown up where a fall meets the water is born there). The first `FEET_MOST`, in
 * the picture's order. A source that is born over the water or under it, or outside the room, gives none.
 */
export function feetOf(picture: Pick<WorldPicture, 'things'>, room: WetRoom, nearM: number): Foot[] {
  const feet: Foot[] = [];
  const { min, max } = room.bounds;
  for (const thing of picture.things as readonly unknown[]) {
    const source = thing as { is?: unknown; pose?: { p?: readonly number[] }; box?: { min?: readonly number[]; max?: readonly number[] } };
    if (source.is !== 'particles' || !source.pose?.p || !source.box?.min || !source.box.max) continue;
    const p = source.pose.p;
    const [lo, hi] = [source.box.min, source.box.max];
    if (room.waterY < p[1] + lo[1] - nearM || room.waterY > p[1] + hi[1] + nearM) continue;
    const x = p[0] + (lo[0] + hi[0]) / 2;
    const z = p[2] + (lo[2] + hi[2]) / 2;
    if (x < min[0] || x > max[0] || z < min[2] || z > max[2]) continue;
    feet.push({ x, z, halfM: Math.max(hi[0] - lo[0], hi[2] - lo[2]) / 2 });
    if (feet.length === FEET_MOST) break;
  }
  return feet;
}

/**
 * The parts of the water of a room as a tick's picture has it: the parts the look draws as that room's water for an
 * eye that stands in the room (wetRoomOf, roomSheetsOf). None where the room is dry. The look's own drawing and its
 * word on a built sheet (./water-drawn.ts, `roomParts`) take them from here, so the two cannot say two things.
 */
export function roomPartsOf(picture: WorldPicture, roundSides: number, area: Parameters<typeof wetRoomOf>[2], nearM: number): string[] {
  const room = wetRoomOf(picture, roundSides, area, nearM);
  return room ? roomSheetsOf(picture, roundSides, room, nearM).parts : [];
}

/**
 * Whether the water of a room hides a shape of the drawer's while the look draws that water: the drawer's own sheet
 * of one of the room's parts, a stand-in's (`userData.standIn`) or the flat shape of a built sheet of water
 * (`userData.water`, src/core/standins.ts). `parts`: the parts of the room's water (roomSheetsOf).
 */
export function hidesRoomSheet(userData: unknown, parts: ReadonlySet<string>): boolean {
  if (typeof userData !== 'object' || userData === null) return false;
  const data = userData as { standIn?: unknown; water?: unknown; part?: unknown };
  return (data.standIn === true || data.water === true) && typeof data.part === 'string' && parts.has(data.part);
}

const POOL_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * How far a place lies outside a shaft's light, in metres across the light's own way; 0 inside it. For a light through
 * an opening: how far the line from the light through the place misses the opening's face, brought to the place's own
 * distance; for a round cone: how far the place lies outside the cone's edge. The glow of a room's silted water round
 * its lit pool dies away by this length (`water.roomSiltSpreadM`).
 */
export function beamOffAt(beam: Beam, p: readonly [number, number, number]): number {
  const ray: readonly [number, number, number] = [p[0] - beam.from[0], p[1] - beam.from[1], p[2] - beam.from[2]];
  const dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const face = beam.face;
  if (!face) {
    const far = Math.hypot(ray[0], ray[1], ray[2]);
    const c = dot(ray, beam.along) / far;
    return far * Math.max(Math.sqrt(Math.max(1 - c * c, 0)) - Math.sqrt(Math.max(1 - beam.cone[1] * beam.cone[1], 0)), 0);
  }
  const reach = dot([face.at[0] - beam.from[0], face.at[1] - beam.from[1], face.at[2] - beam.from[2]], face.out) / dot(ray, face.out);
  const hit: readonly [number, number, number] = [beam.from[0] + ray[0] * reach - face.at[0], beam.from[1] + ray[1] * reach - face.at[1], beam.from[2] + ray[2] * reach - face.at[2]];
  return Math.hypot(Math.max(Math.abs(dot(hit, face.sideA)) - face.half[0], 0), Math.max(Math.abs(dot(hit, face.sideB)) - face.half[1], 0)) / reach;
}

/** The same in the sheet's own shader, with the lists the cut takes. */
const BEAM_OFF = `
float beamOff(vec3 p, vec3 from, vec3 along, vec3 faceAt, vec3 faceOut, vec3 sideA, vec3 sideB, vec2 halfSize, vec2 cone) {
  vec3 ray = p - from;
  if (halfSize.x < 0.0) {
    float far = length(ray);
    float c = dot(ray, along) / far;
    return far * max(sqrt(max(1.0 - c * c, 0.0)) - sqrt(max(1.0 - cone.y * cone.y, 0.0)), 0.0);
  }
  float reach = dot(faceAt - from, faceOut) / dot(ray, faceOut);
  vec3 hit = from + ray * reach - faceAt;
  return length(max(vec2(abs(dot(hit, sideA)), abs(dot(hit, sideB))) - halfSize, 0.0)) / reach;
}`;

// One source for both sheets: with uAdds at 0 it gives the share of what lies under that comes through (the
// drawer multiplies what stands there by it); at 1 what the surface adds over that: the mirror, and what the water
// itself gives back of the light that falls on it (the room's shafts and the daylight the room throws back).
// `lamp`: the carried light on a wake (outside.ts, wakeLampLines), laid only where the look file holds its keys with a
// share over 0; without it the lines are letter for letter the ones of before the keys stood.
const poolFrag = (cones: number, wakes: number, lamp = false) => /* glsl */ `
uniform sampler2D tMirror;
uniform vec2 uResolution;
uniform vec3 uDeep;
uniform vec3 uHue;
uniform vec2 uFresnel;
uniform vec2 uBend;
uniform vec4 uRipple;
uniform vec4 uWakes[${wakes}];
uniform vec2 uWakeRun[${wakes}];
uniform vec4 uWake;
uniform vec2 uWakeCrest;
${lamp ? wakeLampLines.pars : ''}uniform vec2 uFade;
uniform vec4 uSee;
uniform float uAdds;
uniform vec4 uUnder;
uniform vec4 uLid;
uniform vec2 uTop;
uniform vec4 uTop2;
uniform vec3 uMurk;
uniform vec4 uConeAt[${cones}];
uniform vec4 uConeTo[${cones}];
uniform vec3 uConeLight[${cones}];
uniform vec3 uSoft;
uniform float uDeepSun;
uniform float uDeepSoft;
uniform vec2 uSpread;
uniform vec3 uBeamFrom[${cones}];
uniform vec3 uBeamAlong[${cones}];
uniform vec3 uBeamFaceAt[${cones}];
uniform vec3 uBeamFaceOut[${cones}];
uniform vec3 uBeamSideA[${cones}];
uniform vec3 uBeamSideB[${cones}];
uniform vec2 uBeamHalf[${cones}];
uniform vec2 uBeamCone[${cones}];
uniform vec4 uBeamSplit[${cones}];
uniform vec4 uBeamGap[${cones}];
uniform vec2 uBeamSecond[${cones}];
uniform float uBeamOn[${cones}];
uniform float uBeamSoftM;
// Water that has risen in a room (the look file's block water.risen; all at nothing for every other water): the
// way it runs in plan, its speed, and whether the water is such water; the foam's cover, one over a patch's
// length, how many times longer a patch is along the run, how soft its rim is; the foam's colour; the froth at
// the sides (one over its reach, what it adds), one over the depth from which the foam shows whole, one over the
// reach of the foam round a foot and what it adds there; the room's plan (least x, greatest x, least z, greatest
// z); and the feet: where water that flies comes down (x, z, half its width, 1 where there is one).
uniform vec4 uRun;
uniform vec4 uFoam;
uniform vec3 uFoamTone;
uniform vec4 uFoamAt;
uniform vec2 uFoamFoot;
uniform vec4 uSides;
uniform vec4 uFeet[${FEET_MOST}];
varying vec3 vWorld;
${BEAM_SHARE}
${BEAM_OFF}
void main() {
  vec3 toEye = cameraPosition - vWorld;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  // Two long slow swells that cross: the water of a room stands all but still.
  float turn = uRipple.w * uRipple.z * uRipple.y;
  vec2 g = uRipple.x * vec2(cos(uRipple.y * vWorld.x + turn), cos(uRipple.y * vWorld.z - turn));
  // Wakes, as the swamp's water draws them (outside.ts, waterFrag, Wakes): behind each thing that moves through
  // the water two arms of crests open as a V and fade with the way it has come; crests finer than the picture
  // can hold go out smoothly.
  vec2 dx = dFdx(vWorld.xz);
  vec2 dy = dFdy(vWorld.xz);
${lamp ? wakeLampLines.start : ''}  for (int i = 0; i < ${wakes}; i++) {
    vec4 wake = uWakes[i];
    vec2 run = uWakeRun[i];
    if (run.x <= 0.0 || run.y <= 0.0) continue;
    vec2 off = vWorld.xz - wake.xy;
    float behind = -dot(off, wake.zw);
    if (behind <= 0.0) continue;
    vec2 aside = vec2(-wake.w, wake.z);
    float side = dot(off, aside) < 0.0 ? -1.0 : 1.0;
    vec2 out2 = side * aside * uWake.z + wake.zw * uWake.w;
    float u = dot(off, out2);
    float band = exp(-(u * u) / (uWakeCrest.y * uWakeCrest.y)) * exp(-behind / run.x) * smoothstep(0.0, uWakeCrest.x, behind);
    float fine = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * 6.2831853 / uWakeCrest.x;
    g += out2 * (uWake.y * run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));
${lamp ? wakeLampLines.sum : ''}  }
  // The top's own small ripples: two swells that cross and bend each other, by the look file's length and beat,
  // and wander with the room's long swells so that they stand in no rows; ripples finer than the picture can hold
  // go out smoothly. An eye over the water sees the mirror waver by them (roomRippleSlope); an eye under it sees
  // them against the light (underRippleSlope, below).
  vec2 q = vWorld.xz * uLid.y + uLid.w * vec2(sin(uRipple.y * vWorld.z + turn), sin(uRipple.y * vWorld.x - turn));
  // Risen water runs: its small ripples and its foam are read at the place the water there has come from.
  vec2 ran = vWorld.xz;
  if (uRun.w > 0.5) {
    ran -= uRun.xy * (uRun.z * uRipple.w);
    q -= uRun.xy * (uRun.z * uRipple.w * uLid.y);
  }
  float beat = uRipple.w * uLid.z;
  float fineLid = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * uLid.y;
  vec2 wave = (1.0 - smoothstep(uFade.x, uFade.y, fineLid)) * vec2(cos(q.x + sin(q.y + beat)), cos(q.y + sin(q.x - beat)));
  // A second pattern of the same ripples, of another length and turned against the first (roomRippleSecond of the
  // look file: one over its length's multiple, the cosine and sine of its turn, its share): laid over the first,
  // the two stand in no rows and no zigzags. The eye under the water keeps the first alone.
  vec2 q2 = uTop2.x * vec2(uTop2.y * q.x - uTop2.z * q.y, uTop2.z * q.x + uTop2.y * q.y);
  vec2 wave2 = (1.0 - smoothstep(uFade.x, uFade.y, fineLid * uTop2.x)) * vec2(cos(q2.x + sin(q2.y - beat)), cos(q2.y + sin(q2.x + beat)));
  wave = mix(wave, vec2(uTop2.y * wave2.x + uTop2.z * wave2.y, uTop2.y * wave2.y - uTop2.z * wave2.x), uTop2.w);
  vec2 top = uTop.x * wave;
  vec3 n = normalize(vec3(-g.x - top.x, 1.0, -g.y - top.y));
  if (uAdds > 1.5) {
    // Seen from under the surface, as the swamp's water shows it (outside.ts, waterFrag): a bright window straight
    // overhead where the room above shows by the light that falls on its water, and round it the surface as a
    // moving mirror of the murk.
    // The top's own small ripples, which an eye under it sees against the light: two swells that cross and bend
    // each other, by the look file's slope, length and beat, and wander with the room's long swells so that they
    // stand in no rows; ripples finer than the picture can hold go out smoothly.
    vec2 r = (uLid.x * (1.0 - smoothstep(uFade.x, uFade.y, fineLid))) * vec2(cos(q.x + sin(q.y + beat)), cos(q.y + sin(q.x - beat)));
    vec3 nu = normalize(vec3(-g.x - r.x, 1.0, -g.y - r.y));
    float up = max(-dot(nu, V), 0.0);
    float window = smoothstep(uUnder.x - uUnder.y, uUnder.x + uUnder.y, up);
    vec3 above = uSoft;
    for (int i = 0; i < ${cones}; i++) {
      vec3 d = normalize(vWorld - uConeAt[i].xyz);
      above += uConeLight[i] * (smoothstep(uConeAt[i].w, uConeTo[i].w, dot(d, uConeTo[i].xyz)) * max(-d.y, 0.0));
    }
    gl_FragColor = vec4(mix(uMurk * uUnder.w, above * uUnder.z, window), 1.0);
    return;
  }
  // The foam of risen water: patches drawn out along the run and carried with it (three patterns of swells that
  // bend each other, each finer than the last, so that they stand in no rows), more of it along the sides of the
  // room that the water runs along and round each place where water that flies comes down, where it trails off
  // down the run; less of it on thin water. Foam finer than the picture can hold goes over into its even share.
  float foam = 0.0;
  if (uRun.w > 0.5) {
    vec2 across = vec2(-uRun.y, uRun.x);
    vec2 f = vec2(dot(ran, uRun.xy) / uFoam.z, dot(ran, across)) * (6.2831853 * uFoam.y);
    float f1 = cos(f.x + 1.7 * sin(0.8 * f.y + 0.6 * sin(0.5 * f.x))) * cos(1.3 * f.y + 1.3 * sin(0.7 * f.x + 1.0));
    float f2 = cos(2.3 * f.x + 2.1 * sin(1.9 * f.y + 0.4)) * cos(2.9 * f.y + 1.6 * sin(1.7 * f.x));
    float f3 = cos(5.1 * f.x + 2.0 * sin(4.3 * f.y)) * cos(6.3 * f.y + 1.4 * sin(3.7 * f.x + 2.0));
    float field = 0.5 + 0.5 * (0.55 * f1 + 0.3 * f2 + 0.15 * f3);
    vec4 toSide = vec4(vWorld.x - uSides.x, uSides.y - vWorld.x, vWorld.z - uSides.z, uSides.w - vWorld.z);
    vec2 runsAlong = max(abs(across), vec2(0.001));
    float side = max(min(min(toSide.x, toSide.y) / runsAlong.x, min(toSide.z, toSide.w) / runsAlong.y), 0.0);
    float more = uFoamAt.y * (1.0 - smoothstep(0.0, 1.0, side * uFoamAt.x));
    for (int i = 0; i < ${FEET_MOST}; i++) {
      vec4 foot = uFeet[i];
      if (foot.w <= 0.0) continue;
      vec2 off = vWorld.xz - foot.xy;
      float down = dot(off, uRun.xy);
      float far = length(vec2(down > 0.0 ? down / uFoam.z : down, dot(off, across)));
      more = max(more, uFoamFoot.y * (1.0 - smoothstep(foot.z, foot.z + 1.0 / uFoamFoot.x, far)));
    }
    float cover = clamp(uFoam.x + more, 0.0, 1.0);
    float fineFoam = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * 6.2831853 * uFoam.y;
    float patchy = smoothstep(1.0 - cover - uFoam.w, 1.0 - cover + uFoam.w, field);
    foam = smoothstep(0.0, 1.0, uSee.z * uFoamAt.z) * mix(patchy, cover, smoothstep(uFade.x, uFade.y, fineFoam));
  }
  float cosV = max(dot(n, V), 0.0);
  float fres = uFresnel.x + (1.0 - uFresnel.x) * pow(1.0 - cosV, uFresnel.y);
  // The way under the surface down to the bed, bent as water bends it: the sine under the surface is the sine
  // over it times the sine of the window's edge (uSee.w is the square of that sine).
  float way = uSee.z / sqrt(1.0 - (1.0 - cosV * cosV) * uSee.w);
  vec3 through = pow(uHue, vec3(way * uSee.x)) * exp(-way * uSee.y);
  if (uAdds < 0.5) {
    // Foam lets nothing of what lies under it through.
    if (uRun.w > 0.5) through *= 1.0 - foam;
    gl_FragColor = vec4(through * (1.0 - fres), 1.0);
    return;
  }
  vec2 uv = gl_FragCoord.xy / uResolution + n.xz * (uBend.x / (1.0 + dist * uBend.y));
  vec3 refl = texture(tMirror, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
  // The light on the water: of the daylight the room throws back the share the look file gives it in a room's water
  // (roomSiltSoft01: the silt lights up under a beam far more than under a room's dim, even light), and of each shaft the share that stands at
  // the place, by how steeply it falls, times the share the look file gives a shaft's own light in a room's water
  // (roomSiltSun01). A shaft's share is the one the air and the walls have of it (beamShare of ./air.ts: the cut by
  // its opening's own edges with their soft rim, and the gaps of what hangs across it), so the lit pool has the
  // light's own outline and streaks; a lamp handed in with no shaft keeps its plain round cone.
  // The ripples bend the light that goes down through them, so the pool's rim wavers with them: a shaft's share is
  // read at the place shifted by the ripples (roomRippleShiftM at their steepest), not along a ruled edge.
  vec3 lit = vWorld + vec3(wave.x, 0.0, wave.y) * uTop.y;
  vec3 light = uSoft * uDeepSoft;
  // The light that falls on the water's top, whole: what foam, which lies on the top, is lit by.
  vec3 onTop = uSoft;
  for (int i = 0; i < ${cones}; i++) {
    vec3 d = normalize(vWorld - uConeAt[i].xyz);
    float plain = smoothstep(uConeAt[i].w, uConeTo[i].w, dot(d, uConeTo[i].xyz));
    float cut = beamShare(lit, uBeamFrom[i], uBeamAlong[i], uBeamFaceAt[i], uBeamFaceOut[i], uBeamSideA[i], uBeamSideB[i], uBeamHalf[i], uBeamCone[i], uBeamSoftM, uBeamSplit[i], uBeamGap[i]) * secondShare(lit, uBeamFrom[i], uBeamAlong[i], uBeamHalf[i], uBeamSplit[i], uBeamGap[i], uBeamSecond[i]);
    light += uConeLight[i] * (uDeepSun * mix(plain, cut, uBeamOn[i]) * max(-d.y, 0.0));
    onTop += uConeLight[i] * (mix(plain, cut, uBeamOn[i]) * max(-d.y, 0.0));
    // Round the lit pool the silt carries the shaft's light on (roomSiltSpread01 of it at the pool's rim, dying away
    // over roomSiltSpreadM): a glow in the water round where the beam lands, and between its streaks.
    float off = beamOff(lit, uBeamFrom[i], uBeamAlong[i], uBeamFaceAt[i], uBeamFaceOut[i], uBeamSideA[i], uBeamSideB[i], uBeamHalf[i], uBeamCone[i]);
    light += uConeLight[i] * (uDeepSun * uBeamOn[i] * uSpread.x * (1.0 - cut) * exp(-off * uSpread.y) * max(-d.y, 0.0));
  }
  // What the water gives back of it: water that stands under a roof holds silt, and the silt's own colour
  // (roomSiltColour, apart from the swamp's dark water) is the share of the light on it that comes back, spread as a
  // matte surface spreads it (the share of a half sphere: one over pi), less where the bed shows through. The eye
  // sees down through that silt as far as roomSightOverM (uSee.y) lets it (the eye over the water has a sight of its
  // own; roomSightM is the sight of the eye under the water's top, which ./air.ts reads), and the water lays its hue on the bed once
  // for each roomSeeIntoM of the way (uSee.x): a room's water is clear amber, with its floor seen through it.
  float kept = (through.r + through.g + through.b) / 3.0;
  vec3 shown = refl * fres + uDeep * light * (0.3183098862 * (1.0 - fres) * (1.0 - kept));
  // Foam mirrors nothing and hides the water under it: a matte pale skin, lit as the top is lit.
  if (uRun.w > 0.5) shown = mix(shown, uFoamTone * onTop * 0.3183098862, foam);
  gl_FragColor = vec4(shown, 1.0);
${lamp ? wakeLampLines.light('gl_FragColor.rgb') : ''}}
`;

/** The hue the water lays on what is seen through it: the water's own dark colour over its largest share. */
export function poolHue(deep: readonly number[]): [number, number, number] {
  return waterHue(deep);
}

/** The share of what lies under the water that comes through to an eye straight over it, red, green and blue: the shader's own sum at a square look. */
export function poolThrough(water: LookNumbers['water'], depthM: number): [number, number, number] {
  const hue = poolHue(water.deepColour);
  const fade = Math.exp(-depthM / water.roomSightOverM);
  return [hue[0] ** (depthM / water.roomSeeIntoM) * fade, hue[1] ** (depthM / water.roomSeeIntoM) * fade, hue[2] ** (depthM / water.roomSeeIntoM) * fade];
}

/** The light that falls on a room's water: the shafts' cones and the daylight the room throws back, as the inside's rig has them at the sample. */
/** What the surfaces know of how deep an eye sees into water: by it a thing under a water line loses its light on its own. */
export interface UnderPass { uLookSee: { value: number } }

/**
 * What lays the room's mist on a mirror of its water (./air.ts, `onMirror`): handed the mirror as it was drawn, the
 * target the sheets will read, and the turn of the world at the water's line.
 */
export type MirrorMist = (mirror: THREE.WebGLRenderTarget, into: THREE.WebGLRenderTarget, turned: THREE.Matrix4) => void;

export interface PoolLights { cones: readonly THREE.SpotLight[]; soft: THREE.HemisphereLight }

/** A shaft's light as the rig has it at a sample: where it starts, its way, and its light (nothing where its group is not drawn). */
export interface ConeFact { at: Triple; to: Triple; light: Triple }
/** A lit pool of a room's water: its middle at the water's top, and the light it throws up. */
export interface ThrownPool { at: Triple; light: Triple }

/** The rig's shafts at this sample, in plain numbers. */
export function coneFactsOf(lights: PoolLights): ConeFact[] {
  const at = new THREE.Vector3();
  const to = new THREE.Vector3();
  return lights.cones.map((cone) => {
    cone.getWorldPosition(at);
    cone.target.getWorldPosition(to).sub(at).normalize();
    const on = cone.visible ? cone.intensity : 0;
    return { at: [at.x, at.y, at.z], to: [to.x, to.y, to.z], light: [cone.color.r * on, cone.color.g * on, cone.color.b * on] };
  });
}

/**
 * The lit pools of a room's water (`water.roomThrow01`): each shaft whose middle line comes down on the water's top
 * within the room's ground plan makes one, at that point, and the pool throws the share of the shaft's light up. A
 * shaft that starts under the water's top, runs up or along, lands outside the room or has no light makes none.
 * At most `most` pools, in the shafts' own order. The light goes down into the water and comes up out of it, and
 * takes the water's colour on the way: the three shares of `tint` (`water.roomThrowTint`); left out, the shaft's own.
 */
export function thrownPoolsOf(cones: readonly ConeFact[], room: WetRoom, share01: number, most: number, tint: readonly [number, number, number] = [1, 1, 1]): ThrownPool[] {
  const pools: ThrownPool[] = [];
  const { min, max } = room.bounds;
  for (const cone of cones) {
    if (pools.length >= most) break;
    if (!(cone.to[1] < 0) || !(cone.at[1] > room.waterY)) continue;
    if (!(cone.light[0] + cone.light[1] + cone.light[2] > 0)) continue;
    const way = (cone.at[1] - room.waterY) / -cone.to[1];
    const x = cone.at[0] + cone.to[0] * way;
    const z = cone.at[2] + cone.to[2] * way;
    if (x < min[0] || x > max[0] || z < min[2] || z > max[2]) continue;
    pools.push({ at: [x, room.waterY, z], light: [cone.light[0] * share01 * tint[0], cone.light[1] * share01 * tint[1], cone.light[2] * share01 * tint[2]] });
  }
  return pools;
}

/**
 * The lines of a room's water with the rings of the swamp's water laid in (outside.ts, `ringLines`; the lead's ruling
 * LR-12 of Dec 14, 2026, point 6): the clock, the slots and the ring's numbers before the sheets' own `uFade`, and
 * the loop of the rings after the wakes' loop, before the top's own small ripples, so that a ring tilts the same
 * slope the wakes tilt and the mirror moves with it. Each piece is laid before a line that stands once in the
 * lines; a line that is gone or doubled is an error, never a guess. A slot of noughts adds nothing to the slope.
 */
export function poolRingLines(lines: string, rings: number): string {
  const before = (text: string, line: string, piece: string): string => {
    if (text.split(line).length !== 2) throw new Error(`pool: the rings find the line "${line.trim()}" ${text.split(line).length - 1} times in the lines of a room's water, not once`);
    return text.replace(line, () => piece + line);
  };
  const out = before(lines, 'uniform vec2 uFade;\n', ringLines.pars(rings));
  return before(out, '  // The top\'s own small ripples: two swells that cross and bend each other, by the look file\'s length and beat,\n', ringLines.sum(rings));
}

/**
 * How far a place lies from sheets of water, in the ground plan, in metres (their triangles, nine numbers each):
 * nought on a sheet, else the way to the nearest edge of one. With no sheet nothing is near: infinity.
 */
export function sheetGapM(sheet: ArrayLike<number>, x: number, z: number): number {
  let least = Infinity;
  for (let i = 0; i + 8 < sheet.length; i += 9) {
    const t = [[sheet[i], sheet[i + 2]], [sheet[i + 3], sheet[i + 5]], [sheet[i + 6], sheet[i + 8]]];
    const sides = t.map(([ax, az], k) => (t[(k + 1) % 3][0] - ax) * (z - az) - (t[(k + 1) % 3][1] - az) * (x - ax));
    const flat = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) === 0;
    if (!flat && (sides.every((n) => n >= 0) || sides.every((n) => n <= 0))) return 0;
    t.forEach(([ax, az], k) => {
      const [dx, dz] = [t[(k + 1) % 3][0] - ax, t[(k + 1) % 3][1] - az];
      const along = dx === 0 && dz === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      least = Math.min(least, Math.hypot(x - ax - along * dx, z - az - along * dz));
    });
  }
  return least;
}

/** The water of a room, drawn for one sample of the inside. */
export class RoomWater {
  /** The two sheets, in the order they are drawn: what comes through, then what the surface adds. */
  readonly sheets = new THREE.Group();
  readonly under: THREE.ShaderMaterial;
  readonly over: THREE.ShaderMaterial;
  /** The water's top as an eye under it sees it: one sheet that lets nothing through and hides what stands over it. */
  readonly below: THREE.ShaderMaterial;
  readonly lid: THREE.Mesh;
  private readonly clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  private readonly turned = new THREE.Matrix4();
  private mirror: THREE.WebGLRenderTarget | null = null;
  /** The mirror of water that has risen, which takes the room's mist (`begin`, `mist`): one that keeps how far each place lies, and the one the sheets read. */
  private deep: THREE.WebGLRenderTarget | null = null;
  private misted: THREE.WebGLRenderTarget | null = null;
  private key = '';
  private parts: ReadonlySet<string> = new Set();
  private count = 0;
  /** The carried light's own light at this tick (red, green, blue, with its strength), and whether its shine on a wake is shown. */
  private lampLight: [number, number, number] = [0, 0, 0];
  private lampShown = true;

  /** How many cones the sheets can take: one at least, since a list in a shader cannot be empty. */
  private readonly cones: number;
  /** How many wakes the sheets can take: the look file's own count for the water, one at least. */
  private readonly wakes: number;
  /** How many rings the sheets can take: the look file's own count for the water, one at least. */
  private readonly rings: number;
  /** The rings last handed in and their time (`setRings`): placed anew when the room's sheets change (`set`). */
  private ringList: readonly Ring[] = [];
  private ringSeconds = 0;

  /**
   * `shafts` are the room lights' own shafts, in the order of the cones that `begin` is handed (./inside.ts keeps
   * the two lists alike): with them a shaft's light lies on the water by its own cut; a cone past the list keeps
   * its round outline.
   */
  constructor(private readonly look: LookNumbers, private readonly roundSides: number, cones: number, shafts: readonly Shaft[] = []) {
    const w = look.water;
    this.cones = Math.max(1, cones);
    const beams: readonly Beam[] = shafts.map((shaft) => beamOf(shaft, look.inside.shaftSoft01));
    const each = <T>(of: (b: Beam) => T, empty: () => T): T[] => Array.from({ length: this.cones }, (_, i) => (beams[i] ? of(beams[i]) : empty()));
    const three = (t: readonly number[]): THREE.Vector3 => new THREE.Vector3(t[0], t[1], t[2]);
    const none = (): THREE.Vector3 => new THREE.Vector3();
    this.wakes = Math.max(1, w.wakeMax);
    const half = (w.wakeHalfAngleDeg * Math.PI) / 180;
    const four = () => Array.from({ length: this.cones }, () => new THREE.Vector4());
    const hue = poolHue(w.deepColour);
    const shared = {
      tMirror: { value: null as THREE.Texture | null }, uResolution: { value: new THREE.Vector2(1, 1) },
      uDeep: { value: new THREE.Vector3(w.roomSiltColour[0], w.roomSiltColour[1], w.roomSiltColour[2]) }, uHue: { value: new THREE.Vector3(hue[0], hue[1], hue[2]) },
      uFresnel: { value: new THREE.Vector2(w.fresnelFloor01, w.fresnelPower) }, uBend: { value: new THREE.Vector2(w.rippleBend, w.bendFadePerM) },
      // The slope of a swell, its turn for each metre (the longest of the file's ripples), its speed (the slowest), and the time.
      uRipple: { value: new THREE.Vector4(w.rippleSlope, (2 * Math.PI) / w.rippleLengthM[1], w.rippleSpeedMps[0], 0) },
      // The wakes, by the same numbers as the swamp's water has them: each wake's place and heading, its run (the
      // arms' length, the strength); the opening's tangent, the crests' slope, the opening's cosine and sine; the
      // crests' width and the half width of their band; where a crest too fine for the picture goes out.
      uWakes: { value: Array.from({ length: this.wakes }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uWakeRun: { value: Array.from({ length: this.wakes }, () => new THREE.Vector2(0, 0)) },
      uWake: { value: new THREE.Vector4(Math.tan(half), w.wakeSlope, Math.cos(half), Math.sin(half)) },
      uWakeCrest: { value: new THREE.Vector2(w.wakeCrestWidthM, (w.wakeCrests * w.wakeCrestWidthM) / 2) },
      uFade: { value: new THREE.Vector2(...w.rippleFade) },
      // Under the surface: the length of water that lays its hue on a thing once, the length of sight in it, the
      // depth of the bed, and the square of the sine of the window's edge.
      uSee: { value: new THREE.Vector4(1 / w.roomSeeIntoM, 1 / w.roomSightOverM, 0, 1 - w.underWindowCos * w.underWindowCos) },
      // The room's light at the sample: each cone's place and the cosine of its outer angle, its way and the cosine
      // of its inner angle, its light; and the daylight the room throws back from above.
      uConeAt: { value: four() }, uConeTo: { value: four() }, uConeLight: { value: Array.from({ length: this.cones }, () => new THREE.Vector3()) },
      uSoft: { value: new THREE.Vector3() }, uDeepSun: { value: w.roomSiltSun01 }, uDeepSoft: { value: w.roomSiltSoft01 }, uSpread: { value: new THREE.Vector2(w.roomSiltSpread01, 1 / w.roomSiltSpreadM) },
      // Each shaft as the air's card takes it (./air.ts, the pass's own lists): where its light starts and its way,
      // the face of its opening, its cone, its gaps; whether the cone has a shaft at all; the soft rim of an opening's edge.
      uBeamFrom: { value: each((b) => three(b.from), none) }, uBeamAlong: { value: each((b) => three(b.along), none) },
      uBeamFaceAt: { value: each((b) => (b.face ? three(b.face.at) : none()), none) }, uBeamFaceOut: { value: each((b) => (b.face ? three(b.face.out) : none()), none) },
      uBeamSideA: { value: each((b) => (b.face ? three(b.face.sideA) : none()), none) }, uBeamSideB: { value: each((b) => (b.face ? three(b.face.sideB) : none()), none) },
      uBeamHalf: { value: each((b) => new THREE.Vector2(b.face ? b.face.half[0] : -1, b.face ? b.face.half[1] : b.throughM), () => new THREE.Vector2(-1, -1)) },
      uBeamCone: { value: each((b) => new THREE.Vector2(b.cone[0], b.cone[1]), () => new THREE.Vector2(0, 1)) },
      uBeamSplit: { value: each((b) => splitOf(b), () => new THREE.Vector4(0, 0, 0, 0)) }, uBeamGap: { value: each((b) => gapOf(b), () => new THREE.Vector4(0, 1, 0, 1)) },
      uBeamSecond: { value: each((b) => secondOf(b), () => new THREE.Vector2(0, 1)) },
      uBeamOn: { value: Array.from({ length: this.cones }, (_, i) => (beams[i] ? 1 : 0)) }, uBeamSoftM: { value: look.inside.shaftEdgeSoftM },
      // From under the surface: the cosine of the window's edge and its softness, the share of the light above
      // that shows in the window, the share of the murk the surface mirrors; and the murk's own light.
      uUnder: { value: new THREE.Vector4(w.underWindowCos, w.underWindowSoft, w.underWindowLight, w.underMirror01) }, uMurk: { value: new THREE.Vector3() },
      // The top's own small ripples for an eye under it: their slope, one turn over their length and over their beat, and how far the long swells push them about.
      uLid: { value: new THREE.Vector4(w.underRippleSlope, 2 * Math.PI / w.underRippleEveryM, 2 * Math.PI * w.underRippleTurnsPerS, 2 * Math.PI * w.underRippleWanderTurns) },
      // The slope of those small ripples for an eye over the water.
      uTop: { value: new THREE.Vector2(w.roomRippleSlope, w.roomRippleShiftM) },
      // The second pattern of those ripples: one over its length's multiple, the cosine and sine of its turn, its share.
      uTop2: { value: new THREE.Vector4(1 / w.roomRippleSecond[0], Math.cos(2 * Math.PI * w.roomRippleSecond[1]), Math.sin(2 * Math.PI * w.roomRippleSecond[1]), w.roomRippleSecond[2]) },
      // Water that has risen in a room: all at nothing until `wear` says the room's water is such water.
      uRun: { value: new THREE.Vector4(0, 0, 0, 0) }, uFoam: { value: new THREE.Vector4(0, 1, 1, 1) }, uFoamTone: { value: new THREE.Vector3() },
      uFoamAt: { value: new THREE.Vector4(1, 0, 1, 0) }, uFoamFoot: { value: new THREE.Vector2(1, 0) }, uSides: { value: new THREE.Vector4() },
      uFeet: { value: Array.from({ length: FEET_MOST }, () => new THREE.Vector4(0, 0, 0, 0)) },
    };
    // The carried light on a wake: its three uniforms stand only where the look file holds the keys (wakeLampOn of
    // outside.ts); the flame's place, light, reach and least distance are handed in tick by tick (setLantern).
    if (wakeLampOn(w)) Object.assign(shared, { uWakeLampAt: { value: new THREE.Vector3() }, uWakeLampColor: { value: new THREE.Vector3() }, uWakeLamp: { value: new THREE.Vector4(...wakeLampNumbers(w, look.lantern.reachM, look.inside.lanternLeastM)) } });
    const sheet = (adds: boolean): THREE.ShaderMaterial => new THREE.ShaderMaterial({
      vertexShader: POOL_VERT, fragmentShader: poolFrag(this.cones, this.wakes, wakeLampOn(w)), fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: adds,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      // What comes through: what stands there times the share. What the surface adds: laid on top of that.
      blendSrc: adds ? THREE.OneFactor : THREE.ZeroFactor, blendDst: adds ? THREE.OneFactor : THREE.SrcColorFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: { ...shared, uAdds: { value: adds ? 1 : 0 } },
    });
    this.under = sheet(false);
    this.over = sheet(true);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
    [this.under, this.over].forEach((material, i) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      // Before every other thing that lets light through, and in this order: a web or a flame over the water is laid over it.
      mesh.renderOrder = i - 2;
      this.sheets.add(mesh);
    });
    this.sheets.name = 'the water of a room';
    this.below = new THREE.ShaderMaterial({ vertexShader: POOL_VERT, fragmentShader: poolFrag(this.cones, this.wakes, wakeLampOn(w)), fog: false, side: THREE.DoubleSide, uniforms: { ...shared, uAdds: { value: 2 } } });
    this.lid = new THREE.Mesh(geometry, this.below);
    this.lid.frustumCulled = false;
    this.lid.name = 'the top of a room\'s water, from under it';
    // The rings, by the same numbers as the swamp's water has them (outside.ts, `ringLines`, `ringNumbers`): the
    // clock they run by, each ring's place, birth and strength, and the ring's speed, crest, band, life and slope.
    // The three sheets read the same slots; every slot is noughts, and adds nothing, until `setRings` fills it.
    this.rings = Math.max(1, w.ringMax);
    const ringed = { uTime: { value: 0 }, uRings: { value: Array.from({ length: this.rings }, () => new THREE.Vector4(0, 0, 0, 0)) }, uRing: { value: new THREE.Vector4(...ringNumbers(w).ring) }, uRingSlope: { value: new THREE.Vector2(...ringNumbers(w).slope) } };
    for (const material of [this.under, this.over, this.below]) {
      material.fragmentShader = poolRingLines(material.fragmentShader, this.rings);
      Object.assign(material.uniforms, ringed);
    }
  }

  /**
   * Says what water the room's water is at this picture: water that has risen in the room (risenOf) wears the look
   * file's block `water.risen` (the silt's colour and its shares of the light, how far the eye sees into it, the
   * slope of its small ripples, its run and its foam, with the foam round each of `feet`); every other water, and
   * risen water where the file has no such block, wears the numbers every room's water has, and none of the block.
   * True where the block is worn. An eye under the water's top sees its ripples run with it, and no more of the block.
   */
  wear(risen: boolean, room: WetRoom | null = null, feet: readonly Foot[] = []): boolean {
    const w = this.look.water;
    const r = risen && room !== null ? w.risen : null;
    const u = this.over.uniforms;
    const silt = r ? r.siltColour : w.roomSiltColour;
    (u.uDeep.value as THREE.Vector3).set(silt[0], silt[1], silt[2]);
    const see = u.uSee.value as THREE.Vector4;
    see.x = 1 / (r ? r.seeIntoM : w.roomSeeIntoM);
    see.y = 1 / (r ? r.sightOverM : w.roomSightOverM);
    u.uDeepSun.value = r ? r.siltSun01 : w.roomSiltSun01;
    u.uDeepSoft.value = r ? r.siltSoft01 : w.roomSiltSoft01;
    (u.uTop.value as THREE.Vector2).x = r ? r.rippleSlope : w.roomRippleSlope;
    const at = u.uFeet.value as THREE.Vector4[];
    if (r && room) {
      (u.uRun.value as THREE.Vector4).set(r.runTo[0], r.runTo[1], r.runMps, 1);
      (u.uFoam.value as THREE.Vector4).set(r.foamCover01, 1 / r.foamPatchM, r.foamStretch, r.foamSoft01);
      (u.uFoamTone.value as THREE.Vector3).set(r.foamColour[0], r.foamColour[1], r.foamColour[2]);
      (u.uFoamAt.value as THREE.Vector4).set(1 / r.foamSideM, r.foamSide01, 1 / r.foamDeepM, 0);
      (u.uFoamFoot.value as THREE.Vector2).set(1 / r.foamFootM, r.foamFoot01);
      (u.uSides.value as THREE.Vector4).set(room.bounds.min[0], room.bounds.max[0], room.bounds.min[2], room.bounds.max[2]);
      at.forEach((foot, i) => (feet[i] ? foot.set(feet[i].x, feet[i].z, feet[i].halfM, 1) : foot.set(0, 0, 0, 0)));
    } else {
      (u.uRun.value as THREE.Vector4).set(0, 0, 0, 0);
      at.forEach((foot) => foot.set(0, 0, 0, 0));
    }
    return r !== null;
  }

  /**
   * Hands the wakes of the water at this tick, as the swamp's water takes them: of the marks handed in the first
   * `water.wakeMax`, the strongest first. A mark that stands still or has no strength draws nothing.
   */
  setWakes(wakes: readonly Wake[]): void {
    const at = this.over.uniforms.uWakes.value as THREE.Vector4[];
    const run = this.over.uniforms.uWakeRun.value as THREE.Vector2[];
    wakeSlots(wakes, at.length, this.look.water.wakeLifeSeconds).forEach((slot, i) => {
      at[i].set(...slot.at);
      run[i].set(...slot.run);
    });
  }

  /**
   * Hands the rings of the water at a time of the drawing, as the swamp's water takes them (outside.ts,
   * `ringSlots`): of those that have started by `seconds` the newest `water.ringMax`; the sheets' clock for the
   * rings is set to that time. With none handed in every slot is noughts and the water lies as it lay.
   * Of the rings handed in this room's water draws its own alone, those begun on it (`placeRings`).
   */
  setRings(rings: readonly Ring[], seconds: number): void {
    this.ringList = [...rings];
    this.ringSeconds = seconds;
    this.placeRings();
  }

  /**
   * Fills the slots from the rings last handed in. A ring belongs to the water it began on (the lead's rulings
   * LR-15 of Dec 14, 2026, point 2, and LR-21, point 7): it is this room's where it began on the room's sheets in
   * the ground plan, no farther from them than `water.mirrorKeepUnderM`, the look's own measure of "at the water",
   * which here rounds a place at a sheet's edge. Those alone are placed, the newest first, as the swamp's water
   * places its own; the slots left over stay noughts and go to no other ring, so a ring begun on the swamp's water,
   * on another room's, or on a water of this room that is parted from these sheets by a wall or by dry floor, is
   * never drawn here. Sheets joined to one water are one water (`roomSheetsOf`): a ring begun on any of them is
   * drawn on all. Water that has risen over a ring's place is the same water, risen: the ring is drawn on it, and
   * it has no rule of its own. Before a room's sheets are taken there is no water to begin on and nothing is
   * drawn: the rings are placed as the swamp's water places them.
   * Open, and for the eye: whether a ring shows a jump at the moment the risen water takes its place over.
   */
  private placeRings(): void {
    const u = this.over.uniforms;
    const at = u.uRings.value as THREE.Vector4[];
    const sheet = (this.lid.geometry.getAttribute('position')?.array ?? []) as ArrayLike<number>;
    const nearM = this.look.water.mirrorKeepUnderM;
    const own = sheet.length < 9 ? this.ringList : this.ringList.filter((ring) => sheetGapM(sheet, ring.x, ring.z) <= nearM);
    ringSlots(own, at.length, this.ringSeconds).forEach((slot, i) => at[i].set(...slot));
    u.uTime.value = this.ringSeconds;
  }

  /**
   * Says where the carried light is at this tick and what it gives (the light the drawer of models is handed for it:
   * ./index.ts, carriedLightOf), or that nobody carries one (null): a wake near the flame takes its shine by the look
   * file's share (`water.wakeLampShine01`). A look without the keys holds no place for it, and nothing changes.
   */
  setLantern(light: { at: readonly number[]; colour: readonly number[]; strength: number; reachM: number; leastM?: number } | null): void {
    const u = this.over.uniforms;
    if (!u.uWakeLampAt) return;
    const on = light ? light.strength : 0;
    const colour = light ? light.colour : [0, 0, 0];
    this.lampLight = [colour[0] * on, colour[1] * on, colour[2] * on];
    this.showLantern(this.lampShown);
    if (!light) return;
    (u.uWakeLampAt.value as THREE.Vector3).set(light.at[0], light.at[1], light.at[2]);
    const numbers = u.uWakeLamp.value as THREE.Vector4;
    numbers.z = light.reachM;
    numbers.w = light.leastM !== undefined && light.leastM > 0 ? light.leastM : 0.001;
  }

  /** Shows the flame's shine on a wake, or leaves it out: the view of the light draws one group alone (./index.ts). */
  showLantern(shown: boolean): void {
    this.lampShown = shown;
    const u = this.over.uniforms;
    if (!u.uWakeLampColor) return;
    const by = shown ? 1 : 0;
    (u.uWakeLampColor.value as THREE.Vector3).set(this.lampLight[0] * by, this.lampLight[1] * by, this.lampLight[2] * by);
  }

  /** Takes the room's sheets from a tick's picture. True where the room has water to draw. */
  set(picture: WorldPicture, room: WetRoom): boolean {
    const key = JSON.stringify([room, picture.things.filter((thing) => (thing.is === 'standin' || thing.is === 'water') && thing.shape.kind === 'water')]);
    if (key !== this.key) {
      this.key = key;
      const { triangles, parts } = roomSheetsOf(picture, this.roundSides, room, this.look.water.mirrorKeepUnderM);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(triangles, 3));
      for (const child of [...this.sheets.children, this.lid]) {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry !== geometry) mesh.geometry.dispose();
        mesh.geometry = geometry;
      }
      this.parts = new Set(parts);
      this.count = triangles.length / 9;
      // Other sheets: which rings began on them is asked again (`placeRings`).
      this.placeRings();
    }
    return this.count > 0 && this.parts.size > 0;
  }

  /**
   * Draws the room's mirror and lays the water's sheets into the group for one sample; hands back what puts the
   * group as it was. The drawer's own sheets of the room's water are hidden for the sample. The group is turned
   * over at the water's line for the mirror alone, its lights with it, and stands as it stood when this returns.
   * For the picture itself the surfaces lose no light of their own under the water's line (`pass`): the first
   * sheet lays the water's hue and its loss on what stands under it, and the loss is not to be taken twice.
   *
   * Water that has risen in the room (`mist` is handed in for it, and for no other water): the picture takes the
   * room's mist as its last pass, after the sheets have read the mirror, so the mirror takes the mist here, before
   * them. It is drawn into a mirror of its own that keeps how far each place lies, `mist` lays the air on it into
   * a second, and the sheets read that one. Every other water's mirror is drawn by the lines it was drawn by.
   */
  begin(ctx: SampleContext, group: THREE.Object3D, room: WetRoom, lights: PoolLights, pass: UnderPass, turned: { value: number } = { value: 0 }, mist: MirrorMist | null = null): () => void {
    const r = ctx.frame.renderer;
    const w = this.look.water;
    const hidden = this.hide(group);
    const mw = Math.max(8, Math.round(ctx.width * w.mirrorScale01));
    const mh = Math.max(8, Math.round(ctx.height * w.mirrorScale01));
    const half = {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
      generateMipmaps: false, stencilBuffer: false, colorSpace: THREE.NoColorSpace,
    } as const;
    if (mist && (!this.deep || !this.misted || this.deep.width !== mw || this.deep.height !== mh)) {
      this.deep?.depthTexture?.dispose();
      this.deep?.dispose();
      this.misted?.dispose();
      this.deep = new THREE.WebGLRenderTarget(mw, mh, { ...half, depthBuffer: true });
      this.deep.depthTexture = new THREE.DepthTexture(mw, mh, THREE.UnsignedIntType);
      this.misted = new THREE.WebGLRenderTarget(mw, mh, { ...half, depthBuffer: false });
    }
    if (!mist && (!this.mirror || this.mirror.width !== mw || this.mirror.height !== mh)) {
      this.mirror?.dispose();
      this.mirror = new THREE.WebGLRenderTarget(mw, mh, {
        type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
        generateMipmaps: false, depthBuffer: true, stencilBuffer: false, colorSpace: THREE.NoColorSpace,
      });
    }
    const mirror = (mist ? this.deep : this.mirror) as THREE.WebGLRenderTarget;
    // The mirror keeps what stands over the water, and a little under it, so no gap opens at a waterline.
    this.clip.constant = room.waterY + w.mirrorKeepUnderM;
    this.turned.makeScale(1, -1, 1).setPosition(0, 2 * room.waterY, 0);
    const was = group.matrix.clone();
    const auto = group.matrixAutoUpdate;
    const planes = r.clippingPlanes;
    group.matrixAutoUpdate = false;
    group.matrix.premultiply(this.turned);
    group.updateMatrixWorld(true);
    try {
      // The surfaces are told that the world is drawn turned over at the water (the light the water throws up goes by the point's own place).
      turned.value = 1;
      r.clippingPlanes = [this.clip];
      r.setRenderTarget(mirror);
      r.setClearColor(0x000000, 1);
      r.clear();
      r.render(group, ctx.camera);
    } catch (e) {
      // A draw that breaks leaves the drawer's sheets shown, as they were.
      for (const o of hidden) o.visible = true;
      throw e;
    } finally {
      turned.value = 0;
      r.clippingPlanes = planes;
      group.matrix.copy(was);
      group.matrixAutoUpdate = auto;
      group.updateMatrixWorld(true);
    }
    const u = this.over.uniforms;
    if (mist && this.misted) {
      // Risen water alone: the room's mist on the mirror, before the sheets that read it are drawn.
      try {
        mist(mirror, this.misted, this.turned);
      } catch (e) {
        for (const o of hidden) o.visible = true;
        throw e;
      }
      u.tMirror.value = this.misted.texture;
    } else {
      u.tMirror.value = mirror.texture;
    }
    (u.uResolution.value as THREE.Vector2).set(ctx.width, ctx.height);
    (u.uRipple.value as THREE.Vector4).w = ctx.time;
    (u.uSee.value as THREE.Vector4).z = room.bedY === null ? 0 : Math.max(0, room.waterY - room.bedY);
    this.lightOf(lights);
    group.add(this.sheets);
    const seen = pass.uLookSee.value;
    pass.uLookSee.value = Number.MAX_SAFE_INTEGER;
    return () => {
      pass.uLookSee.value = seen;
      group.remove(this.sheets);
      for (const o of hidden) o.visible = true;
    };
  }

  /**
   * Lays the water's top into the group for one sample of an eye under the surface, in place of the drawer's own
   * sheets of the room's water; hands back what puts the group as it was. No mirror is drawn: the sheet shows the
   * room above by the light that falls on its water, and the murk (`murk`: its light, red, green and blue) round it.
   */
  beginUnder(ctx: SampleContext, group: THREE.Object3D, lights: PoolLights, murk: readonly number[]): () => void {
    const hidden = this.hide(group);
    const u = this.below.uniforms;
    (u.uRipple.value as THREE.Vector4).w = ctx.time;
    (u.uMurk.value as THREE.Vector3).set(murk[0], murk[1], murk[2]);
    this.lightOf(lights);
    group.add(this.lid);
    return () => {
      group.remove(this.lid);
      for (const o of hidden) o.visible = true;
    };
  }

  /** Hides the drawer's own sheets of the room's water, stand-in and built (hidesRoomSheet); hands back what it hid. */
  private hide(group: THREE.Object3D): THREE.Object3D[] {
    const hidden: THREE.Object3D[] = [];
    group.traverse((o) => {
      if (hidesRoomSheet(o.userData, this.parts) && o.visible) {
        o.visible = false;
        hidden.push(o);
      }
    });
    return hidden;
  }

  /** Hands the sheets the room's light at the sample. */
  private lightOf(lights: PoolLights): void {
    const u = this.over.uniforms;
    // The light as the rig has it for this sample (a group shown alone has the others at nothing).
    const at = new THREE.Vector3();
    const to = new THREE.Vector3();
    for (let i = 0; i < this.cones; i += 1) {
      const cone = lights.cones[i];
      const on = cone !== undefined && cone.visible ? cone.intensity : 0;
      if (cone !== undefined) {
        cone.getWorldPosition(at);
        cone.target.getWorldPosition(to).sub(at).normalize();
        (u.uConeAt.value as THREE.Vector4[])[i].set(at.x, at.y, at.z, Math.cos(cone.angle));
        (u.uConeTo.value as THREE.Vector4[])[i].set(to.x, to.y, to.z, Math.cos(cone.angle * (1 - cone.penumbra)));
      }
      (u.uConeLight.value as THREE.Vector3[])[i].set(cone ? cone.color.r * on : 0, cone ? cone.color.g * on : 0, cone ? cone.color.b * on : 0);
    }
    const soft = lights.soft.visible ? lights.soft.intensity : 0;
    (u.uSoft.value as THREE.Vector3).set(lights.soft.color.r * soft, lights.soft.color.g * soft, lights.soft.color.b * soft);
  }

  /** The plain tone of water: made at the first sheet that wears it. */
  private plain: THREE.MeshStandardMaterial | null = null;

  /**
   * Lays a plain tone of water, for one sample under a roof, on every sheet of water of the picture that the
   * room's water does not hold, a stand-in sheet and a built one alike; hands back what puts them as they were.
   * Such a sheet has no surface of the look's: the foot of a flight of steps where the water stands under the
   * room's own, the water of a passage seen from a dry room, a room's water seen through a door from the next room.
   * It stood there in a stand-in's grey, or as built in the drawer's own unlit pale shape. Here it wears the one
   * colour that water under a roof gives back of the light on it (`water.roomSiltColour`), matte as a stand-in is
   * (`standIn.roughness01`), and takes the room's light as all else in the room does: no mirror, no ripple, no bed
   * seen through it. `holds` says whether the room's water is drawn in this sample: where it is, the sheets of its
   * parts are left alone (they are hidden, and the room's own sheets lie in their place). A first pass, to be seen
   * as water and no more.
   */
  wearPlain(group: THREE.Object3D, picture: WorldPicture, holds: boolean): () => void {
    const sheets = new Set<string>();
    for (const thing of picture.things) {
      if ((thing.is === 'standin' || thing.is === 'water') && thing.shape.kind === 'water') sheets.add(`${thing.part}\u0000${thing.piece ?? ''}`);
    }
    const were: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      const data = o.userData as { part?: unknown; piece?: unknown };
      if (mesh.isMesh !== true || typeof data.part !== 'string') return;
      if (!sheets.has(`${data.part}\u0000${typeof data.piece === 'string' ? data.piece : ''}`) || (holds && this.parts.has(data.part))) return;
      if (this.plain === null) {
        const [r, g, b] = this.look.water.roomSiltColour;
        this.plain = new THREE.MeshStandardMaterial({ roughness: this.look.standIn.roughness01, metalness: 0, side: THREE.DoubleSide });
        this.plain.color.setRGB(r, g, b, THREE.LinearSRGBColorSpace);
      }
      were.push([mesh, mesh.material]);
      mesh.material = this.plain;
    });
    return () => {
      for (const [mesh, material] of were) mesh.material = material;
    };
  }
}
