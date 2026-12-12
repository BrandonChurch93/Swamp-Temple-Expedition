// The look of the outside (kit/04-LOOK.md, 3. The light; kit/03-METHOD.md, Fog and sun shafts, Water):
// the low sun and the sky's soft light on what stands in the world, the black water with its mirror, and
// the fog with the sun's shafts. The shafts are not baked: they are the sun's light in the drifting fog,
// cut by whatever stands between the sun and the air, read from the sun's one shadow map.
//
// Every number here comes from the look file (src/world/look.ts) or from the facts the maker is handed
// (the seed, the sun's direction and the water's height of world/layout.json). Nothing glows by itself.
//
// A frame is a pure function of the picture it was handed, the time and the sample: a frame drawn alone
// is the same frame drawn in a run.
import * as THREE from 'three';
import { standInsOf, type Pose, type StandIn } from '../core/draw.ts';
import { Random } from '../core/random.ts';
import { passMaterial, type DrawableScene, type FrameRenderer, type GradeNumbers, type SampleContext } from '../core/renderer.ts';
import { trianglesOf, type WorldPicture } from '../core/standins.ts';
import { marchStepsOf } from './look.ts';
import { airOfTheRun } from './over-air.ts';
import type { LookNumbers, Triple } from './look.ts';
import { cutCards, cutOfSample } from './maps.ts';
import { leafMeanCover } from './afloat.ts';
import { shoreMap, type ShoreFoot } from './shore.ts';
import { cornersOf, sheetOf as waterSheetOf, type WaterFacts } from './water-drawn.ts';
import { COAT_ATTRIBUTE, FIELD_ATTRIBUTE, THIN_ATTRIBUTE, TINT_ATTRIBUTE, TONE_ATTRIBUTE, coatOf, grainFrom, lampThroughOf, leastDecayOf, glowUniforms, surfaceMaterial, thrownUniforms, wornName } from './surfaces.ts';
import type { Glow, RoomSoft, SidePlace, SoftPlace, Thrown } from './surfaces.ts';

/** What the look of the outside is made from, beside the look's numbers. */
export interface OutsideFacts {
  seed: number;
  look: LookNumbers;
  /** The names of the groups this look draws, as look.lightGroups of the config has them. */
  groups: { sun: string; sky: string; lantern: string };
  /** The direction to the sun (world/layout.json, sun). */
  directionToSun: Triple;
  /** The height of the water's surface, in metres. */
  waterY: number;
  /** The box the sun's shadow map covers: everything that can cut the sun's light for the view. */
  covers: { min: Triple; max: Triple };
  /** The count of sides of a round stand-in (engine.standInRoundSidesCount). */
  roundSides: number;
  /** The box that every area of world/layout.json fills: the far trunks stand beyond it. Left out, none stand. */
  around?: { min: Triple; max: Triple };
  /** The exposure of the area the view stands in (exposure.byArea of the look file). */
  exposure: number;
  /** What stands in the water and never moves (./shore.ts, shoreFeet): the duckweed gathers at its feet. Left out, it gathers nowhere. */
  shore?: readonly ShoreFoot[];
  /** The places where less of the soft light from all round reaches a thing (./surfaces.ts, softPlacesOf). Left out, it is whole everywhere. */
  soft?: readonly SoftPlace[];
  /** The rooms that throw back their daylight by a number of their own (./surfaces.ts, roomSoftOf). Left out, none does. */
  rooms?: readonly RoomSoft[];
  /** The places where the sun's light comes round to a thing from the side (./surfaces.ts, sidePlacesOf). Left out, it does nowhere. */
  side?: readonly SidePlace[];
}

/**
 * A wake on the water at a tick: where the thing that moves parts the water, the way it heads there in plan
 * (x and z, any length), how fast it goes, and how strong (1 = afloat, less as it lies deeper).
 */
export interface Wake {
  x: number;
  z: number;
  heading: readonly [number, number];
  speedMps: number;
  strong01: number;
}

/** One wake as the water's shader takes it: the place and the heading (x, z, heading x, heading z), and its run (the arms' length in metres, the strength). */
export interface WakeSlot {
  at: readonly [number, number, number, number];
  run: readonly [number, number];
}

/**
 * The wakes the water draws of those handed in: the first `max`, the strongest first (then by place, so that the
 * order never rests on the order of the list), each with its heading made one long and its arms as long as the
 * way the thing comes in `lifeSeconds`. A mark that stands still or has no strength draws nothing; an empty slot
 * is all noughts.
 */
export function wakeSlots(wakes: readonly Wake[], max: number, lifeSeconds: number): WakeSlot[] {
  const drawn = wakes.filter((wake) => wake.speedMps > 0 && wake.strong01 > 0 && Math.hypot(wake.heading[0], wake.heading[1]) > 0)
    .sort((a, b) => b.strong01 - a.strong01 || a.x - b.x || a.z - b.z);
  return Array.from({ length: max }, (_, i): WakeSlot => {
    const wake = drawn[i];
    if (!wake) return { at: [0, 0, 0, 0], run: [0, 0] };
    const length = Math.hypot(wake.heading[0], wake.heading[1]);
    return { at: [wake.x, wake.z, wake.heading[0] / length, wake.heading[1] / length], run: [wake.speedMps * lifeSeconds, Math.min(1, wake.strong01)] };
  });
}

/**
 * The share, 0 to 1, of the bright bank low at the horizon that a wake's crests show at a place on the water, in
 * plain numbers for the tests: the shader (`waterFrag`, Wakes) mixes the water's colour toward the sky's colour at
 * the horizon by this share. It lies on the crests' faces alone (where the slope's cosine is over nought), in the
 * same band, the same fade and the same arms as the slope, times the look file's `water.wakeGlint01`.
 */
export function wakeGlintAt(x: number, z: number, slot: WakeSlot, w: { wakeHalfAngleDeg: number; wakeCrestWidthM: number; wakeCrests: number; wakeGlint01: number }): number {
  const [armM, strong] = slot.run;
  if (armM <= 0 || strong <= 0) return 0;
  const off = [x - slot.at[0], z - slot.at[1]];
  const behind = -(off[0] * slot.at[2] + off[1] * slot.at[3]);
  if (behind <= 0) return 0;
  const aside = [-slot.at[3], slot.at[2]];
  const side = off[0] * aside[0] + off[1] * aside[1] < 0 ? -1 : 1;
  const half = (w.wakeHalfAngleDeg * Math.PI) / 180;
  const out = [side * aside[0] * Math.cos(half) + slot.at[2] * Math.sin(half), side * aside[1] * Math.cos(half) + slot.at[3] * Math.sin(half)];
  const u = off[0] * out[0] + off[1] * out[1];
  const bandM = (w.wakeCrests * w.wakeCrestWidthM) / 2;
  const rise = Math.min(1, Math.max(0, behind / w.wakeCrestWidthM));
  return Math.min(1, w.wakeGlint01 * strong * Math.exp(-(u * u) / (bandM * bandM)) * Math.exp(-behind / armM) * rise * rise * (3 - 2 * rise) * Math.max(Math.cos((2 * Math.PI * u) / w.wakeCrestWidthM), 0));
}

/**
 * How high a wake's crests stand at a place on the water, from -1 to 1 times the strength, in plain numbers for
 * the tests: the shader (`waterFrag`, Wakes) lays the slope of this height across the arm (its cosine is this
 * sine's slope), with the same band, the same fade and the same arms. Nought before the mark; behind it two arms
 * open at the half angle, the crests side by side across each arm, fading with the way behind.
 */
export function wakeCrestAt(x: number, z: number, slot: WakeSlot, w: { wakeHalfAngleDeg: number; wakeCrestWidthM: number; wakeCrests: number }): number {
  const [armM, strong] = slot.run;
  if (armM <= 0 || strong <= 0) return 0;
  const off = [x - slot.at[0], z - slot.at[1]];
  const behind = -(off[0] * slot.at[2] + off[1] * slot.at[3]);
  if (behind <= 0) return 0;
  const aside = [-slot.at[3], slot.at[2]];
  const side = off[0] * aside[0] + off[1] * aside[1] < 0 ? -1 : 1;
  const half = (w.wakeHalfAngleDeg * Math.PI) / 180;
  const out = [side * aside[0] * Math.cos(half) + slot.at[2] * Math.sin(half), side * aside[1] * Math.cos(half) + slot.at[3] * Math.sin(half)];
  const u = off[0] * out[0] + off[1] * out[1];
  const bandM = (w.wakeCrests * w.wakeCrestWidthM) / 2;
  const rise = Math.min(1, Math.max(0, behind / w.wakeCrestWidthM));
  return strong * Math.exp(-(u * u) / (bandM * bandM)) * Math.exp(-behind / armM) * rise * rise * (3 - 2 * rise) * Math.sin((2 * Math.PI * u) / w.wakeCrestWidthM);
}

/** A ring on the water: where it started, when (in seconds of the clock), and how strong (1 = a thrown stone). */
export interface Ring {
  x: number;
  z: number;
  bornSeconds: number;
  strength: number;
}

/** A camera of a judged view, as world/layout.json gives it. */
export interface ViewCamera {
  p: Triple;
  lookAt: Triple;
  /** The height of the view in degrees. */
  heightDegrees: number;
}

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(mat3(modelMatrix) * position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const SKY_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uHorizon;
uniform vec3 uZenith;
uniform float uZenithAt;
uniform vec3 uGlow[3];
uniform vec4 uCrown;
uniform vec4 uCrownFar;
uniform vec3 uCrownColour;
varying vec3 vDir;
float skyLump(float cell, float count) {
  return fract(sin(mod(cell, count) * 12.9898 + count) * 43758.5453);
}
// How high the crowns stand at one place round the horizon: lumps between the lowest and the highest top.
float skyCrownTop(float turn, float count, float top, float low) {
  float at = turn * count;
  float i = floor(at);
  float f = fract(at);
  f = f * f * (3.0 - 2.0 * f);
  float broad = mix(skyLump(i, count), skyLump(i + 1.0, count), f);
  float at2 = turn * count * 2.0;
  float i2 = floor(at2);
  float f2 = fract(at2);
  f2 = f2 * f2 * (3.0 - 2.0 * f2);
  float fine = mix(skyLump(i2, count * 2.0), skyLump(i2 + 1.0, count * 2.0), f2);
  return top * (low + (1.0 - low) * (broad * 2.0 + fine) / 3.0);
}
void main() {
  vec3 d = normalize(vDir);
  vec3 c = mix(uHorizon, uZenith, smoothstep(0.0, uZenithAt, abs(d.y)));
  float s = max(dot(d, uSunDir), 0.0);
  for (int i = 0; i < 3; i++) c += uSunColor * (uGlow[i].x * pow(s, uGlow[i].y));
  if (uCrown.x > 0.0) {
    // The trees beyond the wall, in the haze: a farther row, paler, behind a nearer one.
    float turn = atan(d.z, d.x) / 6.283185307179586 + 0.5;
    float farTop = skyCrownTop(turn + 0.5 / uCrown.w, uCrown.w, uCrownFar.x, uCrown.y);
    c = mix(c, mix(uCrownColour, c, uCrownFar.y), 1.0 - smoothstep(farTop - uCrown.z, farTop + uCrown.z, d.y));
    float top = skyCrownTop(turn, uCrown.w, uCrown.x, uCrown.y);
    c = mix(c, uCrownColour, 1.0 - smoothstep(top - uCrown.z, top + uCrown.z, d.y));
  }
  gl_FragColor = vec4(c, 1.0);
}
`;

/** The crowns of the trees that stand beyond a wall, as a sky's dome shows them in its haze (a row's `crowns`). */
export interface SkyCrowns { topUp01: number; lowShare01: number; softUp01: number; perTurn: number; colour: Triple; farUp01: number; farPale01: number }

/**
 * How much of the sky the nearer row of crowns covers at one rise of the eye's way (0 along the ground, 1 straight up), where
 * the row's top stands at `top01` of its highest: 1 under the top, 0 over it, eased over the row's soft edge. The
 * dome's shader does the same sum.
 */
export function crownCoverAt(up01: number, top01: number, crowns: SkyCrowns): number {
  const top = crowns.topUp01 * (crowns.lowShare01 + (1 - crowns.lowShare01) * top01);
  const t = Math.min(1, Math.max(0, (up01 - (top - crowns.softUp01)) / (2 * crowns.softUp01)));
  return 1 - t * t * (3 - 2 * t);
}

/**
 * The sky's dome: the upper half of a sphere, seen from within, in the colours and the sun's glow the numbers give.
 * The outside has one from the water's line up; a room of the inside that stands open to the sky has its own
 * (`inside.openSkyByArea` of the look file), with the same sun, and may show the crowns of the trees beyond its wall
 * (the row's `crowns`).
 */
export function skyDomeOf(seen: { horizonColour: Triple; zenithColour: Triple; zenithAtUp01: number; strength: number; sunGlow: readonly number[]; domeRadiusM: number; domeSides: number; crowns?: SkyCrowns }, toSun: Triple, sunColour: Triple): THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  const material = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(toSun[0], toSun[1], toSun[2]).normalize() }, uSunColor: { value: new THREE.Vector3(sunColour[0], sunColour[1], sunColour[2]) },
      uHorizon: { value: new THREE.Vector3(seen.horizonColour[0], seen.horizonColour[1], seen.horizonColour[2]).multiplyScalar(seen.strength) },
      uZenith: { value: new THREE.Vector3(seen.zenithColour[0], seen.zenithColour[1], seen.zenithColour[2]).multiplyScalar(seen.strength) }, uZenithAt: { value: seen.zenithAtUp01 },
      uGlow: { value: [0, 1, 2].map((i) => new THREE.Vector3(seen.sunGlow[2 * i], seen.sunGlow[2 * i + 1], 0)) },
      // The crowns beyond the wall: none where the sky's numbers name none (the first number 0).
      uCrown: { value: seen.crowns ? new THREE.Vector4(seen.crowns.topUp01, seen.crowns.lowShare01, seen.crowns.softUp01, seen.crowns.perTurn) : new THREE.Vector4(0, 0, 0, 0) },
      uCrownFar: { value: seen.crowns ? new THREE.Vector4(seen.crowns.farUp01, seen.crowns.farPale01, 0, 0) : new THREE.Vector4(0, 0, 0, 0) },
      uCrownColour: { value: seen.crowns ? new THREE.Vector3(seen.crowns.colour[0], seen.crowns.colour[1], seen.crowns.colour[2]).multiplyScalar(seen.strength) : new THREE.Vector3(0, 0, 0) },
    },
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(seen.domeRadiusM, seen.domeSides, seen.domeSides / 2, 0, 2 * Math.PI, 0, Math.PI / 2), material);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  return dome;
}

/** The most sides in plan a water of the outside that stands higher than the open water may have (its sheets). */
export const UPPER_SIDES = 2;

const WATER_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;
// The carried light on a wake (`water.wakeLampShine01`, `water.wakeLampSharp` of the look file): the flank of a crest
// that leans toward the flame sends a share of the flame's light to the eye. The lean is the wakes' own tilt toward
// the flame over the steepest tilt a wake has (so the swamp's ripples and a ring take none of it), the light falls
// with the flame's distance as a point light's does (its reach, and its least distance where it has one), and the
// lines are laid only where the look file holds the keys with a share over 0: a look without them draws the water
// letter for letter as before. The room's water lays the same three pieces (./pool.ts).
const WAKE_LAMP_PARS = /* glsl */ `uniform vec3 uWakeLampAt;
uniform vec3 uWakeLampColor;
uniform vec4 uWakeLamp;
`;
const WAKE_LAMP_SUM = /* glsl */ `    gw += out2 * (run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));
`;
const wakeLampLight = (into: string) => /* glsl */ `  {
    vec3 toLamp = uWakeLampAt - vWorld;
    float lampD2 = max(dot(toLamp, toLamp), 0.000001);
    float lampCut = clamp(1.0 - (lampD2 * lampD2) / (uWakeLamp.z * uWakeLamp.z * uWakeLamp.z * uWakeLamp.z), 0.0, 1.0);
    float lampFall = lampCut * lampCut / max(lampD2, uWakeLamp.w * uWakeLamp.w);
    float lean = clamp(dot(-gw, toLamp.xz / max(length(toLamp.xz), 0.0001)), 0.0, 1.0);
    ${into} += uWakeLampColor * (uWakeLamp.x * pow(lean, uWakeLamp.y) * lampFall);
  }
