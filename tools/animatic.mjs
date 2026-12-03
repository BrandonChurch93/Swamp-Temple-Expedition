// npm run animatic -- --number 02: makes the rough cut from the pictures on the cut list, with no 3D.
// It is the body alone, the Without Prompt cut, silent, at `formats.preview`, on the grid. Each shot
// shows its picture whole or with the one slow move the cut list gives. Nothing is drawn on a picture
// but the first pick-up message, as floating words. Under each picture, in a plain band and never across
// the picture, stands a small label with the shot's id. Writes the MP4 and its record to out/work/animatic/.
// kit/08-BUILD-ORDER.md, Phase 1, step 4; kit/05-ARCHITECTURE.md, The helper commands, and Rendering:
// "The rough cut needs no 3D: the pictures on the cut list with a small shot label under each, never across it."
// npm run animatic -- --number 02 --page: writes beside the cut a second file, the copy for the working
// review page: the same frames and the same length, under repo.hostedFileMaxMb megabytes. Where no encode
// comes under that limit the tool ends with an error and no such file is left.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { Worker } from 'node:worker_threads';
import os from 'node:os';
import { ROOT, readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, sha256OfFile, writeJson } from './lib/record.mjs';
import { previewName } from './lib/cut-core.mjs';
import { LIST_PATH, readCut } from './lib/cut-run.mjs';
import { boxOf, holdsStill, labelFits, labelLayout, labelText, pngChunks, roughCutNumbers, shifted, soften, topBoxes, wordsInside } from './lib/animatic-core.mjs';
import { findSerif, lineMask } from './lib/animatic-run.mjs';
import { encodeFromFrames, makePageCopy, measureFilm, pageCopyName, pageLimitBytes, qualitiesBetween, qualitySteps, startFramesKeeper, writeToAll } from './lib/animatic-page.mjs';

// The numbers of this tool stand in the config, under `film.roughCut`, each with a note that it is the
// build's starting number (addendum 005, rule 23), and are read from there by code. What stands here are
// names that are no numbers, and the size of the runs the work is handed out in.
// LOOK (film.roughCut.words): the look of the floating words. `messages.look` gives it in words; the
// numbers stand in the record. Colours are red, green, blue; the parts are parts of the height of the letters.
// The serif fonts looked for on the machine stand in tools/lib/animatic-run.mjs (SERIFS), in their order;
// --font <file> names another. None is downloaded.
// The label of a shot: small plain letters on the plain dark ground of a band under the picture, in the
// same font. No box, no rule and no line. bandPart is the band's height as a part of the frame's height;
// the picture stands above it at the frame's own shape, and what is left at its two sides is the same
// ground. The other parts are parts of the band's height: letterPart the size of the letters,
// baselinePart how far under the band's top the letters stand, clearPart the plain ground kept above
// and below the letters, and marginPart how far the label starts right of the picture's left edge.
// It is LABEL (film.roughCut.label).
// QUALITY (film.roughCut.quality) is the quality of the encode, one number: the constant rate factor of
// libx264. A larger number gives a smaller file and a rougher picture.
// ENCODE is the rest of the encoder: H.264 as a phone plays it. The count of threads
// (film.roughCut.encoder.threads) is fixed so that it does not follow the machine; the adaptive
// quantisation mode (film.roughCut.encoder.aqMode) spends more of the bits on dark, even areas (fog,
// black water). The preset is a name of the encoder's and stands here.
const CUT_PRESET = 'slow';
// How many frames of a moving shot one run of work holds. It changes no pixel and no byte of the cut.
const CHUNK = 12;
// The copy for the working review page (--page). mark stands in its name, after the cut's own name.
// Its quality is found by trying: from the cut's own QUALITY in steps of `step` towards `roughest` until a
// file comes under the limit, then in steps of `smallStep` between the last that was over and that one.
// The finest quality tried that comes under the limit is kept; past `roughest` the tool gives up.
// preset is the encoder's preset for the copy alone: slower than the cut's own, because it was MEASURED
// on the frames of the rough cut of Dec 2, 2026, to lose less and to give a smaller file at the same quality.
// The steps and the roughest quality are film.roughCut.pageCopy; the mark and the preset are names and stand here.
const PAGE_MARK = 'Page Copy';
const PAGE_PRESET = 'veryslow';
// What every encode of the frames goes through first: to the colours and the pixel format of the file.
const FILTER = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';

