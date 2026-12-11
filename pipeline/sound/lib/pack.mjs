// The packer: the packs the world loads and their index (kit/12-SOUND.md, 10. Where the sound files live, and 4).
//
// The kit: "The live world loads packs: several sounds in one file, with an index that names each sound's start
// and length. No pack holds one sound alone, and none is over `repo.hostedFileMaxMb`. Packs are built from
// `audio/private/sfx/ship/`". The index is `audio/packs.json` (elevenlabs.sourceRepo.packIndex): text in the
// public repo, which the world's code imports at build time.
//
// The lead's rulings of Dec 11, 2026, 6:30 AM MT (the deputy's note n4120), built in here:
//   - the kit sentence stands: the packer reads ship only. A take with no file there is named and nothing is made;
//   - the clips of the model test and of the bracket test go in no pack, and nothing from a FAILED line;
//   - kit 4 stands, one channel: a sound is packed in one channel. THE PACKER FOLDS: foldToOne below, the mean of
//     the channels of a sample, in whole 16-bit steps. tests/sound/pack.test.mjs holds it;
//   - until Brandon's yes nothing is placed and no bought take is touched: PLACING_HOLD below. While it holds a
//     text, `npm run sound -- --pack` reads the ledger and the records of this repo alone and stops there.
//
// The format is the one that was measured (audio/records/FORMAT.md): FLAC, which keeps every sample. After the
// fold nothing changes a sample: each pack is decoded again and every sound's slice of the decoded pack is held
// equal to what was laid, sample for sample, and the machine checks of its cue (lib/checks.mjs) are run on that
// slice, a loop's among them, before anything is kept. No call is made here and no credit is spent.
//
// The form of the index is one with the reader's (the deputy's note n4120): the entry of a sound is the entry of
// the test pack in lib/format.mjs (id, type, start and length in whole frames, seconds), and beside it what the
// world needs and that entry lacked: the pack's `file`, the `sampleRate` the frames count in, the sound's `cue`
// beside its take, and the pack's `channels`.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { CANDIDATES } from './format.mjs';
import { OUTCOME } from './ledger.mjs';
import { takePart } from './fix.mjs';
import { checkSound } from './checks.mjs';
import { decodeFile, readWav, wavBytes } from './wav.mjs';

/**
 * The hold on placing, in the lead's words as the deputy's note n4180 brought them (his terms of 11:10 and 11:52 AM
 * MT, Dec 11, 2026, on Brandon's yes to placeholders of 10:38 AM MT). It was, until then, his line of 6:30 AM MT:
 * "Until his yes: nothing fetched or cloned from the private sound repo, nothing placed, no bought take touched, no
 * call." What it holds now: `--pack` alone still reads no file of the private sound repo and writes nothing; the one
 * way past it is `--pack --placeholders`, which packs what `--place` stamped a placeholder by the allow list
 * (./place.mjs) and nothing else. It is changed by a change of this line on main, on the lead's word, and by
 * nothing else.
 */
export const PLACING_HOLD = 'the lead, Dec 11, 2026, 11:10 and 11:52 AM MT, on placeholders: "no ElevenLabs call, nothing bought, nothing from outside."; "The command places only a hash on the list"; "stamps placeholder and unfixed; cannot stamp approved."; "Packs only, no piece at an address by itself." Nothing is packed but a placeholder the allow list lets through; nothing about sound is marked approved, passed or complete; no call.';

/** The format of a pack: the one audio/records/FORMAT.md chose by measurement, with the arguments it was measured with. */
export const PACK_FORMAT = CANDIDATES.find((c) => c.id === 'flac');
/** How many channels a pack holds (kit/12-SOUND.md, 4: a sound placed in the world is loaded as one channel). */
export const PACK_CHANNELS = 1;
/** The megabyte of `repo.hostedFileMaxMb` and of `budgets.site`, as the other tools count it. */
export const MB = 1024 * 1024;
/** A pack's file is a plain name of its own, as the world's reader takes it: no folder and no address. */
export const PACK_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
/** The name of the n-th pack, counted from 1. */
export const packFile = (n) => `pack-${String(n).padStart(2, '0')}.${PACK_FORMAT.file}`;

