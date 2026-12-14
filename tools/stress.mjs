// npm run stress (kit/05-ARCHITECTURE.md, The helper commands: "Encodes the hardest shots at the delivery settings and
// checks what compression does to them", `out/work/stress/`; kit/08-BUILD-ORDER.md, Phase 4, step 2: "`npm run stress`
// gives the seconds a frame takes at its heaviest."; Phase 7, step 2). One command does both (the lead's ruling of
// Dec 14, 2026): for each span it measures the seconds a frame takes at the film tier at the delivery size, encodes the
// span at the delivery settings, and measures by numbers what the encoding did to it. It judges nothing: the kit names
// no bound for it, and it ends with code 0 wherever every number was measured.
//
//   npm run stress -- --walk <take file> --spans murk:flooded:1200:6,run:escape:2400:6 --quality 18,23
//
//   --walk        the take the walk writes beside its report (out/work/walk/<list>.take.json), as `npm run seq` reads it:
//                 the page is opened where it draws the world and the take is played through the walk's state.
//   --spans       name:unit:first:count, several parted by commas: a name of the span's own, the unit of the route it
//                 lies in, the frame of the take it starts on and its count of frames. Or:
//   --spans-file  a JSON file: { "spans": [{ "name", "unit", "first", "count" }] }. Or:
//   --middle      unit:count, several parted by commas: for each unit the span of that many frames round the middle
//                 frame of the unit's stretch in the take (the lower middle on an even count), named <unit>-mid.
//                 UNTIL THE FILM DRAWS, A SPAN IS FRAMES OF THE WALK'S TAKE IN A UNIT, not a shot of the cut list. The
//                 kit names no list of the hardest shots; the lead rules which spans are run.
//   --quality     one number or several parted by commas, each measured. Given while tools.film.quality of the config
//                 reads null; refused once the config names it. Stress writes no number into the config.
//   --format      a format of the config (default film)      --tier   a tier of the config (default film)
//                 A run that is not at formats.film and tiers.film is marked in its record as a proof of the wiring
//                 and not a measure at the delivery settings.
//   --fresh       measure every span again
//
// It writes out/work/stress/stress.json (for each span the seconds a frame, and for each quality the numbers of the
// encode, each with the count of frames behind it and the kinds of the encoded frames), stress.log, and the encoded
// files, picture only. It works span by span and can be stopped and run again: a span is written as soon as it is
// measured, and a span that stands for the same code, browser, machine, take, frames, tier, size and qualities is
// kept, not drawn again. Free disk is asked before every span and every frame (work.freeDiskGb), and the frames of a
// span are deleted once it is encoded and measured. A run of many frames at the film tier outruns one step: start it
// detached, with its log (kit/05-ARCHITECTURE.md, The helper commands).
//
// The site is drawn only where dist/ was built from the tree's head (tools/lib/site-head.mjs). The page is handed in
// (`capture`), so that a test stands a page of its own behind the tool and no test starts a browser.
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { diskFault } from './lib/film-core.mjs';
import { contextHolds } from './lib/page-context.mjs';
import { WORLD_ADDRESS, mayKeep, mayRecord } from './lib/preset-core.mjs';
import { freeDiskGb, readCodeHashes, readToolState, sha256OfFile } from './lib/record.mjs';
import { worldFaults } from './lib/seq-core.mjs';
import { BANDING, BANDING_WORDS, NO_BOUND_WORDS, SOUND_WORDS, SPAN_WORDS, STRESS_FOLDER, WIRING_WORDS, encodedName, filtersMissing, formatAndTier, middleSpans, qualitiesOf, spanKey, spansInTake, spansOf, stressSettings, summary } from './lib/stress-core.mjs';
import { deleteFrames, filtersText, frameName, measureSpan, readWalkTake } from './lib/stress-run.mjs';

const KNOWN = ['walk', 'spans', 'spans-file', 'middle', 'quality', 'format', 'tier', 'fresh'];
const round = (n, places = 3) => (typeof n === 'number' && Number.isFinite(n) ? +n.toFixed(places) : null);

/**
 * A run. `capture` holds the page's side ({ openShowcase, loadTake, drawFrame, recordOf }: tools/lib/capture.mjs where it
 * runs as a command); `readTake(path)` gives the walk's take file as read ({ take, entries, sha256 }), and may be awaited; `filters()` gives
 * what `ffmpeg -filters` prints; `freeGb()` the free disk in GB now; `folder` the folder of the run, under out/work/.
 * Returns { result, code }: the record as written, and the code the command ends with: 0 where every number was
 * measured, 1 where one could not be.
 */