`;
const WAKE_LAMP = wakeLampLight('col');

/**
 * The pieces the waters lay for the carried light on a wake: its uniforms, the start of its sum before the loop of
 * the wakes, its line in that loop, and its light, added to the colour the water names (`light`).
 */
export const wakeLampLines: { pars: string; start: string; sum: string; light: (into: string) => string } = { pars: WAKE_LAMP_PARS, start: '  vec2 gw = vec2(0.0);\n', sum: WAKE_LAMP_SUM, light: wakeLampLight };

/**
 * The share of a point light's light that stands at a distance, as the waters' lines count it for the carried light
 * on a wake: one over the distance squared (the least distance in the distance's place nearer than that), cut off
 * smoothly at the reach. The surfaces are lit by the same fall (three.js's own for a point light, with the drawer's
 * least distance).
 */
export function wakeLampFall(distanceM: number, reachM: number, leastM: number): number {
  const d2 = Math.max(distanceM * distanceM, 0.000001);
  const cut = Math.min(Math.max(1 - (d2 * d2) / reachM ** 4, 0), 1);
  return (cut * cut) / Math.max(d2, leastM * leastM);
}

/** Whether the waters lay the carried light on a wake: the look file holds the keys and the share is over 0. */
export const wakeLampOn = (water: { wakeLampShine01?: number }): boolean => (water.wakeLampShine01 ?? 0) > 0;

/**
 * The numbers of the carried light on a wake as the waters take them: the share, the sharpness, the flame's reach
 * and its least distance in metres (a point nearer than that is lit as if it stood that far; a hair where the flame has none).
 */
export function wakeLampNumbers(water: { wakeLampShine01?: number; wakeLampSharp?: number }, reachM: number, leastM: number): [number, number, number, number] {
  return [water.wakeLampShine01 ?? 0, water.wakeLampSharp ?? 1, reachM, leastM > 0 ? leastM : 0.001];
}

const waterFrag = (waves: number, rings: number, wakes: number) => /* glsl */ `
precision highp sampler3D;
precision highp sampler2DShadow;
uniform sampler2D tMirror;
uniform sampler3D tNoise;
uniform sampler2DShadow tShadow;
uniform mat4 uShadowMatrix;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uDeep;
uniform float uDeepSun;
uniform vec3 uWeed;
uniform vec2 uFresnel;
uniform vec2 uFade;
uniform vec4 uCalm;
uniform vec2 uBend;
uniform vec4 uWeedShape;
uniform vec4 uWeedSpeck;
uniform vec2 uWeedSlant;
uniform vec4 uWeedFleck;
uniform sampler2D tShore;
uniform vec4 uShore;
uniform float uShoreGain;
uniform float uShadowBias;
uniform vec4 uWaves[${waves}];
uniform vec4 uRings[${rings}];
uniform vec4 uRing;
uniform vec2 uRingSlope;
uniform vec4 uWakes[${wakes}];
uniform vec2 uWakeRun[${wakes}];
uniform vec4 uWake;
uniform vec2 uWakeCrest;
uniform vec4 uWakeGlint;
uniform vec4 uUnder;
uniform vec3 uMurk;
uniform vec4 uScum;
uniform vec4 uScumShape;
uniform vec4 uLeaf;
uniform vec4 uLeafSize;
uniform vec3 uLeafDrift;
uniform vec3 uLeafColor;
uniform int uLeafSeed;
uniform float uPart;
uniform vec4 uUpper[${UPPER_SIDES}];
uniform vec2 uUpperY;
varying vec3 vWorld;
// Three whole numbers from three, for the leaves' places: the same steps as leafHash of ./afloat.ts, bit for bit.
uvec3 leafHash(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
void main() {
  vec3 toEye = cameraPosition - vWorld;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  // Ripples: a sum of slow waves, each a direction, a length and a speed from the seed.
  vec2 g = vec2(0.0);
  vec2 dx = dFdx(vWorld.xz);
  vec2 dy = dFdy(vWorld.xz);
  for (int i = 0; i < ${waves}; i++) {
    vec4 w = uWaves[i];
    float ph = dot(vWorld.xz, w.xy) + uTime * w.z;
    // A wave finer than the picture can hold goes out smoothly, so far water lies calm.
    float turn = abs(dot(dx, w.xy)) + abs(dot(dy, w.xy));
    g += w.xy * (w.w * cos(ph) * (1.0 - smoothstep(uFade.x, uFade.y, turn)));
  }
  float calm = texture(tNoise, vec3(vWorld.xz * uCalm.x, 0.31) + vec3(uTime * uCalm.y, 0.0, 0.0)).r;
  g *= uCalm.z + uCalm.w * calm;
  // The parting (./afloat.ts, partOpen): how far the water lies open here, where a ring or a wake has passed.
  float open = 0.0;
  // Rings: from each place where something met the water a band of crests runs outward and fades.
  for (int i = 0; i < ${rings}; i++) {
    vec4 ring = uRings[i];
    float age = uTime - ring.z;
    if (ring.w <= 0.0 || age < 0.0) continue;
    vec2 off = vWorld.xz - ring.xy;
    float d = max(length(off), 0.0001);
    float u = d - uRing.x * age;
    // Inside the round the ring has run over, what rides the water is pushed aside; it closes again as the ring dies.
    open = max(open, uPart * min(ring.w, 1.0) * exp(-age / uRing.w) * (1.0 - smoothstep(-uRing.z, uRing.z, u)));
    float band = exp(-(u * u) / (uRing.z * uRing.z)) * exp(-age / uRing.w) / (1.0 + d);
    float fine = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * 6.2831853 / uRing.y;
    g += (off / d) * (uRingSlope.x * ring.w * band * cos(6.2831853 * u / uRing.y) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));
  }
  // Wakes: behind each thing that moves through the water two arms of crests open as a V and fade with the way
  // it has come. The mark gives the place, the heading, the speed and the strength; the water draws the rest.
  float glint = 0.0;
  for (int i = 0; i < ${wakes}; i++) {
    vec4 wake = uWakes[i];
    vec2 run = uWakeRun[i];
    if (run.x <= 0.0 || run.y <= 0.0) continue;
    vec2 off = vWorld.xz - wake.xy;
    float behind = -dot(off, wake.zw);
    if (behind <= 0.0) continue;
    vec2 aside = vec2(-wake.w, wake.z);
    float side = dot(off, aside) < 0.0 ? -1.0 : 1.0;
    // Out from the arm, square to it: the arm lies where the way aside is the way behind times the opening's tangent.
    vec2 out2 = side * aside * uWake.z + wake.zw * uWake.w;
    float u = dot(off, out2);
    // Inside the V behind the thing that moves, what rides the water is pushed aside; it closes again with the way it has come.
    open = max(open, uPart * run.y * exp(-behind / run.x) * (1.0 - smoothstep(-uWakeCrest.y, uWakeCrest.y, u)) * smoothstep(0.0, uWakeCrest.x, behind));
    // The crests lie side by side across the arm, uWakeCrest.x apart, over a band uWakeCrest.y to either side.
    float band = exp(-(u * u) / (uWakeCrest.y * uWakeCrest.y)) * exp(-behind / run.x) * smoothstep(0.0, uWakeCrest.x, behind);
    float fine = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * 6.2831853 / uWakeCrest.x;
    g += out2 * (uWake.y * run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));
    // The face of each crest that leans away from the arm is steep enough to mirror the bright bank low at the
    // horizon, whatever dark thing the flat water mirrors there: the share of it the look file gives.
    glint += uWakeGlint.w * run.y * band * max(cos(6.2831853 * u / uWakeCrest.x), 0.0) * (1.0 - smoothstep(uFade.x, uFade.y, fine));
  }
  glint = min(glint, 1.0);
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float cosV = max(dot(n, V), 0.0);
  float fres = uFresnel.x + (1.0 - uFresnel.x) * pow(1.0 - cosV, uFresnel.y);
  vec2 uv = gl_FragCoord.xy / uResolution + n.xz * (uBend.x / (1.0 + dist * uBend.y));
  vec3 refl = texture(tMirror, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
  vec4 sc = uShadowMatrix * vec4(vWorld, 1.0);
  float lit = 1.0;
  if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) lit = texture(tShadow, vec3(sc.xy, sc.z - uShadowBias));
  vec3 light = uSkyColor + uSunColor * lit * max(uSunDir.y, 0.0);
  if (!gl_FrontFacing) {
    // Seen from under the surface: a bright window straight overhead where the world above shows, and around
    // it the surface as a moving mirror of the murk.
    float up = max(-dot(n, V), 0.0);
    float window = smoothstep(uUnder.x - uUnder.y, uUnder.x + uUnder.y, up);
    gl_FragColor = vec4(mix(uMurk * uUnder.w, light * uUnder.z, window), 1.0);
    return;
  }
  // The black water: almost nothing comes back from under it. Of the sun's own light it gives back a share only
  // (the look file's): stained water swallows a beam, so a sunlit stretch stays dark, while the sky's light keeps
  // a shaded stretch seen steeply from going flat black.
  vec3 deepLit = uSkyColor + uSunColor * (lit * max(uSunDir.y, 0.0) * uDeepSun);
  vec3 col = uDeep * deepLit * (1.0 - fres) + refl * fres;
  col = mix(col, uWakeGlint.rgb, glint);
  // Scum (./afloat.ts, scumShare): a thin pale skin in patches, drawn to every waterline by the shore, open where
  // something has passed. It lies under the duckweed and hides the black water and its mirror by the look file's share.
  float shoreHere = texture(tShore, (vWorld.xz - uShore.xy) * uShore.zw).r;
  float scumAt = texture(tNoise, vec3(vWorld.xz * uScumShape.x, 0.41 + dot(vWorld.xz, uWeedSlant) * uScumShape.x)).r + uScumShape.w * shoreHere;
  float scum = smoothstep(uScumShape.y - uScumShape.z, uScumShape.y + uScumShape.z, scumAt) * uScum.a * (1.0 - open);
  col = mix(col, uScum.rgb * light, scum);
  // Duckweed in drifts, with loose specks near a drift.
  // Each field crosses the noise's cube on a slanted plane (the look file's slant): read flat, the cube came back
  // after one field's length and the drifts stood as a regular net of squares on the water.
  float a = texture(tNoise, vec3(vWorld.xz * uWeedShape.x, 0.77 + dot(vWorld.xz, uWeedSlant) * uWeedShape.x)).r;
  float b = texture(tNoise, vec3(vWorld.xz * uWeedShape.y, 0.13 + dot(vWorld.xz, uWeedSlant) * uWeedShape.y)).r;
  float at = a * (1.0 - uWeedShape.z) + b * uWeedShape.z;
  // The shore draws the weed: it gathers at the feet of what stands in the water and along the deck (./shore.ts, weedWithShore).
  at += uShoreGain * texture(tShore, (vWorld.xz - uShore.xy) * uShore.zw).r;
  // The duckweed lies as small separate flecks: a few where a drift is thin, a mat with dark gaps where it is thick,
  // none where there is no drift. The drift moves the edge a fleck must pass (the look file's two edges).
  float drift = smoothstep(uWeedShape.w - uWeedSpeck.x, uWeedShape.w + uWeedSpeck.x, at);
  float speck = texture(tNoise, vec3(vWorld.xz * uWeedSpeck.y, 0.5 + dot(vWorld.xz, uWeedSlant) * uWeedSpeck.y)).r;
  float edge = uWeedFleck.x + (uWeedFleck.y - uWeedFleck.x) * drift;
  float fleck = smoothstep(edge - uWeedFleck.z, edge + uWeedFleck.z, speck);
  // Flecks finer than the picture can hold go over into the share a drift covers, so far duckweed lies calm.
  float flecks = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * uWeedSpeck.y * uWeedFleck.w;
  float weed = mix(fleck, drift * uWeedSpeck.z, smoothstep(uFade.x, uFade.y, flecks));
  // The duckweed parts where something has passed.
  weed *= 1.0 - open;
  vec3 weedCol = uWeed * (0.75 + 0.5 * b) * light;
  col = mix(col, weedCol + refl * uWeedSpeck.w, weed);
  // Floating leaves (./afloat.ts, leafCover): one at the most in a cell, placed by the seed and the cell, thick where
  // the shore gathers them, each on its own small round with the time. The four nearest cells are asked.
  float leaves = 0.0;
  float leafShade = 1.0;
  float pixelM = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * 0.5;
  ivec2 leafBase = ivec2(floor(vWorld.xz * uLeaf.x - 0.5));
  for (int j = 0; j < 2; j++) {
    for (int i = 0; i < 2; i++) {
      ivec2 cell = leafBase + ivec2(i, j);
      vec3 r0 = vec3(leafHash(uvec3(uint(cell.x), uint(cell.y), uint(uLeafSeed))) >> 8u) / 16777216.0;
      vec2 home = (vec2(cell) + r0.xy) * uLeaf.y;
      if (r0.z >= uLeaf.z + uLeaf.w * texture(tShore, (home - uShore.xy) * uShore.zw).r) continue;
      vec3 r1 = vec3(leafHash(uvec3(uint(cell.x), uint(cell.y), uint(uLeafSeed + 1))) >> 8u) / 16777216.0;
      vec3 r2 = vec3(leafHash(uvec3(uint(cell.x), uint(cell.y), uint(uLeafSeed + 2))) >> 8u) / 16777216.0;
      float swing = 6.2831853 * r1.y + uTime * uLeafDrift.y;
      vec2 leafOff = vWorld.xz - home - uLeafDrift.x * vec2(cos(swing), sin(swing));
      vec2 along = vec2(cos(6.2831853 * r1.x), sin(6.2831853 * r1.x));
      float halfLength = 0.5 * uLeafSize.x * (1.0 - uLeafSize.z * r1.z);
      float s = dot(leafOff, along) / halfLength;
      // A leaf's outline: widest at the middle, a point at either end.
      float t = abs(dot(leafOff, vec2(-along.y, along.x))) - halfLength * uLeafSize.y * (1.0 - s * s);
      float one = 1.0 - smoothstep(-pixelM, pixelM, t);
      if (one > leaves) { leaves = one; leafShade = 1.0 - uLeafSize.w * r2.x; }
    }
  }
  // Leaves finer than the picture can hold go over into the share of the water they cover, so far water lies calm.
  float leafFine = smoothstep(uFade.x, uFade.y, 2.0 * pixelM / (uLeafSize.x * uLeafSize.y));
  leaves = mix(leaves, uLeafDrift.z, leafFine) * (1.0 - open);
  col = mix(col, uLeafColor * mix(leafShade, 1.0 - 0.5 * uLeafSize.w, leafFine) * light, leaves);
  // What stands in the water shows through where the surface mirrors least: the drawer blends by this share.
  gl_FragColor = vec4(col, 1.0 - (1.0 - fres) * (1.0 - weed) * (1.0 - glint) * (1.0 - scum) * (1.0 - leaves));
  // Under a water of the outside that stands higher (uUpper: its sides in plan; uUpperY: its height, and how deep the
  // eye sees into water): where the sight comes down through that water's surface, this sheet lies in the dark under it.
  // Where no such water stands, uUpperY.x lies under every sheet and no line here is taken.
  if (vWorld.y < uUpperY.x - 0.001 && cameraPosition.y > uUpperY.x) {
    vec3 down = vWorld - cameraPosition;
    vec2 through = cameraPosition.xz + down.xz * ((uUpperY.x - cameraPosition.y) / down.y);
    for (int i = 0; i < ${UPPER_SIDES}; i++) {
      if (through.x > uUpper[i].x && through.y > uUpper[i].y && through.x < uUpper[i].z && through.y < uUpper[i].w) gl_FragColor = vec4(gl_FragColor.rgb * exp(-2.0 * (uUpperY.x - vWorld.y) / uUpperY.y), 1.0);
    }
  }
}
`;

export const fogFrag = (steps: number) => /* glsl */ `
precision highp float;
precision highp sampler3D;
precision highp sampler2DShadow;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform float uAir;
uniform sampler2DShadow tShadow;
uniform sampler3D tNoise;
uniform mat4 uShadowMatrix;
uniform mat4 uInvViewProj;
uniform vec3 uCamPos;
uniform vec2 uResolution;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbient;
uniform float uDensity;
uniform float uFalloff;
uniform float uHigh;
uniform float uWaterY;
uniform float uTime;
uniform float uDither;
uniform float uMaxDist;
uniform float uShadowBias;
uniform vec3 uNoiseScale;
uniform vec3 uDrift;
uniform vec2 uNoise;
uniform vec4 uPhase;
uniform vec3 uNear;
uniform vec3 uLampPos;
uniform vec3 uLampColor;
uniform vec2 uLamp;
uniform vec4 uMurk;
uniform float uWeight;
uniform float uEncode;
out vec4 outColor;
// The \`light\` view is written as it is, with no grade after it: there the light is put on the screen's own
// curve here, so that a still of it reads like any other still and is measured like one.
vec3 shown(vec3 c) {
  if (uEncode < 0.5) return c;
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
const int STEPS = ${steps};
float phaseHG(float c, float g) {
  float d = 1.0 + g * g - 2.0 * g * c;
  return (1.0 - g * g) / (12.566371 * d * sqrt(d));
}
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec3 col = texelFetch(tColor, px, 0).rgb;
  if (uAir < 0.5) {
    // A line of the words that float, drawn alone: it stands over the air (airOfTheRun, ./over-air.ts).
    outColor = vec4(shown(col) * uWeight, uWeight);
    return;
  }
  float depth = texelFetch(tDepth, px, 0).r;
  vec2 ndc = gl_FragCoord.xy / uResolution * 2.0 - 1.0;
  vec4 wp = uInvViewProj * vec4(ndc, depth * 2.0 - 1.0, 1.0);
  vec3 ray = wp.xyz / wp.w - uCamPos;
  float dist = length(ray);
  vec3 dir = ray / dist;
  if (uCamPos.y < uWaterY) {
    // The eye is under the surface: green murk lit from above, and sight that fades with the length of the way.
    float keep = exp(-dist / uMurk.w);
    // The light comes from above: the murk is brighter where the eye looks up through less water, darker where it looks down into more.
    float seen = min(dist, uMurk.w);
    float fromAbove = exp(-max(uWaterY - (uCamPos.y + dir.y * seen), 0.0) / uMurk.w);
    outColor = vec4(shown(col * keep + uMurk.rgb * fromAbove * (1.0 - keep)) * uWeight, uWeight);
    return;
  }
  dist = min(dist, uMaxDist);
  // One fixed value a pixel from whole-number arithmetic, with no order in it across the picture,
  // so what is left of the march's steps reads as fine grain and never as stripes.
  uint hx = uint(px.x) * 1664525u + uint(px.y) * 1013904223u + 374761393u;
  hx ^= hx >> 15; hx *= 2246822519u; hx ^= hx >> 13; hx *= 3266489917u; hx ^= hx >> 16;
  float jitter = fract(float(hx >> 8) / 16777216.0 + uDither);
  float stepLen = dist / float(STEPS);
  float cosS = dot(dir, uSunDir);
  // How much of the sun's light the fog turns toward the eye: a narrow forward share, a wide one, and the rest to all sides alike.
  float phase = uPhase.y * phaseHG(cosS, uPhase.x) + uPhase.w * phaseHG(cosS, uPhase.z) + (1.0 - uPhase.y - uPhase.w) * 0.0795775;
  float T = 1.0;
  vec3 L = vec3(0.0);
  for (int i = 0; i < STEPS; i++) {
    float t = (float(i) + jitter) * stepLen;
    vec3 p = uCamPos + dir * t;
    float h = max(p.y - uWaterY, 0.0);
    float n = texture(tNoise, p * uNoiseScale + uDrift * uTime).r;
    // The air is clearer round the eye and takes its whole fog farther off: what stands near keeps its darks,
    // and what stands far sinks into the haze (airNearTheEye below is the same line).
    float nearAir = uNear.z + (1.0 - uNear.z) * smoothstep(uNear.x, uNear.y, t);
    float dens = uDensity * ((1.0 - uHigh) * exp(-h / uFalloff) + uHigh) * (uNoise.x + uNoise.y * n) * nearAir;
    vec4 sc = uShadowMatrix * vec4(p, 1.0);
    float lit = 1.0;
    if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) lit = texture(tShadow, vec3(sc.xy, sc.z - uShadowBias));
    vec3 S = uSunColor * (phase * lit) + uAmbient;
    float a = exp(-dens * stepLen);
    L += T * S * (1.0 - a);
    T *= a;
  }
  // The carried light in the fog near it: the sum along the way of what a small flame sends to all sides alike,
  // worked out whole, so the glow has no grain of the march in it.
  vec3 toLamp = uLampPos - uCamPos;
  float along = dot(toLamp, dir);
  float aside = sqrt(max(dot(toLamp, toLamp) - along * along, 0.0) + uLamp.x * uLamp.x);
  float far = min(dist, along + uLamp.y);
  float nearT = max(0.0, along - uLamp.y);
  float lampDens = uDensity * ((1.0 - uHigh) * exp(-max(uLampPos.y - uWaterY, 0.0) / uFalloff) + uHigh);
  L += uLampColor * (0.0795775 * lampDens * max(atan((far - along) / aside) - atan((nearT - along) / aside), 0.0) / aside);
  outColor = vec4(shown(col * T + L) * uWeight, uWeight);
}
`;

/**
 * How much of the fog's own density stands at a distance from the eye: the share of the look file up to `nearClearM`,
 * the whole of it from `nearFullM` on, eased between. The fog's pass reads the same three numbers (fogNear).
 */
export function airNearTheEye(distanceM: number, fog: LookNumbers['fog']): number {
  const [clearM, fullM, share] = fogNear(fog);
  const x = Math.min(1, Math.max(0, (distanceM - clearM) / (fullM - clearM)));
  return share + (1 - share) * x * x * (3 - 2 * x);
}

/** What the fog's pass is handed for it: where the clear air ends, where the whole fog begins, the share at the eye. */
export function fogNear(fog: LookNumbers['fog']): Triple {
  return [fog.nearClearM, fog.nearFullM, fog.nearShare01];
}

/** The cube of drifting noise that the fog and the water read: from the seed alone, and it repeats without a seam. */
export function noiseCube(seed: number, side: number, shares: Triple, contrast: readonly [number, number]): Uint8Array {
  const s = new Random(seed).stream('world.look.noise');
  const lattice = (g: number): Float32Array => {
    const a = new Float32Array(g * g * g);
    for (let i = 0; i < a.length; i += 1) a[i] = s.next();
    return a;
  };
  const ease = (v: number) => v * v * (3 - 2 * v);
  const sample = (a: Float32Array, g: number, x: number, y: number, z: number): number => {
    const x0 = Math.floor(x) % g;
    const y0 = Math.floor(y) % g;
    const z0 = Math.floor(z) % g;
    const x1 = (x0 + 1) % g;
    const y1 = (y0 + 1) % g;
    const z1 = (z0 + 1) % g;
    const tx = ease(x - Math.floor(x));
    const ty = ease(y - Math.floor(y));
    const tz = ease(z - Math.floor(z));
    const at = (i: number, j: number, k: number) => a[(k * g + j) * g + i];
    const c00 = at(x0, y0, z0) * (1 - tx) + at(x1, y0, z0) * tx;
    const c10 = at(x0, y1, z0) * (1 - tx) + at(x1, y1, z0) * tx;
    const c01 = at(x0, y0, z1) * (1 - tx) + at(x1, y0, z1) * tx;
    const c11 = at(x0, y1, z1) * (1 - tx) + at(x1, y1, z1) * tx;
    return (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz;
  };
  // Three sizes of puff, each half the one before: the largest has an eighth of the cube's side to a puff.
  const sizes = shares.map((_, i) => side / (8 >> i));
  const lattices = sizes.map((g) => lattice(g));
  const data = new Uint8Array(side * side * side);
  for (let z = 0; z < side; z += 1) {
    for (let y = 0; y < side; y += 1) {
      for (let x = 0; x < side; x += 1) {
        let v = 0;
        shares.forEach((share, i) => {
          const k = sizes[i] / side;
          v += share * sample(lattices[i], sizes[i], x * k, y * k, z * k);
        });
        data[(z * side + y) * side + x] = Math.round(255 * Math.min(1, Math.max(0, (v - contrast[0]) / (contrast[1] - contrast[0]))));
      }
    }
  }
  return data;
}

function noiseTexture(data: Uint8Array, side: number): THREE.Data3DTexture {
  const t = new THREE.Data3DTexture(data, side, side, side);
  t.format = THREE.RedFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/** The ripples of the open water: for each a direction times its turns a metre, its turning a second, and its height. */
export function ripples(seed: number, water: LookNumbers['water']): [number, number, number, number][] {
  const s = new Random(seed).stream('world.look.ripples');
  const [shortest, longest] = water.rippleLengthM;
  const [slowest, fastest] = water.rippleSpeedMps;
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < water.rippleCount; i += 1) {
    const share = water.rippleCount === 1 ? 0 : i / (water.rippleCount - 1);
    const turn = s.range(0, Math.PI * 2);
    const length = shortest * Math.pow(longest / shortest, share);
    const k = (Math.PI * 2) / length;
    const speed = slowest + (fastest - slowest) * s.next();
    out.push([Math.cos(turn) * k, Math.sin(turn) * k, k * speed * (i % 2 ? -1 : 1), water.rippleSlope / k]);
  }
  return out;
}

/** The fog's own colour where no shaft crosses it: the sky's share and the sun's light turned to all sides alike. */
export function fogBankColour(look: LookNumbers, groups: { sun: string; sky: string }): Triple {
  const sun = look.lightGroups[groups.sun];
  const sky = look.lightGroups[groups.sky];
  const all = 1 / (4 * Math.PI);
  const lit = fogSunLight(sun, look.fog);
  return [0, 1, 2].map((i) => sky.colour[i] * sky.strength * look.fog.skyScatter + lit[i] * all) as unknown as Triple;
}

/**
 * Where a field of the duckweed reads the noise's cube at a place on the water: across the cube by the field's
 * length, and up through it by the look file's slant, so that the field does not come back after its own length.
 * The water's shader reads the cube at the same place.
 */
export function weedCubePlace(x: number, z: number, lengthM: number, slot: number, slant: readonly [number, number]): Triple {
  return [x / lengthM, z / lengthM, slot + (x * slant[0] + z * slant[1]) / lengthM];
}

/**
 * How much of the water a fleck of duckweed covers at one place. `drift01` is how thick the drift is there and
 * `speck01` the fine noise; `fleck` is the look file's: the edge the noise must pass where there is no drift, the
 * edge in the thickest drift, and half the softness of a fleck's rim. A thin drift is a few separate flecks, a
 * thick one a mat with dark gaps. The water's shader has the same two lines.
 */
export function weedFleck(drift01: number, speck01: number, fleck: Triple): number {
  const edge = fleck[0] + (fleck[1] - fleck[0]) * drift01;
  const t = Math.min(1, Math.max(0, (speck01 - (edge - fleck[2])) / (2 * fleck[2])));
  return t * t * (3 - 2 * t);
}

/**
 * The sun's light as the fog gives it back: droplets turn every colour alike and the light goes from one to
 * the next many times, so the fog is paler than the low sun that lights it. The share of the look file takes the
 * sun's colour toward a grey of the same brightness; 0 is the sun's own colour. The fog's pass and the bank read this.
 */
export function fogSunLight(sun: { colour: Triple; strength: number }, fog: LookNumbers['fog']): Triple {
  const grey = LUMA[0] * sun.colour[0] + LUMA[1] * sun.colour[1] + LUMA[2] * sun.colour[2];
  return sun.colour.map((c) => (c + (grey - c) * fog.sunPale01) * sun.strength * fog.sunScatter) as unknown as Triple;
}

/** How bright each of red, green and blue reads to the eye, in linear light (Rec. 709): the colour space's own numbers, no number of the look. */
export const LUMA: Triple = [0.2126, 0.7152, 0.0722];

/**
 * What comes back from one direction of the surroundings, in linear light: the fog bank at eye height, brighter
 * on the sun's side, going over to the canopy above and to the black water below.
 */
export function surroundColour(direction: Triple, toSun: Triple, bank: Triple, s: LookNumbers['surround']): Triple {
  const length = Math.hypot(direction[0], direction[1], direction[2]) || 1;
  const up = direction[1] / length;
  const flat = Math.hypot(direction[0], direction[2]);
  const sunFlat = Math.hypot(toSun[0], toSun[2]);
  const toward = flat > 0 && sunFlat > 0 ? (direction[0] * toSun[0] + direction[2] * toSun[2]) / (flat * sunFlat) : 0;
  const side = 1 - s.awayShare01 * (1 - toward) / 2;
  const t = Math.min(Math.abs(up) / s.bankUp01, 1);
  const over = t * t * (3 - 2 * t);
  const end = up >= 0 ? s.aboveColour : s.belowColour;
  return [0, 1, 2].map((i) => bank[i] * side * (1 - over) + end[i] * over) as unknown as Triple;
}

/** The surroundings as one small picture of all directions (longitude across, latitude up), four half floats a pixel. */
export function surroundPicture(toSun: Triple, bank: Triple, s: LookNumbers['surround']): { width: number; height: number; data: Uint16Array } {
  const height = s.sidePx;
  const width = 2 * height;
  const data = new Uint16Array(width * height * 4);
  for (let j = 0; j < height; j++) {
    const lat = ((j + 0.5) / height - 0.5) * Math.PI;
    for (let i = 0; i < width; i++) {
      const lon = ((i + 0.5) / width - 0.5) * 2 * Math.PI;
      const c = surroundColour([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)], toSun, bank, s);
      const at = (j * width + i) * 4;
      for (let k = 0; k < 3; k++) data[at + k] = THREE.DataUtils.toHalfFloat(c[k]);
      data[at + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  return { width, height, data };
}

/** What the sun's shadow map must hold: the sides, the depth and the place of the sun's own camera over a box. */
export function sunFrame(directionToSun: Triple, covers: { min: Triple; max: Triple }, marginM: number, distanceM: number): {
  position: Triple; target: Triple; left: number; right: number; top: number; bottom: number; near: number; far: number;
} {
  const z = new THREE.Vector3(...directionToSun).normalize();
  const x = new THREE.Vector3(0, 1, 0).cross(z).normalize();
  const y = new THREE.Vector3().crossVectors(z, x);
  const centre = new THREE.Vector3((covers.min[0] + covers.max[0]) / 2, (covers.min[1] + covers.max[1]) / 2, (covers.min[2] + covers.max[2]) / 2);
  const half = new THREE.Vector3(covers.max[0] - covers.min[0], covers.max[1] - covers.min[1], covers.max[2] - covers.min[2]).length() / 2;
  const away = Math.max(distanceM, half + 2 * marginM);
  const position = centre.clone().addScaledVector(z, away);
  let left = Infinity;
  let right = -Infinity;
  let bottom = Infinity;
  let top = -Infinity;
  let near = Infinity;
  let far = -Infinity;
  const c = new THREE.Vector3();
  for (let i = 0; i < 8; i += 1) {
    c.set(i & 1 ? covers.max[0] : covers.min[0], i & 2 ? covers.max[1] : covers.min[1], i & 4 ? covers.max[2] : covers.min[2]).sub(position);
    left = Math.min(left, c.dot(x));
    right = Math.max(right, c.dot(x));
    bottom = Math.min(bottom, c.dot(y));
    top = Math.max(top, c.dot(y));
    near = Math.min(near, -c.dot(z));
    far = Math.max(far, -c.dot(z));
  }
  return {
    position: [position.x, position.y, position.z], target: [centre.x, centre.y, centre.z],
    left: left - marginM, right: right + marginM, top: top + marginM, bottom: bottom - marginM, near: Math.max(marginM, near - marginM), far: far + marginM,
  };
}

/** The triangles of the stand-ins of a picture in the world's own frame: what stands, and the sheets of water. */
export function standInTriangles(picture: WorldPicture, roundSides: number): { solid: Float32Array; water: Float32Array } {
  const solid: number[] = [];
  const water: number[] = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const place = (pose: Pose) => m.compose(new THREE.Vector3(...pose.p), new THREE.Quaternion(...pose.q), new THREE.Vector3(1, 1, 1));
  // A built sheet of water is laid as a stand-in sheet is: the open water takes it at the water's height, and at
  // another height it is drawn from its own triangles.
  for (const thing of picture.things) {
    if (thing.is !== 'standin' && thing.is !== 'water') continue;
    const own = trianglesOf(thing.shape, roundSides);
    const into = thing.shape.kind === 'water' ? water : solid;
    place(thing.pose);
    for (let i = 0; i < own.length; i += 3) {
      v.set(own[i], own[i + 1], own[i + 2]).applyMatrix4(m);
      into.push(v.x, v.y, v.z);
    }
  }
  return { solid: new Float32Array(solid), water: new Float32Array(water) };
}

/** The surface a stand-in wears in a picture: the name of its material, and how its grain runs (along its longest side, across it, or up). */
export interface Worn {
  name: string;
  grain: 'long' | 'across' | 'up';
}

/**
 * The stand-ins of a picture as the look draws them: the triangles in the world's own frame, the direction of
 * the grain at each corner, and the runs of triangles that wear one surface (null: the plain grey of a stand-in).
 */
export function standInSurfaces(picture: WorldPicture, roundSides: number, wornBy: (thing: StandIn) => Worn | null): {
  positions: Float32Array; grains: Float32Array; runs: { surface: string | null; start: number; count: number }[];
} {
  const positions: number[] = [];
  const grains: number[] = [];
  const runs: { surface: string | null; start: number; count: number }[] = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const g = new THREE.Vector3();
  const things = standInsOf(picture.things).filter((thing) => thing.shape.kind !== 'water').map((thing) => ({ thing, worn: wornBy(thing) }));
  const names = [...new Set(things.map((t) => t.worn?.name ?? null))].sort((a, b) => (a === null ? -1 : b === null ? 1 : a < b ? -1 : a > b ? 1 : 0));
  for (const name of names) {
    const start = positions.length / 3;
    for (const { thing, worn } of things) {
      if ((worn?.name ?? null) !== name) continue;
      const shape = thing.shape;
      const q = new THREE.Quaternion(...thing.pose.q);
      m.compose(new THREE.Vector3(...thing.pose.p), q, new THREE.Vector3(1, 1, 1));
      // The grain in the thing's own frame, then turned with the thing.
      g.set(0, 1, 0);
      if (worn && worn.grain !== 'up') {
        if (shape.kind === 'cylinder') g.set(shape.axis === 'x' ? 1 : 0, shape.axis === 'y' ? 1 : 0, shape.axis === 'z' ? 1 : 0);
        else if (shape.kind === 'box') {
          const [sx, sy, sz] = shape.size;
          if (worn.grain === 'across') g.set(sx <= sz ? 1 : 0, 0, sx <= sz ? 0 : 1);
          else g.set(sx >= sy && sx >= sz ? 1 : 0, sy > sx && sy >= sz ? 1 : 0, sz > sx && sz > sy ? 1 : 0);
        } else g.set(1, 0, 0);
      }
      g.applyQuaternion(q);
      const own = trianglesOf(shape, roundSides);
      for (let i = 0; i < own.length; i += 3) {
        v.set(own[i], own[i + 1], own[i + 2]).applyMatrix4(m);
        positions.push(v.x, v.y, v.z);
        grains.push(g.x, g.y, g.z);
      }
    }
    runs.push({ surface: name, start, count: positions.length / 3 - start });
  }
  return { positions: new Float32Array(positions), grains: new Float32Array(grains), runs };
}

/**
 * The far trunks of the outside: giant buttressed trunks beyond the box the areas fill, placed by the seed
 * alone, thicker near than far, never nearer to the box than `nearM`. The fog makes them the flat grey shapes
 * of the far swamp. Returns the middle of each at the water and its half-width, and the triangles of them all.
 */
export function farTrunks(seed: number, around: { min: Triple; max: Triple }, waterY: number, t: LookNumbers['farTrunks']): {
  trunks: { x: number; z: number; girthM: number }[]; positions: Float32Array;
} {
  // A small generator of numbers from the seed (mulberry32): the same seed, the same trunks.
  let state = (Math.floor(seed) ^ 0x7f4a7c15) >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let r = Math.imul(state ^ (state >>> 15), 1 | state);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const trunks: { x: number; z: number; girthM: number }[] = [];
  const positions: number[] = [];
  const spanX = around.max[0] - around.min[0] + 2 * t.farM;
  const spanZ = around.max[2] - around.min[2] + 2 * t.farM;
  const reach = t.farM - t.nearM;
  // Each try draws the same count of numbers, whether it is kept or not: a trunk more or less moves no other.
  for (let tries = 0; trunks.length < t.count && tries < t.count * FAR_TRUNK_TRIES && reach > 0; tries += 1) {
    const x = around.min[0] - t.farM + next() * spanX;
    const z = around.min[2] - t.farM + next() * spanZ;
    const keep = next();
    const girthM = t.girthM[0] + next() * (t.girthM[1] - t.girthM[0]);
    const turn = next() * Math.PI * 2;
    // The distance from the box the areas fill, on the ground.
    const away = Math.hypot(Math.max(around.min[0] - x, 0, x - around.max[0]), Math.max(around.min[2] - z, 0, z - around.max[2]));
    if (away < t.nearM + girthM * t.flare || away > t.farM) continue;
    const thin = (t.farM - away) / reach;
    if (keep > thin * thin) continue;
    trunks.push({ x, z, girthM });
    // The rings of one trunk, from under the water to its top: the wide foot, its narrowing, the trunk, the top.
    const rings: [number, number][] = [
      [waterY - t.sinkM, girthM * t.flare * FAR_TRUNK_UNDER],
      [waterY, girthM * t.flare],
      [waterY + t.flareHeightM * FAR_TRUNK_KNEE[0], girthM * (1 + (t.flare - 1) * FAR_TRUNK_KNEE[1])],
      [waterY + t.flareHeightM, girthM],
      [waterY + t.heightM, girthM * t.topShare01],
    ];
    const at = (ring: [number, number], side: number): [number, number, number] => {
      const a = turn + (side / t.sides) * Math.PI * 2;
      return [x + Math.cos(a) * ring[1], ring[0], z + Math.sin(a) * ring[1]];
    };
    for (let r = 0; r + 1 < rings.length; r += 1) {
      for (let s = 0; s < t.sides; s += 1) {
        const a = at(rings[r], s);
        const b = at(rings[r], s + 1);
        const c = at(rings[r + 1], s + 1);
        const d = at(rings[r + 1], s);
        // Wound so that each face looks outward.
        positions.push(...a, ...c, ...b, ...a, ...d, ...c);
      }
    }
  }
  return { trunks, positions: new Float32Array(positions) };
}

/** How many places are tried for each far trunk before the count is let go: the box and the thinning turn most away. */
const FAR_TRUNK_TRIES = 200;
/** The foot of a far trunk under the water, as a share of its width at the water. */
const FAR_TRUNK_UNDER = 1.15;
/** The knee of the foot's curve: at this share of the foot's height the trunk still has this share of the foot's extra width. */
const FAR_TRUNK_KNEE: readonly [number, number] = [0.3, 0.38];

const vec = (t: Triple, by = 1) => new THREE.Vector3(t[0] * by, t[1] * by, t[2] * by);

/** The outside's air and sky at one place: the numbers that a row of `fog.byArea` and `sky.byArea` may move. */
export interface OutsideAt { densityPerM: number; skyScatter: number; sunScatter: number; sunPale01: number; ambientTint: Triple; horizonColour: Triple; skyStrength: number; sunGlow01: number }

/**
 * How much of an area's row holds where the eyes stand: nothing outside the area's box and up to the first depth of
 * `fromEdgeM` inside it, all of it from the second depth on, smooth between. The depth is the distance on the ground
 * to the nearest side wall of the box. So the air changes over a stretch of the way, a function of the place alone,
 * and a camera that stands near a box's edge in a neighbour's ground is not moved at all.
 */
export function placeShare(bounds: { min: readonly number[]; max: readonly number[] }, fromEdgeM: readonly [number, number], p: readonly number[]): number {
  const depth = Math.min(p[0] - bounds.min[0], bounds.max[0] - p[0], p[2] - bounds.min[2], bounds.max[2] - p[2]);
  const t = Math.min(1, Math.max(0, (depth - fromEdgeM[0]) / (fromEdgeM[1] - fromEdgeM[0])));
  return t * t * (3 - 2 * t);
}

/**
 * The outside's air and sky where the eyes stand: the look file's own numbers, mixed toward the row of each area
 * that has one (`fog.byArea`, `sky.byArea`) by that row's share at the place. Where no row holds, the file's own
 * numbers come back as they are.
 */
export function outsideAtOf(look: LookNumbers, areas: readonly { id: string; bounds: { min: readonly number[]; max: readonly number[] } }[], p: readonly number[]): OutsideAt {
  let at: OutsideAt = { densityPerM: look.fog.densityPerM, skyScatter: look.fog.skyScatter, sunScatter: look.fog.sunScatter, sunPale01: look.fog.sunPale01, ambientTint: [1, 1, 1], horizonColour: look.skySeen.horizonColour, skyStrength: look.skySeen.strength, sunGlow01: 1 };
  for (const id of Object.keys(look.fog.byArea)) {
    const area = areas.find((a) => a.id === id);
    if (!area) continue;
    const fog = look.fog.byArea[id];
    const sky = look.skySeen.byArea[id];
    const w = placeShare(area.bounds, fog.fromEdgeM, p);
    if (w === 0) continue;
    // Whole inside the place, the row's number stands itself, to the last bit (no sum that could lose one).
    const mix = (a: number, b: number) => (w === 1 ? b : a + (b - a) * w);
    const mix3 = (a: Triple, b: Triple) => [mix(a[0], b[0]), mix(a[1], b[1]), mix(a[2], b[2])] as unknown as Triple;
    at = { densityPerM: mix(at.densityPerM, fog.densityPerM), skyScatter: mix(at.skyScatter, fog.skyScatter), sunScatter: mix(at.sunScatter, fog.sunScatter), sunPale01: mix(at.sunPale01, fog.sunPale01), ambientTint: mix3(at.ambientTint, fog.ambientTint), horizonColour: mix3(at.horizonColour, sky.horizonColour), skyStrength: mix(at.skyStrength, sky.strength), sunGlow01: mix(at.sunGlow01, sky.sunGlow01) };
  }
  return at;
}
const colour = (t: Triple) => new THREE.Color().setRGB(t[0], t[1], t[2], THREE.LinearSRGBColorSpace);

/** The lines of the swamp's water as its material takes them, by the look's numbers for the water: with the carried light on a wake where the look file holds its keys, and without it the lines of before the keys stood. */
export const swampWaterLines = (w: { rippleCount: number; ringMax: number; wakeMax: number; wakeLampShine01?: number }): string => {
  const lines = waterFrag(w.rippleCount, w.ringMax, w.wakeMax);
  if (!wakeLampOn(w)) return lines;
  // Each piece is laid before a line that stands once in the water's lines; a line that is gone or doubled is an error, never a guess.
  const before = (text: string, line: string, piece: string): string => {
    if (text.split(line).length !== 2) throw new Error(`outside: the carried light on a wake finds the line "${line.trim()}" ${text.split(line).length - 1} times in the water's lines, not once`);
    return text.replace(line, () => piece + line);
  };
  let out = before(lines, 'uniform vec4 uUnder;\n', WAKE_LAMP_PARS);
  out = before(out, `  for (int i = 0; i < ${w.wakeMax}; i++) {\n    vec4 wake = uWakes[i];\n`, wakeLampLines.start);
  out = before(out, '    // The face of each crest that leans away from the arm is steep enough to mirror the bright bank low at the\n', WAKE_LAMP_SUM);
  return before(out, '  // Scum (./afloat.ts, scumShare): a thin pale skin in patches, drawn to every waterline by the shore, open where\n', WAKE_LAMP);
};

