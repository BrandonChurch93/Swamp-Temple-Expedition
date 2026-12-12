// The air of the inside (kit/04-LOOK.md, 3. The light: "Daylight falls through the holes in the roof in pale
// gold-white shafts"; kit/03-METHOD.md, Fog and sun shafts: the shafts are not baked, they are the light in the
// drifting air). Three things, each from the look file's numbers and from what world/layout.json gives:
// a thin mist all through a room, in which the daylight of each opening stands as a shaft; a low mist that lies
// on the floor; and the dust, a few specks that drift through each shaft and light up in it.
//
// The mist is the last pass of a sample, as the fog is outside: marched from the eye to what the pixel shows,
// through the part of the way that lies in the room's own box. At each step the air takes the light of every
// shaft that reaches it (`beamShareAt`: the same cut by the opening's own edges that lights the surfaces) and a
// little of the light the room throws back.
//
// Not here yet, and said so: a thing that stands in a shaft does not shade the air behind it (the inside has no
// shadow yet); the carried light does not glow in this mist.
import * as THREE from 'three';
import { Random } from '../core/random.ts';
import { passMaterial, type SampleContext } from '../core/renderer.ts';
import { airOfTheRun } from './over-air.ts';
import { crossShareAt, crossWayOf, risenShaftsOf, splitShareAt, type Shaft } from './inside.ts';
import { lanternTimesAt, type LookNumbers, type ShaftSplit, type Triple } from './look.ts';
import type { GlowBeam, GlowMist } from './surfaces.ts';

/** A box of the layout: an area's bounds. */
export interface AirBox { min: Triple; max: Triple }

/** One shaft as the air reads it: where its light starts, and either the face of its opening or its round cone. */
export interface Beam {
  from: Triple;
  along: Triple;
  /** The opening's face the light leaves by: its middle, the way out through it, its two sides and their half lengths. Null for a round cone. */
  face: { at: Triple; out: Triple; sideA: Triple; sideB: Triple; half: [number, number] } | null;
  /** The cosines of the round cone's edge and of where its soft rim begins. */
  cone: [number, number];
  /** How far ahead of where the light starts it passes its place in the layout: there the gaps of a round cone are counted. */
  throughM: number;
  /** What hangs across the opening and lets the light through in gaps (`inside.shaftSplitByFire`); null where the light comes in whole. */
  split: ShaftSplit | null;
}

const AXES: readonly Triple[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** The beam of a shaft: the same place of the light, the same face and the same cone as ./inside.ts gives its lamp. */
export function beamOf(shaft: Shaft, soft01: number): Beam {
  const from: Triple = [shaft.through[0] - shaft.along[0] * shaft.fromM, shaft.through[1] - shaft.along[1] * shaft.fromM, shaft.through[2] - shaft.along[2] * shaft.fromM];
  const angle = Math.atan2(shaft.halfWidthM, shaft.fromM);
  const cone: [number, number] = [Math.cos(angle), Math.cos(angle * (1 - soft01))];
  if (!shaft.opening) return { from, along: shaft.along, face: null, cone, throughM: shaft.fromM, split: shaft.split ?? null };
  const { centre, size, out } = shaft.opening;
  const way = Math.sign(shaft.along[out]);
  const sides = [0, 1, 2].filter((i) => i !== out);
  const at: [number, number, number] = [centre[0], centre[1], centre[2]];
  at[out] = centre[out] + way * size[out] / 2;
  const outward: Triple = [out === 0 ? way : 0, out === 1 ? way : 0, out === 2 ? way : 0];
  return { from, along: shaft.along, face: { at, out: outward, sideA: AXES[sides[0]], sideB: AXES[sides[1]], half: [size[sides[0]] / 2, size[sides[1]] / 2] }, cone, throughM: shaft.fromM, split: shaft.split ?? null };
}

/** A beam's gaps as the card takes them: the way across and the spacing (0 where the light comes in whole). */
export const splitOf = (b: Beam): THREE.Vector4 => (b.split ? new THREE.Vector4(b.split.across[0], b.split.across[1], b.split.across[2], b.split.everyM) : new THREE.Vector4(0, 0, 0, 0));
/** And the gap's width, its soft edge, its wander and the wander's length (lengths over 0 where there are no gaps, so that nothing is divided by 0). */
/** The gaps the second way, for the card: the step and the width; 0 and 1 where the row names none (`crossShareAt` in ./inside.ts). */
export const secondOf = (b: Beam): THREE.Vector2 => (b.split && !b.face && b.split.crossEveryM !== undefined && b.split.crossPassM !== undefined ? new THREE.Vector2(b.split.crossEveryM, b.split.crossPassM) : new THREE.Vector2(0, 1));
export const gapOf = (b: Beam): THREE.Vector4 => (b.split ? new THREE.Vector4(b.split.passM, b.split.softM, b.split.wanderM, b.split.wanderEveryM) : new THREE.Vector4(0, 1, 0, 1));

/**
 * What the mist between a beam's rays holds of the whole light, for the card: the row's share (`haze01` of
 * `inside.shaftSplitByFire`) of what the gaps let through on the mean (a gap's width over the step to the next,
 * each way the row names). Mist sends light on from drop to drop, so the air between two rays is not dark: the
 * rays stand in a glow of their own light. 0 where the row names no haze: rays with plain air between.
 */
export function hazeOf(b: Beam): number {
  const s = b.split;
  if (!s || s.haze01 === undefined) return 0;
  const second = !b.face && s.crossEveryM !== undefined && s.crossPassM !== undefined ? s.crossPassM / s.crossEveryM : 1;
  return s.haze01 * (s.passM / s.everyM) * second;
}

const dot = (a: Triple, b: Triple): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * How a beam's glow in the mist thins as its light spreads below its opening (`spread01` of
 * `inside.shaftSplitByFire`): the way from where the light starts to where it passes its opening (its place in
 * the layout where it lies in none), and the power the glow falls by beyond it. A light that spreads from a point
 * lies on an area that grows by the square of the way: at 1 the power is 2, at 0 (or no number) the glow stands
 * as bright at the floor as at the opening. The light on the surfaces is not changed.
 */