const TAKE_NAME = /^([^./]+)\.(\d+)$/;
const ALL_PASSED = '- Result of the machine checks: all passed.';
const BYTES_PER_SAMPLE = 2;
const WAV_HEADER_BYTES = 44;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// ---------------------------------------------------------------------------------------------------------------
// Which takes may go in a pack, from the text of this repo alone: the ledger's rows and the records.
// ---------------------------------------------------------------------------------------------------------------

/**
 * The takes that may go in a pack and the rows that are left out, each with its reason. `rows` are the ledger's
 * rows; `recordOf(cueId)` gives the text of a cue's record, or null. A take goes in only where its row is kept,
 * its name is `<cue>.<n>` of a file of the sound list, and its own part of the record says that the machine checks
 * all passed and holds no FAILED line. The takes come out in the order of sound/cues.json, then by their number.
 */
export function takesToPack({ rows, cues, recordOf }) {
  const takes = [];
  const leftOut = [];
  const seen = new Set();
  for (const row of rows) {
    const name = String(row.cue_file);
    const out = (why) => leftOut.push({ name, why });
    if (row.outcome !== OUTCOME.kept) { out(`its row of the ledger is "${row.outcome}", not kept`); continue; }
    const m = TAKE_NAME.exec(name);
    const at = m ? cues.cues.findIndex((c) => c.id === m[1]) : -1;
    const cue = at < 0 ? null : cues.cues[at];
    if (!cue || Number(m[2]) < 1 || Number(m[2]) > cue.files) { out('it is a clip of a test or no file of the sound list: it goes in no pack'); continue; }
    if (seen.has(name)) { out('the ledger names it twice: it is taken once'); continue; }
    const text = recordOf(cue.id);
    const part = typeof text === 'string' ? takePart(text, name) : null;
    if (!part) { out('its record holds no part for it'); continue; }
    const body = text.slice(part.start, part.end);
    if (body.includes('FAILED')) { out('its part of the record holds a FAILED line: nothing from a FAILED line goes in a pack'); continue; }
    if (!body.includes(ALL_PASSED)) { out('its part of the record does not say that the machine checks all passed'); continue; }
    seen.add(name);
    takes.push({ id: name, cue: cue.id, type: cue.type, seconds: cue.seconds, order: at, take: Number(m[2]) });
  }
  takes.sort((a, b) => (a.order - b.order) || (a.take - b.take));
  return { takes: takes.map(({ order, take, ...rest }) => rest), leftOut };
}

// ---------------------------------------------------------------------------------------------------------------
// The fold, the plan and the laying. Nothing here reads or writes a file.
// ---------------------------------------------------------------------------------------------------------------

/**
 * A decoded sound in one channel of whole 16-bit steps: the mean of its channels, sample by sample, rounded to the
 * nearest step. A sound of one channel comes out as it went in. This is the one place a sample is changed.
 */
export function foldToOne(sound) {
  const count = sound.channels.length;
  if (!(count >= 1)) throw new Error('a sound with no channel cannot be folded');
  const out = new Int16Array(sound.frames);
  for (let i = 0; i < sound.frames; i += 1) {
    let sum = 0;
    for (let c = 0; c < count; c += 1) sum += Math.round(sound.channels[c][i] * 32768);
    out[i] = Math.max(-32768, Math.min(32767, Math.round(sum / count)));
  }
  return out;
}

/** The most bytes a pack of these frames can weigh: its samples as a 16-bit file of one channel. The real bytes are measured after. */
export const upperBytes = (frames) => WAV_HEADER_BYTES + frames * PACK_CHANNELS * BYTES_PER_SAMPLE;

/**
 * Which sounds go in which pack. `sounds` are in their order, each with `id` and `frames`; the order is kept and a
 * pack is a run of neighbours. Every pack holds two sounds or more and weighs at most `limitBytes` by upperBytes;
 * of the ways that do, the one with the fewest packs is taken, and among those the one whose earlier packs are
 * fullest, so the same sounds give the same packs. Answers { ok: true, packs } or { ok: false, refusal }.
 */