const { flags } = readFlags();
const config = readConfig();
const fail = (text) => { console.error(`animatic: ${text}`); process.exit(1); };
let numbers;
try { numbers = roughCutNumbers(config); } catch (error) { fail(error.message); }
const LOOK = numbers.words;
const LABEL = numbers.label;
const QUALITY = numbers.quality;
const ENCODE = { preset: CUT_PRESET, threads: numbers.encoder.threads, x264: `aq-mode=${numbers.encoder.aqMode}` };
const PAGE = { mark: PAGE_MARK, preset: PAGE_PRESET, roughest: numbers.pageCopy.roughestQuality, step: numbers.pageCopy.qualityStep, smallStep: numbers.pageCopy.smallQualityStep };
if (typeof flags.number !== 'string') fail('give the number of the preview, as in: npm run animatic -- --number 02');
const name = previewName(config.export.files.previewRoughCut, flags.number);
const preview = config.formats.preview;
if (!name.includes(`${preview.width}x${preview.height}`)) fail(`the name "${name}" does not carry the size of formats.preview, ${preview.width}x${preview.height}`);

const cut = readCut(config);
if (!cut.checked || cut.problems.length) fail(`${LIST_PATH} does not stand (${cut.problems.length} fault(s)). Run: npm run cut`);
if (cut.stale.length) fail(`not as the shots now stand: ${cut.stale.join(', ')}. Run: npm run cut -- --keep`);
const checked = cut.checked;
const framesPerBeat = checked.map.framesPerBar / checked.map.beatsPerBar;
const outDir = rootPath('out', 'work', 'animatic');
mkdirSync(outDir, { recursive: true });

function findFont() {
  try { return findSerif(flags.font); } catch (error) { return fail(error.message); }
}