/** The height the look holds where no water of the outside stands higher than the open water: under every sheet. */
export const NO_UPPER = -1e30;

/**
 * The part of a higher water's mirror that any of its sheets can read, in the mirror's own pixels [x, y, wide, high]:
 * the box on the screen of the sheets' triangles (`triangles`, nine numbers each; each cut at the camera's own plane
 * first; `clip` is the camera's projection times its view, column by column), widened by `bend01`, the furthest a
 * ripple bends the reading as a share of the screen, and two pixels for the filter. The mirror is drawn inside it and
 * nowhere else: no pixel outside it is ever read.
 */
export function upperPartOf(triangles: ArrayLike<number>, clip: ArrayLike<number>, bend01: number, mw: number, mh: number): [number, number, number, number] {
  const m = clip;
  let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
  const take = (x: number, y: number, w: number): void => {
    const u = Math.min(1, Math.max(-1, x / w));
    const v = Math.min(1, Math.max(-1, y / w));
    x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
  };
  const NEAR = 1e-4;
  const c: number[][] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i + 8 < triangles.length; i += 9) {
    for (let j = 0; j < 3; j += 1) {
      const x = triangles[i + j * 3], y = triangles[i + j * 3 + 1], z = triangles[i + j * 3 + 2];
      c[j][0] = m[0] * x + m[4] * y + m[8] * z + m[12];
      c[j][1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      c[j][2] = m[3] * x + m[7] * y + m[11] * z + m[15];
    }
    for (let j = 0; j < 3; j += 1) {
      const a = c[j], b = c[(j + 1) % 3];
      if (a[2] > NEAR) take(a[0], a[1], a[2]);
      if ((a[2] > NEAR) !== (b[2] > NEAR)) {
        const t = (NEAR - a[2]) / (b[2] - a[2]);
        take(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR);
      }
    }
  }
  if (x1 < x0 || y1 < y0) return [0, 0, 0, 0];
  const px0 = Math.max(0, Math.floor(((x0 + 1) / 2 - bend01) * mw) - 2);
  const py0 = Math.max(0, Math.floor(((y0 + 1) / 2 - bend01) * mh) - 2);
  const px1 = Math.min(mw, Math.ceil(((x1 + 1) / 2 + bend01) * mw) + 2);
  const py1 = Math.min(mh, Math.ceil(((y1 + 1) / 2 + bend01) * mh) + 2);
  return [px0, py0, Math.max(0, px1 - px0), Math.max(0, py1 - py0)];
}