export function planPacks(sounds, limitBytes) {
  const n = sounds.length;
  if (n < 2) return { ok: false, refusal: `${n === 1 ? `one sound alone (${sounds[0].id})` : 'no sound'} makes no pack: a pack holds several (kit/12-SOUND.md, 10)` };
  const over = sounds.filter((s) => upperBytes(s.frames) > limitBytes);
  if (over.length > 0) return { ok: false, refusal: `over the limit of a pack alone (${limitBytes} bytes): ${over.map((s) => s.id).join(', ')}` };
  const before = [0];
  for (const s of sounds) before.push(before[before.length - 1] + s.frames);
  const fits = (i, j) => upperBytes(before[j] - before[i]) <= limitBytes;
  // least[i]: the fewest packs the sounds from i on can be laid in; Infinity where they cannot.
  const least = new Array(n + 1).fill(Infinity);
  least[n] = 0;
  for (let i = n - 2; i >= 0; i -= 1) {
    for (let j = i + 2; j <= n && fits(i, j); j += 1) least[i] = Math.min(least[i], 1 + least[j]);
  }
  if (!Number.isFinite(least[0])) return { ok: false, refusal: `no split of these ${n} sounds in their order gives packs of two or more at most ${limitBytes} bytes each: two neighbours are over it together where neither may stand alone` };
  const packs = [];
  for (let i = 0; i < n;) {
    let pick = -1;
    for (let j = i + 2; j <= n && fits(i, j); j += 1) if (1 + least[j] === least[i]) pick = j;
    packs.push(sounds.slice(i, pick));
    i = pick;
  }
  return { ok: true, packs };
}

/**
 * One pack laid: its sounds end to end with no gap. `sounds` each hold `id`, `cue`, `type` and `samples` (one
 * channel, Int16Array). Answers the samples of the pack and the entries of its sounds, as the index has them.
 */
export function layPack(sounds, sampleRate) {
  const frames = sounds.reduce((t, s) => t + s.samples.length, 0);
  const samples = new Int16Array(frames);
  const entries = [];
  let at = 0;
  for (const s of sounds) {
    samples.set(s.samples, at);
    entries.push({ id: s.id, cue: s.cue, type: s.type, start: at, length: s.samples.length, seconds: s.samples.length / sampleRate });
    at += s.samples.length;
  }
  return { frames, samples, sounds: entries };
}

/** The text of the index: the same packs give the same bytes. No date and no path of a machine. */
export const indexText = (index) => `${JSON.stringify(index, null, 2)}\n`;

// ---------------------------------------------------------------------------------------------------------------
// The faults of an index, in words. An empty list is a pass.
// ---------------------------------------------------------------------------------------------------------------

const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const whole = (v) => Number.isInteger(v);

/**
 * What is wrong with an index. `limitBytes` is the most a pack may weigh and `totalBytes` the most all of them
 * together; `takes`, where given, are the ids that must stand in it, each once, and no other.
 */
