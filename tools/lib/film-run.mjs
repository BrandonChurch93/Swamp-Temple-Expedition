// The side of `npm run film` that touches the disk and starts ffmpeg; film-core.mjs holds what is worked out. A run takes
// the cut list's shots, the take each is drawn from and a `draw` it is handed: the one thing that makes frames. Nothing
// here opens a page or draws: until the lead allows the film's block in the config and its line in package.json, the run
// reads its settings from what it is handed, and a test hands it a `draw` that makes small frames by code.
//
// A chunk goes: the disk rule; its frames drawn into its own folder; one encode; the file read back by ffprobe (codec,
// size, count, the four colour tags); its proven frames read back by the one matrix and held against the frames as drawn.
// Only a chunk that passes all of it gets a record, and only then are its frames deleted (kit/05-ARCHITECTURE.md, The helper
// commands: "deletes frames once their chunk is encoded"). A chunk that fails keeps its frames and gets no record, so that it is
// never joined and is drawn again. The join copies the picture; the joined film is read back and held against its chunks.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { rootPath } from './config.mjs';
import { decodePng } from './png.mjs';
import { sha256OfFile, writeJson } from './record.mjs';
import { chunkPlan, chunkRecord, concatList, diskFault, drawnListPath, encodeArgs, frameDifference, joinArgs, joinFaults, lanes, partDifference, partVerdict, proofFrames, proofVerdict, readFilter, secondProof, renderLog, reuse, shotsOf, streamFaults } from './film-core.mjs';
import { filmFileIn, filmRecordIn } from './film-paths.mjs';

const FRAME = /^frame-\d{6}\.png$/;
const frameName = (index) => `frame-${String(index).padStart(6, '0')}.png`;
const ffmpeg = (args, options = {}) => execFileSync('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'], ...options });

/** The picture stream of a file as ffprobe reads it, its frames counted by reading them. Null where the file holds none. */
export function probeStream(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_read_frames,color_space,color_primaries,color_transfer,color_range', '-of', 'json', rootPath(file)], { stdio: ['ignore', 'pipe', 'pipe'] });
  return JSON.parse(out.toString()).streams?.[0] ?? null;
}

/** The names of the streams of a file, in order: 'video', 'audio'. */
export function streamKinds(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name', '-of', 'json', rootPath(file)], { stdio: ['ignore', 'pipe', 'pipe'] });
  return (JSON.parse(out.toString()).streams ?? []).map((s) => ({ kind: s.codec_type, codec: s.codec_name }));
}

/** A drawn frame as R, G, B bytes, read from its PNG by code: the frame as drawn, which a chunk is held against. */
export function drawnFrame(file, settings) {
  const got = decodePng(readFileSync(rootPath(file)));
  if (got.width !== settings.width || got.height !== settings.height) throw new Error(`${file} is ${got.width}x${got.height} and the film is ${settings.width}x${settings.height}`);
  if (got.channels === 3) return Buffer.from(got.data);
  const rgb = Buffer.alloc(got.width * got.height * 3);
  for (let p = 0; p < got.width * got.height; p += 1) { rgb[p * 3] = got.data[p * 4]; rgb[p * 3 + 1] = got.data[p * 4 + 1]; rgb[p * 3 + 2] = got.data[p * 4 + 2]; }
  return rgb;
}

/** The frames `indexes` of a file (counted from 0, rising) as R, G, B bytes, read by the one matrix and range of the settings. */
export function fileFrames(file, settings, indexes) {
  const size = settings.width * settings.height * 3;
  const pick = indexes.map((i) => `eq(n\\,${i})`).join('+');
  const raw = ffmpeg(['-v', 'error', '-i', rootPath(file), '-an', '-vf', `select='${pick}',${readFilter(settings)}`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: size * indexes.length + 1024 });
  if (raw.length !== size * indexes.length) throw new Error(`${file} gave ${raw.length / size} of the ${indexes.length} frames asked of it (${indexes.join(', ')})`);
  return indexes.map((_, k) => raw.subarray(k * size, (k + 1) * size));
}

