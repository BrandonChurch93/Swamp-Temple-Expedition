// What `npm run film` works out before a frame is drawn and after a chunk is encoded (kit/05-ARCHITECTURE.md, The helper
// commands: "Draws the film in chunks cut at shot boundaries, resumable, and joins them", "Every render checks free disk
// (`work.freeDiskGb`) and deletes frames once their chunk is encoded."; Recording and rendering: "Chunks are cut at shot
// boundaries and encoded with final settings so they join without re-encoding; sound is added at the join.", "At most
// `work.renderProcessesPerMachine` render processes run on one machine.", "Nothing unchanged is rendered again. A chunk is
// keyed by its take, its tier, its size and the commit of the code that draws it; a chunk whose key has not changed is
// reused, and the render log names the chunks reused and the chunks drawn."). Plain functions on data: nothing here draws,
// reads a disk or starts a program; film-run.mjs has ffmpeg's side.
//
// ONE MATRIX (the lead, Dec 9, 2026, 2:58 PM MT: "one matrix for all parts, so the 601-to-709 cause is gone"; "The 0.5 stays
// for later files."). Every chunk is encoded by the same line of arguments: one filter brings every frame to the one matrix
// and range, and the four colour tags that name them are written into every chunk, so that the join converts nothing. A
// chunk is proven against its drawn frames before those frames are deleted, and the joined film against its chunks: a
// signed mean difference of R, G or B beyond `proof.maxMeanDifference` (of 255) in any proven frame stops the run.
//
// MEASURED on ffmpeg 8.0.1 (Dec 9, 2026, six bands of plain colour, 96 by 54), and why three things stand as they do:
// 1. Two of the four tags (primaries, transfer) are NOT written where they are only given as words after the encoder: the
//    encoder takes them from the frame. So the tags are set on the frames, by `setparams` after the settings' filter, made
//    from `file.colour`; `streamFaults` then reads all four back from the file.
// 2. swscale's plain rounding darkens: a frame brought to BT.709 and read back, both plainly, lay -0.96 -1.19 -1.10 of 255
//    from the frame as drawn; read back with exact rounding -0.25 +0.41 -0.22; brought there AND read back with exact
//    rounding (`flags=accurate_rnd+full_chroma_int`) +0.34 +0.18 +0.06. So a file is read back with exact rounding here,
//    and the film's filter is to name those flags too (the rough cut's filter does not).
// 3. THE LIMIT OF THE PROOF: the signed mean of a whole frame is small where the colours of a frame balance each other,
//    whatever the matrix: six balanced bands brought to BT.601 and tagged BT.709 read +0.18 -0.26 +0.33. The proof catches
//    a wrong matrix on frames whose colours lean one way (the tests' frames; the world's), not on every picture.
import { createHash } from 'node:crypto';
import { fileArgs } from './animatic-core.mjs';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const isCount = (n) => Number.isInteger(n) && n > 0;
const isWord = (s) => typeof s === 'string' && s.trim() !== '';
/** The four colour tags of a file as the settings name them, beside the names ffprobe gives them. */
export const COLOUR_TAGS = [['color_space', 'space'], ['color_primaries', 'primaries'], ['color_transfer', 'transfer'], ['color_range', 'range']];

/**
 * The settings of a run, as they are handed in. Until the lead allows a block of the config for the film they come by
 * arguments; their form is the rough cut's own (`film.roughCut` and `tools.animatic.file` of the config), so that the words
 * of the file are read by `fileArgs` as every other encode of the build reads them. Throws and names what is missing.
 */
