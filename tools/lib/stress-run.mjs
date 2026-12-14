// The side of `npm run stress` that touches the disk and starts ffmpeg and ffprobe; stress-core.mjs holds what is worked
// out. Nothing here opens a page or draws: the frames lie in a folder as frame-000000.png on, put there by the command.
//
// One span at one quality goes: one encode by the film's own line of arguments (film-core's encodeArgs, unchanged, so
// the picture is encoded as a chunk of the film would be, and with no sound); the file read back by ffprobe; then what
// the encoding did to the frames, in numbers and with no eyes:
// - from the encoder's own tools: ffmpeg's psnr and ssim of the encoded frames against the frames as drawn, the drawn
//   ones brought through the encode's own filter, so that the numbers are of the encoder alone and not of the bringing
//   to the one matrix; ffprobe's count, kind and size of each encoded frame; ffmpeg's blockdetect before and after;
// - by the code of the tree: film-core's frameDifference and partDifference of each frame read back against the frame
//   as drawn, so that the worst of the equal parts is named by its place across and down;
// - by the tool's own code: the banding count (stress-core.mjs, BANDING_WORDS).
// A number whose filter this machine's ffmpeg lacks is not measured and is named with its reason; the rest is measured.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { rootPath } from './config.mjs';
import { sha256OfFile } from './record.mjs';
import { encodeArgs, encodeFilter, frameDifference, partDifference, secondProof, streamFaults } from './film-core.mjs';
import { drawnFrame, fileFrames, probeStream } from './film-run.mjs';
import { bandingOf, bandingSummary, bitsASecond, blockGain, blocksOf, kindsOf, psnrOf, ssimOf, summary } from './stress-core.mjs';

const FRAME = /^frame-\d{6}\.png$/;
export const frameName = (index) => `frame-${String(index).padStart(6, '0')}.png`;
const run = (program, args, options = {}) => execFileSync(program, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024, ...options });

/**
 * The walk's take file (out/work/walk/<list>.take.json), read as `npm run seq` reads it: held to the name the walk itself
 * gives that file, which stands in TypeScript and so is read through Vite's runner. Gives { take, entries, list, sha256 }.
 * It is asked only once a command's flags are taken: a run that is refused reads no take.
 */
export async function readWalkTake(path) {
  const at = resolve(path);
  if (!existsSync(at)) throw new Error(`the take of the walk is not there: ${path}`);
  let file;
  try { file = JSON.parse(readFileSync(at, 'utf8')); } catch (error) { throw new Error(`${path} cannot be read as JSON: ${error.message}`); }
  const [{ walkTakeOf, takeFormatOf }, { runnerImport }] = await Promise.all([import('./seq-core.mjs'), import('vite')]);
  const { module } = await runnerImport(rootPath('src', 'walk', 'play.ts'), { root: rootPath(), configFile: false });
  const format = takeFormatOf(module);
  if (format === null) throw new Error('the walk on this branch names no format for its take file (src/walk/play.ts has no TAKE_FORMAT)');
  return { ...walkTakeOf(file, { format, name: path }), sha256: sha256OfFile(at), bytes: statSync(at).size };
}

/** What `ffmpeg -filters` prints on this machine: the filters its ffmpeg has. */
export function filtersText() {
  return run('ffmpeg', ['-hide_banner', '-filters']).toString();
}

/** The drawn frames that lie in a folder, by name, in order. */
export function framesIn(folder) {
  return existsSync(rootPath(folder)) ? readdirSync(rootPath(folder)).filter((name) => FRAME.test(name)).sort() : [];
}

/** Deletes the drawn frames of a span: the files named frame-NNNNNN.png in its folder and nothing else, then the folder where it is left empty. */
export function deleteFrames(folder) {
  const names = framesIn(folder);
  for (const name of names) unlinkSync(join(rootPath(folder), name));
  if (existsSync(rootPath(folder)) && readdirSync(rootPath(folder)).length === 0) rmdirSync(rootPath(folder));
  return names.length;
}

/** Encodes the frames of a folder into `to` by the film's own line of arguments: picture only. */
export function encodeSpan({ settings, framesFolder, to }) {
  mkdirSync(dirname(rootPath(to)), { recursive: true });
  run('ffmpeg', encodeArgs({ settings, frames: join(rootPath(framesFolder), 'frame-%06d.png'), to: rootPath(to) }));
  return to;
}

/** The two inputs of a comparison: the encoded file, and the frames as drawn at the film's frame rate. */
const twoInputs = ({ settings, framesFolder, file }) => ['-v', 'error', '-i', rootPath(file), '-framerate', String(settings.fps), '-start_number', '0', '-i', join(rootPath(framesFolder), 'frame-%06d.png')];

/** What ffmpeg's psnr or ssim wrote for each frame: the encoded frames against the frames as drawn, these brought through the encode's own filter. */
export function compareText({ settings, framesFolder, file, filter }) {
  return run('ffmpeg', [...twoInputs({ settings, framesFolder, file }), '-lavfi', `[1:v]${encodeFilter(settings)}[drawn];[0:v][drawn]${filter}=stats_file=-`, '-f', 'null', '-']).toString();
}