export function indexFaults(index, { limitBytes, totalBytes = Infinity, takes = null }) {
  const faults = [];
  if (!isRecord(index) || !Array.isArray(index.packs)) return ['the index is not an object with a list `packs`'];
  const rate = index.sampleRate;
  if (!whole(rate) || rate <= 0) faults.push(`\`sampleRate\` is a whole number over 0; got ${JSON.stringify(rate)}`);
  const files = new Set();
  const ids = new Set();
  let total = 0;
  index.packs.forEach((pack, at) => {
    if (!isRecord(pack)) { faults.push(`pack ${at} is not an object`); return; }
    const name = typeof pack.file === 'string' && PACK_FILE.test(pack.file) ? pack.file : null;
    const said = name ?? `pack ${at}`;
    if (!name) faults.push(`pack ${at} names no plain file of its own: got ${JSON.stringify(pack.file)}`);
    else if (files.has(name)) faults.push(`the pack ${name} is named twice`);
    if (name) files.add(name);
    if (pack.channels !== PACK_CHANNELS) faults.push(`${said}: \`channels\` is ${PACK_CHANNELS} (kit/12-SOUND.md, 4); got ${JSON.stringify(pack.channels)}`);
    if (!whole(pack.frames) || pack.frames <= 0) faults.push(`${said}: \`frames\` is a whole number over 0; got ${JSON.stringify(pack.frames)}`);
    if (!whole(pack.bytes) || pack.bytes <= 0) faults.push(`${said}: \`bytes\` is a whole number over 0; got ${JSON.stringify(pack.bytes)}`);
    else {
      total += pack.bytes;
      if (pack.bytes > limitBytes) faults.push(`${said} weighs ${pack.bytes} bytes, over the limit of a pack (${limitBytes} bytes, repo.hostedFileMaxMb)`);
    }
    if (typeof pack.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(pack.sha256)) faults.push(`${said}: \`sha256\` is 64 hex digits; got ${JSON.stringify(pack.sha256)}`);
    if (!Array.isArray(pack.sounds)) { faults.push(`${said} has no list \`sounds\``); return; }
    if (pack.sounds.length < 2) faults.push(`${said} holds ${pack.sounds.length === 1 ? 'one sound alone' : 'no sound'}: a pack holds several (kit/12-SOUND.md, 10)`);
    let end = 0;
    pack.sounds.forEach((s, n) => {
      const where = `sound ${n} of ${said}`;
      if (!isRecord(s)) { faults.push(`${where} is not an object`); return; }
      if (typeof s.id !== 'string' || s.id === '') faults.push(`${where} has no \`id\``);
      else if (ids.has(s.id)) faults.push(`the take ${s.id} is named twice`);
      else ids.add(s.id);
      if (typeof s.cue !== 'string' || s.cue === '') faults.push(`${where} names no \`cue\``);
      else if (typeof s.id === 'string' && !s.id.startsWith(`${s.cue}.`)) faults.push(`${where}: the take ${s.id} is no take of the cue ${s.cue}`);
      if (s.type !== 'loop' && s.type !== 'shot') faults.push(`${where}: \`type\` is "loop" or "shot"; got ${JSON.stringify(s.type)}`);
      if (!whole(s.start) || s.start < 0 || !whole(s.length) || s.length <= 0) { faults.push(`${where}: \`start\` is a whole count of frames, 0 or more, and \`length\` one over 0; got ${JSON.stringify(s.start)} and ${JSON.stringify(s.length)}`); return; }
      if (s.start > end) faults.push(`${where} starts at ${s.start}, a gap of ${s.start - end} frames after the sound before it`);
      if (s.start < end) faults.push(`${where} starts at ${s.start}, ${end - s.start} frames inside the sound before it`);
      end = s.start + s.length;
      if (whole(pack.frames) && end > pack.frames) faults.push(`${where} ends at ${end}, past the end of its pack (${pack.frames} frames)`);
      if (whole(rate) && rate > 0 && s.seconds !== s.length / rate) faults.push(`${where}: \`seconds\` is its length over the sample rate (${s.length / rate}); got ${JSON.stringify(s.seconds)}`);
    });
    if (whole(pack.frames) && pack.sounds.length > 0 && end < pack.frames) faults.push(`${said} holds ${pack.frames - end} frames after its last sound that no sound owns`);
  });
  if (total > totalBytes) faults.push(`the packs weigh ${total} bytes together, over budgets.site.totalMb (${totalBytes} bytes)`);
  if (takes) {
    const missing = takes.filter((id) => !ids.has(id));
    const more = [...ids].filter((id) => !takes.includes(id));
    if (missing.length > 0) faults.push(`kept takes that stand in no pack: ${missing.join(', ')}`);
    if (more.length > 0) faults.push(`sounds in a pack that are no kept take: ${more.join(', ')}`);
  }
  return faults;
}

/** The one status an index of placed sounds can hold, of itself and of each sound. */
export const PLACEHOLDER = 'placeholder';
const NEVER_IN_AN_INDEX = ['approved', 'final', 'passed', 'complete'];

/**
 * What is wrong with an index of placeholders, beyond indexFaults: it says of itself and of every sound that it is
 * a placeholder, each sound has its row of the ledger and its sum of 64 hex digits, and no value of it holds a word
 * that marks sound approved, final, passed or complete. An empty list is a pass.
 */