export function filmSettings(given) {
  const s = given ?? {};
  const wrong = [];
  if (!isWord(s.folder) || !s.folder.startsWith('out/work/')) wrong.push('folder (under out/work/)');
  for (const k of ['fps', 'width', 'height', 'processes']) if (!isCount(s[k])) wrong.push(k);
  if (isCount(s.width) && isCount(s.height) && (s.width % 2 || s.height % 2)) wrong.push('width and height (even numbers)');
  if (!isWord(s.tier)) wrong.push('tier');
  if (typeof s.quality !== 'number' || !(s.quality >= 0)) wrong.push('quality');
  if (typeof s.freeDiskGb !== 'number' || !(s.freeDiskGb > 0)) wrong.push('freeDiskGb');
  for (const k of ['threads', 'aqMode']) if (!Number.isInteger(s.encoder?.[k]) || s.encoder[k] < 0) wrong.push(`encoder.${k}`);
  for (const k of ['preset', 'filter']) if (!isWord(s.encoder?.[k])) wrong.push(`encoder.${k}`);
  for (const k of ['encoder', 'codec', 'pixelFormat', 'start']) if (!isWord(s.file?.[k])) wrong.push(`file.${k}`);
  for (const [, k] of COLOUR_TAGS) if (!isWord(s.file?.colour?.[k])) wrong.push(`file.colour.${k}`);
  if (!Array.isArray(s.file?.plain) || !s.file.plain.every(isWord)) wrong.push('file.plain');
  if (typeof s.proof?.maxMeanDifference !== 'number' || !(s.proof.maxMeanDifference > 0)) wrong.push('proof.maxMeanDifference');
  if (!isCount(s.proof?.everyFrames)) wrong.push('proof.everyFrames');
  // The second proof is named whole or not at all: its equal parts and its limit.
  const second = s.proof?.parts !== undefined || s.proof?.maxPartDifference !== undefined;
  if (second && (!isCount(s.proof.parts?.across) || !isCount(s.proof.parts?.down))) wrong.push('proof.parts.across and proof.parts.down');
  else if (second && isCount(s.width) && isCount(s.height) && (s.width % s.proof.parts.across || s.height % s.proof.parts.down)) wrong.push('proof.parts (equal parts: across divides the width and down the height)');
  if (second && (typeof s.proof.maxPartDifference !== 'number' || !(s.proof.maxPartDifference > 0))) wrong.push('proof.maxPartDifference');
  if (s.sound !== undefined && (!isWord(s.sound?.encoder) || !isWord(s.sound?.bitrate))) wrong.push('sound.encoder and sound.bitrate');
  if (wrong.length) throw new Error(`the settings of the film do not hold ${wrong.join(', ')}`);
  // One matrix: the filter makes of every frame what the tags then say of the file. A filter that names another matrix or
  // range than the tags, or none, would write a file that says one thing and holds another.
  const { space, range } = s.file.colour;
  const made = (name) => new RegExp(`(?:^|[=:,])${name}=([^:,]+)`).exec(s.encoder.filter)?.[1] ?? null;
  if (made('out_color_matrix') !== space) throw new Error(`the filter of the film brings a frame to the matrix ${made('out_color_matrix') ?? '(none named)'} and the file is tagged ${space}: one matrix for all parts, named by the filter (out_color_matrix) and by file.colour.space alike`);
  if (made('out_range') !== range) throw new Error(`the filter of the film brings a frame to the range ${made('out_range') ?? '(none named)'} and the file is tagged ${range}: one range for all parts, named by the filter (out_range) and by file.colour.range alike`);
  return {
    folder: s.folder.replace(/\/+$/, ''), fps: s.fps, width: s.width, height: s.height, tier: s.tier, quality: s.quality, processes: s.processes, freeDiskGb: s.freeDiskGb,
    encoder: { threads: s.encoder.threads, aqMode: s.encoder.aqMode, preset: s.encoder.preset, filter: s.encoder.filter },
    file: { encoder: s.file.encoder, codec: s.file.codec, pixelFormat: s.file.pixelFormat, colour: { ...s.file.colour }, plain: [...s.file.plain], start: s.file.start },
    proof: { maxMeanDifference: s.proof.maxMeanDifference, everyFrames: s.proof.everyFrames, ...(second ? { parts: { across: s.proof.parts.across, down: s.proof.parts.down }, maxPartDifference: s.proof.maxPartDifference } : {}) },
    ...(s.sound ? { sound: { encoder: s.sound.encoder, bitrate: s.sound.bitrate } } : {}),
  };
}

/** What of the settings makes the bytes of a chunk: two chunks join without an encode only where this is the same for both. */
export function encodeKey(settings) {
  const { fps, width, height, quality, encoder, file } = settings;
  return sha256(JSON.stringify({ fps, width, height, quality, encoder, file: { encoder: file.encoder, codec: file.codec, pixelFormat: file.pixelFormat, colour: file.colour, plain: file.plain } }));
}

/**
 * The shots of the cut list by frame (`byFrame.shots` of cut/CUTLIST.json, made by `npm run cut -- --keep`): each with its
 * id, its first and last frame and its count. Held here: the first starts on frame 0 and each starts where the one before
 * it ends ("Shots follow each other with hard cuts and nothing between them"). Throws and names the shot.
 */