export function spreadOf(b: Beam): [number, number] {
  const s = b.split;
  if (!s || s.spread01 === undefined || !(s.spread01 > 0)) return [1, 0];
  const f = b.face;
  const toM = f ? dot([f.at[0] - b.from[0], f.at[1] - b.from[1], f.at[2] - b.from[2]], f.out) / dot(b.along, f.out) : b.throughM;
  return [toM, 2 * s.spread01];
}
/** What is left of a beam's glow at a point of the air by its spread: the whole up to the opening, less beyond it (the card's own line). */
export function spreadShareAt(b: Beam, p: Triple): number {
  const [toM, power] = spreadOf(b);
  if (!(power > 0)) return 1;
  return (toM / Math.max(Math.hypot(p[0] - b.from[0], p[1] - b.from[1], p[2] - b.from[2]), toM)) ** power;
}
/** The mean of that share along the beam's middle line, from `startM` to `endM` of its way: what a wet surface mirrors of it (glowBeamsOf). */
export function spreadMeanOf(b: Beam, startM: number, endM: number): number {
  const [toM, power] = spreadOf(b);
  if (!(power > 0) || !(endM > startM)) return 1;
  const whole = Math.max(0, Math.min(endM, toM) - startM);
  const a = Math.max(startM, toM);
  const thin = endM > a ? (power === 1 ? toM * Math.log(endM / a) : (toM ** power) * (endM ** (1 - power) - a ** (1 - power)) / (1 - power)) : 0;
  return (whole + thin) / (endM - startM);
}
const ease = (t: number): number => t * t * (3 - 2 * t);

/**
 * How much of a shaft's light stands at a point of the air, 0 to 1. Through an opening: nothing before the face
 * the light leaves by; beyond it, the ray from the light's place to the point meets the face inside the opening
 * (the whole light), outside it (none), or within `softM` of its edge (eased between): the cut of `cutOf` in
 * ./inside.ts, which lights the surfaces. Without an opening: the round cone with its soft rim.
 * The pass and the specks work the same lines out on the card (BEAM_SHARE).
 */
export function beamShareAt(beam: Beam, p: Triple, softM: number): number {
  const ray: Triple = [p[0] - beam.from[0], p[1] - beam.from[1], p[2] - beam.from[2]];
  if (!beam.face) {
    const length = Math.hypot(ray[0], ray[1], ray[2]);
    if (!(length > 0)) return 1;
    const c = dot(ray, beam.along) / length;
    const rim = ease(Math.min(1, Math.max(0, (c - beam.cone[0]) / (beam.cone[1] - beam.cone[0]))));
    if (!beam.split || !(rim > 0)) return rim;
    // Under the open sky: the gaps lie across the light's own way, counted where it passes its place in the layout
    // (`crownCutOf` in ./inside.ts, which lights the surfaces).
    const ahead = dot(ray, beam.along);
    return rim * splitShareAt(beam.split, dot(ray, beam.split.across) * beam.throughM / ahead) * crossShareAt(beam.split, dot(ray, crossWayOf(beam.along, beam.split.across)) * beam.throughM / ahead);
  }
  const f = beam.face;
  const ahead = dot([p[0] - f.at[0], p[1] - f.at[1], p[2] - f.at[2]], f.out);
  if (!(ahead > 0)) return 0;
  const reach = dot([f.at[0] - beam.from[0], f.at[1] - beam.from[1], f.at[2] - beam.from[2]], f.out) / dot(ray, f.out);
  const hit: Triple = [beam.from[0] + ray[0] * reach - f.at[0], beam.from[1] + ray[1] * reach - f.at[1], beam.from[2] + ray[2] * reach - f.at[2]];
  const inA = f.half[0] - Math.abs(dot(hit, f.sideA));
  const inB = f.half[1] - Math.abs(dot(hit, f.sideB));
  const whole = ease(Math.min(1, Math.max(0, Math.min(inA, inB) / softM + 0.5)));
  if (!beam.split) return whole;
  // The gaps are counted from where the middle of the light meets the face, as `cutOf` counts them.
  const toFace = dot([f.at[0] - beam.from[0], f.at[1] - beam.from[1], f.at[2] - beam.from[2]], f.out) / dot(beam.along, f.out);
  const middle: Triple = [beam.from[0] + beam.along[0] * toFace - f.at[0], beam.from[1] + beam.along[1] * toFace - f.at[1], beam.from[2] + beam.along[2] * toFace - f.at[2]];
  return whole * splitShareAt(beam.split, dot(hit, beam.split.across) - dot(middle, beam.split.across));
}

/**
 * How much of a shaft's light stands in the MIST at a point of the air: the rays (`beamShareAt`) and, between
 * and over them, the haze's share of the whole light that came in by the opening (`hazeOf`). The surfaces take
 * the rays alone; the pass adds the second line in the same words.
 */
export function mistShareAt(beam: Beam, p: Triple, softM: number): number {
  const haze = hazeOf(beam);
  return beamShareAt(beam, p, softM) + (haze > 0 ? haze * beamShareAt({ ...beam, split: null }, p, softM) : 0);
}

/**
 * A room's beams as a wet surface mirrors their glow (./surfaces.ts, glowAt): each shaft that comes down on the
 * room's floor, as a cone of lit mist round its own middle line. The lit mist begins where the light leaves its
 * opening (at its start for a light that lies in none) and ends where the middle line meets the floor; its half
 * width grows with the way as the opening's own mean half size does, or as the round cone's edge. What a metre of
 * sight through it sends on is what the pass lays there on the mean: the shaft's light and gain, times what its
 * spread leaves of it on the mean along the lit way (spreadMeanOf), times what its
 * gaps let through and the haze between them hold (the whole light where it comes in whole), times the drifting
 * grain's mean. A shaft that runs up or along, or starts under the floor, has no glow to mirror. At most `most`.
 */
export function glowBeamsOf(look: LookNumbers, shafts: readonly Shaft[], openings: string, floorY: number, most: number): GlowBeam[] {
  const light = look.lightGroups[openings];
  const grain = look.fog.noiseFloor01 + look.fog.noiseGain / 2;
  const beams: GlowBeam[] = [];
  for (const shaft of shafts) {
    if (beams.length >= most) break;
    const b = beamOf(shaft, look.inside.shaftSoft01);
    if (!(b.along[1] < 0) || !(b.from[1] > floorY)) continue;
    const endM = (b.from[1] - floorY) / -b.along[1];
    const f = b.face;
    const startM = f ? dot([f.at[0] - b.from[0], f.at[1] - b.from[1], f.at[2] - b.from[2]], f.out) / dot(b.along, f.out) : 0;
    if (!(endM > startM)) continue;
    const widenPerM = f ? (f.half[0] + f.half[1]) / 2 / startM : Math.tan(Math.acos(b.cone[0]));
    const s = b.split;
    const second = s && !f && s.crossEveryM !== undefined && s.crossPassM !== undefined ? s.crossPassM / s.crossEveryM : 1;
    const gain = beamGainOf(look, shaft.name) * ((s ? (s.passM / s.everyM) * second : 1) + hazeOf(b)) * grain * light.strength * spreadMeanOf(b, startM, endM);
    const t = airTintOf(shaft);
    beams.push({ from: b.from, along: b.along, widenPerM, startM, endM, light: [light.colour[0] * t[0] * gain, light.colour[1] * t[1] * gain, light.colour[2] * t[2] * gain] });
  }
  return beams;
}

