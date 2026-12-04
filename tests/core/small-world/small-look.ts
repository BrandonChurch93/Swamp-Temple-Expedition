// A look for the small world of the tests, to hold the hook of src/core/look-hook.ts on the page: each word of
// the address switches one member on. It is no look of the world: its colours and numbers are the tests' own.
import * as THREE from 'three';
import type { GroupLight } from '../../../src/core/draw.ts';
import type { LookHook } from '../../../src/core/look-hook.ts';
import { passMaterial } from '../../../src/core/renderer.ts';
import { SMALL_MODEL } from './small-world.ts';

/** The words of the address the small look reads. */
export const LOOK_WORD = { far: 'far', dome: 'dome', point: 'point', least: 'least', draws: 'look', dress: 'dress', grade: 'grade', air: 'air', contrast: 'contrast', sky: 'sky' } as const;
/** What a test finds on the page of what the look was handed: `window[LOOK_SEEN]`. */
export const LOOK_SEEN = 'lookOfTheTests';
/** The colour the small look clears its sample to, where it draws: linear, and no grey. */
export const LOOK_SKY: [number, number, number] = [0.05, 0.0, 0.4];
/**
 * The air of the small look (the word `air`, beside the word that makes it draw): its last pass reads the sample's
 * picture and its depth as the hook says (`tColor`, `tDepth`), and lays its air by the depth alone. Where nothing
 * was drawn (a depth of one) the air is all there is; before anything nearer it takes AIR_SHARE of the light and
 * gives as much of its own. The tests' own numbers, and no air of the world.
 */