export function shotsOf(cutList) {
  const shots = cutList?.byFrame?.shots;
  if (!Array.isArray(shots) || shots.length === 0) throw new Error('the cut list holds no shots by frame (byFrame.shots): npm run cut -- --keep makes them');
  const seen = new Set(); let next = 0;
  return shots.map((shot) => {
    if (typeof shot?.id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(shot.id)) throw new Error(`a shot of the cut list has no id a file can carry: ${JSON.stringify(shot?.id)}`);
    if (seen.has(shot.id)) throw new Error(`the cut list holds the shot ${shot.id} twice`);
    seen.add(shot.id);
    if (!Number.isInteger(shot.first) || !Number.isInteger(shot.last) || !isCount(shot.frames) || shot.frames !== shot.last - shot.first + 1) throw new Error(`shot ${shot.id}: its frames (${shot.frames}) are not its last frame less its first, and one (${shot.first} to ${shot.last})`);
    if (shot.first !== next) throw new Error(`shot ${shot.id} starts on frame ${shot.first}, and the shot before it ends on frame ${next - 1}: shots follow each other with nothing between them`);
    next = shot.last + 1;
    return { id: shot.id, first: shot.first, last: shot.last, frames: shot.frames };
  });
}

/**
 * The parts of a chunk's key, as the kit names them: its take, its tier, its size and the commit of the code that draws
 * it. Beside the four it holds which frames of the take the chunk shows and what of the settings makes the bytes, because
 * a chunk of other frames is another chunk and a chunk encoded otherwise does not join without an encode.
 */
export function keyParts({ take, from, frames, settings, commit }) {
  return { take, from, frames, tier: settings.tier, width: settings.width, height: settings.height, commit, encode: encodeKey(settings) };
}
export const chunkKey = (parts) => sha256(JSON.stringify(parts));

/**
 * The chunks of the film: one a shot, cut at its boundaries, in the order of the cut list. `takes` gives for each shot id
 * the take it is drawn from: `{ sha256, from }`, the sha256 of the take's file and the frame of the take the shot starts
 * on (0 where it is left out). `commit` is the commit of the code that draws. Throws where a shot has no take.
 */
export function chunkPlan({ shots, takes, settings, commit }) {
  if (typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) throw new Error('the chunks are keyed by the commit of the code that draws them: give the whole commit, 40 characters');
  const none = shots.filter((shot) => !/^[0-9a-f]{64}$/.test(takes?.[shot.id]?.sha256 ?? '') || !(takes[shot.id].from === undefined || (Number.isInteger(takes[shot.id].from) && takes[shot.id].from >= 0)));
  if (none.length) throw new Error(`${none.length} of the ${shots.length} shots have no take with its sha256 (and a first frame that is no negative number): ${none.map((s) => s.id).join(', ')}`);
  return shots.map((shot, index) => {
    const parts = keyParts({ take: takes[shot.id].sha256, from: takes[shot.id].from ?? 0, frames: shot.frames, settings, commit });
    // The take's path travels on the chunk beside its sha256, for the drawer (tools/lib/film-draw.mjs). It is beside the
    // key, not in it: the same bytes at another path are the same chunk. `view` is there only where the list names one.
    const take = { file: takes[shot.id].file ?? null, sha256: takes[shot.id].sha256, from: takes[shot.id].from ?? 0, ...(takes[shot.id].view !== undefined ? { view: takes[shot.id].view } : {}) };
    return { id: shot.id, index, first: shot.first, last: shot.last, frames: shot.frames, parts, key: chunkKey(parts), file: `${settings.folder}/chunks/${shot.id}.mp4`, record: `${settings.folder}/chunks/${shot.id}.json`, framesFolder: `${settings.folder}/frames/${shot.id}`, take };
  });
}

/** Where the drawer's list of the frames it has written of a chunk lies (tools/lib/film-draw.mjs): beside the chunk's frames folder, never in it. */
export const drawnListPath = (chunk) => `${chunk.framesFolder}.drawn.json`;

const PART_WORDS = { take: 'its take', from: 'the frame of the take it starts on', frames: 'its count of frames', tier: 'its tier', width: 'its size', height: 'its size', commit: 'the commit of the code that draws it', encode: 'the settings of the encode' };

/**
 * Which chunks stand and which are drawn. `records` gives for a chunk id the record written when it was encoded and
 * proven (chunkRecord); `files` gives for a path the sha256 of the file that lies there now, and nothing where none lies.
 * A chunk is reused only where its key is the record's, its file is the one the record names and its proof passed; each
 * chunk to draw says why. Nothing unchanged is drawn again, and nothing changed is passed over.
 * `every` is the step of today's proof: handed in, a chunk is reused only where its record's proof names every frame
 * that step asks of it (proofCovers). Such a chunk is drawn again: its drawn frames were deleted when its record was
 * written, so nothing is left to prove the standing file against.
 */