export async function runStress({ flags, config = readConfig(), capture, readTake, say: tell = console.log, folder = STRESS_FOLDER, code = readCodeHashes(), host = hostname(), freeGb = () => freeDiskGb(), filters = filtersText, readSpansFile = (path) => JSON.parse(readFileSync(resolve(path), 'utf8')) }) {
  const strange = Object.keys(flags ?? {}).filter((name) => !KNOWN.includes(name));
  if (strange.length) throw new Error(`stress knows no flag --${strange.join(', --')}: its flags are --${KNOWN.join(', --')}`);
  // Everything that can be refused is refused before a page is opened or a folder made.
  const run = formatAndTier({ config, ...(flags.format !== undefined ? { format: flags.format } : {}), ...(flags.tier !== undefined ? { tier: flags.tier } : {}) });
  const qualities = qualitiesOf({ flag: flags.quality, named: config.tools?.film?.quality });
  const middle = flags.middle !== undefined;
  if (middle && (flags.spans !== undefined || flags['spans-file'] !== undefined)) throw new Error('give the spans by --middle or by --spans or --spans-file, not by both');
  const named = middle ? null : spansOf({ flag: flags.spans, file: flags['spans-file'] !== undefined ? readSpansFile(flags['spans-file']) : undefined });
  if (typeof flags.walk !== 'string') throw new Error('give the take of the walk with --walk <file>: the file `npm run walk` writes beside its report (out/work/walk/<list>.take.json). A span is frames of that take in a unit');
  const read = await readTake(flags.walk);
  const ticksPerFrame = config.clock.tickHz / config.clock.captureFps;
  // --middle is read once the take is: the middle of a unit is a frame of the take.
  const asked = middle ? spansOf({ file: middleSpans({ flag: flags.middle, entries: read.entries, takeFrames: read.take.frames, ticksPerFrame }) }) : named;
  const spans = spansInTake({ spans: asked, entries: read.entries, takeFrames: read.take.frames, ticksPerFrame });
  const settings = qualities.values.map((quality) => stressSettings({ config, width: run.width, height: run.height, tier: run.tier, quality, folder }));
  const room = () => { const fault = diskFault({ freeGb: freeGb(), needGb: config.work?.freeDiskGb }); if (fault) throw new Error(`${fault[0].toUpperCase()}${fault.slice(1)}.`); };
  room();
  const missing = filtersMissing(filters());

  mkdirSync(rootPath(folder), { recursive: true });
  const file = rootPath(folder, 'stress.json');
  const log = rootPath(folder, 'stress.log');
  const say = (line) => { tell(line); appendFileSync(log, `${new Date().toISOString()} ${line}\n`); };
  let kept = null;
  if (!flags.fresh && existsSync(file)) { try { kept = JSON.parse(readFileSync(file, 'utf8')); } catch { kept = null; } }

  const result = {
    what: 'npm run stress: for each span, the seconds a frame takes to draw, and what the encoding at the film\'s settings did to its frames, in numbers. It judges nothing.',
    spansAre: SPAN_WORDS,
    format: run.format, tier: run.tier, width: run.width, height: run.height, atDeliverySettings: run.atDelivery, drawnAt: run.words,
    quality: qualities,
    bound: NO_BOUND_WORDS,
    banding: { words: BANDING_WORDS, ...BANDING },
    sound: SOUND_WORDS,
    take: { file: flags.walk, sha256: read.sha256, frames: read.take.frames },
    notMeasured: missing.map((row) => ({ number: row.number, why: row.why })),
    record: null,
    spans: {},
  };
  const write = () => writeFileSync(file, `${JSON.stringify(result, null, 1)}\n`);
  say(`stress: ${spans.length} span(s), ${spans.reduce((sum, s) => sum + s.count, 0)} frames; ${run.words} ${qualities.words}`);
  for (const row of missing) say(`stress: NOT MEASURED on this machine: ${row.number}: ${row.why}. The rest is measured, and the command ends with a code that is not 0.`);

  const query = WORLD_ADDRESS;
  const session = await capture.openShowcase({ mode: 'capture', width: run.width, height: run.height, tier: run.tier, query });
  try {
    const before = worldFaults({ world: session.info?.world ?? null, query });
    if (before.length) throw new Error(`the page cannot play the take: ${before.join('; ')}`);
    const loaded = await capture.loadTake(session, read.take);
    // The door every tool takes between a load and its first frame: no frame is drawn of a preset that is not built, or with a hand at the head.
    await mayRecord(session, loaded, { given: true });
    const after = worldFaults({ world: session.info.world, query, loaded, take: read.take });
    if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
    result.record = capture.recordOf(session, { drawnBy: readToolState() });
    // The question to the page whether its drawing context fell (tools/lib/page-context.mjs): here once, and behind every frame.
    await contextHolds(session, 'before the first frame');

    for (const span of spans) {
      const key = spanKey({ hashes: session.info.hashes, code, browser: session.browser?.version, host, take: read.sha256, span, tier: run.tier, width: run.width, height: run.height, settings });
      const was = kept?.spans?.[span.name];
      const stands = was && was.key === key && settings.every((s) => { const q = was.qualities?.[String(s.quality)]; return q && existsSync(rootPath(q.file)) && sha256OfFile(rootPath(q.file)) === q.sha256; });
      if (stands) {
        result.spans[span.name] = was;
        say(`stress: ${span.name} (${span.unit}, frames ${span.first} to ${span.first + span.count - 1}): kept from the last run, nothing drawn`);
        write();
        continue;
      }
      room();
      const framesFolder = join(folder, 'frames', span.name);
      rmSync(rootPath(framesFolder), { recursive: true, force: true });
      mkdirSync(rootPath(framesFolder), { recursive: true });
      const seconds = []; const pageDraw = []; const handBack = []; let last = null;
      for (let i = 0; i < span.count; i += 1) {
        room();
        const index = span.first + i;
        const drawn = await capture.drawFrame(session, index);
        // The hands are read again at this frame's tick, before the frame is written.
        await mayKeep(session, loaded, index, { given: true });
        // Behind the reading of the hands: a frame drawn while the drawing context fell is not written.
        await contextHolds(session, `behind frame ${index}`);
        if (drawn.width !== run.width || drawn.height !== run.height) throw new Error(`frame ${index} came out ${drawn.width}x${drawn.height}, not ${run.width}x${run.height}`);
        writeFileSync(rootPath(framesFolder, frameName(i)), drawn.png);
        seconds.push(drawn.seconds); pageDraw.push(drawn.pageDrawSeconds ?? null); handBack.push(drawn.handBackSeconds ?? null);
        last = drawn.record ?? null;
        say(`stress: ${span.name}: frame ${index} of the take (${i + 1} of ${span.count}) drawn in ${round(drawn.seconds)} s`);
      }
      const entry = {
        name: span.name, unit: span.unit, first: span.first, count: span.count, unitFrames: span.unitFrames, key,
        is: SPAN_WORDS,
        secondsAFrame: {
          of: 'drawing one frame and reading its pixels back, by the tool\'s clock; pageDraw is the page\'s own call whole, handBack the rest (tools/lib/capture.mjs). Not the PNG, not the encode.',
          whole: summary(seconds), pageDraw: summary(pageDraw), handBack: summary(handBack), each: seconds.map((s) => round(s)),
        },
        drawn: last ? { samples: last.samples ?? null, drawCalls: last.drawCalls ?? null, triangles: last.triangles ?? null, of: 'the last frame of the span, as the page says it drew it' } : null,
        qualities: {},
        framesDeleted: 0,
      };
      for (const s of settings) {
        const measured = measureSpan({ settings: s, framesFolder, to: join(folder, encodedName(span, s.quality)), count: span.count, missing });
        entry.qualities[String(s.quality)] = measured;
        say(`stress: ${span.name} at quality ${s.quality}: ${measured.bytes} bytes, ${measured.bitsASecond} bits a second, frames ${JSON.stringify(measured.kinds.count)}; PSNR of Y ${measured.psnr ? (measured.psnr.y.frames ? `${round(measured.psnr.y.least, 2)} least, ${round(measured.psnr.y.mean, 2)} mean dB` : 'every frame the same') : 'not measured'}; SSIM ${measured.ssim ? `${round(measured.ssim.all.least, 4)} least, ${round(measured.ssim.all.mean, 4)} mean` : 'not measured'}; blocks ${measured.blocks ? `${round(measured.blocks.before.mean) ?? 'no number'} before, ${round(measured.blocks.after.mean) ?? 'no number'} after` : 'not measured'}${measured.streamFaults.length ? `; THE FILE IS NOT AS THE SETTINGS NAME IT: ${measured.streamFaults.join('; ')}` : ''}`);
      }
      entry.framesDeleted = deleteFrames(framesFolder);
      result.spans[span.name] = entry;
      write();
      say(`stress: ${span.name}: ${round(entry.secondsAFrame.whole.least)} to ${round(entry.secondsAFrame.whole.most)} s a frame, mean ${round(entry.secondsAFrame.whole.mean)}, over ${entry.secondsAFrame.whole.frames} frame(s); its ${entry.framesDeleted} drawn frames are deleted`);
    }
  } finally {
    await session.close();
  }
  write();
  say(`stress: ${NO_BOUND_WORDS}`);
  if (!run.atDelivery) say(`stress: NOTE: this run is ${WIRING_WORDS}: it was drawn at formats.${run.format} and tiers.${run.tier}.`);
  say(`written: ${folder}/stress.json`);
  return { result, code: result.notMeasured.length ? 1 : 0 };
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  (async () => {
    const { flags, rest } = readFlags();
    if (rest.length) throw new Error(`stress takes flags alone; ${JSON.stringify(rest.join(' '))} was given`);
    const [capture, { captureOfHead }] = await Promise.all([import('./lib/capture.mjs'), import('./lib/site-head.mjs')]);
    const done = await runStress({ flags, capture: captureOfHead(capture), readTake: readWalkTake });
    process.exitCode = done.code;
  })().catch((error) => {
    console.error(`stress: ${error.message}`);
    process.exit(1);
  });
}