/** The floating words as two masks at the size of the shot's picture: the letters and their soft shadow. */
function wordsOf(shot, font) {
  const { width, height } = shot.pictureSize;
  const m = shot.message;
  const size = Math.round(m.height * height);
  const textFile = rootPath('out', 'work', 'animatic', 'message.txt');
  writeFileSync(textFile, m.words);
  const esc = (p) => p.replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, "\\'");
  const draw = `drawtext=fontfile='${esc(font.file)}':textfile='${esc(textFile)}':fontcolor=white:fontsize=${size}:x=${Math.round(m.x * width)}-text_w/2:y=${Math.round(m.y * height)}-text_h/2`;
  const rgb = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=${width}x${height}:r=1`, '-vf', draw, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: width * height * 3 + 1024 });
  const letters = new Uint8Array(width * height);
  for (let p = 0; p < letters.length; p += 1) letters[p] = rgb[p * 3];
  const box = boxOf(letters, width, height);
  if (!box) fail(`the words of the message of shot ${shot.id} did not come out (no letter drawn)`);
  if (!wordsInside(shot, preview, box, framesPerBeat)) fail(`the words of the message of shot ${shot.id} do not lie inside the window of the shot on every frame they are seen (their box in the picture: ${box.x0},${box.y0} to ${box.x1},${box.y1})`);
  const soft = soften(letters, width, height, LOOK.softPart * size);
  for (let p = 0; p < soft.length; p += 1) soft[p] = Math.min(255, Math.round(soft[p] * LOOK.shadowGain));
  const shadow = shifted(soft, width, height, 0, Math.round(LOOK.dropPart * size));
  return { letters, shadow, look: LOOK, size, box };
}

const font = findFont();
font.sha256 = sha256OfFile(font.file);
const messageShot = checked.shots.find((s) => s.message);
const words = messageShot ? wordsOf(messageShot, font) : null;

// The labels: one mask for each shot, at the size of the band. A label that does not fit small on one
// line under the picture is the shot's id alone.
let layout;
try { layout = labelLayout(preview, LABEL.bandPart); } catch (error) { fail(`the band of the label: ${error.message}`); }
const labelPx = {
  band: layout.band.height, letterSize: Math.round(LABEL.letterPart * layout.band.height), baseline: Math.round(LABEL.baselinePart * layout.band.height),
  clear: Math.round(LABEL.clearPart * layout.band.height), margin: Math.round(LABEL.marginPart * layout.band.height),
};
const labelFile = rootPath('out', 'work', 'animatic', 'label.txt');
const labelOf = (shot) => {
  for (const idAlone of [false, true]) {
    const text = labelText(shot, idAlone);
    const mask = lineMask({ text, fontFile: font.file, letterSize: labelPx.letterSize, width: layout.band.width, height: layout.band.height, x: layout.picture.x + labelPx.margin, baseline: labelPx.baseline, textFile: labelFile });
    const box = boxOf(mask, layout.band.width, layout.band.height);
    if (labelFits(box, layout, labelPx.clear)) return { text, mask, box };
  }
  return fail(`the label of shot ${shot.id} does not fit in the band under the picture (${layout.band.width}x${layout.band.height}, letters of ${labelPx.letterSize} pixels)`);
};
const labels = checked.shots.map(labelOf);

// The jobs: a shot that holds still is one frame, shown for its whole length; a move goes in small runs.
const jobs = [];
checked.shots.forEach((shot, index) => {
  if (holdsStill(shot) && !shot.message) { jobs.push({ shot: index, from: 0, to: 0, repeat: shot.frames }); return; }
  for (let from = 0; from < shot.frames; from += CHUNK) jobs.push({ shot: index, from, to: Math.min(shot.frames, from + CHUNK) - 1, repeat: 1 });
});

// The copy for the page is asked for with --page. A copy that lies there from an earlier run is not the
// copy of the cut that is made now: it goes before the cut is written.
const wantsPage = flags.page !== undefined;
if (wantsPage && flags.page !== true) fail(`--page takes no value; "${flags.page}" was given`);
let pageLimit = null;
if (wantsPage) { try { pageLimit = pageLimitBytes(config); } catch (error) { fail(error.message); } }
const pageName = pageCopyName(name, PAGE.mark);
const pageFile = `${outDir}/${pageName}`;
const keptFrames = `${outDir}/${name.replace(/\.mp4$/, '')}.frames.mp4`;
const olderCopy = existsSync(pageFile);
if (olderCopy) rmSync(pageFile);

const file = `${outDir}/${name}`;
const encoder = spawn('ffmpeg', [
  '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${preview.width}x${preview.height}`, '-r', String(preview.fps), '-i', '-',
  '-an', '-vf', FILTER, '-c:v', 'libx264', '-preset', ENCODE.preset, '-crf', String(QUALITY),
  '-x264-params', ENCODE.x264, '-threads', String(ENCODE.threads), '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-movflags', '+faststart', file,
], { stdio: ['pipe', 'inherit', 'inherit'] });
const encoded = new Promise((resolve) => encoder.on('close', resolve));
encoder.stdin.on('error', () => {});

// With --page the same frames are kept once without loss beside the cut, for the copy; the file goes when the copy is made.
const keeper = wantsPage ? startFramesKeeper({ file: keptFrames, preview, filter: FILTER, threads: ENCODE.threads }) : null;
const keeperClosed = keeper ? new Promise((resolve) => keeper.on('close', resolve)) : Promise.resolve(0);
if (keeper) keeper.stdin.on('error', () => {});
const sinks = keeper ? [encoder.stdin, keeper.stdin] : [encoder.stdin];