export function reuse({ chunks, records = {}, files = {}, second = null, every = null }) {
  return chunks.map((chunk) => {
    const was = records[chunk.id];
    const draw = (why) => ({ ...chunk, reused: false, why });
    if (!was || typeof was !== 'object') return draw('it has no record: it was never encoded and proven');
    if (was.key !== chunk.key) {
      const moved = [...new Set(Object.keys(chunk.parts).filter((k) => was.parts?.[k] !== chunk.parts[k]).map((k) => PART_WORDS[k]))];
      return draw(`its key has changed: ${moved.length ? moved.join(', ') : 'the record names another key'}`);
    }
    if (was.file !== chunk.file || was.frames !== chunk.frames) return draw('its record is of another file or another count of frames');
    if (files[chunk.file] === undefined) return draw('its file is not there');
    if (files[chunk.file] !== was.sha256) return draw('its file is not the one its record names (sha256)');
    if (was.proof?.pass !== true) return draw('its record holds no proof that passed');
    if (second && !secondHeld(was.proof.parts, second)) return draw(`its record holds no second proof that passes by ${second.across} by ${second.down} equal parts and the limit ${second.limit}`);
    // The step of today (the lead's rulings FC-20 point 4 and FC-22 points 2 and 3 of Dec 14, 2026): a chunk stands
    // only where its record's proof names every frame that today's step asks of it. Where no step is handed in, the
    // reading is as it was.
    if (every !== null) {
      const covered = proofCovers({ frames: chunk.frames, proof: was.proof, every });
      if (!covered.covers) return draw(covered.why);
    }
    return { ...chunk, reused: true, why: 'its key has not changed, its file is the one its record names, its proof passed' };
  });
}

/**
 * Whether the proof a chunk's record holds names every frame that the step of today asks of the chunk (the lead's
 * rulings FC-20 point 4 and FC-22 point 3 of Dec 14, 2026). `frames` is the chunk's count of frames, `proof` the
 * record's proof, `every` today's step. A record holds the count of the frames its proof named (`frames`) and, since
 * those rulings, the step the proof was made by (`every`). A count alone does not say which frames (5 frames at a step
 * of 2 and at a step of 3 both name 3, not the same 3), so:
 * - a record that holds its step covers today's where every frame today's step names is among the frames its own step
 *   named. Both lists are made by proofFrames, the function that names the frames of a proof; no step is divided by
 *   another (8 frames at a step of 3 name 0, 3, 6, 7 and at a step of 2 name 0, 2, 4, 6, 7: 2 and 4 are not among the
 *   first). A count beside the step that is not the count the step names does not cover;
 * - a record without its step covers today's only where its count is the chunk's whole count of frames;
 * - a record with neither covers nothing.
 * Gives { covers, asked, missing, why }: `asked` the count today's step asks, `missing` the first frame asked today
 * that the record's proof did not name (null where none or where it cannot be told), `why` the reason in words where
 * it does not cover (null where it does).
 */
export function proofCovers({ frames, proof, every }) {
  const asked = proofFrames(frames, every);
  const count = proof?.frames;
  const step = proof?.every;
  const today = `the step of today (${every}) asks ${asked.length}`;
  const no = (why, missing = null) => ({ covers: false, asked: asked.length, missing, why: `${why}: it is drawn again` });
  if (isCount(step)) {
    const named = proofFrames(frames, step);
    const words = `its record's proof named ${named.length} of the chunk's ${frames} frame(s) at a step of ${step}`;
    if (count !== undefined && count !== named.length) return no(`its record's proof says it named ${JSON.stringify(count)} of the chunk's ${frames} frame(s) at a step of ${step}, and that step names ${named.length}: the record does not agree with itself`);
    const among = new Set(named);
    const missing = asked.find((index) => !among.has(index));
    if (missing !== undefined) return no(`${words}; ${today}, and frame ${missing} is among them and was not named`, missing);
    return { covers: true, asked: asked.length, missing: null, why: null };
  }
  if (isCount(count)) {
    if (count === frames) return { covers: true, asked: asked.length, missing: null, why: null };
    return no(`its record's proof named ${count} of the chunk's ${frames} frame(s) and does not say at which step; ${today}, and a count without its step covers only where it is the chunk's whole count`);
  }
  return no(`its record's proof holds neither the count of the frames it named nor the step it was made by; ${today} of the chunk's ${frames} frame(s)`);
}