/**
 * The water of the outside that stands higher than the open water, of the things of a picture: the built sheets of
 * water (never a stand-in) that lie flat, higher than the open water by more than `nearM`, with every corner in an
 * area of the outside (of the boxes that hold a corner the smallest decides, as ./water-drawn.ts has it). They are
 * one water: the first found gives the height, and a sheet at another height is none of it. Null where there is none
 * or the look was handed no areas. Its sides are each sheet's reach in plan (least x, least z, most x, most z).
 */
export function upperOf<T>(things: readonly T[], areas: WaterFacts['areas'], waterY: number, nearM: number): { y: number; things: T[]; sides: [number, number, number, number][] } | null {
  const outside = (p: readonly number[]): boolean => {
    const size = (b: { min: readonly number[]; max: readonly number[] }) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
    let found: WaterFacts['areas'][number] | null = null;
    for (const area of areas) {
      const b = area.bounds;
      if ([0, 1, 2].some((i) => p[i] < b.min[i] || p[i] > b.max[i])) continue;
      if (found === null || size(b) < size(found.bounds)) found = area;
    }
    return found !== null && found.outside;
  };
  let y: number | null = null;
  const found: T[] = [];
  const sides: [number, number, number, number][] = [];
  for (const thing of things) {
    const sheet = waterSheetOf(thing);
    if (!sheet || sheet.standIn) continue;
    const corners = cornersOf(sheet);
    const top = corners[0][1];
    if (top <= waterY + nearM || corners.some((c) => Math.abs(c[1] - top) > 1e-9 || !outside(c))) continue;
    if (y === null) y = top;
    if (Math.abs(top - y) > 1e-9) continue;
    found.push(thing);
    sides.push([Math.min(...corners.map((c) => c[0])), Math.min(...corners.map((c) => c[2])), Math.max(...corners.map((c) => c[0])), Math.max(...corners.map((c) => c[2]))]);
  }
  if (y === null) return null;
  if (sides.length > UPPER_SIDES) throw new Error(`The look of the outside draws a water that stands higher than the open water in ${UPPER_SIDES} sheets at the most: the picture has ${sides.length}.`);
  return { y, things: found, sides };
}