const frameBytes = preview.width * preview.height * 3;
const all = createHash('sha256');
const firstHash = new Map();
let written = 0;
async function writeJob(job, frames) {
  const buffer = Buffer.from(frames.buffer, frames.byteOffset, frames.byteLength);
  if (job.from === 0) firstHash.set(job.shot, sha256Of(buffer.subarray(0, frameBytes)));
  for (let r = 0; r < job.repeat; r += 1) {
    all.update(buffer);
    await writeToAll(sinks, buffer);
  }
  written += job.repeat * (buffer.length / frameBytes);
}

const threads = Math.max(1, Math.min(4, os.cpus().length) - 1);
const workerData = { shots: checked.shots, preview, framesPerBeat, words, root: ROOT, labels: labels.map((l) => l.mask), labelLook: { layout, ground: LABEL.ground, letters: LABEL.letters } };
await new Promise((resolve, reject) => {
  const done = new Map();
  let next = 0; let writeAt = 0; let writing = false; let ended = false;
  const idle = [];
  const feed = () => {
    while (idle.length && next < jobs.length && next - writeAt < threads * 3) { const w = idle.pop(); w.postMessage({ job: next, ...jobs[next] }); next += 1; }
  };
  const drain = async () => {
    if (writing) return;
    writing = true;
    try {
      while (done.has(writeAt)) { const frames = done.get(writeAt); done.delete(writeAt); await writeJob(jobs[writeAt], frames); writeAt += 1; feed(); }
    } catch (error) { reject(error); return; }
    writing = false;
    if (writeAt === jobs.length && !ended) { ended = true; for (const w of pool) w.terminate(); resolve(); }
  };
  const pool = Array.from({ length: threads }, () => {
    const w = new Worker(new URL('./lib/animatic-worker.mjs', import.meta.url), { workerData });
    w.on('message', ({ job, frames }) => { done.set(job, frames); idle.push(w); feed(); drain(); });
    w.on('error', reject);
    idle.push(w);
    return w;
  });
  feed();
});
for (const sink of sinks) sink.end();
const code = await encoded;
const keeperCode = await keeperClosed;
const dropKept = () => { if (existsSync(keptFrames)) rmSync(keptFrames); };
if (code !== 0) { dropKept(); fail(`the encoder ended with ${code}`); }
if (keeperCode !== 0) { dropKept(); fail(`the keeper of the frames for the page copy ended with ${keeperCode}`); }
if (written !== checked.body.frames) { dropKept(); fail(`${written} frames were made; the cut list has ${checked.body.frames}`); }

// What the file is, MEASURED from the file itself.
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,codec_name,pix_fmt,width,height,r_frame_rate,nb_read_frames,duration:format=duration', '-of', 'json', file], { encoding: 'utf8' }));
const video = probe.streams.filter((s) => s.codec_type === 'video');
const head = Buffer.alloc(1 << 16);
const fd = openSync(file, 'r'); const got = readSync(fd, head, 0, head.length, 0); closeSync(fd);
const mp4 = readFileSync(file);
const boxes = topBoxes(mp4).map((b) => b.type);
void got;
const measured = {
  seconds: Number(probe.format.duration), frames: Number(video[0]?.nb_read_frames), codec: video[0]?.codec_name, pixelFormat: video[0]?.pix_fmt,
  width: video[0]?.width, height: video[0]?.height, frameRate: video[0]?.r_frame_rate, videoStreams: video.length,
  audioStreams: probe.streams.filter((s) => s.codec_type === 'audio').length, boxes, moovFirst: boxes.indexOf('moov') >= 0 && boxes.indexOf('moov') < boxes.indexOf('mdat'),
};
const faults = [];
if (measured.frames !== checked.body.frames) faults.push(`${measured.frames} frames in the file; the cut list has ${checked.body.frames}`);
if (measured.codec !== 'h264' || measured.pixelFormat !== 'yuv420p') faults.push(`the file is ${measured.codec}, ${measured.pixelFormat}; H.264, yuv420p is asked for`);
if (measured.width !== preview.width || measured.height !== preview.height || measured.frameRate !== `${preview.fps}/1`) faults.push(`the file is ${measured.width}x${measured.height} at ${measured.frameRate}; formats.preview is ${preview.width}x${preview.height} at ${preview.fps}`);
if (measured.audioStreams !== 0) faults.push(`the file has ${measured.audioStreams} audio stream(s); the rough cut is silent and has none`);
if (!measured.moovFirst) faults.push('the moov box does not stand before the mdat box');
if (Math.abs(measured.seconds - checked.body.seconds) > 1 / preview.fps) faults.push(`the file is ${measured.seconds} s long; the cut list is ${checked.body.seconds} s`);