/**
 * The same question of a JOINED film's record (the lead's rulings FC-24 of Dec 14, 2026, point 6, and FC-26, way B):
 * does the proof it holds, the film read back against its chunks, cover what today's step asks? The joined film is
 * proven chunk by chunk, at the frames each chunk's proof names (proveJoined), so the question is asked chunk by
 * chunk. The proof of such a record says of itself what it read: the step it was made by (`proof.every`), the count
 * of the frames it named (`proof.frames`) and, in `proof.chunks`, one row for each chunk in the film's order with its
 * id and its count of frames. The chunk rows of the record itself (`chunks`) are as they were.
 * The step begins anew in each chunk and does not count on along the film (chunks of 7 and 5 frames at a step of 3
 * name 0, 3, 6 and 0, 3, 4: six frames, where the film's 12 counted on would name five).
 * - where `proof.chunks` is there, it agrees with the record it stands in: its ids are the ids of the record's chunk
 *   rows in the same order (the first chunk that differs is named), and its counts add up to the film's count;
 * - a record that holds its step and `proof.chunks` covers today's where, in every chunk, every frame today's step
 *   names is among the frames its own step named: both lists made by proofFrames, as proofCovers makes them. A
 *   count beside the step that is not the count the step names over those chunks does not cover;
 * - a record without its step, or without `proof.chunks`, covers today's only where its proof's count is the film's
 *   whole count of frames;
 * - a record with neither a count nor a step covers nothing.
 * Gives { covers, why }: `why` the reason in words where it does not cover (null where it does).
 */
export function joinedCovers({ record, every }) {
  if (!isCount(every)) throw new Error('the step of today\'s proof is a whole number above 0 (tools.film.proof.everyFrames)');
  const proof = record?.proof;
  const count = proof?.frames;
  const step = proof?.every;
  const rows = proof?.chunks;
  const whole = record?.frames;
  const no = (why) => ({ covers: false, why });
  const listed = rows !== undefined && rows !== null;
  if (listed) {
    if (!Array.isArray(rows) || rows.length === 0 || !rows.every((row) => typeof row?.id === 'string' && isCount(row.frames))) return no('its record\'s proof holds rows of its chunks (proof.chunks) that are not each an id and a count of frames');
    const own = Array.isArray(record?.chunks) ? record.chunks : [];
    for (let place = 0; place < Math.max(rows.length, own.length); place += 1) {
      const inProof = rows[place]?.id; const inRecord = own[place]?.id;
      if (inProof !== inRecord) return no(`its record's proof names other chunks than the record's own rows do: at place ${place + 1} of the film the proof holds ${inProof === undefined ? 'no chunk' : `chunk ${inProof}`} and the record holds ${inRecord === undefined ? 'no chunk' : `chunk ${inRecord}`}`);
    }
    const sum = rows.reduce((total, row) => total + row.frames, 0);
    if (sum !== whole) return no(`its record's proof holds ${sum} frame(s) over its ${rows.length} chunk(s) (proof.chunks), and the record names a film of ${JSON.stringify(whole ?? null)} frame(s): the record does not agree with itself`);
  }
  if (isCount(step) && listed) {
    let named = 0;
    for (const row of rows) {
      const own = proofFrames(row.frames, step);
      const among = new Set(own);
      const asked = proofFrames(row.frames, every);
      const missing = asked.find((index) => !among.has(index));
      if (missing !== undefined) return no(`its record's proof named ${own.length} of the ${row.frames} frame(s) of chunk ${row.id} at a step of ${step}; the step of today (${every}) asks ${asked.length}, and frame ${missing} of that chunk is among them and was not named`);
      named += own.length;
    }
    if (count !== undefined && count !== named) return no(`its record's proof says it named ${JSON.stringify(count)} frame(s) at a step of ${step}, and that step names ${named} over its ${rows.length} chunk(s): the record does not agree with itself`);
    return { covers: true, why: null };
  }
  if (isCount(count)) {
    if (count === whole) return { covers: true, why: null };
    return no(`its record's proof named ${count} of the film's ${JSON.stringify(whole ?? null)} frame(s) and ${isCount(step) ? 'does not say how many frames each of its chunks holds (proof.chunks)' : 'does not say at which step'}; the step of today is ${every}, and such a record covers only where its count is the film's whole count`);
  }
  return no(`its record's proof holds neither the count of the frames it named nor the step it was made by; the step of today is ${every}`);
}

/** The chunks to draw in at most `processes` lanes (`work.renderProcessesPerMachine`), each in the order of the film, the frames spread as evenly as whole chunks allow. */
export function lanes(chunks, processes) {
  if (!isCount(processes)) throw new Error('the count of render processes on one machine is a whole number above 0 (work.renderProcessesPerMachine)');
  const got = Array.from({ length: Math.min(processes, Math.max(chunks.length, 1)) }, () => ({ frames: 0, chunks: [] }));
  for (const chunk of [...chunks].sort((a, b) => b.frames - a.frames || a.index - b.index)) {
    const lane = got.reduce((least, l) => (l.frames < least.frames ? l : least));
    lane.frames += chunk.frames; lane.chunks.push(chunk);
  }
  return got.filter((l) => l.chunks.length).map((l) => ({ frames: l.frames, chunks: l.chunks.sort((a, b) => a.index - b.index) }));
}

