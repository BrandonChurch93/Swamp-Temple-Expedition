// Counts the sun's shafts in a still of a view of the look sample, or in the picture the view stands beside,
// and says which way each runs: tests/world/shafts-core.mjs. Nothing is drawn on any picture.
//
//   node tests/world/shafts.mjs --view boardwalk.look --still out/work/look/x.png
//   node tests/world/shafts.mjs --view boardwalk.look --picture        the view's own picture, measured the same way
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { readConfig, readFlags, rootPath } from '../../tools/lib/config.mjs';
import { readPicture } from '../../tools/lib/picture-run.mjs';
import { lightByAngle, shaftsIn, sunPoint } from './shafts-core.mjs';

/** The measure's own numbers: shares of the picture's height, and degrees. */
export const SHAFT_MEASURE = { fromShare: 0.12, toShare: 0.55, stepDegrees: 0.5, least: 0.6, smoothDegrees: 1, withinDegrees: 3, rise: 0.04 };

export function viewCamera(config, viewName) {
  const layout = JSON.parse(readFileSync(rootPath(config.world.layout.path), 'utf8'));
  const view = config.views[viewName];
  if (!view) throw new Error(`"${viewName}" is not a view of the config.`);
  const area = layout.areas.find((a) => String(a.id) === String(config.units[view.unit].area));
  const file = config.keys[view.beside].file;
  const c = (area?.cameras ?? []).find((cam) => basename(cam.picture) === basename(file));
  if (!c) throw new Error(`world/layout.json has no camera for the view ${viewName}.`);
  return { camera: { p: c.p, lookAt: c.look_at, heightDegrees: c.vfov_deg }, directionToSun: Object.values(layout.sun)[0].direction_to_sun, picture: file };
}

export function measureShafts(picture, camera, directionToSun, numbers = SHAFT_MEASURE) {
  const sun = sunPoint(camera, directionToSun, picture.width, picture.height);
  if (!sun) return { sun: null, shafts: [] };
  const row = lightByAngle(picture, sun, numbers);
  return { sun: { xShare: sun.x / picture.width, yShare: sun.y / picture.height }, angles: row.length, shafts: shaftsIn(row, numbers) };
}

if (process.argv[1] && process.argv[1].endsWith('shafts.mjs')) {
  const { flags } = readFlags(process.argv.slice(2));
  const config = readConfig();
  const { camera, directionToSun, picture } = viewCamera(config, flags.view);
  const file = flags.picture ? picture : flags.still;
  const got = measureShafts(readPicture(file), camera, directionToSun);
  const f = (n, p = 3) => Number(n.toFixed(p));
  console.log(`shafts: ${file}`);
  console.log(`shafts: the sun stands at ${f(got.sun.xShare)} of the width and ${f(got.sun.yShare)} of the height (from the upper left); every shaft points at it.`);
  console.log(`shafts: ${got.shafts.length} found over ${got.angles} lines. Each: degrees from straight down (positive = toward the left), its light, the light beside it, the ratio.`);
  for (const s of got.shafts) console.log(`  ${String(s.degrees).padStart(6)}  ${f(s.light, 4)}  ${f(s.beside, 4)}  ${f(s.ratio, 2)}`);
  const mean = got.shafts.reduce((a, s) => a + s.ratio, 0) / Math.max(got.shafts.length, 1);
  console.log(`shafts: mean ratio ${f(mean, 2)}; mean direction ${f(got.shafts.reduce((a, s) => a + s.degrees, 0) / Math.max(got.shafts.length, 1), 1)} degrees.`);
}