/** The outside, lit: the stand-ins of a picture under the sun and the sky, the water, and the fog with its shafts. */
export class OutsideLook implements DrawableScene {
  readonly name = 'outside';
  readonly standIn = true;
  readonly camera: THREE.PerspectiveCamera;
  readonly lens: { apertureM: number; focusM: number };
  readonly grade: GradeNumbers;
  private readonly facts: OutsideFacts;
  private readonly scene = new THREE.Scene();
  private readonly world = new THREE.Group();
  private readonly sun: THREE.DirectionalLight;
  private readonly skyLight: THREE.HemisphereLight;
  private readonly lamp: THREE.PointLight;
  /** Where the carried light is, or null where nobody carries one. */
  private lampAt: Triple | null = null;
  private seconds = 0;
  private rings: Ring[] = [];
  /** What the stand-ins' surface needs to know of the water: its height, how deep the eye sees into it, and whether this pass looks into it. */
  /** 1 where the group of the sun is drawn, 0 where another group is drawn alone: the side light by place is the sun's (./surfaces.ts, SIDE). */
  private readonly sideOn = { value: 1 };
  /** The light that the lit pools of a room's water throw up on what stands over the water: every surface shares it, and the look sets it by sample (./surfaces.ts, THROWN). */
  readonly thrown: Thrown = thrownUniforms();
  /** The glow of a room's shafts in its mist, as a wet surface mirrors it: set by sample. */
  readonly glow: Glow = glowUniforms();
  private readonly into = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 }, uLookUpper: { value: Array.from({ length: UPPER_SIDES }, () => new THREE.Vector4(0, 0, 0, 0)) }, uLookUpperY: { value: NO_UPPER } };
  private readonly surfaces = new Map<string | null, THREE.MeshStandardMaterial>();
  /** How deep an eye sees into water, as the surfaces have it: the water that stands in a room lays its own loss and sets this aside for its sample. */
  get under(): { uLookSee: { value: number } } { return this.into; }
  private readonly sky: THREE.Mesh;
  private readonly skyMaterial: THREE.ShaderMaterial;
  /** The outside's air and sky where the eyes stand; the look file's own until a place is said. */
  private at: OutsideAt | null = null;
  private readonly solid: THREE.Mesh;
  private readonly water: THREE.Mesh;
  private readonly waterMaterial: THREE.ShaderMaterial;
  /**
   * A water of the outside that stands higher than the open water (a built sheet whose every corner stands in an
   * area of the outside, `upperOf`): its sheets, drawn by the open water's own lines with a mirror of its own, made
   * at its own height. The open water's mirror is the world turned over at the open water's line, and a sheet that
   * stands 1 m over that line read it 2 m off. Null where the picture has none: then no pass is added and no line moves.
   */
  private readonly upper: THREE.Mesh;
  private readonly upperMaterial: THREE.ShaderMaterial;
  private upperY: number | null = null;
  private readonly upperBox = new THREE.Box3();
  private upperMirror: THREE.WebGLRenderTarget | null = null;
  private readonly upperMatrix = new THREE.Matrix4();
  private readonly upperClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  private readonly upperCut: THREE.Plane[] = [this.upperClip];
  private readonly seen = new THREE.Frustum();
  private readonly seenBy = new THREE.Matrix4();
  private readonly eye = new THREE.Vector3();
  /** The areas of the layout, by which a sheet is known to stand in the outside (./water-drawn.ts). None: no sheet has a mirror of its own. */
  private areas: WaterFacts['areas'] = [];
  private readonly fogMaterial: THREE.RawShaderMaterial;
  /** The cube of drifting noise, which the air of the inside reads too (./air.ts). */
  readonly noise: THREE.Data3DTexture;
  /** The steps of the march the fog's shader is compiled for now (`fog.marchStepsByTier`). */
  private fogSteps: number;
  private readonly mirrorFog: THREE.FogExp2;
  private readonly clip: THREE.Plane;
  /**
   * A plane that cuts nothing (its normal is nought), for the passes the mirror's cut is not in. With it and with
   * the one fog below, every pass of a frame has one count of planes and one fog, so a material keeps one program
   * over the shadow's pass, the mirror and the world: the renderer fetches a material's program anew whenever the
   * scene's fog or the count of planes is another than at its last draw, and that fetch was paid three times a frame.
   */
  private readonly noCut = [new THREE.Plane(new THREE.Vector3(0, 0, 0), 0)];
  /** The mirror's cut, as the list the renderer takes. */
  private readonly cut: THREE.Plane[];
  /** The mirror's fog, a metre: the one fog of the scene has it in the mirror and nought in the other passes. */
  private readonly mirrorFogPerM: number;
  private readonly mirrorMatrix = new THREE.Matrix4();
  private readonly shadowMatrix = new THREE.Matrix4();
  private readonly invViewProj = new THREE.Matrix4();
  private readonly sunDir: THREE.Vector3;
  private readonly tiny: THREE.WebGLRenderTarget;
  private mirror: THREE.WebGLRenderTarget | null = null;
  /** The surroundings as the surfaces mirror them: made once, with the first frame. */
  private surround: THREE.WebGLRenderTarget | null = null;
  private view: ViewCamera | null = null;
  /** True where the sun's shadow map is drawn with the first sample of a frame, not at the frame's start: the guest is handed in then. */
  shadowWithSample = false;
  private shadowStale = true;
  /** What the drawer of built models draws, where it was handed in. */
  private guest: THREE.Object3D | null = null;
  /** The one light group that is drawn alone, or null for all of them. */
  private alone: string | null = null;
  private triangles = 0;
  private farTriangles = 0;

  constructor(facts: OutsideFacts) {
    this.facts = facts;
    const look = facts.look;
    const sun = look.lightGroups[facts.groups.sun];
    const sky = look.sky;
    this.camera = new THREE.PerspectiveCamera(1, 1, look.lens.nearM, look.lens.farM);
    this.lens = { apertureM: look.lens.apertureM, focusM: look.lens.focusM };
    this.grade = {
      exposure: facts.exposure, shadowTint: [...look.grade.shadowTint], highlightTint: [...look.grade.highlightTint],
      saturation: look.grade.saturation, contrast: look.grade.contrast, vignette: look.grade.vignette,
    };
    this.sunDir = vec(facts.directionToSun).normalize();
    this.scene.add(this.world);

    // The sun: one light with one shadow map over everything that can cut it.
    this.sun = new THREE.DirectionalLight(colour(sun.colour), sun.strength);
    const frame = sunFrame(facts.directionToSun, facts.covers, look.shadow.marginM, look.shadow.sunDistanceM);
    this.sun.position.set(...frame.position);
    this.sun.target.position.set(...frame.target);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(look.shadow.mapSize, look.shadow.mapSize);
    const sc = this.sun.shadow.camera;
    sc.left = frame.left;
    sc.right = frame.right;
    sc.top = frame.top;
    sc.bottom = frame.bottom;
    sc.near = frame.near;
    sc.far = frame.far;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = look.shadow.bias;
    this.sun.shadow.normalBias = look.shadow.normalBias;
    // The sky's soft light: from above in the sky's colour, from below in what the water and the mud send up.
    this.skyLight = new THREE.HemisphereLight(colour(sky.colour), colour(sky.groundColour), sky.strength);
    // The carried light: a small warm flame that reaches a few steps (kit/04-LOOK.md, 2. What sells the subject, 8).
    const lantern = look.lantern;
    this.lamp = new THREE.PointLight(colour(lantern.colour), lantern.strength, lantern.reachM);
    // Its least distance rides as the drawer of models carries it (./surfaces.ts, leastDecayOf).
    const lampDecay = leastDecayOf(lantern.leastM);
    if (lampDecay !== null) this.lamp.decay = lampDecay;
    this.lamp.visible = false;
    this.world.add(this.sun, this.sun.target, this.skyLight, this.lamp);

    // What stands: one mesh of every stand-in, each run of it in the surface it wears (./surfaces.ts), or in the stand-in's one grey.
    this.into.uLookWaterY.value = facts.waterY;
    this.into.uLookSee.value = look.water.seeIntoM;
    this.solid = new THREE.Mesh(new THREE.BufferGeometry(), [this.surface(null)]);
    this.solid.castShadow = true;
    this.solid.receiveShadow = true;
    this.solid.frustumCulled = false;
    this.world.add(this.solid);

    // The far trunks beyond the areas: they take the light and the fog and stand in the water's mirror; they are
    // too far to cut the sun for the view, and stay out of its shadow map.
    if (facts.around && look.farTrunks.count > 0) {
      const far = farTrunks(facts.seed, facts.around, facts.waterY, look.farTrunks);
      const shape = new THREE.BufferGeometry();
      shape.setAttribute('position', new THREE.BufferAttribute(far.positions, 3));
      shape.computeVertexNormals();
      const up = new Float32Array(far.positions.length);
      for (let i = 1; i < up.length; i += 3) up[i] = 1;
      shape.setAttribute('aLookGrain', new THREE.BufferAttribute(up, 3));
      const trunks = new THREE.Mesh(shape, this.surface(look.farTrunks.surface));
      trunks.receiveShadow = true;
      trunks.frustumCulled = false;
      this.world.add(trunks);
      this.farTriangles = far.positions.length / 9;
    }

    // The sky: a dome that also stands in the water's mirror.
    // The upper half alone, from the water's line up: under the water there is no sky, and the water's mirror turns this half over.
    const dome = skyDomeOf(look.skySeen, [this.sunDir.x, this.sunDir.y, this.sunDir.z], sun.colour);
    this.sky = dome;
    this.skyMaterial = dome.material;
    this.sky.position.y = facts.waterY;
    this.world.add(this.sky);

    // The water.
    const w = look.water;
    // The shore's map covers what the sun's shadow covers: the whole outside, seen from above.
    const shore = shoreMap(facts.shore ?? [], [facts.covers.min[0], facts.covers.min[2]], [facts.covers.max[0], facts.covers.max[2]], w.weedShoreCellM, w.weedShoreReachM);
    const shoreTexture = new THREE.DataTexture(shore.data, shore.width, shore.height, THREE.RedFormat, THREE.UnsignedByteType);
    shoreTexture.minFilter = THREE.LinearFilter;
    shoreTexture.magFilter = THREE.LinearFilter;
    shoreTexture.wrapS = THREE.ClampToEdgeWrapping;
    shoreTexture.wrapT = THREE.ClampToEdgeWrapping;
    shoreTexture.generateMipmaps = false;
    shoreTexture.colorSpace = THREE.NoColorSpace;
    shoreTexture.unpackAlignment = 1;
    shoreTexture.needsUpdate = true;
    const noise = this.noise = noiseTexture(noiseCube(facts.seed, look.fog.noiseSide, look.fog.noiseOctaveShares, look.fog.noiseContrast), look.fog.noiseSide);
    this.waterMaterial = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: waterFrag(w.rippleCount, w.ringMax, w.wakeMax), fog: false, side: THREE.DoubleSide,
      // The surface lies over what stands in the water and lets it through by the share the shader gives.
      transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        tMirror: { value: null }, tNoise: { value: noise }, tShadow: { value: null }, uShadowMatrix: { value: new THREE.Matrix4() },
        uResolution: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uSunDir: { value: this.sunDir.clone() },
        uSunColor: { value: vec(sun.colour, sun.strength) }, uSkyColor: { value: vec(sky.colour, sky.strength) },
        uDeep: { value: vec(w.deepColour) }, uDeepSun: { value: w.deepSun01 }, uWeed: { value: vec(w.weedColour, w.weedLight) }, uFresnel: { value: new THREE.Vector2(w.fresnelFloor01, w.fresnelPower) },
        uFade: { value: new THREE.Vector2(...w.rippleFade) }, uCalm: { value: new THREE.Vector4(1 / w.calmPatchM, w.calmDriftPerSecond, w.calmFloor01, w.calmGain) },
        uBend: { value: new THREE.Vector2(w.rippleBend, w.bendFadePerM) },
        uWeedShape: { value: new THREE.Vector4(1 / w.weedPatchM, 1 / w.weedFineM, w.weedFineShare01, 1 - w.weedCover01) },
        uWeedSpeck: { value: new THREE.Vector4(w.weedEdge01, 1 / w.weedSpeckM, w.weedSpeckShare01, w.weedMirror01) },
        uWeedSlant: { value: new THREE.Vector2(...w.weedSlant) },
        uWeedFleck: { value: new THREE.Vector4(...w.weedFleck, w.weedFlecksPerLength) },
        tShore: { value: shoreTexture }, uShore: { value: new THREE.Vector4(shore.minX, shore.minZ, 1 / (shore.width * shore.cellM), 1 / (shore.height * shore.cellM)) }, uShoreGain: { value: w.weedShore01 },
        uShadowBias: { value: w.shadowBias }, uWaves: { value: ripples(facts.seed, w).map((r) => new THREE.Vector4(...r)) },
        uRings: { value: Array.from({ length: w.ringMax }, () => new THREE.Vector4(0, 0, 0, 0)) },
        uRing: { value: new THREE.Vector4(w.ringSpeedMps, w.ringLengthM, w.ringWidthM, w.ringLifeSeconds) }, uRingSlope: { value: new THREE.Vector2(w.ringSlope, 0) },
        uWakes: { value: Array.from({ length: w.wakeMax }, () => new THREE.Vector4(0, 0, 0, 0)) },
        uWakeRun: { value: Array.from({ length: w.wakeMax }, () => new THREE.Vector2(0, 0)) },
        uWake: { value: new THREE.Vector4(Math.tan(w.wakeHalfAngleDeg * Math.PI / 180), w.wakeSlope, Math.cos(w.wakeHalfAngleDeg * Math.PI / 180), Math.sin(w.wakeHalfAngleDeg * Math.PI / 180)) },
        uWakeCrest: { value: new THREE.Vector2(w.wakeCrestWidthM, w.wakeCrests * w.wakeCrestWidthM / 2) },
        // What a crest's steep face mirrors: the sky low at the horizon, as the dome shows it, and the look file's share of it.
        uWakeGlint: { value: new THREE.Vector4(look.skySeen.horizonColour[0] * look.skySeen.strength, look.skySeen.horizonColour[1] * look.skySeen.strength, look.skySeen.horizonColour[2] * look.skySeen.strength, w.wakeGlint01) },
        uUnder: { value: new THREE.Vector4(w.underWindowCos, w.underWindowSoft, w.underWindowLight, w.underMirror01) }, uMurk: { value: new THREE.Vector3() },
        // What rides the water beside the duckweed (./afloat.ts): the scum, the floating leaves, and the parting of all three.
        uScum: { value: new THREE.Vector4(w.scumColour[0] * w.weedLight, w.scumColour[1] * w.weedLight, w.scumColour[2] * w.weedLight, w.scumFilm01) },
        uScumShape: { value: new THREE.Vector4(1 / w.scumPatchM, 1 - w.scumCover01, w.scumEdge01, w.scumShore01) },
        uLeaf: { value: new THREE.Vector4(1 / w.leafCellM, w.leafCellM, w.leafShare01, w.leafShore01) },
        uLeafSize: { value: new THREE.Vector4(w.leafLengthM, w.leafWidth01, w.leafSmall01, w.leafShade01) },
        uLeafDrift: { value: new THREE.Vector3(w.leafDriftM, w.leafDriftM > 0 ? w.leafDriftMps / w.leafDriftM : 0, leafMeanCover(w)) },
        uLeafColor: { value: vec(w.leafColour, w.weedLight) }, uLeafSeed: { value: facts.seed | 0 }, uPart: { value: w.partShare01 },
        // A water of the outside that stands higher: its sides in plan and its height (and how deep the eye sees into water); none until a picture has one.
        uUpper: { value: this.into.uLookUpper.value }, uUpperY: { value: new THREE.Vector2(NO_UPPER, look.water.seeIntoM) },
      },
    });
    this.water = new THREE.Mesh(new THREE.BufferGeometry(), this.waterMaterial);
    // The carried light on a wake: its three uniforms stand only where the look file holds the keys (wakeLampOn).
    if (wakeLampOn(w)) {
      this.waterMaterial.fragmentShader = swampWaterLines(w);
      Object.assign(this.waterMaterial.uniforms, { uWakeLampAt: { value: new THREE.Vector3() }, uWakeLampColor: { value: new THREE.Vector3() }, uWakeLamp: { value: new THREE.Vector4(...wakeLampNumbers(w, lantern.reachM, lantern.leastM)) } });
    }
    this.water.frustumCulled = false;
    this.scene.add(this.water);
    // The higher water: the same lines and the same numbers (every uniform is the open water's own), but for its mirror and its shore.
    const noShore = new THREE.DataTexture(new Uint8Array(1), 1, 1, THREE.RedFormat, THREE.UnsignedByteType);
    noShore.needsUpdate = true;
    this.upperMaterial = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: this.waterMaterial.fragmentShader, fog: false, side: THREE.DoubleSide,
      transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      // No shore is drawn to it: the shore's map is of what stands in the open water (./shore.ts, by the layout's one level), and
      // the floor that lies a hand under the higher water is no foot in it. With an empty map the weed, the scum and the leaves
      // lie on it as on open water far from any foot.
      uniforms: { ...this.waterMaterial.uniforms, tMirror: { value: null }, tShore: { value: noShore } },
    });
    this.upper = new THREE.Mesh(new THREE.BufferGeometry(), this.upperMaterial);
    this.upper.frustumCulled = false;
    this.upper.visible = false;
    this.scene.add(this.upper);

    // The fog with the sun's shafts: the last pass, which also adds the sample to the frame.
    const fog = look.fog;
    this.fogSteps = marchStepsOf(fog);
    this.fogMaterial = passMaterial(fogFrag(this.fogSteps), {
      tColor: { value: null }, tDepth: { value: null }, tShadow: { value: null }, tNoise: { value: noise },
      uShadowMatrix: { value: new THREE.Matrix4() }, uInvViewProj: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
      uResolution: { value: new THREE.Vector2(1, 1) }, uSunDir: { value: this.sunDir.clone() },
      uSunColor: { value: vec(fogSunLight(sun, fog)) }, uAmbient: { value: vec(sky.colour, sky.strength * fog.skyScatter) },
      uDensity: { value: fog.densityPerM }, uFalloff: { value: fog.lowFalloffM }, uHigh: { value: fog.highShare01 }, uWaterY: { value: facts.waterY },
      uTime: { value: 0 }, uDither: { value: 0 }, uMaxDist: { value: fog.maxDistanceM }, uShadowBias: { value: look.shadow.fogBias },
      uNoiseScale: { value: vec(fog.noiseScalePerM) }, uDrift: { value: vec(fog.driftPerSecond) }, uNoise: { value: new THREE.Vector2(fog.noiseFloor01, fog.noiseGain) },
      uPhase: { value: new THREE.Vector4(fog.forwardG, fog.forwardShare01, fog.wideG, fog.wideShare01) }, uNear: { value: vec(fogNear(fog)) }, uWeight: { value: 1 }, uEncode: { value: 0 },
      uLampPos: { value: new THREE.Vector3() }, uLampColor: { value: new THREE.Vector3() }, uLamp: { value: new THREE.Vector2(lantern.nearM, lantern.reachM) },
      uMurk: { value: new THREE.Vector4(0, 0, 0, w.murkSightM) },
    }, true);
    this.fogMaterial.uniforms.uAir = airOfTheRun(this.fogMaterial.uniforms as { tDepth: { value: unknown } });
    this.mirrorFog = new THREE.FogExp2(colour(fogBankColour(look, facts.groups)), w.mirrorFogPerM);
    // The mirror keeps what stands over the water, and a little under it, so no gap opens at a waterline.
    this.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), facts.waterY + w.mirrorKeepUnderM);
    this.cut = [this.clip];
    this.mirrorFogPerM = w.mirrorFogPerM;
    this.mirrorMatrix.makeScale(1, -1, 1).setPosition(0, 2 * facts.waterY, 0);
    this.tiny = new THREE.WebGLRenderTarget(16, 16, { depthBuffer: true });
  }

  /** The material of a surface by its name, made once (null: the grey of a stand-in without a surface). */
  private surface(name: string | null): THREE.MeshStandardMaterial {
    let have = this.surfaces.get(name);
    if (!have) {
      have = surfaceMaterial(name, this.facts.look, { seed: this.facts.seed, waterY: this.facts.waterY, pass: this.into, soft: this.facts.soft, rooms: this.facts.rooms, side: this.facts.side, sideOn: this.sideOn, thrown: this.thrown, glow: this.glow }, 'attribute');
      this.surfaces.set(name, have);
    }
    return have;
  }

  /**
   * Hands the look what stands in the world at a tick. `wornBy` says which surface a stand-in wears, by the name
   * of its material in the look file; left out, every stand-in is the plain grey of a stand-in.
   */
  setPicture(picture: WorldPicture, wornBy: (thing: StandIn) => Worn | null = () => null): void {
    // A water of the outside that stands higher than the open water is laid by itself (`upperOf`); every other sheet as before.
    const raised = upperOf(picture.things, this.areas, this.facts.waterY, this.facts.look.water.mirrorKeepUnderM);
    const { water } = standInTriangles(raised === null ? picture : { ...picture, things: picture.things.filter((thing) => !raised.things.includes(thing)) }, this.facts.roundSides);
    const worn = standInSurfaces(picture, this.facts.roundSides, wornBy);
    const set = (mesh: THREE.Mesh, triangles: Float32Array): THREE.BufferGeometry => {
      mesh.geometry.dispose();
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(triangles, 3));
      g.computeVertexNormals();
      mesh.geometry = g;
      return g;
    };
    const solid = worn.positions;
    const stands = set(this.solid, solid);
    stands.setAttribute('aLookGrain', new THREE.BufferAttribute(worn.grains, 3));
    worn.runs.forEach((run, i) => stands.addGroup(run.start, run.count, i));
    this.solid.material = worn.runs.length > 0 ? worn.runs.map((run) => this.surface(run.surface)) : [this.surface(null)];
    // The open water of the swamp: one sheet at the water's height out to where the fog has taken it. The layout's
    // own sheets at that height lie in it; a sheet at another height (a flooded room) is drawn as it stands.
    const y = this.facts.waterY;
    const c = this.facts.covers;
    const cx = (c.min[0] + c.max[0]) / 2;
    const cz = (c.min[2] + c.max[2]) / 2;
    const reach = this.facts.look.water.reachM;
    const sheets: number[] = [cx - reach, y, cz - reach, cx - reach, y, cz + reach, cx + reach, y, cz + reach, cx - reach, y, cz - reach, cx + reach, y, cz + reach, cx + reach, y, cz - reach];
    const near = this.facts.look.water.mirrorKeepUnderM;
    for (let i = 0; i < water.length; i += 9) {
      if (Math.abs(water[i + 1] - y) < near) continue;
      for (let j = 0; j < 9; j += 1) sheets.push(water[i + j]);
    }
    set(this.water, new Float32Array(sheets));
    const over = raised === null ? new Float32Array(0) : standInTriangles({ ...picture, things: raised.things }, this.facts.roundSides).water;
    set(this.upper, over);
    this.upperY = raised === null ? null : raised.y;
    this.upper.visible = raised !== null;
    this.into.uLookUpperY.value = raised === null ? NO_UPPER : raised.y;
    (this.waterMaterial.uniforms.uUpperY.value as THREE.Vector2).x = raised === null ? NO_UPPER : raised.y;
    this.into.uLookUpper.value.forEach((side, i) => side.set(...(raised?.sides[i] ?? [0, 0, 0, 0])));
    if (raised !== null) {
      this.upperBox.setFromBufferAttribute(this.upper.geometry.getAttribute('position') as THREE.BufferAttribute);
      this.upperMatrix.makeScale(1, -1, 1).setPosition(0, 2 * raised.y, 0);
      this.upperClip.constant = raised.y + this.facts.look.water.mirrorKeepUnderM;
    }
    this.triangles = (solid.length + water.length + over.length) / 9;
  }

  /** Hands the look the areas of the layout (./water-drawn.ts, WaterFacts): by them a sheet is known to stand in the outside. */
  setAreas(areas: WaterFacts['areas']): void {
    this.areas = areas;
  }

  /** Whether the camera's own frustum holds any of the higher water: only then is its mirror made. */
  private upperSeen(camera: THREE.Camera): boolean {
    if (this.upperY === null) return false;
    camera.updateMatrixWorld();
    this.seen.setFromProjectionMatrix(this.seenBy.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    return this.seen.intersectsBox(this.upperBox);
  }

  /** The part of the higher water's mirror its sheets can read from this camera (`upperPartOf`), at the bend the water's own line gives at the nearest the camera stands to them. */
  private upperPart(camera: THREE.Camera, mw: number, mh: number): [number, number, number, number] {
    const w = this.facts.look.water;
    const bend = w.rippleBend / (1 + this.upperBox.distanceToPoint(this.eye.setFromMatrixPosition(camera.matrixWorld)) * w.bendFadePerM);
    return upperPartOf((this.upper.geometry.getAttribute('position') as THREE.BufferAttribute).array, this.seenBy.elements, bend, mw, mh);
  }

  /**
   * Hands the look what the drawer of built models draws: one object that holds every model where it stands.
   * It stands in the world for every pass (the sun's shadow map, the water's mirror, the picture) and is the
   * drawer's still: the look adds it and never changes what is in it. Null takes it out again.
   */
  setGuest(guest: THREE.Object3D | null): void {
    if (this.guest) this.world.remove(this.guest);
    this.guest = guest;
    if (guest) this.world.add(guest);
  }

  /**
   * Dresses a built model as it is placed: each mesh takes the surface of the look that has the name of the
   * mesh's own material, with the maps that material holds kept under it; it casts and takes the sun's shadow.
   * A name the look file has no surface for throws, with the names it has. `wear` is the row of the look's
   * `surfaces.wearByUnit` for the model's unit, where it has one: a name of that row is dressed in the surface
   * the row gives it (wornName), and the maker's sheets are still found by the name the file gives.
   */
  dressModel(object: THREE.Object3D, sheets: { dress(material: THREE.MeshStandardMaterial, named: string): void } | null = null, wear: Readonly<Record<string, string>> | null = null): void {
    const made = new Map<string, THREE.MeshStandardMaterial>();
    // The grain runs along the maker's own direction where the file has one, else along a mesh's tangents; a mesh that has neither takes it upward.
    const dressed = (own: THREE.Material, grain: 'flow' | 'along' | 'tangent' | 'up', masks: boolean, moves: boolean, tone: boolean, field: boolean, tint: boolean, thin: boolean, coat: boolean): THREE.MeshStandardMaterial => {
      const key = `${own.uuid} ${grain} ${masks} ${moves} ${tone} ${field} ${tint} ${thin} ${coat}`;
      let have = made.get(key);
      if (!have) {
        have = surfaceMaterial(wornName(wear, own.name), this.facts.look, { seed: this.facts.seed, waterY: this.facts.waterY, pass: this.into, soft: this.facts.soft, rooms: this.facts.rooms, side: this.facts.side, sideOn: this.sideOn, thrown: this.thrown, glow: this.glow }, grain, (own as THREE.MeshStandardMaterial).isMeshStandardMaterial ? (own as THREE.MeshStandardMaterial) : null, moves, tone, field, tint, thin, coat, true);
        have.vertexColors = masks;
        // The maker's sheets for this name, where the folder of the model's file lists them: laid once they are read.
        sheets?.dress(have, own.name);
        made.set(key, have);
      }
      return have;
    };
    object.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const grain = grainFrom((attribute) => Boolean(mesh.geometry.getAttribute(attribute)));
      // The masks are the mesh's own vertex colour (red moss, green wet, blue open), whatever its file's material does with it.
      const masks = Boolean(mesh.geometry.getAttribute('color'));
      // A mesh a skeleton bends (a hand, a creature) carries its grain with it.
      const moves = (mesh as THREE.Mesh & { isSkinnedMesh?: boolean }).isSkinnedMesh === true;
      // The maker's tone: one number a point, where the file has it (./surfaces.ts, toneOf).
      const tone = Boolean(mesh.geometry.getAttribute(TONE_ATTRIBUTE));
      // The maker's field (which of two sets of sheets lies at a point) and tint (how far a point wears the second tint), where the file has them.
      const field = Boolean(mesh.geometry.getAttribute(FIELD_ATTRIBUTE));
      const tint = Boolean(mesh.geometry.getAttribute(TINT_ATTRIBUTE));
      // The maker's thinness, where the file has it; it is read by a surface that lets the carried light through, and by no other.
      const hasThin = Boolean(mesh.geometry.getAttribute(THIN_ATTRIBUTE));
      const thinOf = (own: THREE.Material) => hasThin && lampThroughOf(this.facts.look, wornName(wear, own.name)) > 0;
      // The maker's coat, where the file has it; it is read by a surface that has a row of the coats' table, and by no other.
      const hasCoat = Boolean(mesh.geometry.getAttribute(COAT_ATTRIBUTE));
      const coatIs = (own: THREE.Material) => hasCoat && coatOf(this.facts.look, wornName(wear, own.name)) !== null;
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map((own) => dressed(own, grain, masks, moves, tone, field, tint, thinOf(own), coatIs(own))) : dressed(mesh.material, grain, masks, moves, tone, field, tint, thinOf(mesh.material), coatIs(mesh.material));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });
  }

  /** Sets the camera of a judged view. */
  setView(view: ViewCamera): void {
    this.view = view;
    this.place();
  }

  /** Says what the outside's air and sky are where the eyes stand now (`outsideAtOf`). */
  setPlace(at: OutsideAt): void {
    this.at = at;
  }

  /** Says where the carried light is now, or that nobody carries one (null). */
  setLantern(at: Triple | null): void {
    this.lampAt = at;
  }

  /** Hands the rings of the water: of those that have started by the time drawn, the newest `water.ringMax` are drawn. */
  setRings(rings: readonly Ring[]): void {
    this.rings = [...rings].sort((x, y) => y.bornSeconds - x.bornSeconds || x.x - y.x || x.z - y.z);
    this.placeRings();
  }

  /**
   * Hands the wakes of the water at this tick: of the marks handed in, the first `water.wakeMax` are drawn, the
   * strongest first. A mark that stands still or has no strength draws nothing.
   */
  setWakes(wakes: readonly Wake[]): void {
    const at = this.waterMaterial.uniforms.uWakes.value as THREE.Vector4[];
    const run = this.waterMaterial.uniforms.uWakeRun.value as THREE.Vector2[];
    wakeSlots(wakes, at.length, this.facts.look.water.wakeLifeSeconds).forEach((slot, i) => {
      at[i].set(...slot.at);
      run[i].set(...slot.run);
    });
  }

  private placeRings(): void {
    const slots = this.waterMaterial.uniforms.uRings.value as THREE.Vector4[];
    const started = this.rings.filter((ring) => ring.bornSeconds <= this.seconds);
    slots.forEach((slot, i) => {
      const ring = started[i];
      if (ring) slot.set(ring.x, ring.z, ring.bornSeconds, ring.strength); else slot.set(0, 0, 0, 0);
    });
  }

  /** Draws one light group alone (the `light` view), or all of them with null. */
  showAlone(group: string | null): void {
    if (group !== null && !Object.hasOwn(this.facts.look.lightGroups, group)) throw new Error(`There is no light group "${group}".`);
    this.alone = group;
  }

  private place(): void {
    if (!this.view) return;
    this.camera.position.set(...this.view.p);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(...this.view.lookAt);
    this.camera.fov = this.view.heightDegrees;
  }

  setTime(seconds: number): void {
    this.place();
    this.seconds = seconds;
    this.placeRings();
    this.waterMaterial.uniforms.uTime.value = seconds;
    this.fogMaterial.uniforms.uTime.value = seconds;
  }

  /** Sets the strength of each group for what is drawn now: all of them, or one alone. */
  private setGroups(alone: string | null): void {
    const look = this.facts.look;
    const { sun, sky, lantern } = this.facts.groups;
    const on = (name: string) => (alone === null || alone === name ? 1 : 0);
    const s = look.lightGroups[sun];
    const k = look.sky;
    this.sun.intensity = s.strength * on(sun);
    this.sideOn.value = on(sun);
    this.skyLight.intensity = k.strength * on(sky);
    this.scene.environmentIntensity = look.surround.strength * on(sky);
    this.sky.visible = alone === null;
    const wu = this.waterMaterial.uniforms;
    wu.uSunColor.value.copy(vec(s.colour, s.strength * on(sun)));
    wu.uSkyColor.value.copy(vec(k.colour, k.strength * on(sky)));
    const fu = this.fogMaterial.uniforms;
    const at = this.at ?? outsideAtOf(look, [], [0, 0, 0]);
    // The sun's share in the mist and its paleness are the place's: the file's own numbers where no row moves them, to the last bit.
    fu.uSunColor.value.copy(vec(fogSunLight(s, at.sunScatter === look.fog.sunScatter && at.sunPale01 === look.fog.sunPale01 ? look.fog : { ...look.fog, sunScatter: at.sunScatter, sunPale01: at.sunPale01 }), on(sun)));
    fu.uAmbient.value.copy(vec(k.colour, k.strength * at.skyScatter * on(sky))).multiply(vec(at.ambientTint));
    fu.uDensity.value = at.densityPerM;
    const du = this.skyMaterial.uniforms;
    du.uHorizon.value.copy(vec(at.horizonColour, at.skyStrength));
    du.uZenith.value.copy(vec(look.skySeen.zenithColour, at.skyStrength));
    // The glow round the sun is the place's share of the file's own: the whole of it where no row names a share.
    (du.uGlow.value as THREE.Vector3[]).forEach((glow, i) => { glow.x = look.skySeen.sunGlow[2 * i] * at.sunGlow01; });
    // The carried light: its flame gives and takes a little, as a function of the time alone.
    const l = look.lantern;
    const flame = this.lampAt ? l.strength * (1 + l.flickerShare01 * Math.sin(2 * Math.PI * l.flickerHz * this.seconds)) * on(lantern) : 0;
    this.lamp.visible = flame > 0;
    this.lamp.intensity = flame;
    if (this.lampAt) {
      this.lamp.position.set(...this.lampAt);
      fu.uLampPos.value.set(...this.lampAt);
    }
    fu.uLampColor.value.copy(vec(l.colour, flame * l.fogScatter));
    // The same flame on a wake, where the look file asks for it: its place, and its light with its flicker and its switch.
    if (wu.uWakeLampAt) {
      if (this.lampAt) wu.uWakeLampAt.value.set(...this.lampAt);
      wu.uWakeLampColor.value.copy(vec(l.colour, flame));
    }
    // The murk under the surface is lit by what falls on the water from above.
    const above = k.strength * on(sky) + s.strength * on(sun) * Math.max(this.sunDir.y, 0);
    const murk = vec(look.water.murkColour, look.water.murkLight * above);
    (fu.uMurk.value as THREE.Vector4).set(murk.x, murk.y, murk.z, look.water.murkSightM);
    wu.uMurk.value.copy(murk);
    const bank = fogBankColour(look, this.facts.groups);
    this.mirrorFog.color.copy(colour(alone === null ? bank : [0, 0, 0]));
  }

  beginFrame(frame: FrameRenderer, _seconds: number, _tierSamples: number, tier?: string): void {
    // The one thing the name handed here changes in the look: how many steps the fog's march takes. Nothing else reads it.
    const steps = marchStepsOf(this.facts.look.fog, tier);
    if (steps !== this.fogSteps) {
      this.fogSteps = steps;
      this.fogMaterial.fragmentShader = fogFrag(steps);
      this.fogMaterial.needsUpdate = true;
    }
    const r = frame.renderer;
    this.camera.aspect = frame.width / frame.height;
    this.camera.updateProjectionMatrix();
    const scale = this.facts.look.water.mirrorScale01;
    const mw = Math.max(8, Math.round(frame.width * scale));
    const mh = Math.max(8, Math.round(frame.height * scale));
    if (!this.mirror || this.mirror.width !== mw || this.mirror.height !== mh) {
      this.mirror?.dispose();
      this.mirror = new THREE.WebGLRenderTarget(mw, mh, {
        type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
        generateMipmaps: false, depthBuffer: true, stencilBuffer: false, colorSpace: THREE.NoColorSpace,
      });
    }
    if (this.upperY !== null && (!this.upperMirror || this.upperMirror.width !== mw || this.upperMirror.height !== mh)) {
      this.upperMirror?.dispose();
      this.upperMirror = new THREE.WebGLRenderTarget(mw, mh, {
        type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
        generateMipmaps: false, depthBuffer: true, stencilBuffer: false, colorSpace: THREE.NoColorSpace,
      });
    }
    if (!this.surround) {
      // What a wet, metal or glass surface mirrors: the fog bank, the canopy and the water, blurred by how rough the surface is.
      const picture = surroundPicture(this.facts.directionToSun, fogBankColour(this.facts.look, this.facts.groups), this.facts.look.surround);
      const all = new THREE.DataTexture(picture.data, picture.width, picture.height, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping);
      all.colorSpace = THREE.LinearSRGBColorSpace;
      all.minFilter = THREE.LinearFilter;
      all.magFilter = THREE.LinearFilter;
      all.needsUpdate = true;
      const target = r.getRenderTarget();
      const blur = new THREE.PMREMGenerator(r);
      this.surround = blur.fromEquirectangular(all);
      blur.dispose();
      all.dispose();
      r.setRenderTarget(target);
      this.scene.environment = this.surround.texture;
    }
    // Where the guest is handed in sample by sample (the page's hook), the map waits for the first sample.
    this.shadowStale = true;
    if (!this.shadowWithSample) this.castShadows(r);
  }

  /**
   * The sun's shadow map, once a frame. It is drawn through a small pass of the whole scene, with the sun on
   * whatever is shown alone, so that the map is the same in every view. The water and the sky cast nothing.
   */
  private castShadows(r: THREE.WebGLRenderer): void {
    this.shadowStale = false;
    this.setGroups(null);
    // The one fog at nought and the plane that cuts nothing: what is drawn is as with no fog and no plane.
    const planes = r.clippingPlanes;
    this.mirrorFog.density = 0;
    this.scene.fog = this.mirrorFog;
    r.clippingPlanes = this.noCut;
    r.shadowMap.needsUpdate = true;
    this.water.visible = false;
    this.upper.visible = false;
    this.sky.visible = false;
    r.setRenderTarget(this.tiny);
    r.clear();
    r.render(this.scene, this.camera);
    r.clippingPlanes = planes;
    this.scene.fog = null;
    this.water.visible = true;
    this.upper.visible = this.upperY !== null;
    this.sky.visible = true;
    this.shadowMatrix.copy(this.sun.shadow.matrix);
  }

  drawSample(ctx: SampleContext): void {
    const r = ctx.frame.renderer;
    const camera = ctx.camera;
    if (this.shadowStale) this.castShadows(r);
    // The cards of the world (a maker's sheets with alpha) are cut where this sample of the frame cuts, after the
    // shadow's map is drawn with the one cut, and stand at the one cut again when the sample is drawn.
    const uncut = cutCards(this.world, cutOfSample(ctx.sample.index, ctx.sample.count, this.facts.look.surfaces.sheets.alphaCut01));
    try {
      this.drawCut(ctx);
    } finally {
      uncut();
    }
  }

  /** One sample of the outside, its cards cut already: the mirror, the world, the fog. */
  private drawCut(ctx: SampleContext): void {
    const r = ctx.frame.renderer;
    const camera = ctx.camera;
    if (ctx.diagnostic !== null && ctx.diagnostic !== LIGHT_VIEW) throw new Error(`The look of the outside cannot draw the view "${ctx.diagnostic}".`);
    this.setGroups(ctx.diagnostic === LIGHT_VIEW ? (this.alone ?? this.facts.groups.sun) : this.alone);
    const shadowTexture = this.sun.shadow.map ? this.sun.shadow.map.depthTexture : null;
    // The \`light\` view shows the light without surfaces: what stands is white for it.
    const grey = ctx.diagnostic === LIGHT_VIEW ? 1 : this.facts.look.standIn.albedo01;
    for (const material of this.solid.material as THREE.MeshStandardMaterial[]) material.color.setRGB(grey, grey, grey, THREE.LinearSRGBColorSpace);
    this.into.uLookPlain.value = ctx.diagnostic === LIGHT_VIEW ? 1 : 0;
    this.fogMaterial.uniforms.uEncode.value = ctx.diagnostic === LIGHT_VIEW ? 1 : 0;

    // 1. The water's mirror: the world turned over at the water line.
    this.world.matrixAutoUpdate = false;
    this.world.matrix.copy(this.mirrorMatrix);
    this.world.updateMatrixWorld(true);
    this.water.visible = false;
    this.upper.visible = false;
    this.into.uLookOn.value = 0;
    const planes = r.clippingPlanes;
    this.mirrorFog.density = this.mirrorFogPerM;
    this.scene.fog = this.mirrorFog;
    this.sun.shadow.matrix.copy(this.shadowMatrix).multiply(this.mirrorMatrix);
    r.clippingPlanes = this.cut;
    r.setRenderTarget(this.mirror);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(this.scene, camera);
    // 1b. The mirror of a water that stands higher: the world turned over at that water's own line, and only where
    // the camera's frustum holds some of it. The surfaces read the line they are turned back over (uLookWaterY), and
    // the sky's dome stands on it, for this pass alone.
    const raised = this.upperSeen(camera);
    if (raised) {
      const y = this.upperY as number;
      this.world.matrix.copy(this.upperMatrix);
      this.sky.position.y = y;
      this.into.uLookWaterY.value = y;
      this.world.updateMatrixWorld(true);
      this.sun.shadow.matrix.copy(this.shadowMatrix).multiply(this.upperMatrix);
      r.clippingPlanes = this.upperCut;
      const mirror = this.upperMirror as THREE.WebGLRenderTarget;
      mirror.scissor.set(...this.upperPart(camera, mirror.width, mirror.height));
      mirror.scissorTest = true;
      r.setRenderTarget(mirror);
      r.clear();
      r.render(this.scene, camera);
      this.sky.position.y = this.facts.waterY;
      this.into.uLookWaterY.value = this.facts.waterY;
    }
    // The world's pass keeps the one fog, at nought, and one plane, that cuts nothing.
    r.clippingPlanes = this.noCut;
    this.sun.shadow.matrix.copy(this.shadowMatrix);
    this.mirrorFog.density = 0;
    this.into.uLookOn.value = 1;
    this.water.visible = true;
    this.upper.visible = raised;
    this.world.matrix.identity();
    this.world.updateMatrixWorld(true);

    // 2. The world itself, with the water reading the mirror.
    const wu = this.waterMaterial.uniforms;
    wu.tMirror.value = this.mirror!.texture;
    if (raised) this.upperMaterial.uniforms.tMirror.value = this.upperMirror!.texture;
    wu.tShadow.value = shadowTexture;
    wu.uShadowMatrix.value.copy(this.shadowMatrix);
    wu.uResolution.value.set(ctx.width, ctx.height);
    r.setRenderTarget(ctx.sceneTarget);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(this.scene, camera);
    // What the renderer and the scene held before the sample stands again for every draw that is not this look's.
    r.clippingPlanes = planes;
    this.scene.fog = null;

    // 3. The fog and the sun's shafts, marched from the eye to what the pixel shows, added to the frame.
    const fu = this.fogMaterial.uniforms;
    fu.tColor.value = ctx.sceneTarget.texture;
    fu.tDepth.value = ctx.sceneTarget.depthTexture;
    (fu.uAir as ReturnType<typeof airOfTheRun>).own = ctx.sceneTarget.depthTexture;
    fu.tShadow.value = shadowTexture;
    fu.uShadowMatrix.value.copy(this.shadowMatrix);
    this.invViewProj.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    fu.uInvViewProj.value.copy(this.invViewProj);
    fu.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
    fu.uResolution.value.set(ctx.width, ctx.height);
    fu.uDither.value = ctx.sample.dither;
    ctx.accumulate(this.fogMaterial);
  }

  /** What the look is, for info(). */
  describe(): Record<string, unknown> {
    return {
      name: this.name, standIn: true, seed: this.facts.seed, triangles: this.triangles, farTrunkTriangles: this.farTriangles,
      passesASample: this.upperY === null ? ['mirror', 'world', 'fog and shafts'] : ['mirror', 'mirror of the higher water, where it is seen', 'world', 'fog and shafts'], shadowMap: this.facts.look.shadow.mapSize, diagnostics: [LIGHT_VIEW],
    };
  }
}

/** The name of the diagnostic view that shows one light group alone (the frame interface's list has it). */
export const LIGHT_VIEW = 'light';
