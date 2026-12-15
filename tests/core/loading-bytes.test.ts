// The number of megabytes in the loading line (src/copy.ts, LOADING_WORDS), held to what a plain address loads
// before Begin opens (the lead's word SP-6 of Dec 14, 2026, point 3). No browser and no built site: the sum is
// made from the tree's own tables, by the tree's own code.
//   The models: every file the world's picture names at its start, at the tier a plain address runs
//   (src/capture/interface.ts), each as the build writes it into the site: packed by src/build/pack-model.ts where
//   that makes it smaller, else as it lies (src/build/pack-site.ts).
//   The sheets and the tables beside them: what src/world/maps.ts asks for by the names of each file's materials,
//   in the tables the units name in the config (src/world/index.ts, unitTablesOf). The site holds them as they lie.
//   The page and its scripts: a written number, below. A browser alone reads it.
//   The still of the first view, where the config names one (`page.still`): its bytes under the public folder. The
//   built page's own markup asks for it (src/build/page-still.ts), so it is a file of the same load (the lead's
//   word SP-11 of Dec 14, 2026, point 4).
// MEASURED Dec 14, 2026, on a site built at 1f5b2ea62f1f7f4fcb9a7d66f643ec94d0de1396, by a browser at a plain
// address until the line had gone: 398 files under models/ (329 models, 59 sheets, 10 tables) of 160,395,180
// bytes, the page of 6,361 and six scripts of 3,994,815. This file's sum of the 398 was the same to the byte.
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { MeshoptEncoder } from 'meshoptimizer';
import * as THREE from 'three';
import { expect, it } from 'vitest';
import { packModel } from '../../src/build/pack-model.ts';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import { LOADING_WORDS } from '../../src/copy.ts';
import { PUBLIC_DIR } from '../../src/core/models.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { unitTablesOf } from '../../src/world/index.ts';
import { NO_TABLE, Sheets } from '../../src/world/maps.ts';

const ROOT = resolve(__dirname, '..', '..');
const read = (...parts: string[]) => readFileSync(resolve(ROOT, ...parts));
const CONFIG = JSON.parse(read('config', 'showcase.json').toString('utf8'));
/** The page and its six scripts, in bytes, as the note above gives them: 6,361 and 3,994,815. */
const PAGE_AND_SCRIPTS_BYTES = 4001176;
/** How far the line's number may lie from the sum, in megabytes of a million bytes. */
const WITHIN_MB = 5;

it('the megabytes the loading line names lie within 5 MB of what a plain address loads: the models of the tier that runs live as the build packs them, the sheets and tables beside them, the page and its scripts', async () => {
  // The tier of an address that names none, in the page's own row.
  const tier = /nearest\(params\.get\('tier'\), \[[^\]]*\], '(\w+)'\)/.exec(read('src', 'capture', 'interface.ts').toString('utf8'))?.[1];
  expect(tier, 'the tier of a plain address, src/capture/interface.ts').toBeTypeOf('string');
  const layout = JSON.parse(read(...CONFIG.world.layout.path.split('/')).toString('utf8'));
  const seam = walkSeam(makeWorld(readWalkSources(ROOT), gatherSystems()), gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, layout) });
  const models = seam.picture(seam.make(CONFIG.seed, START_PRESET)).things.filter((thing) => thing.is === 'model');
  const files = [...new Set(models.map((thing) => (thing.files !== undefined && Object.hasOwn(thing.files, tier!) ? thing.files[tier!] : thing.file)))];
  // What stands beside the models: asked for by the tree's own finder of sheets, each address once.
  const beside = new Set<string>();
  const note = (address: string) => beside.add(address.replace(/^\//, ''));
  const sheets = new Sheets({ table: async (address) => { note(address); return JSON.parse(read(PUBLIC_DIR, address.replace(/^\//, '')).toString('utf8')); }, picture: async (address) => { note(address); return new THREE.Texture(); } }, JSON.parse(read('config', 'look.json').toString('utf8')).surfaces.sheets, unitTablesOf(CONFIG));
  await MeshoptEncoder.ready;
  let bytes = PAGE_AND_SCRIPTS_BYTES;
  for (const file of files) {
    const plain = new Uint8Array(read(file));
    bytes += Math.min(packModel(plain, MeshoptEncoder).length, plain.length);
    const inside = JSON.parse(Buffer.from(plain.subarray(20, 20 + new DataView(plain.buffer).getUint32(12, true))).toString('utf8')) as { materials?: { name: string }[] };
    for (const material of inside.materials ?? []) sheets.dress(file, new THREE.MeshStandardMaterial({ name: material.name }), material.name);
  }
  await sheets.settled();
  expect(sheets.without.filter((one) => one.why !== NO_TABLE)).toEqual([]);
  for (const address of beside) bytes += statSync(resolve(ROOT, PUBLIC_DIR, address)).size;
  const still: unknown = CONFIG.page?.still;
  const stillBytes = typeof still === 'string' ? statSync(resolve(ROOT, PUBLIC_DIR, still)).size : 0;
  bytes += stillBytes;
  const named = /about (\d+) MB/.exec(LOADING_WORDS);
  expect(named, `the megabytes in "${LOADING_WORDS}"`).not.toBeNull();
  expect(Math.abs(Number(named![1]) - bytes / 1e6), `the line names ${named![1]} MB; the sum is ${bytes} bytes in ${files.length} models, ${beside.size} files beside them, the page and its scripts, and ${stillBytes} of the still`).toBeLessThanOrEqual(WITHIN_MB);
}, 120000);