/** The lines of the render log for one run: what the film is, the chunks reused and the chunks drawn, each by name. */
export function renderLog({ plan, settings, commit, when }) {
  const kept = plan.filter((c) => c.reused); const drawn = plan.filter((c) => !c.reused);
  const frames = (list) => list.reduce((sum, c) => sum + c.frames, 0);
  return [
    `${when}: the film in ${plan.length} chunk(s), ${frames(plan)} frames, tier ${settings.tier}, ${settings.width}x${settings.height} at ${settings.fps} a second, commit ${commit}`,
    `  reused (${kept.length} chunk(s), ${frames(kept)} frames): ${kept.length ? kept.map((c) => c.id).join(', ') : 'none'}`,
    `  drawn (${drawn.length} chunk(s), ${frames(drawn)} frames): ${drawn.length ? drawn.map((c) => `${c.id} (${c.why})`).join('; ') : 'none'}`,
  ];
}

/** The disk rule (`work.freeDiskGb`): null where the room is there, else the words of the refusal. A figure that cannot be read is no room. */
export function diskFault({ freeGb, needGb }) {
  if (typeof needGb !== 'number' || !(needGb > 0)) return 'the settings hold no free disk a render needs (work.freeDiskGb)';
  if (typeof freeGb !== 'number' || !Number.isFinite(freeGb)) return `the free disk could not be read, and a render needs ${needGb} GB (work.freeDiskGb): nothing is drawn`;
  return freeGb < needGb ? `free disk is ${freeGb.toFixed(1)} GB and a render needs ${needGb} GB (work.freeDiskGb): nothing is drawn` : null;
}

/**
 * What ffmpeg is started with to encode one chunk from its drawn frames (`frames` is their pattern, `to` the chunk's
 * file). The same line for every chunk but the two paths: the one filter, the one encoder with its settings, the four
 * colour tags, set on the frames and given after the encoder. No word of it depends on the chunk, so that the chunks join
 * without an encode.
 */
export function encodeArgs({ settings, frames, to }) {
  const w = fileArgs(settings.file);
  return [
    '-v', 'error', '-y', '-framerate', String(settings.fps), '-start_number', '0', '-i', frames,
    '-an', '-vf', encodeFilter(settings), ...w.codec, '-preset', settings.encoder.preset, '-crf', String(settings.quality),
    '-x264-params', `aq-mode=${settings.encoder.aqMode}`, '-threads', String(settings.encoder.threads), ...w.pixels,
    ...w.colour, ...w.plain, to,
  ];
}

/** What every frame goes through before the encoder: the settings' filter, then the four tags set on the frame itself, from `file.colour`. */
export function encodeFilter(settings) {
  const { space, primaries, transfer, range } = settings.file.colour;
  return `${settings.encoder.filter},setparams=colorspace=${space}:color_primaries=${primaries}:color_trc=${transfer}:range=${range}`;
}

/** The list ffmpeg's concat reader takes: the chunks' files in the order of the film, each by its whole path. */
export function concatList(files) {
  if (!files.length) throw new Error('no chunk to join');
  return `ffconcat version 1.0\n${files.map((f) => `file '${String(f).replace(/'/g, '\'\\\'\'')}'`).join('\n')}\n`;
}

/**
 * What ffmpeg is started with to join the chunks: the picture is copied, never encoded again. Sound is added here
 * ("sound is added at the join"): with `sound`, the file of the mixed sound, it is encoded as `settings.sound` names.
 */
export function joinArgs({ settings, list, to, sound }) {
  if (sound !== undefined && !settings.sound) throw new Error('a sound file is given and the settings name no encoder and bitrate for it (sound.encoder, sound.bitrate)');
  const w = fileArgs(settings.file);
  return [
    '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, ...(sound !== undefined ? ['-i', sound] : []),
    '-map', '0:v:0', ...(sound !== undefined ? ['-map', '1:a:0', '-c:a', settings.sound.encoder, '-b:a', settings.sound.bitrate] : ['-an']),
    '-c:v', 'copy', ...w.plain, ...w.start, to,
  ];
}

/** The filter that reads a frame of a file back to R, G, B by the one matrix and range of the settings, with exact rounding, whatever the file says of itself. */
export const readFilter = (settings) => `scale=in_color_matrix=${settings.file.colour.space}:in_range=${settings.file.colour.range}:flags=accurate_rnd+full_chroma_int,format=rgb24`;