/** The same share on the card, for one beam handed in whole (./pool.ts lays a shaft's light on a room's water by it too). */
export const BEAM_SHARE = /* glsl */ `
// Under the open sky the gaps may lie a second way too, across the first: pencils of light, not sheets
// (crossShareAt in ./inside.ts). second is the step and the width that way; the rim and the wander are the row's.
float secondShare(vec3 p, vec3 from, vec3 along, vec2 halfSize, vec4 split, vec4 gap, vec2 second) {
  if (halfSize.x >= 0.0 || split.w <= 0.0 || second.x <= 0.0) return 1.0;
  vec3 ray = p - from;
  float ahead = dot(ray, along);
  if (ahead <= 0.0) return 0.0;
  float over = dot(ray, normalize(cross(along, split.xyz))) * halfSize.y / ahead;
  float so = (over + gap.z * sin(6.283185307179586 * over / gap.w)) / second.x;
  float go = clamp((second.y * 0.5 - abs(fract(so + 0.5) - 0.5) * second.x) / gap.y + 0.5, 0.0, 1.0);
  return go * go * (3.0 - 2.0 * go);
}
float beamShare(vec3 p, vec3 from, vec3 along, vec3 faceAt, vec3 faceOut, vec3 sideA, vec3 sideB, vec2 halfSize, vec2 cone, float softM, vec4 split, vec4 gap) {
  vec3 ray = p - from;
  if (halfSize.x < 0.0) {
    float c = dot(normalize(ray), along);
    float t = clamp((c - cone.x) / (cone.y - cone.x), 0.0, 1.0);
    float rim = t * t * (3.0 - 2.0 * t);
    if (split.w <= 0.0 || rim <= 0.0) return rim;
    // Under the open sky: the gaps lie across the light's own way, counted where it passes its place in the layout
    // (halfSize.y is that length ahead of the light's start).
    float over = dot(ray, split.xyz) * halfSize.y / dot(ray, along);
    float so = (over + gap.z * sin(6.283185307179586 * over / gap.w)) / split.w;
    float go = clamp((gap.x * 0.5 - abs(fract(so + 0.5) - 0.5) * split.w) / gap.y + 0.5, 0.0, 1.0);
    return rim * go * go * (3.0 - 2.0 * go);
  }
  float ahead = dot(p - faceAt, faceOut);
  if (ahead <= 0.0) return 0.0;
  float reach = dot(faceAt - from, faceOut) / dot(ray, faceOut);
  vec3 hit = from + ray * reach - faceAt;
  float inA = halfSize.x - abs(dot(hit, sideA));
  float inB = halfSize.y - abs(dot(hit, sideB));
  float t = clamp(min(inA, inB) / softM + 0.5, 0.0, 1.0);
  float whole = t * t * (3.0 - 2.0 * t);
  // What hangs across the opening lets the light through in gaps (splitShareAt in ./inside.ts): split is the way
  // across and the gaps' spacing (0: no gaps), gap the gap's width, its soft edge, its wander and the wander's length.
  if (split.w <= 0.0) return whole;
  // The gaps are counted from where the middle of the light meets the face.
  vec3 middle = from + along * (dot(faceAt - from, faceOut) / dot(along, faceOut)) - faceAt;
  float across = dot(hit - middle, split.xyz);
  float s = (across + gap.z * sin(6.283185307179586 * across / gap.w)) / split.w;
  float g = clamp((gap.x * 0.5 - abs(fract(s + 0.5) - 0.5) * split.w) / gap.y + 0.5, 0.0, 1.0);
  return whole * g * g * (3.0 - 2.0 * g);
}
`;

/**
 * How dense the air of a room is at a height over its floor, for one value of the drifting noise (0 to 1): the
 * thin mist all through, and the low mist that thins by its own height (`inside.mistPerM`, `inside.lowMistPerM`,
 * `inside.lowMistHeightM`), both in the fog's own drifting grain (`fog.noiseFloor01`, `fog.noiseGain`).
 */
export function mistAt(look: LookNumbers, overFloorM: number, noise01: number): number {
  const n = look.inside;
  return (n.mistPerM + n.lowMistPerM * Math.exp(-Math.max(overFloorM, 0) / n.lowMistHeightM)) * (look.fog.noiseFloor01 + look.fog.noiseGain * noise01);
}

/**
 * What the group's light is multiplied by in a shaft's air, red, green and blue: the shaft's own air tint where the
 * look file's row names one (`airTint` of `inside.shaftMistTimesByFire`), and its tint, as on the stone, where it
 * names none. So a hole can stand cool and dim on the stone under it and still light the mist of its end of a room.
 */
export function airTintOf(shaft: Shaft): Triple {
  return shaft.airTint ?? shaft.tint;
}

/**
 * What the mist sends toward the eyes of a shaft's light that stands in it, to one unit of that light: one share in
 * the whole sphere, times the look file's gain for a shaft (`inside.shaftMistTimes`), times that shaft's own number
 * where the look file has a row for the name of its opening's entry of `fires` (`inside.shaftMistTimesByFire`). A
 * shaft with no row, and a call that names none, has the gain as it stands.
 */
export function beamGainOf(look: LookNumbers, fire?: string): number {
  const own = fire === undefined ? undefined : look.inside.shaftMistTimesByFire[fire];
  return look.inside.shaftMistTimes * (own === undefined ? 1 : own) / (4 * Math.PI);
}

/**
 * The light of the murk in a room's water, for an eye under its top: the colour of the murk of water that stands
 * under a roof (`water.roomMurkColour`), by the look file's share (`water.roomMurkLight`), of the daylight the
 * room throws on its water from all round (the soft light's mean of above and below, as the room's mist has it).
 */
export function roomMurkOf(look: LookNumbers, openings: string): Triple {
  const light = look.lightGroups[openings];
  const n = look.inside;
  const on = light.strength * n.bounce01 * (1 + n.bounceBelowTimes) / 2 * look.water.roomMurkLight;
  const c = look.water.roomMurkColour;
  return [c[0] * light.colour[0] * on, c[1] * light.colour[1] * on, c[2] * light.colour[2] * on];
}

/** What the murk of a room's water gives back of a shaft's light that falls into it: the murk's own hue (its colour over its largest share), by the share the water's murk sends on of any light from above (`water.murkLight`). */
export function murkBeamOf(look: LookNumbers): Triple {
  const c = look.water.roomMurkColour;
  const most = Math.max(c[0], c[1], c[2]);
  const by = most > 0 ? look.water.murkLight / most : 0;
  return [c[0] * by, c[1] * by, c[2] * by];
}

/**
 * The air of a room that stands open to the sky (`inside.openSkyByArea` of the look file, by the area's id): how
 * many times the common mist it holds, and what its mist sends on of the sky's light from all round (the sky's
 * colour at the horizon, times its strength, times the row's share). A room without a row keeps the common mist
 * and takes nothing of the sky.
 */
