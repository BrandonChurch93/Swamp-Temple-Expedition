// The build of the site for the look's own stills (tests/world/look-still.mjs): the site as it ships, with
// the look of the outside over the grey stand-ins handed over where src/main.ts asks for the heavy test
// scene. The page, its start, the frame interface and the whole engine are the shipped ones. Nothing here
// ships: `npm run build` never holds it. It stands until the engine hands the world to the look itself.
//
// The facts the look is made from are read here, by code, from config/showcase.json, from the look file it
// names and from world/layout.json: the camera of a view is the layout's camera whose picture is the file
// of the view's key.
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeConfig, type Plugin } from 'vite';
import shipped from '../../../vite.config.ts';
import { readRawConfig } from '../../../src/core/config-facts.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..', '..');
const main = resolve(root, 'src', 'main.ts');

/* eslint-disable @typescript-eslint/no-explicit-any */
export function lookSampleFacts(): Record<string, unknown> {
  const config = readRawConfig(root) as any;
  const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
  const layout = read(config.world.layout.path);
  const sampleUnit = Object.keys(config.units).find((u) => config.units[u].lookSample === true);
  if (!sampleUnit) throw new Error('No unit of the config is the look sample.');
  const views: Record<string, unknown> = {};
  for (const [name, view] of Object.entries(config.views as Record<string, any>)) {
    if (view.unit !== sampleUnit) continue;
    const area = layout.areas.find((a: any) => String(a.id) === String(config.units[view.unit].area));
    const file = basename(config.keys[view.beside].file);
    const camera = (area?.cameras ?? []).find((c: any) => basename(c.picture) === file);
    if (!camera) throw new Error(`world/layout.json has no camera for the view ${name} (the picture ${file}).`);
    views[name] = { unit: view.unit, area: String(area.id), beside: view.beside, camera: { p: camera.p, lookAt: camera.look_at, heightDegrees: camera.vfov_deg }, size: camera.picture_size };
  }
  // The outside: the areas the layout gives a fog. The sun's shadow map covers them all.
  const outside = layout.areas.filter((a: any) => typeof a.fog_end_m === 'number');
  const min = [0, 1, 2].map((i) => Math.min(...outside.map((a: any) => a.bounds.min[i])));
  const max = [0, 1, 2].map((i) => Math.max(...outside.map((a: any) => a.bounds.max[i])));
  const sampleArea = layout.areas.find((a: any) => String(a.id) === String(config.units[sampleUnit].area));
  // The built models of the sample unit, where their table lies in the repo (the bake of the unit's owner): null until then.
  const tablePath = resolve(root, 'public', 'models', sampleUnit, 'models.json');
  const models = existsSync(tablePath) ? JSON.parse(readFileSync(tablePath, 'utf8')) : null;
  return {
    models,
    look: read(config.look.file),
    lightGroups: config.look.lightGroups,
    areaIds: layout.areas.map((a: any) => String(a.id)),
    directionToSun: Object.values(layout.sun as Record<string, any>)[0].direction_to_sun,
    waterY: sampleArea.water_level_y,
    covers: { min, max },
    // The solids of the outside's areas, for the shore of the water (src/world/shore.ts reads them as it reads the layout).
    shoreLayout: { areas: outside.map((a: any) => ({ fog_end_m: a.fog_end_m, water_level_y: a.water_level_y, solids: a.solids })) },
    // The box every area fills, the inside's too: the far trunks stand beyond it.
    around: { min: [0, 1, 2].map((i) => Math.min(...layout.areas.map((a: any) => a.bounds.min[i]))), max: [0, 1, 2].map((i) => Math.max(...layout.areas.map((a: any) => a.bounds.max[i]))) },
    sampleUnit,
    views,
  };
}

function lookSample(): Plugin {
  const factsFile = resolve(here, 'look-facts.ts');
  return {
    name: 'look-sample-for-stills',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === './testscene/index.ts' && importer && resolve(importer.split('?')[0]) === main) return resolve(here, 'look-scene.ts');
      return null;
    },
    load(which) {
      return resolve(which.split('?')[0]) === factsFile ? `export const facts = ${JSON.stringify(lookSampleFacts())};` : null;
    },
  };
}

export default mergeConfig(shipped, { plugins: [lookSample()] });