export function placingFaults(index) {
  const faults = [];
  if (!isRecord(index) || !isRecord(index.placing) || !Array.isArray(index.packs)) return ['the index is not one of placeholders: it has no `placing`'];
  if (index.placing.status !== PLACEHOLDER) faults.push(`the index's own status is "${PLACEHOLDER}" and nothing else; got ${JSON.stringify(index.placing.status)}`);
  if (typeof index.placing.head !== 'string' || !/^[0-9a-f]{40}$/.test(index.placing.head)) faults.push('the index names no head of the private sound repo');
  for (const pack of index.packs) for (const s of (Array.isArray(pack?.sounds) ? pack.sounds : [])) {
    if (s.status !== PLACEHOLDER) faults.push(`${s.id}: its status is "${PLACEHOLDER}" and nothing else; got ${JSON.stringify(s.status)}`);
    if (!whole(s.row) || s.row < 1) faults.push(`${s.id}: \`row\` is its row of the ledger, a whole number from 1; got ${JSON.stringify(s.row)}`);
    if (typeof s.takeSha256 !== 'string' || !/^[0-9a-f]{64}$/.test(s.takeSha256)) faults.push(`${s.id}: \`takeSha256\` is 64 hex digits; got ${JSON.stringify(s.takeSha256)}`);
    if (typeof s.fix !== 'string' || s.fix === '') faults.push(`${s.id}: \`fix\` says whether it is unfixed`);
  }
  const words = [];
  const walk = (v, key) => {
    if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (isRecord(v)) for (const [k, x] of Object.entries(v)) { words.push(k); walk(x, k); }
    else if (key !== 'why') words.push(String(v));
  };
  walk(index, '');
  const hit = NEVER_IN_AN_INDEX.find((w) => words.some((text) => !/^[0-9a-f]{40,64}$/.test(text) && new RegExp(`\\b${w}\\b`, 'i').test(text)));
  if (hit) faults.push(`the index holds the word "${hit}": nothing about sound is marked approved, passed or complete, and no placeholder is final`);
  return faults;
}

// ---------------------------------------------------------------------------------------------------------------
// The run: read ship, fold, plan; and where it writes: encode, decode again, prove, keep.
// ---------------------------------------------------------------------------------------------------------------

const ints = (floats) => Int16Array.from(floats, (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32768))));

/** One pack encoded at `path` from its samples, decoded again and held equal to them. Answers null, or what is wrong. */
function encodeAndProve({ samples, sampleRate, path, sourcePath }) {
  const pcm = Buffer.alloc(samples.length * BYTES_PER_SAMPLE);
  for (let i = 0; i < samples.length; i += 1) pcm.writeInt16LE(samples[i], i * BYTES_PER_SAMPLE);
  writeFileSync(sourcePath, wavBytes(pcm, { channels: PACK_CHANNELS, sampleRate }));
  // The arguments of the measured format, and the encoder told to write no word of its own version or of the day.
  const enc = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', sourcePath, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', ...PACK_FORMAT.args, path], { encoding: 'utf8' });
  rmSync(sourcePath, { force: true });
  if (enc.error) return `ffmpeg could not be started: ${enc.error.message}`;
  if (enc.status !== 0) return `ffmpeg did not make the pack: ${String(enc.stderr).trim().split('\n').pop()}`;
  let decoded;
  try { decoded = decodeFile(path); } catch (e) { return String(e.message); }
  if (decoded.channels.length !== PACK_CHANNELS) return `the decoded pack has ${decoded.channels.length} channels, not ${PACK_CHANNELS}`;
  if (decoded.sampleRate !== sampleRate) return `the decoded pack is at ${decoded.sampleRate} Hz, not ${sampleRate}`;
  if (decoded.frames !== samples.length) return `the decoded pack holds ${decoded.frames} frames, not the ${samples.length} that were laid`;
  const back = ints(decoded.channels[0]);
  for (let i = 0; i < samples.length; i += 1) if (back[i] !== samples[i]) return `the decoded pack differs from what was laid at frame ${i} (${back[i]} against ${samples[i]})`;
  return null;
}

/**
 * One run of the packer. `rows` are the ledger's rows and `recordOf` gives a cue's record; `shipDir` is the folder
 * the packs are made from, `packsDir` where they are kept and `indexPath` where the index is written. With `write`
 * false it is a dry run: the files of ship are read, folded and planned, nothing is encoded and nothing is written
 * anywhere. Answers { ok: false, refusal, leftOut } or { ok: true, written, plan, leftOut } and, where it wrote,
 * `index` and `text` as well. Whatever happens, nothing is kept unless everything passed.
 *
 * With `placing` (./place.mjs, readPlacing: `placed`, a Map of take to its entry of the stamp, `notPlaced`, and the
 * stamp's `repo`, `head`, `allowList` and `allowListSha256`) it packs placeholders: only the takes the stamp places,
 * each only where the file in ship has the sum it was stamped with. The other takes stay silent and are listed
 * (`silent`), in the answer and in the index; the index says of itself and of every sound that it is a placeholder,
 * with the sound's row of the ledger and its sum on the allow list. `ruled` (./place.mjs, PLACEHOLDERS_RULED) is the
 * count ruled for the allow list: with another count the run stops before a file is read.
 *
 * With `weigh` and no `write` the run weighs: the packs are encoded and proven as a writing run does, in a scratch
 * folder of the system's own that goes with the run, and the answer holds `index` with each pack's bytes and sum;
 * nothing is kept, in the packs' folder or as an index. `placing.from` (a Map of take to a path) names, for a run
 * that weighs before the placing, the takes that are read where they were bought.
 */