// The copy for the page: made from the kept frames, with the cut's own encoder settings but for the quality and the preset.
let pageCopy = null;
if (wantsPage) {
  const cutBytes = statSync(file).size;
  try {
    if (faults.length) throw new Error('the cut has faults, so no copy for the page is made of it');
    const want = { frames: measured.frames, seconds: measured.seconds, fps: preview.fps };
    const got = cutBytes < pageLimit ? null : makePageCopy({
      file: pageFile, limitBytes: pageLimit, want, measure: measureFilm, finerThanAll: QUALITY,
      qualities: qualitySteps(QUALITY, PAGE.roughest, PAGE.step), between: (finer, rougher) => qualitiesBetween(finer, rougher, PAGE.smallStep),
      encode: (quality, to) => { encodeFromFrames({ frames: keptFrames, quality, to, encode: { ...ENCODE, preset: PAGE.preset } }); console.log(`animatic: the copy for the page at quality ${quality}: ${statSync(to).size} bytes (the limit is ${pageLimit}).`); },
    });
    // A cut that is under the limit itself is its own copy, byte for byte: nothing is lost.
    if (!got) copyFileSync(file, pageFile);
    const kept = got ?? { bytes: cutBytes, quality: QUALITY, measured: measureFilm(pageFile), tried: [{ quality: QUALITY, bytes: cutBytes, underTheLimit: true }] };
    pageCopy = {
      written: true, file: `out/work/animatic/${pageName}`, bytes: kept.bytes, sha256: sha256OfFile(pageFile), quality: kept.quality, measuredWithFfprobe: kept.measured,
      isTheCutItself: !got, limitBytes: pageLimit, limitIs: 'repo.hostedFileMaxMb megabytes of 1024 * 1024 bytes; the copy is under it', cutBytes, tried: kept.tried, numbers: PAGE,
      framesAre: 'the frames of the cut, kept without loss (libx264 at -qp 0) while the cut was made, after the same filter',
    };
  } catch (error) {
    pageCopy = { written: false, error: error.message, limitBytes: pageLimit, cutBytes, numbers: PAGE };
    faults.push(`the copy for the page: ${error.message}`);
  } finally { dropKept(); }
}