export function openAirOf(look: LookNumbers, id: string): { mistTimes: number; sky: Triple } {
  const row = look.inside.openSkyByArea[id];
  if (!row) return { mistTimes: 1, sky: [0, 0, 0] };
  const by = row.strength * row.mistSky01;
  return { mistTimes: row.mistTimes, sky: [row.horizonColour[0] * by, row.horizonColour[1] * by, row.horizonColour[2] * by] };
}

/**
 * The mist of one room, by its area's id: the thin mist a metre, the low mist a metre at the floor, and the height
 * the low mist thins over. The thin and the low mist are the common ones (`inside.mistPerM`, `inside.lowMistPerM`)
 * times the open room's own number (`openAirOf`); the low mist is taken once more times the room's row of
 * `inside.lowMistTimesByArea`, where it has one: a room whose light falls from high holes keeps its glow at the
 * holes and not in a pool on the floor. A room with no row holds the common low mist.
 */
export function roomMistOf(look: LookNumbers, id: string): readonly [number, number, number] {
  const n = look.inside;
  const open = openAirOf(look, id);
  const low = n.lowMistTimesByArea[id] ?? 1;
  return [n.mistPerM * open.mistTimes, n.lowMistPerM * open.mistTimes * low, n.lowMistHeightM];
}

/** The mist's pass: `steps` steps of the way inside the room's box, `shafts` beams. */
export const airFrag = (steps: number, shafts: number) => /* glsl */ `
precision highp float;
precision highp sampler3D;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform float uAir;
uniform sampler3D tNoise;
uniform mat4 uInvViewProj;
uniform vec3 uCamPos;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDither;
uniform float uWeight;
uniform vec3 uNoiseScale;
uniform vec3 uDrift;
uniform vec2 uNoise;
uniform vec3 uBoxMin;
uniform vec3 uBoxMax;
uniform vec4 uMist;
uniform vec3 uAmbient;
uniform float uSoftM;
uniform vec3 uLampPos;
uniform vec3 uLampColor;
uniform vec2 uLamp;
uniform vec3 uFrom[${Math.max(shafts, 1)}];
uniform vec3 uAlong[${Math.max(shafts, 1)}];
uniform vec3 uFaceAt[${Math.max(shafts, 1)}];
uniform vec3 uFaceOut[${Math.max(shafts, 1)}];
uniform vec3 uSideA[${Math.max(shafts, 1)}];
uniform vec3 uSideB[${Math.max(shafts, 1)}];
uniform vec2 uHalf[${Math.max(shafts, 1)}];
uniform vec2 uCone[${Math.max(shafts, 1)}];
uniform vec4 uSplit[${Math.max(shafts, 1)}];
uniform vec4 uGap[${Math.max(shafts, 1)}];
uniform vec2 uSecond[${Math.max(shafts, 1)}];
uniform float uHaze[${Math.max(shafts, 1)}];
uniform vec2 uSpread[${Math.max(shafts, 1)}];
uniform vec3 uLight[${Math.max(shafts, 1)}];
uniform vec4 uSunk;
uniform vec3 uMurk;
uniform vec3 uMurkBeam;
out vec4 outColor;
const int STEPS = ${steps};
const int SHAFTS = ${shafts};
${BEAM_SHARE}
// A beam's glow thins as its light spreads below its opening (spreadOf): the way to the opening and the power.
float spreadShare(vec3 p, vec3 from, vec2 spread) {
  if (spread.y <= 0.0) return 1.0;
  return pow(spread.x / max(length(p - from), spread.x), spread.y);
}
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec3 col = texelFetch(tColor, px, 0).rgb;
  if (uAir < 0.5) {
    // A line of the words that float, drawn alone: it stands over the air (airOfTheRun, ./over-air.ts).
    outColor = vec4(col * uWeight, uWeight);
    return;
  }
  float depth = texelFetch(tDepth, px, 0).r;
  vec2 ndc = gl_FragCoord.xy / uResolution * 2.0 - 1.0;
  vec4 wp = uInvViewProj * vec4(ndc, depth * 2.0 - 1.0, 1.0);
  vec3 ray = wp.xyz / wp.w - uCamPos;
  float dist = length(ray);
  vec3 dir = ray / dist;
  // The part of the way that lies in the room's own box: the air of a room ends at its walls.
  vec3 safe = mix(dir, vec3(0.000001), lessThan(abs(dir), vec3(0.000001)));
  vec3 t0 = (uBoxMin - uCamPos) / safe;
  vec3 t1 = (uBoxMax - uCamPos) / safe;
  vec3 lo = min(t0, t1);
  vec3 hi = max(t0, t1);
  float tIn = max(max(lo.x, lo.y), max(lo.z, 0.0));
  float tOut = min(min(hi.x, hi.y), min(hi.z, dist));
  if (tOut <= tIn) {
    outColor = vec4(col * uWeight, uWeight);
    return;
  }
  // One fixed value a pixel from whole-number arithmetic, as the fog's march has it: what is left of the steps reads as fine grain.
  uint hx = uint(px.x) * 1664525u + uint(px.y) * 1013904223u + 374761393u;
  hx ^= hx >> 15; hx *= 2246822519u; hx ^= hx >> 13; hx *= 3266489917u; hx ^= hx >> 16;
  float jitter = fract(float(hx >> 8) / 16777216.0 + uDither);
  float stepLen = (tOut - tIn) / float(STEPS);
  float T = 1.0;
  vec3 L = vec3(0.0);
  for (int i = 0; i < STEPS; i++) {
    vec3 p = uCamPos + dir * (tIn + (float(i) + jitter) * stepLen);
    float n = texture(tNoise, p * uNoiseScale + uDrift * uTime).r;
    float dens = (uMist.x + uMist.y * exp(-max(p.y - uMist.w, 0.0) / uMist.z)) * (uNoise.x + uNoise.y * n);
    vec3 S = uAmbient;
    for (int k = 0; k < SHAFTS; k++) S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * beamShare(p, uFrom[k], uAlong[k], uFaceAt[k], uFaceOut[k], uSideA[k], uSideB[k], uHalf[k], uCone[k], uSoftM, uSplit[k], uGap[k]) * secondShare(p, uFrom[k], uAlong[k], uHalf[k], uSplit[k], uGap[k], uSecond[k]);
    // The haze between the rays: the whole light that came in by the opening, at the row's share (hazeOf).
    for (int k = 0; k < SHAFTS; k++) if (uHaze[k] > 0.0) S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * (uHaze[k] * beamShare(p, uFrom[k], uAlong[k], uFaceAt[k], uFaceOut[k], uSideA[k], uSideB[k], uHalf[k], uCone[k], uSoftM, vec4(0.0), uGap[k]));
    if (uSunk.z > 0.5 && p.y < uSunk.x) {
      // The eye is under a room's water and so is this place: not mist but murk, as thick as the length of sight
      // in a room's water (water.roomSightM: the same length by which an eye over it sees its bed) makes it, drifting as the mist drifts. It is lit from above: by the daylight the room
      // throws on its water and by the shafts that fall into it, in the water's own hue, less the deeper it lies.
      dens = uSunk.y * (uNoise.x + uNoise.y * n);
      S = (uMurk + (S - uAmbient) * uMurkBeam) * exp(-(uSunk.x - p.y) * uSunk.y);
    }
    float a = exp(-dens * stepLen);
    L += T * S * (1.0 - a);
    T *= a;
  }
  // The carried light in the mist near it, as the fog of the outside has it: the sum along the way of what a small
  // flame sends to all sides alike, worked out whole, so the glow has no grain of the march in it. It ends at the
  // room's walls and at what the eyes meet, and the mist is taken as it stands at the flame's own height.
  vec3 toLamp = uLampPos - uCamPos;
  float along = dot(toLamp, dir);
  float aside = sqrt(max(dot(toLamp, toLamp) - along * along, 0.0) + uLamp.x * uLamp.x);
  float farT = min(tOut, along + uLamp.y);
  float nearT = max(tIn, along - uLamp.y);
  float lampDens = uMist.x + uMist.y * exp(-max(uLampPos.y - uMist.w, 0.0) / uMist.z);
  L += uLampColor * (0.0795775 * lampDens * max(atan((farT - along) / aside) - atan((nearT - along) / aside), 0.0) / aside);
  outColor = vec4((col * T + L) * uWeight, uWeight);
}
`;