/** What ffmpeg's blockdetect wrote for each frame of an input: of the encoded file as it is, or of the frames as drawn brought through the encode's own filter. */
export function blockText({ settings, framesFolder, file }) {
  const after = file !== undefined;
  const input = after ? ['-v', 'error', '-i', rootPath(file)] : ['-v', 'error', '-framerate', String(settings.fps), '-start_number', '0', '-i', join(rootPath(framesFolder), 'frame-%06d.png')];
  return run('ffmpeg', [...input, '-an', '-vf', `${after ? '' : `${encodeFilter(settings)},`}blockdetect,metadata=mode=print:file=-`, '-f', 'null', '-']).toString();
}

/** The encoded frames of a file as ffprobe names them: the kind (I, P, B) and the bytes of each, in the order they are shown. */
export function probeFrames(file) {
  const out = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pict_type,pkt_size', '-of', 'json', rootPath(file)]);
  return (JSON.parse(out.toString()).frames ?? []).map((f) => ({ pict_type: f.pict_type ?? '?', bytes: Number(f.pkt_size) }));
}

/**
 * Each frame of the encoded file read back by the one matrix and held against the same frame as drawn: the mean of the
 * differences without their sign, the worst of the equal parts, and the banding count. Read a few frames at a time, so
 * that frames of the delivery's size do not fill the memory.
 */
export function readBack({ settings, framesFolder, file, count }) {
  const second = secondProof(settings);
  const size = settings.width * settings.height * 3;
  const atOnce = Math.max(1, Math.min(count, Math.floor((192 * 1024 * 1024) / size)));
  const frames = [];
  for (let from = 0; from < count; from += atOnce) {
    const indexes = Array.from({ length: Math.min(atOnce, count - from) }, (_, i) => from + i);
    const read = fileFrames(file, settings, indexes);
    indexes.forEach((index, k) => {
      const drawn = drawnFrame(join(framesFolder, frameName(index)), settings);
      const whole = frameDifference(read[k], drawn);
      const parts = second ? partDifference(read[k], drawn, { width: settings.width, height: settings.height, across: second.across, down: second.down }) : null;
      const banding = second ? bandingOf({ drawn, encoded: read[k], width: settings.width, height: settings.height, across: second.across, down: second.down }) : null;
      frames.push({ frame: index, meanAbsolute: whole.meanAbsolute, mean: whole.mean, worstPart: parts?.worst ?? null, banding });
    });
  }
  return frames;
}

/**
 * One span at one quality, from its drawn frames to its numbers. `missing` are the rows of stress-core's filtersMissing
 * for this machine; a number whose filter is missing is left null and named in `notMeasured`. The frames stay: the
 * command deletes them once every quality of the span is encoded and measured.
 */
export function measureSpan({ settings, framesFolder, to, count, missing = [] }) {
  const there = framesIn(framesFolder);
  const wanted = Array.from({ length: count }, (_, i) => frameName(i));
  if (there.length !== wanted.length || there.some((name, i) => name !== wanted[i])) throw new Error(`${there.length} drawn frame(s) lie in ${framesFolder} and the span holds ${count} (frame-000000.png on, none missing): nothing was encoded`);
  const lacks = (name) => missing.find((row) => row.filter === name) ?? null;
  const notMeasured = [];
  const without = (name, number) => { const row = lacks(name); if (row) notMeasured.push({ number, why: row.why }); return Boolean(row); };

  encodeSpan({ settings, framesFolder, to });
  const stream = probeStream(to);
  const bytes = statSync(rootPath(to)).size;
  const encoded = probeFrames(to);
  const second = secondProof(settings);

  const psnr = without('psnr', 'psnr') ? null : psnrOf(compareText({ settings, framesFolder, file: to, filter: 'psnr' }));
  const ssim = without('ssim', 'ssim') ? null : ssimOf(compareText({ settings, framesFolder, file: to, filter: 'ssim' }));
  const blocks = without('blockdetect', 'blocks') || (lacks('metadata') && without('metadata', 'blocks')) ? null : blockGain({ before: blocksOf(blockText({ settings, framesFolder })), after: blocksOf(blockText({ settings, file: to })) });
  const back = readBack({ settings, framesFolder, file: to, count });
  const worst = back.reduce((most, f) => (f.worstPart && (most === null || Math.abs(f.worstPart.value) > Math.abs(most.value)) ? { frame: f.frame, ...f.worstPart } : most), null);

  return {
    quality: settings.quality, file: to, sha256: sha256OfFile(rootPath(to)), bytes,
    frames: encoded.length, framesDrawn: count,
    kinds: kindsOf(encoded),
    bitsASecond: bitsASecond({ bytes, frames: count, fps: settings.fps }),
    bytesAFrame: summary(encoded.map((f) => f.bytes)),
    bytesAFrameByKind: Object.fromEntries([...new Set(encoded.map((f) => f.pict_type))].sort().map((kind) => [kind, summary(encoded.filter((f) => f.pict_type === kind).map((f) => f.bytes))])),
    stream, streamFaults: streamFaults({ stream, settings, frames: count }),
    psnr, ssim, blocks,
    difference: {
      of: `each encoded frame read back by the one matrix, less the same frame as drawn, of 255; the parts are ${second ? `${second.across} across by ${second.down} down` : 'not named'}, equal, counted by code`,
      meanAbsolute: summary(back.map((f) => f.meanAbsolute)),
      worstPart: worst,
    },
    banding: bandingSummary(back.map((f) => f.banding)),
    notMeasured,
  };
}