/**
 * What is wrong with the picture stream of a chunk or of the film, as ffprobe gives it, against the settings: the codec,
 * the pixel format, the size, the frame rate, the count of frames, and each of the four colour tags, which must be
 * written and must be the settings' own. An empty list where nothing is.
 */
export function streamFaults({ stream, settings, frames }) {
  const faults = [];
  const s = stream ?? {};
  const want = [['codec_name', settings.file.codec], ['pix_fmt', settings.file.pixelFormat], ['width', settings.width], ['height', settings.height], ['r_frame_rate', `${settings.fps}/1`]];
  for (const [name, value] of want) if (s[name] !== value) faults.push(`${name} reads ${s[name] ?? '(nothing)'} and is to read ${value}`);
  if (Number(s.nb_read_frames) !== frames) faults.push(`it holds ${s.nb_read_frames ?? '(no count of)'} frames and is to hold ${frames}`);
  for (const [name, key] of COLOUR_TAGS) {
    const value = s[name];
    if (value === undefined || value === 'unknown' || value === '') faults.push(`the tag ${name} is not written (it is to read ${settings.file.colour[key]})`);
    else if (value !== settings.file.colour[key]) faults.push(`the tag ${name} reads ${value} and is to read ${settings.file.colour[key]}`);
  }
  return faults;
}

/** The frames of a chunk that are proven: its first, its last, and every `every`-th between them. */
export function proofFrames(frames, every) {
  if (!isCount(frames) || !isCount(every)) throw new Error('a chunk has a whole count of frames above 0, and so has the step of its proof');
  const got = new Set([0, frames - 1]);
  for (let i = every; i < frames - 1; i += every) got.add(i);
  return [...got].sort((a, b) => a - b);
}

/**
 * Two frames of the same size as R, G, B bytes: `mean`, the signed mean difference of each channel, the first less the
 * second, of 255; and `meanAbsolute`, the mean of the differences without their sign over all three.
 */
export function frameDifference(a, b) {
  if (!a || !b || a.length !== b.length || a.length === 0 || a.length % 3 !== 0) throw new Error(`two frames of the same size, as R, G, B bytes, are compared: these hold ${a?.length ?? 0} and ${b?.length ?? 0} bytes`);
  const sum = [0, 0, 0]; let abs = 0;
  for (let p = 0; p < a.length; p += 3) for (let c = 0; c < 3; c += 1) { const d = a[p + c] - b[p + c]; sum[c] += d; abs += d < 0 ? -d : d; }
  const pixels = a.length / 3;
  return { mean: sum.map((v) => v / pixels), meanAbsolute: abs / a.length };
}

/**
 * The verdict of a proof: `frames` holds for each proven frame its `frame` and its `mean` (frameDifference). It passes
 * only where no channel of any proven frame lies beyond `limit` of 255, by its amount; `worst` names the frame and the
 * channel that lies furthest. No frame proven is no proof. `from` names what the frames were held against, for the words
 * of a proof that fails (the drawn frame, where nothing is said).
 */
export function proofVerdict({ frames, limit, from = 'the drawn frame' }) {
  if (typeof limit !== 'number' || !(limit >= 0)) throw new Error('the proof is held to a limit, a number of 255 that is not negative');
  if (!Array.isArray(frames) || frames.length === 0) return { pass: false, limit, worst: null, why: 'no frame was proven' };
  let worst = null;
  for (const f of frames) f.mean.forEach((value, c) => { if (!Number.isFinite(value)) worst = { frame: f.frame, channel: 'RGB'[c], value: NaN }; else if (worst === null || (Number.isFinite(worst.value) && Math.abs(value) > Math.abs(worst.value))) worst = { frame: f.frame, channel: 'RGB'[c], value }; });
  const pass = Number.isFinite(worst.value) && Math.abs(worst.value) <= limit;
  return { pass, limit, worst, why: pass ? `no channel of the ${frames.length} proven frame(s) lies beyond ${limit} of 255` : `frame ${worst.frame}: ${worst.channel} lies ${Number.isFinite(worst.value) ? `${worst.value >= 0 ? '+' : ''}${worst.value.toFixed(2)}` : 'at no number'} from ${from}, beyond ${limit} of 255` };
}

/**
 * The second proof's reading (the lead's ruling of Dec 9, 2026, 6:10 PM MT, on finding 3; it stands beside the first,
 * which stays as it is): two frames of the same size as R, G, B bytes, the frame taken as `across` by `down` equal parts.
 * For each part the signed mean difference of each channel, the first less the second, of 255; `worst` names the part
 * (counted from 1, across and down), the channel and the value that lies furthest from 0. The parts are counted here;
 * nothing is drawn on a frame. A frame whose colours balance each other reads near 0 over the whole frame whatever the
 * matrix (frameDifference); over its parts it does not.
 */