/**
 * What the flame of the carried light gives the mist of a room to send on: its colour, times its strength inside
 * (the look file's `inside.lanternTimes`, or the room's own number of `inside.lanternTimesByArea` where the room
 * whose mist it is, `areaId`, has a row), times the share the air near a flame turns toward the eyes
 * (`lightGroups.lantern.fogScatter`, the fog's own number). Nothing where no light is carried.
 */
export function lampGlowOf(look: LookNumbers, carried: boolean, areaId: string | null = null): Triple {
  const l = look.lantern;
  const k = carried ? l.strength * lanternTimesAt(look, areaId) * l.fogScatter : 0;
  return [l.colour[0] * k, l.colour[1] * k, l.colour[2] * k];
}

const DUST_VERT = /* glsl */ `
uniform vec3 uBoxMin;
uniform vec3 uBoxSize;
uniform vec3 uVelocity;
uniform float uTime;
uniform float uSizeM;
uniform float uPxPerM;
uniform vec3 uFrom;
uniform vec3 uAlong;
uniform vec3 uFaceAt;
uniform vec3 uFaceOut;
uniform vec3 uSideA;
uniform vec3 uSideB;
uniform vec2 uHalf;
uniform vec2 uCone;
uniform float uSoftM;
uniform vec4 uSplit;
uniform vec4 uGap;
uniform vec2 uSecond;
varying float vLight;
${BEAM_SHARE}
void main() {
  // A speck drifts with the air and comes in again at the other side of its shaft's box: it lights up in the shaft alone.
  vec3 p = uBoxMin + mod(position + uVelocity * uTime, uBoxSize);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float px = uSizeM * uPxPerM / max(-mv.z, 0.001);
  gl_PointSize = max(px, 1.0);
  // A speck smaller than a pixel is drawn a pixel wide and as much dimmer as it is smaller.
  float cover = min(px, 1.0);
  vLight = beamShare(p, uFrom, uAlong, uFaceAt, uFaceOut, uSideA, uSideB, uHalf, uCone, uSoftM, uSplit, uGap) * secondShare(p, uFrom, uAlong, uHalf, uSplit, uGap, uSecond) * cover * cover;
}
`;

const DUST_FRAG = /* glsl */ `
uniform vec3 uColour;
varying float vLight;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float disc = 1.0 - smoothstep(0.2, 0.25, dot(d, d));
  gl_FragColor = vec4(uColour * (vLight * disc), 1.0);
}
`;

/** The box a shaft's specks drift in: from the face of its opening (or its place) along the light to where it leaves the room, as wide as the light and its soft edge. */
export function dustBoxOf(shaft: Shaft, room: AirBox, softM: number): AirBox {
  const start = shaft.through;
  let reach = Infinity;
  for (let i = 0; i < 3; i += 1) {
    if (shaft.along[i] > 0) reach = Math.min(reach, (room.max[i] - start[i]) / shaft.along[i]);
    if (shaft.along[i] < 0) reach = Math.min(reach, (room.min[i] - start[i]) / shaft.along[i]);
  }
  if (!(reach > 0) || !Number.isFinite(reach)) reach = 0;
  const end: Triple = [start[0] + shaft.along[0] * reach, start[1] + shaft.along[1] * reach, start[2] + shaft.along[2] * reach];
  // The light spreads from its place: at the far end it is as much wider as the way is longer.
  const widen = (shaft.fromM + reach) / shaft.fromM;
  const half: Triple = shaft.opening ? [shaft.opening.size[0] / 2, shaft.opening.size[1] / 2, shaft.opening.size[2] / 2] : [shaft.halfWidthM, shaft.halfWidthM, shaft.halfWidthM];
  const min: [number, number, number] = [0, 0, 0];
  const max: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    const out = shaft.opening ? shaft.opening.out === i : false;
    const a = out ? 0 : half[i] + softM;
    min[i] = Math.max(room.min[i], Math.min(start[i] - a, end[i] - a * widen));
    max[i] = Math.min(room.max[i], Math.max(start[i] + a, end[i] + a * widen));
  }
  return { min, max };
}

/** The specks of one shaft: their places in its box, from the seed and the shaft's name alone; `perCubicM` of them to a cubic metre of the box. */
export function specksOf(seed: number, shaft: Shaft, box: AirBox, perCubicM: number): Float32Array {
  const size: Triple = [box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]];
  const count = Math.round(Math.max(size[0], 0) * Math.max(size[1], 0) * Math.max(size[2], 0) * perCubicM);
  const s = new Random(seed).stream(`world.look.dust/${shaft.name}`);
  const places = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) for (let k = 0; k < 3; k += 1) places[i * 3 + k] = s.next() * size[k];
  return places;
}

const vec = (t: Triple, by = 1) => new THREE.Vector3(t[0] * by, t[1] * by, t[2] * by);

/** The floor of each area of the layout that names one (`floor_y`), by the area's id. */
export function floorsOf(layout: unknown): Record<string, number> {
  const areas = layout !== null && typeof layout === 'object' && Array.isArray((layout as { areas?: unknown }).areas) ? (layout as { areas: unknown[] }).areas : [];
  const floors: Record<string, number> = {};
  for (const a of areas) {
    const area = a as { id?: unknown; floor_y?: unknown };
    if (area !== null && typeof area === 'object' && typeof area.floor_y === 'number') floors[String(area.id)] = area.floor_y;
  }
  return floors;
}