export function runPack({ config, cues, rows, recordOf, shipDir, packsDir, indexPath, write = false, placing = null, weigh = false, ruled = null }) {
  const limitBytes = config.repo.hostedFileMaxMb * MB;
  const totalBytes = config.budgets.site.totalMb * MB;
  const all = takesToPack({ rows, cues, recordOf });
  const { leftOut } = all;
  const takes = placing ? all.takes.filter((t) => placing.placed.has(t.id)) : all.takes;
  const whyNot = new Map((placing?.notPlaced ?? []).map((n) => [n.take, n.why]));
  const silent = placing ? all.takes.filter((t) => !placing.placed.has(t.id)).map((t) => ({ take: t.id, cue: t.cue, row: rows.findIndex((r) => String(r.cue_file) === t.id) + 1, why: whyNot.get(t.id) ?? 'it is not placed' })) : [];
  // Every cue of the sound list that has no sound in a pack of this run.
  const silentCues = placing ? cues.cues.map((c) => c.id).filter((id) => !takes.some((t) => t.cue === id)) : null;
  const no = (refusal) => ({ ok: false, refusal, leftOut, silent });
  if (placing) {
    const unknown = [...placing.placed.keys()].filter((id) => !all.takes.some((t) => t.id === id));
    if (unknown.length > 0) return no(`the stamp places takes that the ledger and the records do not let into a pack: ${unknown.join(', ')}`);
  }
  // The count against the ruling for this allow list (lib/place.mjs, PLACEHOLDERS_RULED), before a file is read.
  if (placing && ruled && (takes.length !== ruled.placed || silentCues.length !== ruled.silentCues)) {
    return no(`by this tree ${takes.length} takes would be packed and ${silentCues.length} cues would stay silent, and the count ruled for this allow list is ${ruled.placed} placed and ${ruled.silentCues} silent: nothing is placed or packed by another count`);
  }
  if (takes.length === 0) return no(placing ? 'no take is placed: there is nothing to pack' : 'no kept take may go in a pack by the ledger and the records');
  // A take is read in ship; a run that weighs before the placing reads a take not yet copied where it was bought
  // (`placing.from`), and holds it to the same sum.
  const fileOf = (take) => placing?.from?.get(take.id) ?? join(shipDir, `${take.id}.wav`);
  const missing = takes.filter((t) => !existsSync(fileOf(t)));
  if (missing.length > 0) return no(`no file stands in ship for ${missing.length} of ${takes.length} takes: ${missing.map((t) => t.id).join(', ')}. The packer reads ship only (kit/12-SOUND.md, 10): a take that needed no fix reaches ship by a recorded copy`);

  const sounds = [];
  let sampleRate = null;
  for (const take of takes) {
    let sound;
    let fileBytes;
    try { fileBytes = readFileSync(fileOf(take)); } catch (e) { return no(`the file of ${take.id} in ship does not read: ${e.message}`); }
    // A placeholder is packed only from the bytes it was stamped with: the sum the allow list holds for it.
    if (placing && sha256(fileBytes) !== placing.placed.get(take.id).shipSha256) return no(`the file of ${take.id} in ship has not the sum it was stamped with: a hash off the allow list is never packed`);
    try { sound = readWav(fileBytes); } catch (e) { return no(`the file of ${take.id} in ship does not read: ${e.message}`); }
    sampleRate ??= sound.sampleRate;
    if (sound.sampleRate !== sampleRate) return no(`${take.id} is at ${sound.sampleRate} Hz and the takes before it at ${sampleRate} Hz: a pack has one rate`);
    if (!(sound.frames > 0)) return no(`the file of ${take.id} in ship holds no sample`);
    sounds.push({ ...take, channelsWas: sound.channels.length, frames: sound.frames, samples: foldToOne(sound) });
  }
  const planned = planPacks(sounds, limitBytes);
  if (!planned.ok) return no(planned.refusal);
  const plan = planned.packs.map((pack, n) => ({
    file: packFile(n + 1), frames: pack.reduce((t, s) => t + s.frames, 0), upperBytes: upperBytes(pack.reduce((t, s) => t + s.frames, 0)),
    sounds: pack.map((s) => ({ id: s.id, cue: s.cue, type: s.type, frames: s.frames, channelsWas: s.channelsWas })),
  }));
  if (!write && !weigh) return { ok: true, written: false, plan, leftOut, silent, sampleRate, ...(placing ? { silentCues } : {}) };

  // An older pack that the new index would not name is not removed here and not written beside: the run stops.
  const names = new Set(plan.map((p) => p.file));
  const stale = write && existsSync(packsDir) ? readdirSync(packsDir).filter((f) => !f.startsWith('.') && !names.has(f)) : [];
  if (stale.length > 0) return no(`files stand in the packs' folder that this run would not name: ${stale.join(', ')}. Nothing is removed here and nothing is written beside them`);

  const work = mkdtempSync(join(tmpdir(), 'sound-pack-'));
  try {
    const index = placing
      ? { sampleRate, placing: { status: PLACEHOLDER, repo: placing.repo, head: placing.head, allowList: placing.allowList, allowListSha256: placing.allowListSha256 }, packs: [] }
      : { sampleRate, packs: [] };
    // What the index says of a placed sound more: its row of the ledger, its sum on the allow list, and its stamp.
    const traced = (s) => { const e = placing.placed.get(s.id); return { ...s, row: e.row, takeSha256: e.sourceSha256, status: e.status, fix: e.fix }; };
    planned.packs.forEach((pack, n) => {
      const laid = layPack(pack, sampleRate);
      const path = join(work, packFile(n + 1));
      const wrong = encodeAndProve({ samples: laid.samples, sampleRate, path, sourcePath: join(work, 'source.wav') });
      if (wrong) throw new Error(`${packFile(n + 1)}: ${wrong}`);
      // Each sound proven on what the world plays: its slice of the decoded pack, with the checks of its cue.
      const decoded = decodeFile(path);
      for (const s of laid.sounds) {
        const slice = { sampleRate, channels: [decoded.channels[0].subarray(s.start, s.start + s.length)], frames: s.length, fullScale: decoded.fullScale ?? 1 };
        const row = pack.find((p) => p.id === s.id);
        const res = checkSound(slice, { type: row.type, seconds: row.seconds }, config);
        if (!res.passed) throw new Error(`${s.id}, in one channel, fails on its slice of the decoded pack: ${res.failed.join(', ')}`);
      }
      const bytes = readFileSync(path);
      index.packs.push({ file: packFile(n + 1), channels: PACK_CHANNELS, frames: laid.frames, bytes: statSync(path).size, sha256: sha256(bytes), sounds: placing ? laid.sounds.map(traced) : laid.sounds });
    });
    const faults = indexFaults(index, { limitBytes, totalBytes, takes: takes.map((t) => t.id) });
    // Events without a fitting piece stay silent, listed: the takes that are not placed, with the reason, and every
    // cue of the sound list that has no sound in a pack.
    if (placing) index.silent = silent;
    if (placing) index.silentCues = silentCues;
    if (placing) faults.push(...placingFaults(index));
    if (faults.length > 0) throw new Error(`the index is not kept: ${faults.join('; ')}`);
    // A run that weighs keeps nothing: the packs were made and proven in the scratch folder, which goes with it.
    if (!write) return { ok: true, written: false, weighed: true, plan, leftOut, silent, sampleRate, index, ...(placing ? { silentCues } : {}) };
    // Everything passed: only now is anything kept.
    mkdirSync(packsDir, { recursive: true });
    for (const pack of index.packs) copyFileSync(join(work, pack.file), join(packsDir, pack.file));
    mkdirSync(dirname(indexPath), { recursive: true });
    const text = indexText(index);
    writeFileSync(indexPath, text);
    return { ok: true, written: true, plan, leftOut, silent, sampleRate, index, text, ...(placing ? { silentCues } : {}) };
  } catch (e) {
    return no(String(e.message));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
