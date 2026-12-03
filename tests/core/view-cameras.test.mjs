// The cameras of the judged views (src/build/view-cameras.ts) and the eyes made from one (src/core/view-camera.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { findViewCamera } from '../../tools/lib/world-core.mjs';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { eyesLookingAt } from '../../src/core/view-camera.ts';

const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(rootPath(...CONFIG.world.layout.path.split('/')), 'utf8'));

/** A vector turned by a unit quaternion [x, y, z, w]. */
function turned(v, q) {
  const [x, y, z, w] = q;
  const u = [x, y, z];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const t = cross(u, v).map((n) => 2 * n);
  const c = cross(u, t);
  return v.map((n, i) => n + w * t[i] + c[i]);
}

describe('the cameras of the judged views', () => {
  it('are the ones `npm run world` finds in the layout, for every view of the config: the same place, point and height, and none for a view whose camera is no camera of the layout', () => {
    const { cameras, without } = viewCameras(CONFIG, LAYOUT);
    expect(without).toEqual({});
    let withOne = 0;
    for (const view of Object.keys(CONFIG.views)) {
      const found = findViewCamera(view, CONFIG, LAYOUT);
      if (found.ok && found.how === 'layout') {
        withOne += 1;
        expect(cameras[view], view).toEqual({ key: CONFIG.views[view].beside, area: found.area, p: found.camera.p, lookAt: found.camera.look_at, vfovDeg: found.camera.vfov_deg });
      } else {
        expect(cameras[view], view).toBeUndefined();
      }
    }
    expect(withOne).toBeGreaterThan(0);
    expect(Object.keys(cameras).length).toBe(withOne);
    // The look sample is judged from two of them: every view of its unit that is set beside a key has its camera.
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    const judged = Object.entries(CONFIG.views).filter(([, view]) => view.unit === sample && CONFIG.keys[view.beside]).map(([name]) => name);
    expect(judged.length).toBeGreaterThan(1);
    for (const view of judged) expect(cameras[view], view).toBeDefined();
  });

  it('say why a view that names a key has no camera: a key the config lacks, a picture no camera carries, a picture two carry, a camera with no point to look at', () => {
    const [view, described] = Object.entries(CONFIG.views).find(([, v]) => CONFIG.keys[v.beside]);
    const key = described.beside;
    const copy = (value) => JSON.parse(JSON.stringify(value));
    const carries = (camera) => camera.picture === CONFIG.keys[key].now || camera.picture === CONFIG.keys[key].file;
    const noKey = copy(CONFIG);
    delete noKey.keys[key];
    expect(viewCameras(noKey, LAYOUT).without[view]).toMatch(/no key of the config/);
    const none = copy(LAYOUT);
    for (const area of none.areas) area.cameras = (area.cameras ?? []).filter((camera) => !carries(camera));
    expect(viewCameras(CONFIG, none).without[view]).toMatch(/no camera of the layout carries/);
    const two = copy(LAYOUT);
    const at = two.areas.find((area) => (area.cameras ?? []).some(carries));
    at.cameras.push(copy(at.cameras.find(carries)));
    expect(viewCameras(CONFIG, two).without[view]).toMatch(/2 cameras of the layout carry/);
    const blind = copy(LAYOUT);
    delete blind.areas.find((area) => (area.cameras ?? []).some(carries)).cameras.find(carries).look_at;
    expect(viewCameras(CONFIG, blind).without[view]).toMatch(/lacks a place, a point it looks at/);
    for (const broken of [noKey]) expect(viewCameras(broken, LAYOUT).cameras[view]).toBeUndefined();
    for (const broken of [none, two, blind]) expect(viewCameras(CONFIG, broken).cameras[view]).toBeUndefined();
    expect(viewCameras(null, LAYOUT)).toEqual({ cameras: {}, without: {} });
  });
});

describe('the eyes of a camera that looks at a point', () => {
  it('stand at the camera\'s place, look straight at its point and are upright, for every camera of the judged views', () => {
    const { cameras } = viewCameras(CONFIG, LAYOUT);
    for (const [view, camera] of Object.entries(cameras)) {
      const eyes = eyesLookingAt(camera.p, camera.lookAt);
      expect(eyes.p, view).toEqual(camera.p);
      expect(Math.hypot(...eyes.q), view).toBeCloseTo(1, 12);
      const to = camera.lookAt.map((n, i) => n - camera.p[i]);
      const far = Math.hypot(...to);
      const ahead = turned([0, 0, -1], eyes.q);
      for (let i = 0; i < 3; i += 1) expect(ahead[i], `${view} ${i}`).toBeCloseTo(to[i] / far, 9);
      // Upright: the eyes' right has no rise, and their up points up.
      expect(turned([1, 0, 0], eyes.q)[1], view).toBeCloseTo(0, 9);
      expect(turned([0, 1, 0], eyes.q)[1], view).toBeGreaterThan(0);
    }
  });

  it('look every way round and straight down, and refuse a camera that looks at its own place', () => {
    for (const to of [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [1, 1, 1], [-2, -0.5, 3], [0, -1, 0], [0, 1, 0]]) {
      const eyes = eyesLookingAt([1, 2, 3], [1 + to[0], 2 + to[1], 3 + to[2]]);
      const far = Math.hypot(...to);
      const ahead = turned([0, 0, -1], eyes.q);
      for (let i = 0; i < 3; i += 1) expect(ahead[i], `${to} ${i}`).toBeCloseTo(to[i] / far, 9);
      expect(turned([1, 0, 0], eyes.q)[1], `${to}`).toBeCloseTo(0, 9);
    }
    expect(() => eyesLookingAt([1, 2, 3], [1, 2, 3])).toThrow(/looks? at the point it stands at/);
  });
});