/** The numbers of a room's pass that the room's row of `inside.risenAirByArea` sets anew: its mist, the light it throws back, and each shaft's light, gaps, haze and spread in the air. */
type AirWear = Record<'uMist' | 'uAmbient' | 'uSplit' | 'uGap' | 'uSecond' | 'uHaze' | 'uSpread' | 'uLight', unknown>;
const WORN: readonly (keyof AirWear)[] = ['uMist', 'uAmbient', 'uSplit', 'uGap', 'uSecond', 'uHaze', 'uSpread', 'uLight'];

/**
 * What the mist sends toward the eyes of a shaft's light while water has risen in its room: `beamGainOf`, with the
 * shaft's number of the room's row of `inside.risenAirByArea` (`mistTimes`) in place of its row of
 * `inside.shaftMistTimesByFire` where the row names one.
 */
export function risenGainOf(look: LookNumbers, id: string, fire: string): number {
  const own = look.inside.risenAirByArea?.[id]?.shafts[fire]?.mistTimes;
  return own === undefined ? beamGainOf(look, fire) : look.inside.shaftMistTimes * own / (4 * Math.PI);
}

/**
 * The mist of one room while water has risen in it (`roomMistOf` for the way in): the thin mist times the row's
 * `mistTimes`, the low mist by the row's `lowMistTimes` in place of the room's row of `inside.lowMistTimesByArea`,
 * and the same height. A room with no row of `inside.risenAirByArea` holds the mist of the way in.
 */
export function risenMistOf(look: LookNumbers, id: string): readonly [number, number, number] {
  const row = look.inside.risenAirByArea?.[id];
  if (!row) return roomMistOf(look, id);
  const n = look.inside;
  const open = openAirOf(look, id);
  return [n.mistPerM * open.mistTimes * row.mistTimes, n.lowMistPerM * open.mistTimes * row.lowMistTimes, n.lowMistHeightM];
}

interface RoomAir { pass: THREE.RawShaderMaterial; shafts: number; dust: THREE.Group; specks: THREE.ShaderMaterial[]; base: AirWear; risen: AirWear | null }

/** A mirror of a room's water as the mist reads it: what the mirror holds, how far each place of it lies, its size. */
export interface MirrorOfWater { texture: THREE.Texture; depthTexture: THREE.Texture | null; width: number; height: number }

/** One triangle that covers a whole target, as the drawer's own passes have it. */
function wholeTarget(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  return g;
}

/** The air of the rooms: for each inside area its mist's pass and its specks, made when the eyes first stand in it. */
export class InsideAir {
  private readonly rooms = new Map<string, RoomAir>();
  private steps: number;
  private readonly invViewProj = new THREE.Matrix4();
  private lampAt: Triple | null = null;
  /** What draws the mist over a mirror of risen water (`onMirror`): one triangle over the whole target. */
  private readonly whole = new THREE.Mesh(wholeTarget());
  private readonly wholeScene = new THREE.Scene();
  private readonly wholeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor(private readonly facts: { look: LookNumbers; seed: number; shafts: readonly Shaft[]; floors: Readonly<Record<string, number>>; noise: THREE.Data3DTexture; openings: string; steps: number }) {
    if (!facts.look.lightGroups[facts.openings]) throw new Error(`The look file has no light group "${facts.openings}": the air of the inside has no daylight.`);
    const n = facts.look.inside;
    if (!(n.mistPerM >= 0) || !(n.lowMistPerM >= 0)) throw new Error(`The mist of the inside is ${n.mistPerM} and ${n.lowMistPerM} a metre in the look file: a mist is 0 or more.`);
    if (!(n.lowMistHeightM > 0)) throw new Error(`The low mist of the inside is ${n.lowMistHeightM} m high in the look file: it thins over a height over 0.`);
    if (!(n.shaftMistTimes >= 0)) throw new Error(`The mist of the inside sends ${n.shaftMistTimes} times a shaft's light toward the eyes in the look file: that share is 0 or more.`);
    this.steps = facts.steps;
  }

  /** Says where the carried light is now, or that nobody carries one (null): its glow stands in the mist round it. */
  setLantern(at: Triple | null): void {
    this.lampAt = at;
  }

  /** The beams of a room and its mist, as a wet surface mirrors their glow: the pass's own shafts, floor and mist. */
  glowOf(id: string, box: AirBox, most: number): { beams: GlowBeam[]; mist: GlowMist } {
    const { look, openings } = this.facts;
    const floor = this.facts.floors[id] ?? box.min[1];
    return {
      beams: glowBeamsOf(look, this.facts.shafts.filter((s) => s.area === id), openings, floor, most),
      mist: [...roomMistOf(look, id), floor],
    };
  }

  /** How many steps the mist's march takes: the fog's own number for the tier. */
  setSteps(steps: number): void {
    if (steps === this.steps) return;
    this.steps = steps;
    for (const room of this.rooms.values()) {
      room.pass.fragmentShader = airFrag(steps, room.shafts);
      room.pass.needsUpdate = true;
    }
  }

