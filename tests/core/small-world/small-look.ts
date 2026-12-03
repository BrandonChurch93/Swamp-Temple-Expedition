// A look for the small world of the tests, to hold the hook of src/core/look-hook.ts on the page: each word of
// the address switches one member on. It is no look of the world: its colours and numbers are the tests' own.
import * as THREE from 'three';
import type { GroupLight } from '../../../src/core/draw.ts';
import type { LookHook } from '../../../src/core/look-hook.ts';
import { SMALL_MODEL } from './small-world.ts';

/** The words of the address the small look reads. */
export const LOOK_WORD = { far: 'far', dome: 'dome', point: 'point', draws: 'look', dress: 'dress', grade: 'grade' } as const;
/** What a test finds on the page of what the look was handed: `window[LOOK_SEEN]`. */
export const LOOK_SEEN = 'lookOfTheTests';
/** The colour the small look clears its sample to, where it draws: linear, and no grey. */
export const LOOK_SKY: [number, number, number] = [0.05, 0.0, 0.4];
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
  samples: number;
  views: (string | null)[];
  groups: (string | null)[];
  /** Each model the look was handed to dress: its part, the material names of its meshes as the file has them, and the mask of its first corner (`COLOR_0`), where the file gives one. */
  dressed: { part: string; materials: string[]; userData: Record<string, unknown>; mask: number[] | null }[];
  things: { part: unknown; standIn: unknown }[];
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
  if (point) lights[point] = { kind: 'point', at: [SMALL_MODEL.at[0], SMALL_MODEL.at[1], SMALL_MODEL.at[2] + 0.5], colour: [1, 1, 1], strength: 2, reachM: 3 };
  const seen: Seen = { pictures: 0, lastTick: null, frames: 0, samples: 0, views: [], groups: [], dressed: [], things: [] };
  (globalThis as unknown as Record<string, unknown>)[LOOK_SEEN] = seen;
  const look: { -readonly [K in keyof LookHook]: LookHook[K] } = { lights: () => lights };
  if (address.has(LOOK_WORD.grade)) look.grade = { exposure: Number(address.get(LOOK_WORD.grade)), shadowTint: [1, 1, 1], highlightTint: [1, 1, 1], saturation: 1, contrast: 1, vignette: 0 };
  if (address.has(LOOK_WORD.draws)) {
    look.views = [LOOK_VIEW];
    look.setPicture = (picture) => {
      seen.pictures += 1;
      seen.lastTick = (picture as { tick?: number }).tick ?? null;
    };
    look.beginFrame = () => {
      seen.frames += 1;
    };
    look.drawSample = (ctx, scene) => {
      seen.samples += 1;
      seen.views.push(ctx.diagnostic);
      seen.groups.push(ctx.lightGroup);
      seen.things = scene.group.children.filter((child) => (child.userData as { part?: unknown }).part !== undefined).map((child) => ({ part: child.userData.part, standIn: child.userData.standIn }));
      const r = ctx.frame.renderer;
      r.setRenderTarget(ctx.sceneTarget);
      // The look's own sky behind the drawer's things; in its view of the light, the things are left out.
      r.setClearColor(new THREE.Color().setRGB(LOOK_SKY[0], LOOK_SKY[1], LOOK_SKY[2], THREE.LinearSRGBColorSpace), 1);
      r.clear();
      if (ctx.diagnostic === null) r.render(scene.group, scene.camera);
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
