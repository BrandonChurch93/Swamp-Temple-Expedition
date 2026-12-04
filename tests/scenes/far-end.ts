// The window of a view's frame that a unit keeps open to the far end of its picture (`units.<unit>.build.openFarEnd`
// of config/showcase.json; the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 3): where the layout's camera of
// that view sees a point of the world, across and down its frame, and how far outside the window that is. Read
// from the config and from world/layout.json; no number stands here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './checks.ts';

export interface OpenFarEnd { view: string; part: string; across01: [number, number]; down01: [number, number]; ragged01: number }
export interface Seen { across: number; down: number }
export interface FarEnd {
  open: OpenFarEnd;
  /** Where the camera stands, the way it looks, its right and its up, the tangent of half its height, and width by height. */
  p: number[]; ahead: number[]; right: number[]; up: number[]; half: number; aspect: number;
  /** Where the camera sees a point, each from 0 to 1 inside the frame; nothing where the point is behind it. */
  seen(point: number[]): Seen | undefined;
  /** How far outside the window that is, in parts of the frame: 0 and less inside it. */
  outside(at: Seen): number;
  /** The point of the world the camera sees there, as far off as asked. */
  pointAt(at: Seen, farM: number): number[];
}

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const minus = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: number[]): number[] => a.map((v) => v / Math.hypot(a[0], a[1], a[2]));

/** The window a unit's build names under `key`; a window with no ragged rim of its own has none. */
export function farEndOf(unitName: string, key = 'openFarEnd'): FarEnd {
  const config = json<{
    world: { layout: { path: string } }; keys: Record<string, { now: string }>; views: Record<string, { unit: string; beside: string }>;
    units: Record<string, { area: string; build: Record<string, OpenFarEnd> }>;
  }>('config', 'showcase.json');
  const layout = json<{ areas: { id: string; cameras?: { picture: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }[] }[] }>(config.world.layout.path);
  const open = config.units[unitName].build[key]; const view = config.views[open.view];
  const area = layout.areas.filter((a) => a.id === config.units[view.unit].area)[0];
  const camera = (area.cameras ?? []).filter((c) => c.picture === config.keys[view.beside].now)[0];
  if (!camera) throw new Error(`The view ${open.view} has no camera in the layout.`);
  const p = camera.p; const ahead = unit(minus(camera.look_at, p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
  const half = Math.tan((camera.vfov_deg * Math.PI) / 360); const aspect = camera.picture_size[0] / camera.picture_size[1];
  return {
    open, p, ahead, right, up, half, aspect,
    seen: (point) => {
      const v = minus(point, p); const depth = dot(v, ahead);
      if (depth <= 0.1) return undefined;
      return { across: 0.5 + dot(v, right) / (depth * half * aspect) / 2, down: 0.5 - dot(v, up) / (depth * half) / 2 };
    },
    outside: (at) => Math.max(open.across01[0] - at.across, at.across - open.across01[1], open.down01[0] - at.down, at.down - open.down01[1]),
    pointAt: (at, farM) => [0, 1, 2].map((i) => p[i] + farM * (ahead[i] + right[i] * (at.across - 0.5) * 2 * half * aspect + up[i] * (0.5 - at.down) * 2 * half)),
  };
}