/** The drawn frames that lie in a chunk's folder, by name, in order. */
export function framesThere(chunk) {
  const folder = rootPath(chunk.framesFolder);
  return existsSync(folder) ? readdirSync(folder).filter((name) => FRAME.test(name)).sort() : [];
}

/** Encodes a chunk from its drawn frames, by the one line of arguments every chunk is encoded by. */
export function encodeChunk({ settings, chunk, args = encodeArgs }) {
  mkdirSync(dirname(rootPath(chunk.file)), { recursive: true });
  ffmpeg(args({ settings, frames: join(rootPath(chunk.framesFolder), 'frame-%06d.png'), to: rootPath(chunk.file) }));
  return chunk.file;
}

/**
 * The most bytes of frames a proof reads out of one file at once: 192 MB, the bound npm run stress reads back by
 * (tools/lib/stress-run.mjs, readBack). Since the proof names every frame (tools.film.proof.everyFrames reads 1, the
 * lead's ruling FC-17 of Dec 14, 2026, point 2b), the frames of a chunk are read a few at a time, so that a long shot
 * at the delivery's size does not fill the memory: at 3840 by 2160 a frame holds 24883200 bytes, 8 frames at once.
 */
export const PROOF_AT_ONCE_BYTES = 192 * 1024 * 1024;

/**
 * The frames a proof names, in runs read at once: each run holds at most `atOnceBytes` of frames, and at least one
 * frame. Every frame stands in exactly one run, in its order: the reading and the verdict are those of one read.
 */
export function proofRuns(indexes, settings, atOnceBytes = PROOF_AT_ONCE_BYTES) {
  const size = settings.width * settings.height * 3;
  const atOnce = Math.max(1, Math.floor(atOnceBytes / size));
  const runs = [];
  for (let from = 0; from < indexes.length; from += atOnce) runs.push(indexes.slice(from, from + atOnce));
  return runs;
}

/** A chunk held against its frames as drawn: the chunk's frame less the drawn one, at the frames its proof names. */
export function proveChunk({ settings, chunk, atOnceBytes = PROOF_AT_ONCE_BYTES }) {
  const indexes = proofFrames(chunk.frames, settings.proof.everyFrames);
  const second = secondProof(settings); const parts = []; const frames = [];
  for (const some of proofRuns(indexes, settings, atOnceBytes)) {
    const read = fileFrames(chunk.file, settings, some);
    some.forEach((index, k) => {
      const drawn = drawnFrame(join(chunk.framesFolder, frameName(index)), settings);
      if (second) parts.push({ frame: index, ...partDifference(read[k], drawn, { width: settings.width, height: settings.height, across: second.across, down: second.down }) });
      frames.push({ frame: index, ...frameDifference(read[k], drawn) });
    });
  }
  return { against: 'the frames as drawn', frames, ...proofVerdict({ frames, limit: settings.proof.maxMeanDifference }), ...(second ? { parts: partVerdict({ frames: parts, ...second }) } : {}) };
}

/** The joined film held against its chunks: the film's frame less the chunk's own, at the frames each chunk's proof names. */
export function proveJoined({ settings, plan, file, atOnceBytes = PROOF_AT_ONCE_BYTES }) {
  const frames = []; const second = secondProof(settings); const parts = [];
  for (const chunk of plan) {
    const indexes = proofFrames(chunk.frames, settings.proof.everyFrames);
    for (const some of proofRuns(indexes, settings, atOnceBytes)) {
      const own = fileFrames(chunk.file, settings, some);
      const joined = fileFrames(file, settings, some.map((i) => chunk.first + i));
      some.forEach((index, k) => frames.push({ frame: chunk.first + index, chunk: chunk.id, ...frameDifference(joined[k], own[k]) }));
      if (second) some.forEach((index, k) => parts.push({ frame: chunk.first + index, ...partDifference(joined[k], own[k], { width: settings.width, height: settings.height, across: second.across, down: second.down }) }));
    }
  }
  return { against: 'its chunks', frames, ...proofVerdict({ frames, limit: settings.proof.maxMeanDifference, from: 'the chunk\'s own frame' }), ...(second ? { parts: partVerdict({ frames: parts, ...second, from: 'the chunk\'s own frame' }) } : {}) };
}

