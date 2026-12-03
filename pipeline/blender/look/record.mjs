// Writes the record of the measured bakes as data only: one JSON file and one Markdown table under
// pipeline/blender/look/records/, from out/work/bake/bake.json and the estimate. No baked image is
// copied or opened: each is named by its bytes and its sha256, with the command that makes it.
//
//   node pipeline/blender/look/record.mjs              writes the two files
//   node pipeline/blender/look/record.mjs --compare    first holds the baked files against each other
//                                                      by code in Blender (out/work/bake/compare.json)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, readConfig, readFlags, mountainTime } from '../../../tools/lib/config.mjs';
import { BAKE_CODE, BAKE_DIR, CODE_DIR, PIECES_FILE, findBlender, hashFiles, sha256 } from './bake-lib.mjs';
import { estimate, sceneBasis, sentences, timeLaw } from './estimate.mjs';

const OUT = 'pipeline/blender/look/records';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

export function commandOf(run) {
  const s = run.settings;
  return `node pipeline/blender/look/bake.mjs --size ${run.atlas.size} --samples ${s.samples} --threads ${s.threads}${s.denoise ? ' --denoise' : ''}`;
}

/** The pairs of baked files to hold against each other: samples, the two OpenEXR codecs, and the formats that hold 0 to 1. */
export function pairsOf(runs) {
  const plain = (size, samples) => runs.find((r) => r.atlas.size === size && r.settings.samples === samples && !r.settings.denoise && r.settings.threads === r.machine.cpus && !/-again$/.test(r.run));
  const file = (run, end) => { const f = run.files.find((x) => x.made && x.file.endsWith(end)); return f ? join(ROOT, f.file) : null; };
  const pairs = [];
  for (const size of [...new Set(runs.map((r) => r.atlas.size))].sort((a, b) => a - b)) {
    const counts = [...new Set(runs.filter((r) => r.atlas.size === size).map((r) => r.settings.samples))].sort((a, b) => a - b);
    const most = plain(size, counts[counts.length - 1]);
    if (!most) continue;
    for (const fewer of counts.slice(0, -1)) { const r = plain(size, fewer); if (r) pairs.push({ name: `${size}: ${fewer} samples against ${counts[counts.length - 1]}`, a: file(most, 'half-zip.exr'), b: file(r, 'half-zip.exr') }); }
    pairs.push({ name: `${size} at ${most.settings.samples} samples: OpenEXR DWAA against ZIP`, a: file(most, 'half-zip.exr'), b: file(most, 'half-dwaa.exr') });
    pairs.push({ name: `${size} at ${most.settings.samples} samples: PNG 16-bit against OpenEXR ZIP`, a: file(most, 'half-zip.exr'), b: file(most, '16bit.png'), scaleB: most.image.overMax });
    pairs.push({ name: `${size} at ${most.settings.samples} samples: WebP 8-bit against OpenEXR ZIP`, a: file(most, 'half-zip.exr'), b: file(most, '.webp'), scaleB: most.image.overMax });
  }
  return pairs.filter((p) => p.a && p.b);
}

