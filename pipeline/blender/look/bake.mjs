// Bakes one light group, `sun`, of the heavy test scene in Blender with no window, and writes the
// record out/work/bake/bake.json (kit/08-BUILD-ORDER.md, Phase 0, step 14).
//
//   node pipeline/blender/look/bake.mjs                              one bake: 1024 texels a side, 64 samples
//   node pipeline/blender/look/bake.mjs --size 2048 --samples 256    another size and count
//   --threads 4      how many CPU threads Cycles uses (default: every CPU of the machine)
//   --denoise        Cycles' denoiser on
//   --mark again     a word added to the run's name, to keep a repeat beside the first
//
// It needs out/work/testscene/pieces.json (`npm run build`, then `npm run still -- --pieces`) and
// Blender (SWAMP_BLENDER, or .tools/blender-*/, or the path). Everything it makes stays under
// out/work/bake/: the baked images are never committed and never opened as pictures; they are read
// by code inside Blender.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { ROOT, readConfig, readFlags, mountainTime } from '../../../tools/lib/config.mjs';
import { makeRecord } from '../../../tools/lib/record.mjs';
import { ownerMap, packAtlas } from './atlas.mjs';
import { chartTotals, sceneCharts, toBlender, unitShapes } from './scene-mesh.mjs';
import { BAKE_DIR, CODE_DIR, PIECES_FILE, findBlender, hashFiles, loadStreamClass, meshArrays, readBaseColours, runName, sha256, writeArrays } from './bake-lib.mjs';

