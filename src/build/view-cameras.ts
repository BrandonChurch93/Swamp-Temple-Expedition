// The cameras of the judged views (the lead's note of 8:37 AM MT, Dec 3, 2026): a view of `views` whose
// `camera` reads "<the layout's file>, the camera of <key>" is drawn from the camera that world/layout.json
// carries for that key's picture: its place, the point it looks at and the height of its view. The build finds
// them here, by code, and hands them to the page (vite.config.ts, showcaseWorld); the page keeps no number of
// them. The rule is the one `npm run world` checks the layout by (tools/lib/world-core.mjs, findViewCamera):
// tests/core/view-cameras.test.mjs holds the two against each other for every view. Plain data in and out.

import type { ViewCamera, ViewCameras } from '../core/view-camera.ts';

type Triple = [number, number, number];

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isPoint = (v: unknown): v is Triple => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
const plain = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The cameras of the views that have one in the layout, by the view's name, and for each view whose words name
 * a key and that has none, why. A view whose camera is no camera of the layout (the walker's own stills, the
 * film) is in neither list.
 */
export function viewCameras(config: unknown, layout: unknown): ViewCameras {
  const cameras: Record<string, ViewCamera> = {};
  const without: Record<string, string> = {};
  if (!isRecord(config) || !isRecord(layout)) return { cameras, without };
  const views = isRecord(config.views) ? config.views : {};
  const keys = isRecord(config.keys) ? config.keys : {};
  const world = isRecord(config.world) && isRecord(config.world.layout) ? config.world.layout : {};
  const layoutPath = typeof world.path === 'string' ? world.path : '';
  if (layoutPath === '') return { cameras, without };
  const ofKey = new RegExp(`^${plain(layoutPath)}, the camera of (\\S+)$`);
  const all = (Array.isArray(layout.areas) ? layout.areas : []).flatMap((area) =>
    isRecord(area) && Array.isArray(area.cameras) ? area.cameras.filter(isRecord).map((camera) => ({ area: String(area.id), camera })) : [],
  );
  for (const [view, described] of Object.entries(views)) {
    const named = isRecord(described) ? String(described.camera ?? '').match(ofKey) : null;
    if (!named) continue;
    const key = keys[named[1]];
    if (!isRecord(key)) {
      without[view] = `it names the picture ${named[1]}, which is no key of the config`;
      continue;
    }
    const found = all.filter(({ camera }) => camera.picture === key.now || camera.picture === key.file);
    if (found.length !== 1) {
      without[view] = found.length === 0 ? `no camera of the layout carries the picture of ${named[1]}` : `${found.length} cameras of the layout carry the picture of ${named[1]}`;
      continue;
    }
    const { area, camera } = found[0];
    const { p, look_at: lookAt, vfov_deg: vfovDeg } = camera;
    if (!isPoint(p) || !isPoint(lookAt) || p.every((n, i) => n === lookAt[i]) || !(typeof vfovDeg === 'number' && vfovDeg > 0 && vfovDeg < 180)) {
      without[view] = `the camera of ${named[1]} in area ${area} lacks a place, a point it looks at or a height of its view`;
      continue;
    }
    cameras[view] = { key: named[1], area, p: [...p], lookAt: [...lookAt], vfovDeg };
  }
  return { cameras, without };
}
