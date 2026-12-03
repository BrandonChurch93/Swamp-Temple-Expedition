// npm run seq: draws a run of frames of a take to PNGs in out/work/seq/, with its record.
//
//   npm run seq -- --from 0 --count 60                    frames 0 to 59 of the take (the stand-in take until takes exist)
//   npm run seq -- --take <file> --from 300 --seconds 4   a take: { preset, seed, inputs: [{ tick, ... }], frames }
//   --tier rough|preview|film    --name <folder under out/work/seq/>
//
//   npm run seq -- --blockout --number 03                 the preview of the blockout walk (kit/08-BUILD-ORDER.md, Phase 2, step 7):
//   npm run seq -- --blockout --number 03 --walk <file>   a few seconds in each area, drawn in capture at the rough tier and
//                                                         encoded with the encoder of the rough cut (film.roughCut)
//   --walk <file>   the walk's report: { take, areas: [{ unit, tick }] }, the tick the walker first enters each area.
//                   Without it the runs follow one another from frame 0 of the stand-in take, and the record says so.
//   --seconds-per-area <s>   for a trial; the number of the build is tools.seq.blockout.secondsPerArea
//
// A frame is written as the drawing buffer gave it. Nothing is drawn on or across a frame: no label, no mark.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { checkFreeDisk, drawFrame, loadTake, openShowcase, recordOf, standInTake, writeOut } from './lib/capture.mjs';
import { roughCutNumbers } from './lib/animatic-core.mjs';
import { measureFilm } from './lib/animatic-page.mjs';
import { previewName } from './lib/cut-core.mjs';
import { sha256OfFile } from './lib/record.mjs';
import { blockoutPlan, encodeArgs, frameName, routeAreas, runOf, seqSettings, takeFaults } from './lib/seq-core.mjs';

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const settings = seqSettings(config);
  const tier = typeof flags.tier === 'string' ? flags.tier : settings.tier;
  if (typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier of tiers`);
  if (flags.blockout && tier !== settings.tier) throw new Error(`the preview of the blockout walk is drawn at the ${settings.tier} tier (tools.seq.tier)`);
  checkFreeDisk(config);

  // The take, and the runs of frames to draw.
  let take; let runs; let plan = null; let walkFile = null;
  if (flags.blockout) {
    if (typeof flags.number !== 'string') throw new Error('give the number of the preview, as in: npm run seq -- --blockout --number 03');
    const areas = routeAreas(config);
    const secondsPerArea = flags['seconds-per-area'] !== undefined ? Number(flags['seconds-per-area']) : settings.secondsPerArea;
    if (typeof flags.walk === 'string') {
      walkFile = resolve(flags.walk);
      const report = JSON.parse(readFileSync(walkFile, 'utf8'));
      if (!report.take || !Array.isArray(report.areas)) throw new Error(`${flags.walk} is no report of the walk as this tool reads one: { take, areas: [{ unit, tick }] }`);
      take = report.take;
      plan = blockoutPlan({ settings, areas, entries: report.areas, takeFrames: take.frames ?? null, secondsPerArea });
    } else {
      plan = blockoutPlan({ settings, areas, secondsPerArea });
      take = standInTake(config, plan.frames);
    }
    runs = plan.runs;
  } else {
    take = typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : standInTake(config);
    const from = flags.from !== undefined ? Number(flags.from) : 0;
    const count = flags.seconds !== undefined ? Math.round(Number(flags.seconds) * settings.fps) : Number(flags.count);
    if (flags.count === undefined && flags.seconds === undefined) throw new Error('give --count <frames> or --seconds <s>. Example: npm run seq -- --from 0 --count 60');
    runs = [{ unit: null, ...runOf({ from, count, takeFrames: take.frames ?? null }) }];
  }
  const faults = takeFaults(take);
  if (faults.length) throw new Error(`the take is not one the frame interface reads: ${faults.join('; ')}`);

  const name = flags.blockout ? 'blockout' : typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : `frames-${runs[0].from}-${runs[0].from + runs[0].count - 1}`;
  const outDir = rootPath(settings.folder, name);
  const framesDir = `${outDir}/frames`;
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });

  const session = await openShowcase({ mode: 'capture', width: settings.width, height: settings.height, tier });
  const frames = []; let drawSeconds = 0; let loaded; let record;
  try {
    loaded = await loadTake(session, take);
    let place = 0;
    for (const run of runs) {
      for (let index = run.from; index < run.from + run.count; index += 1) {
        const drawn = await drawFrame(session, index);
        if (drawn.width !== settings.width || drawn.height !== settings.height) throw new Error(`frame ${index} came out ${drawn.width}x${drawn.height}, not ${settings.width}x${settings.height}`);
        writeOut(`${framesDir}/${frameName(place)}`, drawn.png);
        frames.push({ place, frame: index, unit: run.unit, sha256: drawn.sha256, pixelSha256: drawn.pixelSha256 });
        drawSeconds += drawn.seconds; place += 1;
      }
    }
    record = recordOf(session, { tool: 'seq', tier, width: settings.width, height: settings.height, fps: settings.fps });
  } finally { await session.close(); }

  const out = {
    ...record, take: loaded, takeFile: typeof flags.take === 'string' ? flags.take : walkFile ? flags.walk : null,
    standInTake: !flags.take && !walkFile, runs, framesDrawn: frames.length, drawSeconds: +drawSeconds.toFixed(2),
    nothingDrawnAcross: 'each PNG is the drawing buffer of the page as it was read back; this tool draws nothing on a frame',
    frames,
  };
  console.log(`seq: ${frames.length} frames at the ${tier} tier, ${settings.width}x${settings.height}, drawn in ${out.drawSeconds} s -> ${relative(rootPath(), framesDir)}/`);
  if (loaded?.standIn) console.log(`seq: the take was drawn on the stand-in scene (${loaded.scene}); of its ${loaded.inputs} inputs the page handled ${loaded.inputsHandled}.`);

  let ok = true;
  if (flags.blockout) {
    const numbers = roughCutNumbers(config);
    const file = `${outDir}/${previewName(settings.pattern, flags.number)}`;
    execFileSync('ffmpeg', encodeArgs({ numbers, fps: settings.fps, frames: `${framesDir}/frame-%06d.png`, to: file }), { stdio: ['ignore', 'inherit', 'inherit'] });
    const measured = measureFilm(file);
    ok = measured.frames === frames.length && measured.width === settings.width && measured.height === settings.height;
    out.preview = {
      file: relative(rootPath(), file), bytes: statSync(file).size, sha256: sha256OfFile(file), measured,
      plan: { seconds: plan.seconds, secondsPerArea: plan.runs[0].count / settings.fps, areas: plan.runs.map((r) => r.unit), standIn: plan.standIn },
      encoder: { quality: numbers.quality, ...numbers.encoder, from: 'film.roughCut' },
    };
    console.log(`seq: the preview of the blockout walk: ${plan.runs.length} areas, ${plan.runs[0].count / settings.fps} s each${plan.standIn ? ', from the stand-in take: no walk and no area is in it yet' : ''}.`);
    console.log(`seq: MEASURED with ffprobe: ${measured.frames} frames, ${measured.seconds} s, ${measured.width}x${measured.height} at ${measured.frameRate}; ${out.preview.bytes} bytes -> ${out.preview.file}`);
    if (!ok) console.log(`FAIL  the file does not hold the ${frames.length} frames drawn at ${settings.width}x${settings.height}`);
  }
  writeOut(`${outDir}/record.json`, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`seq: record -> ${relative(rootPath(), outDir)}/record.json`);
  process.exit(ok ? 0 : 1);
}

main().catch((error) => { console.error(`seq: ${error.message}`); process.exit(1); });