  private room(id: string, box: AirBox): RoomAir {
    const have = this.rooms.get(id);
    if (have) return have;
    const { look, seed, noise, openings } = this.facts;
    const n = look.inside;
    const light = look.lightGroups[openings];
    const shafts = this.facts.shafts.filter((s) => s.area === id);
    const beams = shafts.map((s) => beamOf(s, n.shaftSoft01));
    const none: Triple = [0, 0, 0];
    // What a shaft's light is where it falls: the group's colour and strength, times the shaft's own tint.
    const lightOf = (s: Shaft): Triple => [light.colour[0] * light.strength * s.tint[0], light.colour[1] * light.strength * s.tint[1], light.colour[2] * light.strength * s.tint[2]];
    // The same in the shaft's air: its air tint where the look file names one, in place of its tint.
    const airLightOf = (s: Shaft): Triple => { const t = airTintOf(s); return [light.colour[0] * light.strength * t[0], light.colour[1] * light.strength * t[1], light.colour[2] * light.strength * t[2]]; };
    const list = <T>(of: (b: Beam, i: number) => T, empty: T): T[] => (beams.length > 0 ? beams.map(of) : [empty]);
    // The light the room throws back, as the air meets it from all round: the soft light's mean of above and below,
    // on the look file's one plain grey (the room's own grey has no number of its own).
    const back = light.strength * n.bounce01 * (1 + n.bounceBelowTimes) / 2 / Math.PI * look.standIn.albedo01;
    const floor = this.facts.floors[id] ?? box.min[1];
    const open = openAirOf(look, id);
    const pass = passMaterial(airFrag(this.steps, beams.length), {
      tColor: { value: null }, tDepth: { value: null }, tNoise: { value: noise },
      uInvViewProj: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() }, uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 }, uDither: { value: 0 }, uWeight: { value: 1 },
      uNoiseScale: { value: vec(look.fog.noiseScalePerM) }, uDrift: { value: vec(look.fog.driftPerSecond) }, uNoise: { value: new THREE.Vector2(look.fog.noiseFloor01, look.fog.noiseGain) },
      uBoxMin: { value: vec(box.min) }, uBoxMax: { value: vec(box.max) },
      uMist: { value: new THREE.Vector4(...roomMistOf(look, id), floor) },
      uAmbient: { value: vec(light.colour, back).add(vec(open.sky)) }, uSoftM: { value: n.shaftEdgeSoftM },
      uLampPos: { value: new THREE.Vector3() }, uLampColor: { value: new THREE.Vector3() }, uLamp: { value: new THREE.Vector2(look.lantern.nearM, look.lantern.reachM) },
      uFrom: { value: list((b) => vec(b.from), vec(none)) }, uAlong: { value: list((b) => vec(b.along), vec(none)) },
      uFaceAt: { value: list((b) => vec(b.face ? b.face.at : none), vec(none)) }, uFaceOut: { value: list((b) => vec(b.face ? b.face.out : none), vec(none)) },
      uSideA: { value: list((b) => vec(b.face ? b.face.sideA : none), vec(none)) }, uSideB: { value: list((b) => vec(b.face ? b.face.sideB : none), vec(none)) },
      uHalf: { value: list((b) => new THREE.Vector2(b.face ? b.face.half[0] : -1, b.face ? b.face.half[1] : b.throughM), new THREE.Vector2(-1, -1)) },
      uCone: { value: list((b) => new THREE.Vector2(b.cone[0], b.cone[1]), new THREE.Vector2(0, 1)) },
      uSplit: { value: list((b) => splitOf(b), new THREE.Vector4(0, 0, 0, 0)) }, uGap: { value: list((b) => gapOf(b), new THREE.Vector4(0, 1, 0, 1)) }, uSecond: { value: list((b) => secondOf(b), new THREE.Vector2(0, 1)) }, uHaze: { value: list((b) => hazeOf(b), 0) }, uSpread: { value: list((b) => new THREE.Vector2(...spreadOf(b)), new THREE.Vector2(1, 0)) },
      // Air that sent a shaft's light to all sides alike would give a share of one in the whole sphere. Mist does not:
      // its drops send most of the light on along its way and to the sides near it, so a beam seen across the room
      // stands bright against the haze beside it. `inside.shaftMistTimes` is that gain, for the shafts alone; the
      // light the room throws back (uAmbient) meets the mist from all round and keeps its plain share.
      uLight: { value: list((_b, i) => vec(airLightOf(shafts[i]), beamGainOf(look, shafts[i].name)), vec(none)) },
      // For an eye under a room's water (`passOf`): the height of the water's top, one over the length of sight in
      // it, and whether the eye is under it now; the murk's own light; the hue and share the murk gives a shaft's light.
      uSunk: { value: new THREE.Vector4(0, 1 / look.water.roomSightM, 0, 0) }, uMurk: { value: vec(roomMurkOf(look, openings)) }, uMurkBeam: { value: vec(murkBeamOf(look)) },
    }, true);
    pass.uniforms.uAir = airOfTheRun(pass.uniforms as { tDepth: { value: unknown } });
    // The room's air on the way in, and its air while water has risen in it (`inside.risenAirByArea`, the flood of
    // the escape): the same pass with the same text, its mist, its thrown-back light and its shafts' light, gaps,
    // haze and spread set anew from the row (`wearRisen`). No place, way, face or cone of a shaft is moved.
    const base = Object.fromEntries(WORN.map((k) => [k, pass.uniforms[k].value])) as AirWear;
    const row = n.risenAirByArea?.[id];
    let risen: AirWear | null = null;
    if (row) {
      // The air wears the row on the shafts it was handed (`facts.shafts`); a name of the row that is none of them
      // has nothing of this air to wear. That a name is a shaft of the room at all is proven loudly where the
      // layout's own shafts wear the row (./inside.ts, InsideLook and risenShaftsOf), not here.
      const carried = { ...row, shafts: Object.fromEntries(Object.entries(row.shafts).filter(([name]) => this.facts.shafts.some((s) => s.area === id && s.name === name))) };
      const worn = risenShaftsOf(this.facts.shafts, id, carried).filter((s) => s.area === id);
      const wornBeams = worn.map((s) => beamOf(s, n.shaftSoft01));
      const each = <T>(of: (b: Beam, i: number) => T, empty: T): T[] => (wornBeams.length > 0 ? wornBeams.map(of) : [empty]);
      risen = {
        uMist: new THREE.Vector4(...risenMistOf(look, id), floor),
        uAmbient: new THREE.Vector3(light.colour[0] * row.backTint[0], light.colour[1] * row.backTint[1], light.colour[2] * row.backTint[2]).multiplyScalar(back * row.backTimes).add(vec(open.sky)),
        uSplit: each((b) => splitOf(b), new THREE.Vector4(0, 0, 0, 0)), uGap: each((b) => gapOf(b), new THREE.Vector4(0, 1, 0, 1)), uSecond: each((b) => secondOf(b), new THREE.Vector2(0, 1)),
        uHaze: each((b) => hazeOf(b), 0), uSpread: each((b) => new THREE.Vector2(...spreadOf(b)), new THREE.Vector2(1, 0)),
        uLight: each((_b, i) => vec(airLightOf(worn[i]), risenGainOf(look, id, worn[i].name)), vec(none)),
      };
    }
    // The specks: one cloud for each shaft, in the shaft's own box, riding the mist's drift.
    const dust = new THREE.Group();
    dust.name = 'the dust in the shafts';
    const specks: THREE.ShaderMaterial[] = [];
    const drift = look.fog.driftPerSecond;
    const scale = look.fog.noiseScalePerM;
    const velocity: Triple = [scale[0] !== 0 ? -drift[0] / scale[0] : 0, scale[1] !== 0 ? -drift[1] / scale[1] : 0, scale[2] !== 0 ? -drift[2] / scale[2] : 0];
    shafts.forEach((shaft, i) => {
      const b = beams[i];
      const dustBox = dustBoxOf(shaft, box, n.shaftEdgeSoftM);
      const places = specksOf(seed, shaft, dustBox, look.dust.perCubicM);
      if (places.length === 0) return;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(places, 3));
      const material = new THREE.ShaderMaterial({
        vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, depthTest: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: {
          uBoxMin: { value: vec(dustBox.min) }, uBoxSize: { value: new THREE.Vector3(dustBox.max[0] - dustBox.min[0], dustBox.max[1] - dustBox.min[1], dustBox.max[2] - dustBox.min[2]) },
          uVelocity: { value: vec(velocity) }, uTime: { value: 0 }, uSizeM: { value: look.dust.sizeM }, uPxPerM: { value: 1 },
          uFrom: { value: vec(b.from) }, uAlong: { value: vec(b.along) }, uFaceAt: { value: vec(b.face ? b.face.at : none) }, uFaceOut: { value: vec(b.face ? b.face.out : none) },
          uSideA: { value: vec(b.face ? b.face.sideA : none) }, uSideB: { value: vec(b.face ? b.face.sideB : none) },
          uHalf: { value: new THREE.Vector2(b.face ? b.face.half[0] : -1, b.face ? b.face.half[1] : b.throughM) }, uCone: { value: new THREE.Vector2(b.cone[0], b.cone[1]) },
          uSoftM: { value: n.shaftEdgeSoftM }, uSplit: { value: splitOf(b) }, uGap: { value: gapOf(b) }, uSecond: { value: secondOf(b) },
          // A speck gives the light back to all sides as a plain surface does, `dust.brightness` of it.
          uColour: { value: vec(lightOf(shaft), look.dust.brightness / Math.PI) },
        },
      });
      const cloud = new THREE.Points(geometry, material);
      cloud.name = `the dust in "${shaft.name}"`;
      cloud.frustumCulled = false;
      dust.add(cloud);
      specks.push(material);
    });
    const made: RoomAir = { pass, shafts: beams.length, dust, specks, base, risen };
    this.rooms.set(id, made);
    return made;
  }

  /**
   * Lays the air of a room as it stands while water has risen in it (`risen`), or as it stands on the way in: the
   * numbers of the room's row of `inside.risenAirByArea` in the room's own pass, for the mirror of its water and for
   * the sample's last pass alike. A room with no row is never moved.
   */
  wearRisen(id: string, box: AirBox, risen: boolean): void {
    const room = this.room(id, box);
    if (!room.risen) return;
    const now = risen ? room.risen : room.base;
    for (const k of WORN) room.pass.uniforms[k].value = now[k];
  }

  /** The specks of a room for one sample, set to the sample's time and picture: laid into the scene before it is drawn. */
  dustOf(id: string, box: AirBox, ctx: SampleContext): THREE.Group {
    const room = this.room(id, box);
    for (const material of room.specks) {
      material.uniforms.uTime.value = ctx.time ?? 0;
      // How many pixels a metre is at one metre from the eye.
      material.uniforms.uPxPerM.value = ctx.height * ctx.camera.projectionMatrix.elements[5] / 2;
    }
    return room.dust;
  }

  /**
   * Lays the room's mist on a mirror of its water, into `into`: the mirror of water that has risen in the room
   * (./pool.ts, `begin`), before the water's sheets read it. The picture takes its mist as the sample's last pass,
   * after the sheets are drawn, so a mirror without this holds no mist: where the picture shows a place by its
   * mist alone (a far opening with the dark behind it) such a mirror is black, and the water shows a black hole.
   *
   * The pass is the room's own, with its own text: the mist does not change when the world is turned over at the
   * water's line (`turned`), so the eye is turned over in its place and the way is marched as it runs in the world
   * as it stands, from the water's line on (the box of the room's air is cut at `waterY` for this draw alone). The
   * way from the eye to the water is laid on the sheet's pixel by the sample's last pass, as on all else. The
   * pass's own numbers stand as they stood when this returns, but for those `passOf` sets anew for the picture.
   */
  onMirror(id: string, box: AirBox, ctx: SampleContext, mirror: MirrorOfWater, into: THREE.WebGLRenderTarget, turned: THREE.Matrix4, waterY: number): void {
    const pass = this.room(id, box).pass;
    const u = pass.uniforms;
    const boxMin = u.uBoxMin.value as THREE.Vector3;
    const floor = boxMin.y;
    const weight = u.uWeight.value as number;
    const sunk = (u.uSunk.value as THREE.Vector4).z;
    const r = ctx.frame.renderer;
    try {
      boxMin.y = Math.max(floor, waterY);
      u.uWeight.value = 1;
      (u.uSunk.value as THREE.Vector4).z = 0;
      u.tColor.value = mirror.texture;
      u.tDepth.value = mirror.depthTexture;
      (u.uAir as ReturnType<typeof airOfTheRun>).own = mirror.depthTexture;
      this.invViewProj.copy(ctx.camera.matrixWorld).multiply(ctx.camera.projectionMatrixInverse).premultiply(turned);
      u.uInvViewProj.value.copy(this.invViewProj);
      u.uCamPos.value.setFromMatrixPosition(ctx.camera.matrixWorld).applyMatrix4(turned);
      u.uResolution.value.set(mirror.width, mirror.height);
      u.uDither.value = ctx.sample.dither;
      u.uTime.value = ctx.time ?? 0;
      if (this.lampAt) u.uLampPos.value.set(...this.lampAt);
      u.uLampColor.value.set(...lampGlowOf(this.facts.look, this.lampAt !== null, id));
      this.whole.material = pass;
      this.whole.frustumCulled = false;
      if (this.whole.parent !== this.wholeScene) this.wholeScene.add(this.whole);
      r.setRenderTarget(into);
      r.setClearColor(0x000000, 1);
      r.clear();
      r.render(this.wholeScene, this.wholeCamera);
    } finally {
      boxMin.y = floor;
      u.uWeight.value = weight;
      (u.uSunk.value as THREE.Vector4).z = sunk;
    }
  }

  /**
   * The mist's pass of a room for one sample: it reads the sample's picture and its depth, and adds the sample to the frame.
   * Where the room holds water at this sample and the eye is under its top, the way under the water is murk.
   */
  passOf(id: string, box: AirBox, ctx: SampleContext, waterY: number | null = null): THREE.RawShaderMaterial {
    const u = this.room(id, box).pass.uniforms;
    // The water of the room at this sample, where it has any (`waterY`): an eye under its top sees murk, not mist.
    (u.uSunk.value as THREE.Vector4).x = waterY ?? 0;
    (u.uSunk.value as THREE.Vector4).z = waterY !== null && ctx.camera.position.y < waterY ? 1 : 0;
    u.tColor.value = ctx.sceneTarget.texture;
    u.tDepth.value = ctx.sceneTarget.depthTexture;
    (u.uAir as ReturnType<typeof airOfTheRun>).own = ctx.sceneTarget.depthTexture;
    this.invViewProj.copy(ctx.camera.matrixWorld).multiply(ctx.camera.projectionMatrixInverse);
    u.uInvViewProj.value.copy(this.invViewProj);
    u.uCamPos.value.setFromMatrixPosition(ctx.camera.matrixWorld);
    u.uResolution.value.set(ctx.width, ctx.height);
    u.uDither.value = ctx.sample.dither;
    u.uTime.value = ctx.time ?? 0;
    if (this.lampAt) u.uLampPos.value.set(...this.lampAt);
    u.uLampColor.value.set(...lampGlowOf(this.facts.look, this.lampAt !== null, id));
    return this.room(id, box).pass;
  }
}
