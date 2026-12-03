// A run of frames of the look sample, and the proof that a frame drawn alone is the frame drawn in a run.
//
//   node tests/world/look-run.mjs --view boardwalk.look --tier preview --check 45 [--before 3]
//       frame 45 on a fresh page, alone; then, on another fresh page, the frames before it and frame 45: both
//       frames' pixels must be the same, byte for byte. Exits 1 when they differ.
//   node tests/world/look-run.mjs --view boardwalk.look --tier preview --clip out/work/look/clip --share 0.5 [--alone sun]
//       every frame of quality.clipSeconds at the preview format's rate, at that share of its size, as PNG files
//       frame-0000.png and on in the folder, with a record. A video is made of them by ffmpeg, outside this file.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { encodePng, sha256, standInTake } from '../../tools/lib/capture.mjs';
import { readConfig, readFlags, rootPath } from '../../tools/lib/config.mjs';
import { buildLookPage, drawLook, openLookPage } from './look-still.mjs';

const { flags } = readFlags(process.argv.slice(2));
const config = readConfig();
const tier = flags.tier ?? 'preview';
const format = config.formats.preview;
const share = flags.share !== undefined ? Number(flags.share) : 1;
const width = Math.round(format.width * share);
const height = Math.round(format.height * share);
const view = flags.view;
const alone = typeof flags.alone === 'string' ? flags.alone : null;
const take = standInTake(config);
if (!flags.nobuild) buildLookPage();

if (flags.check !== undefined) {
  const n = Number(flags.check);
  const before = flags.before !== undefined ? Number(flags.before) : 3;
  const one = await openLookPage({ tier, width, height });
  let aloneSha;
  try { aloneSha = sha256((await drawLook(one, { view, alone, frame: n, take })).rgb); } finally { await one.close(); }
  const two = await openLookPage({ tier, width, height });
  let runSha;
  try {
    for (let f = n - before; f < n; f += 1) await drawLook(two, { view, alone, frame: f, take });
    runSha = sha256((await drawLook(two, { view, alone, frame: n, take })).rgb);
  } finally { await two.close(); }
  const same = aloneSha === runSha;
  console.log(`look run: frame ${n} of ${view} at ${width}x${height}, tier ${tier}: alone ${aloneSha}; after frames ${n - before} to ${n - 1} ${runSha}: ${same ? 'THE SAME, byte for byte' : 'DIFFERENT'}`);
  const out = rootPath('out', 'work', 'look', `alone-against-run-${view}-frame-${n}.json`);
  mkdirSync(resolve(out, '..'), { recursive: true });
  writeFileSync(out, JSON.stringify({ view, tier, width, height, frame: n, before, pixelSha256Alone: aloneSha, pixelSha256InRun: runSha, same }, null, 1));
  process.exit(same ? 0 : 1);
}

if (typeof flags.clip === 'string') {
  const folder = resolve(flags.clip);
  mkdirSync(folder, { recursive: true });
  const frames = Math.round(config.quality.clipSeconds * format.fps);
  const session = await openLookPage({ tier, width, height });
  const shas = [];
  const started = Date.now();
  try {
    for (let f = 0; f < frames; f += 1) {
      const drawn = await drawLook(session, { view, alone, frame: f, take });
      shas.push(sha256(drawn.rgb));
      writeFileSync(join(folder, `frame-${String(f).padStart(4, '0')}.png`), encodePng(drawn.rgb, drawn.width, drawn.height));
      if (f % 30 === 0) console.log(`look run: frame ${f} of ${frames}, ${((Date.now() - started) / 1000).toFixed(0)} s`);
    }
  } finally { await session.close(); }
  writeFileSync(join(folder, 'clip.json'), JSON.stringify({ view, alone, tier, width, height, fps: format.fps, frames, seconds: config.quality.clipSeconds, pixelSha256: shas }, null, 1));
  console.log(`look run: ${frames} frames at ${width}x${height}, ${format.fps} a second, tier ${tier} -> ${relative(rootPath(), folder)}`);
}