const stop = (text) => { console.error(`bake: ${text}`); process.exit(1); };
const seconds = (from) => Number(process.hrtime.bigint() - from) / 1e9;
const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const size = flags.size === undefined ? 1024 : Number(flags.size);
  const samples = flags.samples === undefined ? 64 : Number(flags.samples);
  const threads = flags.threads === undefined ? os.cpus().length : Number(flags.threads);
  for (const [name, n] of [['--size', size], ['--samples', samples], ['--threads', threads]]) if (!Number.isInteger(n) || n < 1) stop(`${name} takes a whole number from 1.`);
  const denoise = Boolean(flags.denoise);
  const mark = typeof flags.mark === 'string' ? flags.mark.replace(/[^a-z0-9]/gi, '') : null;
  const name = runName({ size, samples, threads, denoise, mark });

  const piecesPath = join(ROOT, PIECES_FILE);
  if (!existsSync(piecesPath)) stop(`${PIECES_FILE} is not there: run \`npm run build\`, then \`npm run still -- --pieces\`.`);
  const blender = findBlender(ROOT);
  if (!blender) stop('Blender is not there: not under .tools/, not on the path, and SWAMP_BLENDER names none. Nothing was baked.');

  const started = process.hrtime.bigint();
  const piecesText = readFileSync(piecesPath);
  const doc = JSON.parse(piecesText);
  const Stream = await loadStreamClass(ROOT);
  const shapes = unitShapes(new Stream(doc.seed, 'testscene.leafshape'));
  const colours = readBaseColours(readFileSync(join(ROOT, 'src/testscene/index.ts'), 'utf8'));
  const { charts, flipped } = sceneCharts(doc, shapes, colours);
  const totals = chartTotals(charts);
  const atlas = packAtlas(charts, size);
  const arrays = meshArrays(charts, atlas);

  const runDir = join(ROOT, BAKE_DIR, name);
  const meshDir = join(runDir, 'mesh');
  mkdirSync(runDir, { recursive: true });
  const meshFiles = writeArrays(meshDir, arrays);
  const kinds = Object.keys(totals.byKind).sort();
  writeFileSync(join(meshDir, 'owner.u8'), ownerMap(charts, atlas, kinds));
  const sunTo = doc.place.directionToSun;
  const job = {
    name, size, samples, threads, denoise, seed: doc.seed, margin: 0, meshDir, outDir: runDir, kinds,
    sun: { directionTo: toBlender(sunTo), strength: 1, angleDegrees: 0.526 },
    // The engine's water: a sheet 640 m square at the water's height, centred on (deckX, waterY, 30).
    water: { centre: [doc.place.deckX, -30], z: doc.place.waterY, size: 640 },
    exrCodecs: ['ZIP', 'DWAA'], others: ['PNG16', 'WEBP'],
  };
  const jobFile = join(runDir, 'job.json');
  writeFileSync(jobFile, `${JSON.stringify(job, null, 1)}\n`);
  const prepareSeconds = seconds(started);

  console.log(`bake: ${name}: ${totals.points} points, ${totals.triangles} triangles, ${charts.length} charts; atlas ${size}x${size}, ${atlas.covered.all} texels covered (${(atlas.share * 100).toFixed(1)}%), ${atlas.density.toFixed(2)} texels a metre on the surfaces. Blender ${blender.version} starts.`);
  const blenderStarted = process.hrtime.bigint();
  const ran = spawnSync(blender.bin, ['-b', '--factory-startup', '-noaudio', '--python-exit-code', '1', '--python', join(ROOT, CODE_DIR, 'bake_sun.py'), '--', jobFile], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const blenderSeconds = seconds(blenderStarted);
  writeFileSync(join(runDir, 'blender.log'), `${ran.stdout || ''}\n--- stderr ---\n${ran.stderr || ''}`);
  const resultFile = join(runDir, 'result.json');
  if (ran.status !== 0 || !existsSync(resultFile)) stop(`Blender ended ${ran.status} and no bake is recorded. The end of its log (${BAKE_DIR}/${name}/blender.log):\n${`${ran.stdout || ''}${ran.stderr || ''}`.trim().split('\n').slice(-12).join('\n')}`);
  const result = JSON.parse(readFileSync(resultFile, 'utf8'));

  const files = result.files.map((f) => {
    const path = join(runDir, f.file);
    if (!f.made || !existsSync(path)) return { file: `${BAKE_DIR}/${name}/${f.file}`, made: false, why: f.why || 'Blender wrote no file' };
    const bytes = readFileSync(path);
    return { file: `${BAKE_DIR}/${name}/${f.file}`, made: true, bytes: bytes.length, mb: round(bytes.length / 1e6), sha256: sha256(bytes), underHostedFileMaxMb: bytes.length <= config.repo.hostedFileMaxMb * 1e6 };
  });
  const record = makeRecord('bake', {
    made: mountainTime(), run: name, group: 'sun', scene: 'the heavy test scene',
    codeHashes: { pipeline: hashFiles(ROOT, CODE_DIR) },
    versions: { blender: result.blender, blenderHash: result.blenderHash, blenderPython: result.python, numpy: result.numpy, node: process.version, blenderBinary: blender.bin.replace(`${ROOT}/`, '') },
    seed: doc.seed,
    pieces: { file: PIECES_FILE, sha256: sha256(piecesText), count: doc.count, counts: doc.counts },
    settings: { ...result.settings, size, directionToSun: sunTo, water: 'one black sheet at the water\'s height: no texel, no light back, a stop for the sun', twoSided: 'a leaf carries the light of its upper face; a swaying piece is baked at rest' },
    mesh: { ...result.mesh, charts: charts.length, flippedToFaceOut: flipped, byKind: Object.fromEntries(Object.entries(totals.byKind).map(([k, v]) => [k, { charts: v.charts, triangles: v.triangles, areaM2: round(v.areaM2, 2) }])), surfacesAreaM2: round(totals.surfaces.areaM2, 2), leavesAreaM2: round(totals.leaves.areaM2, 2), files: meshFiles },
    atlas: { size, texels: size * size, covered: atlas.covered, share: round(atlas.share, 4), leafRows: atlas.leafRows, texelsPerMetre: round(atlas.density, 3), texelsPerSquareMetreOfSurface: round(atlas.covered.surfaces / totals.surfaces.areaM2, 2) },
    image: { ...result.stats, overMax: result.overMax, valueOfAFaceSquareToTheSun: round(1 / Math.PI, 5) },
    byKind: result.byKind,
    seconds: { prepare: round(prepareSeconds), blenderWhole: round(blenderSeconds), build: round(result.seconds.build), bake: round(result.seconds.bake), read: round(result.seconds.read), save: round(result.seconds.save), everythingButTheBake: round(prepareSeconds + blenderSeconds - result.seconds.bake) },
    perCoveredTexelSampleMicroseconds: round((result.seconds.bake * 1e6) / (atlas.covered.all * samples), 4),
    files,
  });
  mkdirSync(join(ROOT, BAKE_DIR, 'runs'), { recursive: true });
  writeFileSync(join(ROOT, BAKE_DIR, 'runs', `${name}.json`), `${JSON.stringify(record, null, 1)}\n`);

  // bake.json: every run made by this code, newest settings first by name; a run of other code is named as stale.
  const now = record.codeHashes.pipeline.sha256;
  const all = readdirSync(join(ROOT, BAKE_DIR, 'runs')).filter((n) => n.endsWith('.json')).sort().map((n) => JSON.parse(readFileSync(join(ROOT, BAKE_DIR, 'runs', n), 'utf8')));
  const whole = makeRecord('bake', {
    made: mountainTime(), what: 'The bakes of one light group, sun, of the heavy test scene (Phase 0, step 14).', codeHashes: record.codeHashes, versions: record.versions, seed: doc.seed,
    runs: all.filter((r) => r.codeHashes.pipeline.sha256 === now), stale: all.filter((r) => r.codeHashes.pipeline.sha256 !== now).map((r) => r.run),
  });
  writeFileSync(join(ROOT, BAKE_DIR, 'bake.json'), `${JSON.stringify(whole, null, 1)}\n`);

  const s = record.seconds; const i = record.image;
  console.log(`bake: ${name}: the bake ${s.bake} s, everything else ${s.everythingButTheBake} s (prepare ${s.prepare}, Blender's start and build ${round(s.blenderWhole - s.bake - s.read - s.save)}, read ${s.read}, save ${s.save}).`);
  console.log(`bake: ${i.written} texels written of ${atlas.covered.all} covered (written outside a chart ${i.writtenOutsideAChart}, in a chart and not written ${i.inAChartNotWritten}), ${i.lit} lit; largest value ${round(i.max, 4)}; ${record.perCoveredTexelSampleMicroseconds} microseconds a covered texel a sample.`);
  for (const f of files) console.log(`bake: ${f.made ? `${f.file}: ${f.mb} MB${f.underHostedFileMaxMb ? '' : ` (over repo.hostedFileMaxMb, ${config.repo.hostedFileMaxMb})`}` : `${f.file}: not made (${f.why})`}`);
  console.log(`bake: the record is ${BAKE_DIR}/bake.json (${whole.runs.length} run${whole.runs.length === 1 ? '' : 's'}${whole.stale.length ? `; stale, of other code: ${whole.stale.join(', ')}` : ''}). pixel sha256 ${i.pixelSha256.slice(0, 16)}`);
}

main().catch((e) => stop(e.message));