/** Deletes the drawn frames of a chunk: the files named frame-NNNNNN.png in its own folder and nothing else, then the folder where it is left empty. */
export function deleteFrames(chunk) {
  const folder = rootPath(chunk.framesFolder);
  const names = framesThere(chunk);
  for (const name of names) unlinkSync(join(folder, name));
  if (existsSync(folder) && readdirSync(folder).length === 0) rmdirSync(folder);
  // The drawer's list of these frames (tools/lib/film-draw.mjs), where one lies beside the folder, goes with them.
  if (existsSync(rootPath(drawnListPath(chunk)))) unlinkSync(rootPath(drawnListPath(chunk)));
  return names.length;
}

/** What a later run reads to tell which chunks stand: each chunk's record and the sha256 of the file that lies in its place. */
export function readStanding(chunks) {
  const records = {}; const files = {};
  for (const chunk of chunks) {
    if (existsSync(rootPath(chunk.record))) { try { records[chunk.id] = JSON.parse(readFileSync(rootPath(chunk.record), 'utf8')); } catch { /* a record that cannot be read is no record */ } }
    if (existsSync(rootPath(chunk.file))) files[chunk.file] = sha256OfFile(rootPath(chunk.file));
  }
  return { records, files };
}

/** What a record keeps of a second proof. */
const partsRecord = (parts) => ({ pass: parts.pass, limit: parts.limit, across: parts.across, down: parts.down, worst: parts.worst });

/** One chunk from its drawn frames to its record. Throws, naming the chunk, where a step fails; the frames then stay. */
export function finishChunk({ settings, chunk, args }) {
  const there = framesThere(chunk);
  const wanted = Array.from({ length: chunk.frames }, (_, i) => frameName(i));
  if (there.length !== wanted.length || there.some((name, i) => name !== wanted[i])) throw new Error(`chunk ${chunk.id}: ${there.length} drawn frame(s) lie in ${chunk.framesFolder} and the chunk holds ${chunk.frames} (frame-000000.png on, none missing): nothing was encoded`);
  encodeChunk({ settings, chunk, args });
  const stream = probeStream(chunk.file);
  const faults = streamFaults({ stream, settings, frames: chunk.frames });
  if (faults.length) throw new Error(`chunk ${chunk.id} does not enter the join: ${faults.join('; ')}. Its frames stay in ${chunk.framesFolder}.`);
  const proof = proveChunk({ settings, chunk });
  if (!proof.pass) throw new Error(`chunk ${chunk.id} does not enter the join: ${proof.why}. Its frames stay in ${chunk.framesFolder}.`);
  if (proof.parts && !proof.parts.pass) throw new Error(`chunk ${chunk.id} does not enter the join: ${proof.parts.why}. Its frames stay in ${chunk.framesFolder}.`);
  const record = chunkRecord({ chunk, sha256: sha256OfFile(rootPath(chunk.file)), bytes: statSync(rootPath(chunk.file)).size, stream, proof: { pass: proof.pass, limit: proof.limit, worst: proof.worst, against: proof.against, frames: proof.frames.length, every: settings.proof.everyFrames, ...(proof.parts ? { parts: partsRecord(proof.parts) } : {}) } });
  writeJson(rootPath(chunk.record), record);
  deleteFrames(chunk);
  return record;
}