export const AIR: [number, number, number] = [0.0, 0.5, 0.0];
export const AIR_SHARE = 0.25;
const AIR_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform highp sampler2D tDepth;
uniform vec3 uAir;
uniform float uShare;
uniform float uWeight;
out vec4 outColor;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  float share = texelFetch(tDepth, px, 0).r >= 1.0 ? 1.0 : uShare;
  outColor = vec4(mix(texelFetch(tColor, px, 0).rgb, uAir, share) * uWeight, uWeight);
}
`;
/** The one view the small look draws, and the colour it clears that view to by the group it is asked for. */
export const LOOK_VIEW = 'light';
/**
 * How the small look dresses a model: `paint` at once; `late` in a first colour, and in the paint only when a
 * load of its own has ended, LATE_MS later; `lost` as `late`, but the load fails, the first colour stays and
 * the look lists what it lacks; `none` dresses nothing and refuses every material.
 */
export const DRESS = { paint: 'paint', late: 'late', lost: 'lost', none: 'none' } as const;
export const PAINT: [number, number, number] = [0.0, 0.8, 0.1];
export const FIRST_PAINT: [number, number, number] = [0.8, 0.0, 0.3];
export const LATE_MS = 400;
export const LOST = { file: 'sheets/of-the-tests.png', why: 'the sheet is not there' } as const;

export interface Seen {
  pictures: number;
  lastTick: number | null;
  frames: number;
  /** For each frame the look was told of before its samples: the tier's name and the count of samples it was handed. */
  tiers: [string, number][];
  samples: number;
  views: (string | null)[];
  groups: (string | null)[];
  /** Each model the look was handed to dress: its part, the material names of its meshes as the file has them, and the mask of its first corner (`COLOR_0`), where the file gives one. */
  dressed: { part: string; materials: string[]; userData: Record<string, unknown>; mask: number[] | null }[];
  things: { part: unknown; standIn: unknown }[];
  /** For each sample drawn with the air: whether the last pass's two uniforms of the frame stood as the look set them after the sample was added. */
  airReads: boolean[];
  /** For each sample: whether the words' group was to be seen in what the look was handed. */
  wordsShown: boolean[];
  /** How many things the look's `lights` was handed when it was last asked: two where no folder hands in a carried light. */
  lightsHanded: number | null;
  /** The place of the carried light it was last handed: a place, null (none carried or lit), or the word `none` where it was handed none. */
  carried: readonly number[] | null | 'none';
}

export function smallLookOf(address: URLSearchParams): LookHook {
  const lights: Record<string, GroupLight> = {};
  const far = address.get(LOOK_WORD.far);
  const dome = address.get(LOOK_WORD.dome);
  const point = address.get(LOOK_WORD.point);
  // A light from far off, from the walker's right and a little above and behind him; a soft light from all
  // round; and a small flame half a metre in front of the model. A group the address does not name is off.
  if (far) lights[far] = { kind: 'far', to: [1, 0.5, 1], colour: [1, 1, 1], strength: 3 };
  if (dome) lights[dome] = { kind: 'dome', above: [1, 1, 1], below: [0.2, 0.2, 0.2], strength: 1 };
  // The word `least` gives the flame a least distance, in metres: the address without it hands the light as it was before the field was.
  if (point) lights[point] = { kind: 'point', at: [SMALL_MODEL.at[0], SMALL_MODEL.at[1], SMALL_MODEL.at[2] + 0.5], colour: [1, 1, 1], strength: 2, reachM: 3, ...(address.has(LOOK_WORD.least) ? { leastM: Number(address.get(LOOK_WORD.least)) } : {}) };
  const seen: Seen = { pictures: 0, lastTick: null, frames: 0, tiers: [], samples: 0, views: [], groups: [], dressed: [], things: [], airReads: [], wordsShown: [], lightsHanded: null, carried: 'none' };
  (globalThis as unknown as Record<string, unknown>)[LOOK_SEEN] = seen;
  // The light the walker carries: where the seam hands its place, the flame of the small look stands there, and
  // is off where the place is null. Handed none, the flame stands where the small look itself puts it.
  const look: { -readonly [K in keyof LookHook]: LookHook[K] } = {
    lights: (...handed) => {
      const carried = handed[2];
      seen.lightsHanded = handed.length;
      seen.carried = carried === undefined ? 'none' : carried;
      if (carried === undefined || !point) return lights;
      const { [point]: flame, ...rest } = lights;
      return carried === null ? rest : { ...rest, [point]: { ...flame, at: [carried[0], carried[1], carried[2]] } as GroupLight };
    },
  };
  // The grade of the small look: its exposure by the word `grade`, and its contrast by the word `contrast` where the address has it.
  if (address.has(LOOK_WORD.grade)) look.grade = { exposure: Number(address.get(LOOK_WORD.grade)), shadowTint: [1, 1, 1], highlightTint: [1, 1, 1], saturation: 1, contrast: address.has(LOOK_WORD.contrast) ? Number(address.get(LOOK_WORD.contrast)) : 1, vignette: 0 };
  // The sky of the small look: its own, or the three numbers of linear light the word `sky` gives.
  const sky = address.has(LOOK_WORD.sky) ? address.get(LOOK_WORD.sky)!.split(',').map(Number) : LOOK_SKY;
  // The last pass of the small look where the address asks for its air: additive, as the frame's own sum is.
  const air = address.has(LOOK_WORD.air)
    ? passMaterial(AIR_FRAG, { tColor: { value: null }, tDepth: { value: null }, uAir: { value: new THREE.Vector3(AIR[0], AIR[1], AIR[2]) }, uShare: { value: AIR_SHARE }, uWeight: { value: 1 } }, true)
    : null;
  if (address.has(LOOK_WORD.draws)) {
    look.views = [LOOK_VIEW];
    look.setPicture = (picture) => {
      seen.pictures += 1;
      seen.lastTick = (picture as { tick?: number }).tick ?? null;
    };
    look.beginFrame = (_frame, _seconds, tierSamples, tier) => {
      seen.frames += 1;
      seen.tiers.push([tier, tierSamples]);
    };
    look.drawSample = (ctx, scene) => {
      seen.samples += 1;
      seen.views.push(ctx.diagnostic);
      seen.groups.push(ctx.lightGroup);
      seen.wordsShown.push(scene.group.children.some((child) => child.visible && child.children.some((sheet) => (sheet as THREE.Mesh).isMesh && ((sheet as THREE.Mesh).material as THREE.RawShaderMaterial).uniforms?.uLetters !== undefined)));
      seen.things = scene.group.children.filter((child) => (child.userData as { part?: unknown }).part !== undefined).map((child) => ({ part: child.userData.part, standIn: child.userData.standIn }));
      const r = ctx.frame.renderer;
      r.setRenderTarget(ctx.sceneTarget);
      // The look's own sky behind the drawer's things; in its view of the light, the things are left out.
      r.setClearColor(new THREE.Color().setRGB(sky[0], sky[1], sky[2], THREE.LinearSRGBColorSpace), 1);
      r.clear();
      if (ctx.diagnostic === null) r.render(scene.group, scene.camera);
      if (air && ctx.diagnostic === null) {
        air.uniforms.tColor.value = ctx.sceneTarget.texture;
        air.uniforms.tDepth.value = ctx.sceneTarget.depthTexture;
        ctx.accumulate(air);
        // The two stand as the look set them when the sample is in the sum: the drawer puts back what it borrows.
        seen.airReads.push(air.uniforms.tColor.value === ctx.sceneTarget.texture && air.uniforms.tDepth.value === ctx.sceneTarget.depthTexture);
        return;
      }
      ctx.accumulate();
    };
  }
  const dress = address.get(LOOK_WORD.dress);
  const onTheirWay: Promise<void>[] = [];
  const without: { file: string; why: string }[] = [];
  if (dress === DRESS.late || dress === DRESS.lost) {
    look.settled = async () => {
      while (onTheirWay.length > 0) await onTheirWay.shift();
    };
    look.without = without;
  }
  if (dress !== null) {
    look.dressModel = (thing, object) => {
      const materials: string[] = [];
      let mask: number[] | null = null;
      object.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const corners = mesh.geometry.getAttribute('color');
        if (corners && mask === null) mask = Array.from({ length: corners.itemSize }, (_, i) => corners.getComponent(0, i));
        const name = (mesh.material as THREE.Material).name;
        materials.push(name);
        if (dress === DRESS.none) throw new Error(`no recipe for the material "${name}"`);
        const first = dress === DRESS.paint ? PAINT : FIRST_PAINT;
        const material = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(first[0], first[1], first[2], THREE.LinearSRGBColorSpace) });
        mesh.material = material;
        // A load of the look's own, as a sheet is one: it ends after the model is placed.
        if (dress === DRESS.late || dress === DRESS.lost) {
          onTheirWay.push(new Promise<void>((done) => {
            setTimeout(() => {
              if (dress === DRESS.late) material.color.setRGB(PAINT[0], PAINT[1], PAINT[2], THREE.LinearSRGBColorSpace);
              else if (!without.some((one) => one.file === LOST.file)) without.push({ ...LOST });
              done();
            }, LATE_MS);
          }));
        }
      });
      seen.dressed.push({ part: thing.part, materials, userData: { ...object.userData }, mask });
    };
  }
  return look;
}