function compare(runs) {
  const blender = findBlender(ROOT);
  if (!blender) throw new Error('Blender is not there: nothing was compared.');
  const pairsFile = join(ROOT, BAKE_DIR, 'compare-pairs.json'); const outFile = join(ROOT, BAKE_DIR, 'compare.json');
  writeFileSync(pairsFile, JSON.stringify(pairsOf(runs), null, 1));
  const ran = spawnSync(blender.bin, ['-b', '--factory-startup', '-noaudio', '--python-exit-code', '1', '--python', join(ROOT, CODE_DIR, 'compare_bakes.py'), '--', pairsFile, outFile], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (ran.status !== 0) throw new Error(`Blender ended ${ran.status} while comparing: ${`${ran.stdout}${ran.stderr}`.trim().split('\n').slice(-6).join('\n')}`);
}

function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const bakeFile = join(ROOT, BAKE_DIR, 'bake.json');
  if (!existsSync(bakeFile)) throw new Error(`${BAKE_DIR}/bake.json is not there: run pipeline/blender/look/bake.mjs first.`);
  const bake = JSON.parse(readFileSync(bakeFile, 'utf8'));
  const runs = bake.runs;
  if (flags.compare) compare(runs);
  const compareFile = join(ROOT, BAKE_DIR, 'compare.json');
  const compared = existsSync(compareFile) ? JSON.parse(readFileSync(compareFile, 'utf8')) : [];
  const piecesText = readFileSync(join(ROOT, PIECES_FILE));
  const pieces = JSON.parse(piecesText);
  const layout = JSON.parse(readFileSync(join(ROOT, 'world/layout.json'), 'utf8'));
  const e = estimate({ layout, config, runs, scene: sceneBasis(runs[0], pieces) });
  const scriptsCommit = git('log', '-1', '--format=%H', '--', ...BAKE_CODE.map((n) => `${CODE_DIR}/${n}`));
  const now = hashFiles(ROOT, CODE_DIR);
  const law = timeLaw(runs);

  // Same bytes: runs of one size and one count of samples, whatever the threads, the denoiser or the repeat.
  const sets = {};
  for (const r of runs) (sets[`${r.atlas.size} x ${r.atlas.size}, ${r.settings.samples} samples`] ||= []).push(r);
  const sameBytes = Object.entries(sets).filter(([, list]) => list.length > 1).map(([what, list]) => ({
    what, runs: list.map((r) => r.run),
    pixelsTheSame: new Set(list.map((r) => r.image.pixelSha256)).size === 1,
    filesTheSame: Object.fromEntries(list[0].files.filter((f) => f.made).map((f) => { const end = f.file.split('/').pop(); return [end, new Set(list.map((r) => (r.files.find((x) => x.file.endsWith(end)) || {}).sha256)).size === 1]; })),
    meshTheSame: new Set(list.map((r) => JSON.stringify(r.mesh.files))).size === 1,
  }));

  const table = runs.map((r) => ({
    run: r.run, command: commandOf(r), size: r.atlas.size, samples: r.settings.samples, threads: r.settings.threads, denoise: r.settings.denoise,
    texelsCovered: r.atlas.covered.all, leaves: r.atlas.covered.leaves, texelsWritten: r.image.written, texelsLit: r.image.lit, atlasShare: r.atlas.share, texelsPerMetre: r.atlas.texelsPerMetre,
    secondsBake: r.seconds.bake, secondsEverythingElse: r.seconds.everythingButTheBake, secondsParts: r.seconds, microsecondsPerCoveredTexelSample: r.perCoveredTexelSampleMicroseconds,
    largestValue: r.image.max, meanOfWritten: r.image.meanOfWritten, neighbourStepOverMean: r.image.neighbourStepOverMean, pixelSha256: r.image.pixelSha256,
    files: r.files.map((f) => (f.made ? { file: f.file, bytes: f.bytes, mb: f.mb, sha256: f.sha256, underHostedFileMaxMb: f.underHostedFileMaxMb } : { file: f.file, made: false, why: f.why })),
    meshFiles: r.mesh.files, madeAt: r.made, commitWhenRun: r.code.short,
  }));

  const record = {
    what: 'Phase 0, step 14, second half: one light group, sun, of the heavy test scene, baked in Blender; the measurements and the first estimate for the whole world. Data only.',
    written: mountainTime(),
    labels: 'Every number here is MEASURED on the machine named, by the scripts named, unless it says STATED, ASSUMED or UNKNOWN.',
    scripts: { branch: 'agent/pipeline', commit: scriptsCommit, files: BAKE_CODE.map((n) => `${CODE_DIR}/${n}`), sha256OfTheFiles: now.sha256, theBakesWereMadeByThisCode: bake.codeHashes.pipeline.sha256 === now.sha256 },
    scene: { what: 'the heavy test scene, a stand-in of plain test pieces; nothing in it ships', file: PIECES_FILE, sha256: sha256(piecesText), madeBy: '`npm run build`, then `npm run still -- --pieces`', builtAtCommit: 'e61a5ac (origin/main, where agent/pipeline was cut)', seed: pieces.seed, pieces: pieces.count, counts: pieces.counts, mesh: runs[0].mesh, directionToSun: pieces.place.directionToSun },
    machine: runs[0].machine, versions: runs[0].versions,
    blender: { version: 'Blender 4.5.17 LTS', from: 'https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/blender-4.5.17-linux-x64.tar.xz', sha256: 'b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d', sha256EqualToTheReleaseList: true, where: '.tools/blender-4.5.17-linux-x64/ (git ignores .tools/)' },
    settings: runs[0].settings,
    runs: table,
    law: law && { microsecondsPerCoveredTexelSample: round(law.microsecondsPerTexelSample, 4), furthestFromTheFit: round(law.furthestFromTheFit, 4), runs: law.runs.map((r) => ({ ...r, microseconds: round(r.microseconds, 4) })) },
    sameBytes,
    compared,
    ktx2: { made: false, why: 'No tool for KTX2 is on this machine (toktx, ktx, basisu: none on the path), and none was installed.', kit: 'kit/06-ASSETS.md, line 142, names the format, "KTX2 (Basis) where the workspace can make and read it, with PNG or WebP as the fallback, logged", and names no tool for it.' },
    hostedFileMaxMb: config.repo.hostedFileMaxMb,
    estimate: { sentences: sentences(e), densities: e.densities, samples: e.samples, atlasSize: e.atlasSize, groups: e.groups, whole: e.whole, budgets: e.budgets, sizes: e.sizes, scene: e.scene, texelsPerPixelReadAsLightDensity: e.texelsPerPixelReadAsLightDensity, surfaces: e.surfaces },
  };

  const md = [];
  md.push('# The light bake of Phase 0, step 14: measurements');
  md.push('');
  md.push(`Written ${record.written} by \`node pipeline/blender/look/record.mjs\`. Data only: the same numbers as \`step14-sun-bake.json\` beside this file. The scripts: branch \`agent/pipeline\`, commit \`${scriptsCommit.slice(0, 7)}\`. Every number is MEASURED on the machine named unless it says otherwise.`);
  md.push('');
  md.push(`- Machine: ${record.machine.cpus} CPUs (${record.machine.cpuModel}), ${record.machine.memoryMb} MB, ${record.machine.platform}, Node ${record.machine.node}. No graphics card: Cycles on the CPU.`);
  md.push(`- Blender ${record.versions.blender} (${record.versions.blenderHash}), run with no window; its archive's sha256 equal to the release's own list.`);
  md.push(`- Scene: the heavy test scene (a stand-in), ${pieces.count} pieces, ${runs[0].mesh.triangles.toLocaleString('en-US')} triangles, ${runs[0].mesh.charts.toLocaleString('en-US')} charts, ${runs[0].mesh.surfacesAreaM2.toLocaleString('en-US')} m2 of surfaces and ${runs[0].atlas.covered.leaves.toLocaleString('en-US')} leaves. \`${PIECES_FILE}\` sha256 \`${record.scene.sha256}\`.`);
  md.push('- The bake: one group, `sun`; one sun lamp of strength 1, white, towards [0.33, 0.259, -0.908]; black world; diffuse light, direct and indirect, colour off; fixed samples, seed 1936, no adaptive sampling; margin 0; one atlas a bake.');
  md.push('');
  md.push('## The bakes');
  md.push('');
  md.push('| Run | Atlas | Samples | Threads | Texels covered | Texels a metre | Bake, s | Everything else, s | Microseconds a texel a sample | Pixel sha256 (first 12) |');
  md.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of table) md.push(`| \`${r.run}\` | ${r.size} x ${r.size} | ${r.samples}${r.denoise ? ', denoiser on' : ''} | ${r.threads} | ${r.texelsCovered.toLocaleString('en-US')} | ${r.texelsPerMetre} | ${r.secondsBake} | ${r.secondsEverythingElse} | ${r.microsecondsPerCoveredTexelSample} | \`${r.pixelSha256.slice(0, 12)}\` |`);
  md.push('');
  if (law) md.push(`The law: ${round(law.microsecondsPerTexelSample, 3)} microseconds a covered texel a sample on ${law.cpus} CPUs; the ${law.runs.length} bakes with every CPU lie within ${(law.furthestFromTheFit * 100).toFixed(0)}% of it.`);
  md.push('');
  md.push('## The files');
  md.push('');
  md.push(`Each file is made by its run's command and stays under \`${BAKE_DIR}/\`. None is committed. \`repo.hostedFileMaxMb\` is ${config.repo.hostedFileMaxMb} (STATED).`);
  md.push('');
  md.push('| Run | File | Bytes | MB | Under the limit | sha256 |');
  md.push('| --- | --- | --- | --- | --- | --- |');
  for (const r of table) for (const f of r.files) md.push(f.made === false ? `| \`${r.run}\` | \`${f.file.split('/').pop()}\` | not made | | | ${f.why} |` : `| \`${r.run}\` | \`${f.file.split('/').pop()}\` | ${f.bytes.toLocaleString('en-US')} | ${f.mb} | ${f.underHostedFileMaxMb ? 'yes' : 'NO'} | \`${f.sha256}\` |`);
  md.push('');
  md.push('## The commands');
  md.push('');
  md.push('First `npm run build`, then `npm run still -- --pieces`. Blender 4.5.17 stands under `.tools/`, or `SWAMP_BLENDER` names it.');
  md.push('');
  md.push('| Run | Command |');
  md.push('| --- | --- |');
  for (const r of table) md.push(`| \`${r.run}\` | \`${r.command}${/-again$/.test(r.run) ? ' --mark again' : ''}\` |`);
  md.push('');
  md.push('## The same bytes');
  md.push('');
  md.push('| Bakes of | Runs | Pixels the same | Files the same | Mesh the same |');
  md.push('| --- | --- | --- | --- | --- |');
  for (const s of sameBytes) md.push(`| ${s.what} | ${s.runs.map((r) => `\`${r}\``).join(', ')} | ${s.pixelsTheSame ? 'yes' : 'NO'} | ${Object.entries(s.filesTheSame).map(([f, same]) => `${f.replace(/^sun-\d+-/, '')}: ${same ? 'yes' : 'NO'}`).join('; ')} | ${s.meshTheSame ? 'yes' : 'NO'} |`);
  md.push('');
  if (compared.length) {
    md.push('## Held against each other, by code');
    md.push('');
    md.push('The second file against the first: the largest difference, the root mean square of the difference over the mean of the lit values, the same in the dark (lit values under 0.01), and how many distinct values the dark holds in each.');
    md.push('');
    md.push('| Pair | Largest difference | RMS over the mean of the lit | RMS over the mean, in the dark | Distinct values in the dark, first | second |');
    md.push('| --- | --- | --- | --- | --- | --- |');
    for (const c of compared) md.push(c.compared ? `| ${c.name} | ${c.largestDifference.toPrecision(3)} | ${(c.rmsOverMeanOfLit * 100).toFixed(2)}% | ${(c.rmsOverMeanInTheDark * 100).toFixed(2)}% | ${c.distinctValuesInTheDarkA.toLocaleString('en-US')} | ${c.distinctValuesInTheDarkB.toLocaleString('en-US')} |` : `| ${c.name} | not compared: ${c.why} | | | | |`);
    md.push('');
  }
  md.push('## KTX2');
  md.push('');
  md.push(`${record.ktx2.why} ${record.ktx2.kit}`);
  md.push('');
  md.push('## The first estimate for the whole world');
  md.push('');
  for (const line of record.estimate.sentences) md.push(line.startsWith('  ') ? `  - ${line.trim()}` : `- ${line}`);
  md.push('');

  mkdirSync(join(ROOT, OUT), { recursive: true });
  writeFileSync(join(ROOT, OUT, 'step14-sun-bake.json'), `${JSON.stringify(record, null, 1)}\n`);
  writeFileSync(join(ROOT, OUT, 'step14-sun-bake.md'), md.join('\n'));
  console.log(`record: ${OUT}/step14-sun-bake.json and ${OUT}/step14-sun-bake.md written: ${runs.length} runs, ${compared.length} pairs compared, scripts at ${scriptsCommit.slice(0, 7)}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { try { main(); } catch (error) { console.error(`record: ${error.message}`); process.exit(1); } }
