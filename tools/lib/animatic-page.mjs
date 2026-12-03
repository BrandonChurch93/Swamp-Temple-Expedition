// The copy of the rough cut for the working review page: the same frames and the same length as the cut,
// in a file under `repo.hostedFileMaxMb` megabytes. The frames are kept once without loss beside the cut
// while it is made; from them the copy is encoded at one quality after the other, the finest first, until
// one comes under the limit; then the small steps between that one and the last that was over are tried,
// the finest first. What is kept is the finest quality tried that comes under the limit, so the one with
// the least loss. Where none comes under, no file of the copy's name is left and the caller gets an error.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, renameSync, rmSync, statSync } from 'node:fs';

/** The megabyte of `repo.hostedFileMaxMb`, as `npm run working-review` counts it. No setting: it is what the word means. */
export const MEGABYTE = 1024 * 1024;

/** The limit in bytes, read from the config. The copy must be under it. */
export function pageLimitBytes(config) {
  const mb = config?.repo?.hostedFileMaxMb;
  if (typeof mb !== 'number' || !(mb > 0)) throw new Error('config/showcase.json has no number in `repo.hostedFileMaxMb`');
  return mb * MEGABYTE;
}

/** The name of the copy: the cut's name, with `mark` before its ending, so that the name says what the file is. */
export function pageCopyName(cutName, mark) {
  if (!/\.mp4$/.test(cutName)) throw new Error(`${cutName} does not end in .mp4`);
  if (typeof mark !== 'string' || !mark.trim()) throw new Error('the copy for the page needs a mark in its name');
  return cutName.replace(/\.mp4$/, ` - ${mark}.mp4`);
}

/** The qualities to try, the finest first: the first is one step rougher than the cut's own, the last is `roughest`. */
export function qualitySteps(cutQuality, roughest, step) {
  if (!(step > 0) || !(roughest > cutQuality)) throw new Error(`no quality lies between ${cutQuality} and ${roughest} in steps of ${step}`);
  const list = [];
  for (let k = 1; cutQuality + k * step <= roughest + 1e-9; k += 1) list.push(Math.round((cutQuality + k * step) * 1000) / 1000);
  return list;
}

/** The qualities strictly between `finer` and `rougher`, in steps of `step`, the finest first. */
export function qualitiesBetween(finer, rougher, step) {
  if (!(step > 0)) return [];
  const list = [];
  for (let k = 1; finer + k * step < rougher - 1e-9; k += 1) list.push(Math.round((finer + k * step) * 1000) / 1000);
  return list;
}

/**
 * Makes the copy at `file`. `encode(quality, to)` writes one encode of the frames; `measure(file)` gives
 * { frames, seconds } of a file; `want` is { frames, seconds, fps } of the cut. `qualities` are tried in
 * their order, the finest first, until one comes under `limitBytes`; then, where `between` is given, the
 * qualities it names between the last that was over (`finerThanAll` before the first) and that one are
 * tried, the finest first, and the first of them that comes under is kept in its place. Returns
 * { quality, bytes, tried, measured }. Throws, and leaves no file of the copy's name, where no quality
 * comes under the limit or the copy has not the cut's frames and length.
 */
export function makePageCopy({ file, limitBytes, qualities, encode, measure, want, between = null, finerThanAll = null, sizeOf = (f) => statSync(f).size }) {
  const part = file.replace(/\.mp4$/, '.part.mp4');
  const trial = file.replace(/\.mp4$/, '.trial.mp4');
  const clear = (f) => { if (existsSync(f)) rmSync(f); };
  // A copy of an earlier run is not this cut's copy: it goes first, so that an error leaves none.
  clear(file); clear(part); clear(trial);
  const tried = [];
  const tryOne = (quality) => {
    try { encode(quality, trial); } catch (error) { clear(trial); clear(part); throw new Error(`the encode of the copy for the page at quality ${quality} failed: ${error.message}`); }
    const bytes = sizeOf(trial);
    const under = bytes < limitBytes;
    tried.push({ quality, bytes, underTheLimit: under });
    if (under) { clear(part); renameSync(trial, part); } else clear(trial);
    return under ? { quality, bytes } : null;
  };
  let kept = null; let over = finerThanAll;
  for (const quality of qualities) {
    kept = tryOne(quality);
    if (kept) break;
    over = quality;
  }
  if (!kept) throw new Error(`no encode of the cut's frames comes under ${limitBytes} bytes: ${tried.map((t) => `quality ${t.quality} is ${t.bytes} bytes`).join(', ')}. No copy for the page was written.`);
  if (between && over !== null) {
    for (const quality of between(over, kept.quality)) {
      const finer = tryOne(quality);
      if (finer) { kept = finer; break; }
    }
  }
  const measured = measure(part);
  if (measured.frames !== want.frames || Math.abs(measured.seconds - want.seconds) > 1 / want.fps) {
    clear(part);
    throw new Error(`the copy for the page has ${measured.frames} frames in ${measured.seconds} s; the cut has ${want.frames} in ${want.seconds} s. No copy was written.`);
  }
  renameSync(part, file);
  return { ...kept, tried, measured };
}

const COLOUR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const PLAIN = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact'];

/**
 * Starts the keeper of the frames: an ffmpeg that takes the same raw frames as the cut's encoder, through
 * the same filter, and writes them without loss (libx264 at -qp 0) to `file`. Returns the process.
 * Its `-qp 0` and `ultrafast` are no settings: without loss, every preset keeps the same frames, so they change no byte of a file the tool writes from them.
 */
export function startFramesKeeper({ file, preview, filter, threads }) {
  return spawn('ffmpeg', [
    '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${preview.width}x${preview.height}`, '-r', String(preview.fps), '-i', '-',
    '-an', '-vf', filter, '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-threads', String(threads), '-pix_fmt', 'yuv420p',
    ...COLOUR, ...PLAIN, file,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
}

/** Writes the same bytes to every sink (the stdin of the cut's encoder and of the keeper) and waits for those that are full. */
export async function writeToAll(sinks, buffer) {
  const full = sinks.filter((sink) => !sink.write(buffer));
  if (full.length) await Promise.all(full.map((sink) => new Promise((resolve) => sink.once('drain', resolve))));
}

/** One encode of the kept frames at `quality` (-crf), with the encoder settings of `encode` ({ preset, threads, x264 }), to `to`. */
export function encodeFromFrames({ frames, quality, to, encode }) {
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-i', frames, '-an', '-c:v', 'libx264', '-preset', encode.preset, '-crf', String(quality),
    '-x264-params', encode.x264, '-threads', String(encode.threads), '-pix_fmt', 'yuv420p',
    ...COLOUR, ...PLAIN, '-movflags', '+faststart', to,
  ], { stdio: ['ignore', 'inherit', 'inherit'] });
}

/** The frames and the length of a film file, MEASURED with ffprobe. */
export function measureFilm(file) {
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames,width,height,r_frame_rate:format=duration', '-of', 'json', file], { encoding: 'utf8' }));
  const s = probe.streams[0] ?? {};
  return { frames: Number(s.nb_read_frames), seconds: Number(probe.format.duration), width: s.width, height: s.height, frameRate: s.r_frame_rate };
}