export function partDifference(a, b, { width, height, across, down }) {
  if (![width, height, across, down].every(isCount)) throw new Error('the second proof takes a frame of a whole width and height as whole counts of parts across and down');
  if (width % across || height % down) throw new Error(`equal parts: ${across} across does not divide the width ${width}, or ${down} down the height ${height}`);
  if (!a || !b || a.length !== b.length || a.length !== width * height * 3) throw new Error(`two frames of ${width}x${height}, as R, G, B bytes, are compared: these hold ${a?.length ?? 0} and ${b?.length ?? 0} bytes`);
  const sums = new Float64Array(across * down * 3);
  const partWidth = width / across; const partHeight = height / down;
  for (let y = 0; y < height; y += 1) {
    const row = Math.floor(y / partHeight) * across;
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 3; const at = (row + Math.floor(x / partWidth)) * 3;
      sums[at] += a[p] - b[p]; sums[at + 1] += a[p + 1] - b[p + 1]; sums[at + 2] += a[p + 2] - b[p + 2];
    }
  }
  let worst = null;
  for (let i = 0; i < sums.length; i += 1) {
    const value = sums[i] / (partWidth * partHeight); const part = Math.floor(i / 3);
    if (worst === null || Math.abs(value) > Math.abs(worst.value)) worst = { across: (part % across) + 1, down: Math.floor(part / across) + 1, channel: 'RGB'[i % 3], value };
  }
  return { parts: across * down, worst };
}

/**
 * The verdict of the second proof: `frames` holds for each proven frame its `frame` and its `worst` (partDifference). It
 * passes only where no channel of any part of any proven frame lies beyond `limit` of 255, by its amount. No frame
 * proven is no proof.
 */
export function partVerdict({ frames, limit, across, down, from = 'the drawn frame' }) {
  if (typeof limit !== 'number' || !(limit >= 0)) throw new Error('the second proof is held to a limit, a number of 255 that is not negative');
  if (!Array.isArray(frames) || frames.length === 0) return { pass: false, limit, across, down, worst: null, why: 'no frame was proven by its parts' };
  let worst = null;
  for (const f of frames) {
    if (!Number.isFinite(f.worst?.value)) { worst = { frame: f.frame, ...f.worst, value: NaN }; break; }
    if (worst === null || Math.abs(f.worst.value) > Math.abs(worst.value)) worst = { frame: f.frame, ...f.worst };
  }
  const pass = Number.isFinite(worst.value) && Math.abs(worst.value) <= limit;
  const why = pass
    ? `no channel of any of the ${across} by ${down} equal parts of the ${frames.length} proven frame(s) lies beyond ${limit} of 255`
    : `frame ${worst.frame}, part ${worst.across} across and ${worst.down} down of ${across} by ${down}: ${worst.channel} lies ${Number.isFinite(worst.value) ? `${worst.value >= 0 ? '+' : ''}${worst.value.toFixed(2)}` : 'no number'} of 255 from ${from} over that part, beyond ${limit}`;
  return { pass, limit, across, down, worst, why };
}

/** The second proof the settings name: its parts and its limit; null where they name none. */
export function secondProof(settings) {
  return settings?.proof?.parts ? { across: settings.proof.parts.across, down: settings.proof.parts.down, limit: settings.proof.maxPartDifference } : null;
}

/** Whether a record's second proof holds by the parts and the limit asked now: read from its worst value, not from its word. */
function secondHeld(got, want) {
  return Boolean(got) && got.across === want.across && got.down === want.down && Number.isFinite(got.worst?.value) && Math.abs(got.worst.value) <= want.limit;
}

/** The record written beside a chunk once it is encoded and proven: what a later run reads to reuse it. */
export function chunkRecord({ chunk, sha256: fileSha256, bytes, stream, proof }) {
  return { id: chunk.id, key: chunk.key, parts: chunk.parts, file: chunk.file, sha256: fileSha256, bytes, frames: chunk.frames, first: chunk.first, last: chunk.last, stream, proof };
}

/**
 * What stands in the way of the join: every chunk must be there as its record names it, of the key of this run, with a
 * proof that passed. An empty list where the film can be joined. (The same reading as `reuse`: a chunk that would be
 * drawn again is no chunk to join.)
 */
export function joinFaults({ chunks, records, files, second = null, every = null }) {
  return reuse({ chunks, records, files, second, every }).filter((c) => !c.reused).map((c) => `chunk ${c.id}: ${c.why}`);
}