const used = [...new Set(checked.shots.map((s) => s.picture))];
const pictures = used.map((id) => {
  const key = config.keys[id];
  const bytes = readFileSync(rootPath(key.file));
  const sha256 = sha256Of(bytes);
  return { id, file: key.file, sha256, asKeysHasIt: sha256 === key.sha256, holdsAContentCredentialsChunk: pngChunks(bytes).includes('caBX') };
});
const record = makeRecord('animatic', {
  what: 'The rough cut: the body alone (the Without Prompt cut), silent, made from the pictures on the cut list.',
  file: `out/work/animatic/${name}`, number: flags.number, mp4Sha256: sha256Of(mp4), mp4Bytes: statSync(file).size,
  cutList: LIST_PATH, cutListSha256: sha256Of(cut.text), map: checked.map,
  measuredWithFfprobe: measured, faults,
  body: checked.body,
  shots: checked.shots.map((s, i) => ({ id: s.id, moment: s.moment, picture: s.picture, first: s.first, last: s.last, frames: s.frames, move: s.move.kind, label: labels[i].text, firstFrameSha256: firstHash.get(i) })),
  framesSha256: all.digest('hex'),
  framesSha256Of: `the ${written} frames as they go to the encoder, rgb24, ${preview.width}x${preview.height}, in order`,
  font: { family: font.family, style: font.style, file: font.file, sha256: font.sha256, chosenBy: font.chosenBy },
  message: messageShot ? { shot: messageShot.id, thing: messageShot.message.thing, words: messageShot.message.words, look: messageShot.message.look, lookNumbers: LOOK, letterSizeInThePicture: words.size, boxInThePicture: words.box } : null,
  label: {
    what: 'A small label under each picture, never across it: the shot\'s id as the cut list has it, then the name of its picture in keys and its bars.',
    numbers: LABEL, inPixels: labelPx, pictureInTheFrame: layout.picture, bandInTheFrame: layout.band,
    boxesInTheBand: labels.map((l, i) => ({ shot: checked.shots[i].id, ...l.box })),
  },
  pageCopy,
  encoder: { quality: QUALITY, qualityIs: 'the constant rate factor of libx264 (-crf)', ...ENCODE, ffmpeg: execFileSync('ffmpeg', ['-version'], { encoding: 'utf8' }).split('\n')[0] },
  pictures,
  recipe: `Each frame is a window of one approved picture, brought down to ${layout.picture.width}x${layout.picture.height} by code (the mean of the pixels each output pixel covers), never enlarged, and set at the top of a frame of ${preview.width}x${preview.height} above a plain band of ${layout.band.height} pixels that holds the shot's label; the frames go as raw pixels to ffmpeg (libx264, yuv420p, moov first, no audio). The approved pictures are read and not changed. A content credentials block of a picture is not carried into the MP4 by this change of format.`,
});
const recordFile = writeJson(`${outDir}/${name.replace(/\.mp4$/, '')}.record.json`, record);
for (const f of faults) console.log(`FAIL  ${f}`);
console.log(`animatic: ${checked.shots.length} shots, ${written} frames made on ${threads} thread(s).`);
console.log(`animatic: MEASURED with ffprobe: ${measured.seconds} seconds, ${measured.frames} frames, ${measured.codec} ${measured.pixelFormat}, ${measured.width}x${measured.height} at ${measured.frameRate}, ${measured.audioStreams} audio streams, moov first: ${measured.moovFirst}.`);
console.log(`animatic: the words and the labels in ${font.family ?? font.file} (${font.file}).`);
console.log(`animatic: each picture ${layout.picture.width}x${layout.picture.height}, its label in a band of ${layout.band.height} pixels under it, letters of ${labelPx.letterSize} pixels.`);
console.log(`animatic: frames sha256 ${record.framesSha256}`);
console.log(`animatic: MP4 sha256 ${record.mp4Sha256}, ${record.mp4Bytes} bytes`);
console.log(`animatic: written ${file}`);
if (olderCopy && !pageCopy?.written) console.log(`animatic: a copy for the page from an earlier run lay beside the cut; it was not this cut's copy and is gone. --page makes this cut's.`);
if (pageCopy?.written) console.log(`animatic: the copy for the page: ${pageCopy.bytes} bytes at quality ${pageCopy.quality}, under ${pageLimit} (repo.hostedFileMaxMb), ${pageCopy.measuredWithFfprobe.frames} frames, ${pageCopy.measuredWithFfprobe.seconds} seconds: ${pageFile}`);
console.log(`animatic: record ${recordFile}`);
if (faults.length) process.exit(1);