/** Joins the chunks of a plan into one file, the picture copied; `sound`, a file of the mixed sound, is added here. */
export function joinFilm({ settings, plan, to, sound }) {
  const list = rootPath(settings.folder, 'join.txt');
  mkdirSync(dirname(list), { recursive: true });
  writeFileSync(list, concatList(plan.map((chunk) => rootPath(chunk.file))));
  ffmpeg(joinArgs({ settings, list, to: rootPath(to), ...(sound !== undefined ? { sound: rootPath(sound) } : {}) }));
  return to;
}

/**
 * A whole run. `cutList` is cut/CUTLIST.json as read; `takes` gives each shot its take ({ sha256, from }); `commit` is
 * the commit of the code that draws; `draw(chunk)` draws the chunk's frames into `chunk.framesFolder` as frame-000000.png
 * on and may be awaited; `freeGb()` gives the free disk in GB at the moment it is asked; `when()` gives the time for the
 * render log. Chunks that stand are reused; the others are drawn in at most `settings.processes` lanes; then the join and
 * its proof. Returns what was reused, what was drawn and the record of the film.
 * `join` is the join itself (joinFilm where none is handed in): whatever it wrote, the file is held to its chunks after
 * it, and a film that is not as its chunks are gets no record and is not given.
 */
export async function runFilm({ settings, cutList, takes, commit, draw, freeGb, when, sound, join: joinChunks = joinFilm }) {
  const room = () => { const fault = diskFault({ freeGb: freeGb(), needGb: settings.freeDiskGb }); if (fault) throw new Error(`${fault[0].toUpperCase()}${fault.slice(1)}.`); };
  room();
  const chunks = chunkPlan({ shots: shotsOf(cutList), takes, settings, commit });
  const plan = reuse({ chunks, ...readStanding(chunks), second: secondProof(settings), every: settings.proof.everyFrames });
  mkdirSync(rootPath(settings.folder), { recursive: true });
  appendFileSync(rootPath(settings.folder, 'render-log.txt'), `${renderLog({ plan, settings, commit, when: when() }).join('\n')}\n`);
  const toDraw = plan.filter((chunk) => !chunk.reused);
  await Promise.all(lanes(toDraw, settings.processes).map(async (lane) => {
    for (const chunk of lane.chunks) {
      room();
      mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
      await draw(chunk);
      finishChunk({ settings, chunk });
    }
  }));
  const faults = joinFaults({ chunks, ...readStanding(chunks), second: secondProof(settings), every: settings.proof.everyFrames });
  if (faults.length) throw new Error(`The film is not joined: ${faults.join('; ')}.`);
  room();
  const file = filmFileIn(settings.folder);
  joinChunks({ settings, plan: chunks, to: file, sound });
  const frames = chunks.reduce((sum, chunk) => sum + chunk.frames, 0);
  const stream = probeStream(file);
  const streamWrong = streamFaults({ stream, settings, frames });
  if (streamWrong.length) throw new Error(`The joined film is not as its chunks are: ${streamWrong.join('; ')}.`);
  const proof = proveJoined({ settings, plan: chunks, file });
  if (!proof.pass) throw new Error(`The joined film is not as its chunks are: ${proof.why}.`);
  if (proof.parts && !proof.parts.pass) throw new Error(`The joined film is not as its chunks are: ${proof.parts.why}.`);
  const film = { file, sha256: sha256OfFile(rootPath(file)), bytes: statSync(rootPath(file)).size, frames, seconds: frames / settings.fps, commit, stream, streams: streamKinds(file), proof: { pass: proof.pass, limit: proof.limit, worst: proof.worst, against: proof.against, frames: proof.frames.length, every: settings.proof.everyFrames, chunks: plan.map((chunk) => ({ id: chunk.id, frames: chunk.frames })), ...(proof.parts ? { parts: partsRecord(proof.parts) } : {}) }, chunks: plan.map((chunk) => ({ id: chunk.id, key: chunk.key, reused: chunk.reused, why: chunk.why })) };
  writeJson(rootPath(filmRecordIn(settings.folder)), film);
  return { reused: plan.filter((c) => c.reused).map((c) => c.id), drawn: toDraw.map((c) => c.id), film };
}
