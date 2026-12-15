// The two cuts of render:local on the disk, the copies under deliver/ and the kept films (the lead's rulings of
// Dec 14, 2026, 3:00 PM MT); tools/lib/render-local-core.mjs holds what is worked out.
//
// - Every frame is drawn once and encoded once. The body, film.mp4, is the Without Prompt cut. The With Prompt cut,
//   with-prompt.mp4, is the prompt opening and then the body: joined from the opening's chunk and the body's own chunks,
//   the picture copied. Nothing is drawn or encoded for it but the opening itself, once.
// - Each cut gets its sound at the join. The body's sound is the same file in both; in the With Prompt cut it is moved
//   on by the opening's length, counted in samples, so that it starts on frame 0 of the body. The opening is silent.
// - A sound laid anew on a kept film (the chunks gone after --clean) copies the picture: nothing is drawn or encoded,
//   and the picture's packets are proven the same by their sha256 before the kept film is replaced.
// - The copy into deliver/ is a step of its own; each copy is proven by length and sha256 against its source. Nothing
//   under deliver/ is ever removed or written over.
// - The kept joined films are removed only by --clean-films, and only where those copies stand proven, read anew.
import { execFileSync } from 'node:child_process';
import { constants, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { rootPath } from './config.mjs';
import { chunkPlan, concatList, joinArgs, joinFaults, joinedCovers, reuse, secondProof, streamFaults } from './film-core.mjs';
import { finishChunk, probeStream, proveJoined, readStanding, streamKinds } from './film-run.mjs';
import { sha256Of, sha256OfFile, writeJson } from './record.mjs';
import { DELIVER_RECORD, KEPT_FILMS, WITH_PROMPT, copyFault, cutsOf, delayedSoundArgs, deliveryNames, samePicture, soundDelaySamples, withPromptPlan } from './render-local-core.mjs';

const ffmpeg = (args, options = {}) => execFileSync('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'], ...options });
const gb = (bytes) => (bytes / 1e9).toFixed(2);
const readRecord = (path) => { if (!existsSync(rootPath(path))) return null; try { return JSON.parse(readFileSync(rootPath(path), 'utf8')); } catch { return null; } };
const proofRecord = (proof, every, plan) => ({ pass: proof.pass, limit: proof.limit, worst: proof.worst, against: proof.against, frames: proof.frames.length, every, chunks: plan.map((chunk) => ({ id: chunk.id, frames: chunk.frames })), ...(proof.parts ? { parts: { pass: proof.parts.pass, limit: proof.parts.limit, across: proof.parts.across, down: proof.parts.down, worst: proof.parts.worst } } : {}) });

/** The sound of a file as ffprobe reads it: its samples a second and its channels; with the file's own length and sha256. Throws where the file holds no sound. */
export function soundOf(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels,codec_name', '-of', 'json', rootPath(file)], { stdio: ['ignore', 'pipe', 'pipe'] });
  const stream = JSON.parse(out.toString()).streams?.[0];
  if (!stream || !Number.isInteger(Number(stream.sample_rate))) throw new Error(`${file} holds no sound that ffprobe reads`);
  return { file, rate: Number(stream.sample_rate), channels: stream.channels ?? null, codec: stream.codec_name ?? null, bytes: statSync(rootPath(file)).size, sha256: sha256OfFile(rootPath(file)) };
}

/** The sha256 of the picture of a file: of its picture's packets as they lie in the file, copied out and not decoded. Two files with the same picture stream give the same, whatever their sound. */
export function pictureSha256(file) {
  const out = ffmpeg(['-v', 'error', '-i', rootPath(file), '-map', '0:v:0', '-c', 'copy', '-f', 'hash', '-hash', 'sha256', '-']).toString().trim();
  const found = /^SHA256=([0-9a-f]{64})$/.exec(out);
  if (!found) throw new Error(`the picture of ${file} could not be hashed (ffmpeg said ${JSON.stringify(out)})`);
  return found[1];
}

/** The loudest sample of a span of a file's sound, in dB of full scale, read by decoding it (one channel, 16 bits): null where every sample of the span is 0. `from` and `to` are counted in samples. */
export function soundPeakDb(file, { from, to }) {
  if (!(to > from)) return null;
  const raw = ffmpeg(['-v', 'error', '-i', rootPath(file), '-map', '0:a:0', '-af', `atrim=start_sample=${from}:end_sample=${to}`, '-ac', '1', '-f', 's16le', '-'], { maxBuffer: (to - from) * 2 + 65536 });
  let most = 0;
  for (let i = 0; i + 1 < raw.length; i += 2) { const v = Math.abs(raw.readInt16LE(i)); if (v > most) most = v; }
  return most === 0 ? null : +(20 * Math.log10(most / 32768)).toFixed(2);
}

/** The opening as a chunk of the film: keyed as every chunk is, its take being the text it shows (the sha256 of film.promptText). */
export function openingChunk({ opening, settings, commit }) {
  const [chunk] = chunkPlan({ shots: [{ id: opening.id, first: 0, last: opening.frames - 1, frames: opening.frames }], takes: { [opening.id]: { sha256: sha256Of(opening.text), from: 0 } }, settings, commit });
  return { ...chunk, opening: true };
}

/**
 * A film and its record as they stand now: { bytes, sha256, record }, or the words of why it does not stand. `every`
 * is the step of today's proof (tools.film.proof.everyFrames): a joined film stands only where the proof its record
 * holds covers what that step asks (joinedCovers; the lead's rulings FC-24 of Dec 14, 2026, point 6, and FC-26). Its bytes and
 * its sha256 alone do not say so: a film joined and proven at a wider step is the same file.
 */
export function standingFilm({ file, record, every }) {
  if (!existsSync(rootPath(file))) return { why: `${file} is not there` };
  const value = readRecord(record);
  if (!value) return { why: `${file} has no record that can be read (${record})` };
  const bytes = statSync(rootPath(file)).size; const sha256 = sha256OfFile(rootPath(file));
  if (value.bytes !== bytes || value.sha256 !== sha256) return { why: `${file} is not the film its record names: the file is ${bytes} bytes with the sha256 ${sha256}, and the record (${record}) names ${value.bytes} bytes with the sha256 ${value.sha256}` };
  const covered = joinedCovers({ record: value, every });
  if (!covered.covers) return { why: `${file} is the film its record names, and the proof of that record does not cover what today's step asks: ${covered.why}` };
  return { bytes, sha256, record: value };
}

/**
 * Joins the With Prompt cut from the opening's chunk and the body's chunks, which must all stand; the picture is copied
 * and the body's sound moved on by the opening's length. The file is read back and held against its chunks, as the body
 * is. Writes with-prompt.mp4 and with-prompt.json and returns the record. Throws where it is not as its chunks are.
 */
export function joinWithPrompt({ settings, opening, body, sound, commit, cuts }) {
  const plan = withPromptPlan({ opening, body });
  const faults = joinFaults({ chunks: [opening, ...body], ...readStanding([opening, ...body]), second: secondProof(settings), every: settings.proof.everyFrames });
  if (faults.length) throw new Error(`The ${cuts.withPrompt} cut is not joined: ${faults.join('; ')}.`);
  const heard = soundOf(sound);
  const samples = soundDelaySamples({ frames: opening.frames, fps: settings.fps, rate: heard.rate });
  const file = `${settings.folder}/${WITH_PROMPT.film}`;
  const list = rootPath(settings.folder, 'join-with-prompt.txt');
  mkdirSync(dirname(list), { recursive: true });
  writeFileSync(list, concatList(plan.map((chunk) => rootPath(chunk.file))));
  ffmpeg(delayedSoundArgs(joinArgs({ settings, list, to: rootPath(file), sound: rootPath(sound) }), samples));
  const frames = plan.reduce((sum, chunk) => sum + chunk.frames, 0);
  const stream = probeStream(file);
  const wrong = streamFaults({ stream, settings, frames });
  if (wrong.length) throw new Error(`The ${cuts.withPrompt} cut is not as its chunks are: ${wrong.join('; ')}.`);
  const proof = proveJoined({ settings, plan, file });
  if (!proof.pass) throw new Error(`The ${cuts.withPrompt} cut is not as its chunks are: ${proof.why}.`);
  if (proof.parts && !proof.parts.pass) throw new Error(`The ${cuts.withPrompt} cut is not as its chunks are: ${proof.parts.why}.`);
  const record = {
    cut: cuts.withPrompt, file, sha256: sha256OfFile(rootPath(file)), bytes: statSync(rootPath(file)).size, frames, seconds: frames / settings.fps, commit, stream, streams: streamKinds(file), proof: proofRecord(proof, settings.proof.everyFrames, plan),
    opening: { id: opening.id, frames: opening.frames, key: opening.key },
    sound: soundRecord({ file, heard, samples, rate: heard.rate }),
    chunks: plan.map((chunk) => ({ id: chunk.id, key: chunk.key })),
    words: `The ${cuts.withPrompt} cut: the prompt opening and then the body, joined from the opening's chunk and the body's own chunks. The picture was copied: no frame of it was drawn or encoded for this cut. The body of it is the ${cuts.withoutPrompt} cut, ${settings.folder}/film.mp4.`,
  };
  writeJson(rootPath(settings.folder, WITH_PROMPT.record), record);
  return record;
}

/** What a record keeps of the sound of a joined film: the file it was laid from, how far it was moved on, and the loudest sample measured before and after that point. Measured, not judged. */
function soundRecord({ file, heard, samples, rate }) {
  return {
    from: heard, movedOnSamples: samples, movedOnSeconds: samples / rate,
    measured: {
      beforePeakDb: samples > 0 ? soundPeakDb(file, { from: 0, to: samples }) : null, afterPeakDb: soundPeakDb(file, { from: samples, to: samples + rate }),
      of: 'the loudest sample of the film\'s own sound, decoded: before the point the sound was moved on to (the opening; null where every sample is 0 or the sound was not moved) and in the second after it. Measured and written, not judged: an encoder with loss may ring a little before the first sample of a sound.',
    },
  };
}

/**
 * Lays a sound anew on a joined film that stands: the picture is copied into a file beside it, the sound encoded as the
 * settings name and moved on by `samples`; the picture's packets are proven the same by their sha256; then the new file
 * takes the film's place and the record is written anew. Nothing is drawn or encoded of the picture. Returns the record.
 */
export function relaySound({ settings, file, record, was, sound, samples = 0, frames }) {
  const heard = soundOf(sound);
  const beside = file.replace(/\.mp4$/, '.resound.mp4');
  const joined = joinArgs({ settings, list: 'LIST', to: rootPath(beside), sound: rootPath(sound) });
  if (joined.slice(3, 9).join(' ') !== '-f concat -safe 0 -i LIST') throw new Error('the arguments of the join are not in the form the laying of a sound reads them in (tools/lib/film-core.mjs, joinArgs)');
  const plain = [...joined.slice(0, 3), '-i', rootPath(file), ...joined.slice(9)];
  ffmpeg(samples > 0 ? delayedSoundArgs(plain, samples) : plain);
  const before = pictureSha256(file); const after = pictureSha256(beside);
  if (before !== after) throw new Error(`The sound is not laid anew on ${file}: the picture of the new file is not the picture of the film (the sha256 of its packets is ${after}, and the film's ${before}). The film stays as it was; ${beside} stays to be read.`);
  const stream = probeStream(beside);
  const wrong = streamFaults({ stream, settings, frames });
  if (wrong.length) throw new Error(`The sound is not laid anew on ${file}: ${wrong.join('; ')}. The film stays as it was; ${beside} stays to be read.`);
  renameSync(rootPath(beside), rootPath(file));
  const value = {
    ...was, sha256: sha256OfFile(rootPath(file)), bytes: statSync(rootPath(file)).size, stream, streams: streamKinds(file),
    sound: soundRecord({ file, heard, samples, rate: heard.rate }),
    soundLaidAnew: { pictureSha256: after, before: { sha256: was.sha256, bytes: was.bytes }, words: 'The sound was laid anew on the film as it stood: the picture was copied, nothing was drawn or encoded of it, and the picture\'s packets were proven the same by their sha256 before the new file took the film\'s place.' },
  };
  writeJson(rootPath(record), value);
  return value;
}

/**
 * The copy of the two cuts into the delivery folder, each under its delivery name, each proven by length and sha256
 * against its source. `named` is the cut the cut list gives the opening to. Throws in words, before anything is copied,
 * where a cut does not stand as its record names it, a name cannot be read from the config, a file of that name lies
 * there that is not the film, or the disk has no room. Nothing under the delivery folder is removed or written over.
 */
export function deliverStep({ config, say, folder, deliverFolder, named, freeGb, when, fileSha256 = sha256OfFile }) {
  const stop = (words) => new Error(`render:local --deliver stops: ${words}. Nothing was copied.`);
  if (typeof named !== 'string' || named.trim() === '') throw stop('the cut list names no prompt opening and so no cut that carries it (promptOpening.cut of cut/CUTLIST.json): which of film.cuts is the film with the opening is the cut list\'s to say, not the code\'s');
  let cuts; try { cuts = cutsOf({ config, withPrompt: named }); } catch (error) { throw stop(error.message); }
  // Whether a cut stands is asked of its record by the step of today's proof: a config that names none stops the step in
  // its own words, as every other fault of it does (the lead's ruling FC-33 of Dec 14, 2026, point 6c).
  const every = config?.tools?.film?.proof?.everyFrames;
  if (!Number.isInteger(every) || every < 1) throw stop(`the config names no step of the proof: tools.film.proof.everyFrames reads ${JSON.stringify(every ?? null)}, and it is a whole number above 0. Whether a cut stands is asked of the proof in its record by that step`);
  const sources = [
    { which: 'withPrompt', cut: cuts.withPrompt, file: `${folder}/${WITH_PROMPT.film}`, record: `${folder}/${WITH_PROMPT.record}` },
    { which: 'withoutPrompt', cut: cuts.withoutPrompt, file: `${folder}/film.mp4`, record: `${folder}/film.json` },
  ].map((source) => ({ ...source, ...standingFilm({ ...source, every }) }));
  const missing = sources.filter((source) => source.why);
  if (missing.length) throw stop(`both cuts stand, each as its record names it, before either is copied, and ${missing.map((source) => `the ${source.cut} cut does not: ${source.why}`).join('; ')}`);
  const [withPrompt, body] = sources;
  const tail = (withPrompt.record.chunks ?? []).slice(1);
  if (withPrompt.record.commit !== body.record.commit || !samePicture({ record: { commit: body.record.commit, chunks: tail }, plan: body.record.chunks ?? [], commit: body.record.commit })) throw stop(`the two cuts are not of the same chunks: the ${cuts.withPrompt} cut is the opening and then the very chunks of the ${cuts.withoutPrompt} cut, by id and key, at the same commit (${withPrompt.record.commit} and ${body.record.commit}). Run --go again so that both are joined from the chunks that stand`);
  const size = (record) => `${record.stream?.width}x${record.stream?.height}`;
  const film = config?.formats?.film;
  if (size(withPrompt.record) !== size(body.record) || size(body.record) !== `${film?.width}x${film?.height}`) throw stop(`the films are ${size(withPrompt.record)} and ${size(body.record)}, and the delivery is at formats.film, ${film?.width}x${film?.height}`);
  let names; try { names = deliveryNames({ config, cuts, width: film.width, height: film.height }); } catch (error) { throw stop(error.message); }
  if (typeof deliverFolder !== 'string' || deliverFolder.trim() === '') throw stop('no delivery folder was named');
  const copies = sources.map((source) => {
    const name = names[source.which]; const to = `${deliverFolder}/${name.name}`;
    const there = existsSync(rootPath(to)) ? { bytes: statSync(rootPath(to)).size, sha256: fileSha256(rootPath(to)) } : null;
    return { ...source, name, to, there, fault: there ? copyFault({ source, copy: there }) : null };
  });
  const taken = copies.filter((copy) => copy.fault);
  if (taken.length) throw stop(`${taken.map((copy) => `a file lies at ${copy.to} that is not the ${copy.cut} cut (${copy.fault})`).join('; ')}. render:local never removes and never writes over anything under ${deliverFolder}/: move that file yourself, then run --deliver again`);
  const toWrite = copies.filter((copy) => !copy.there).reduce((sum, copy) => sum + copy.bytes, 0);
  const keep = config?.work?.freeDiskGb; const free = freeGb();
  if (typeof keep !== 'number' || !(keep > 0)) throw stop('the config holds no free disk that a step leaves (work.freeDiskGb)');
  if (toWrite > 0 && (typeof free !== 'number' || !Number.isFinite(free))) throw stop('the free disk of this machine could not be read');
  if (toWrite > (free - keep) * 1e9) throw stop(`the copies are ${gb(toWrite)} GB, and this machine has ${free.toFixed(1)} GB free, of which ${keep} GB stay free (work.freeDiskGb)`);
  mkdirSync(rootPath(deliverFolder), { recursive: true });
  const rows = [];
  for (const copy of copies) {
    // COPYFILE_EXCL: the copy fails where a file lies there, so nothing is ever written over.
    if (!copy.there) copyFileSync(rootPath(copy.file), rootPath(copy.to), constants.COPYFILE_EXCL);
    const read = { bytes: statSync(rootPath(copy.to)).size, sha256: fileSha256(rootPath(copy.to)) };
    const fault = copyFault({ source: copy, copy: read });
    if (fault) throw new Error(`render:local --deliver stops: the copy of the ${copy.cut} cut at ${copy.to} is not its source ${copy.file}: ${fault}. The copy stays where it lies, for nothing under ${deliverFolder}/ is removed by this tool; it is NOT proven, and no record of it was written.`);
    rows.push({ cut: copy.cut, name: copy.name.name, from: { config: `export.files.${copy.name.key}`, pattern: copy.name.pattern }, source: copy.file, to: copy.to, bytes: read.bytes, sha256: read.sha256, proven: 'by length and sha256, both read from the disk after the copy, against the source read before it', written: !copy.there });
    say(`render:local --deliver: the ${copy.cut} cut: ${copy.to}, ${read.bytes} bytes, sha256 ${read.sha256}: ${copy.there ? 'it stood there already and is its source' : 'copied'}, proven by length and sha256 against ${copy.file}`);
  }
  const record = { what: 'npm run render:local -- --deliver: the two cuts copied under their delivery names, each copy proven by length and sha256 against its source.', when: when(), folder: deliverFolder, commit: body.record.commit, size: size(body.record), copies: rows };
  writeJson(rootPath(folder, DELIVER_RECORD), record);
  say(`render:local --deliver: written: ${folder}/${DELIVER_RECORD}. Nothing under ${deliverFolder}/ was removed or written over. The kept joined films in ${folder}/ are removed, where these copies still stand proven, with: npm run render:local -- --clean-films`);
  return { step: 'deliver', record, copies: rows, code: 0 };
}

/**
 * The kept joined films removed, by this flag alone, and only where the copies under the delivery folder stand proven
 * by length and sha256, read anew now. Where one is not proven, none is removed. The records stay.
 */
export function cleanFilmsStep({ say, folder, deliverFolder, fileSha256 = sha256OfFile }) {
  const films = KEPT_FILMS.map((name) => `${folder}/${name}`).filter((file) => existsSync(rootPath(file)));
  if (films.length === 0) {
    say(`render:local --clean-films: no joined film lies in ${folder}/: nothing is removed`);
    return { step: 'clean-films', removed: [], kept: [], code: 0 };
  }
  const delivered = readRecord(`${folder}/${DELIVER_RECORD}`);
  const rows = films.map((file) => {
    const copy = (delivered?.copies ?? []).find((row) => row.source === file);
    if (!copy) return { file, why: `no copy of it is written in ${folder}/${DELIVER_RECORD}: npm run render:local -- --deliver copies and proves it first` };
    if (typeof copy.to !== 'string' || !copy.to.startsWith(`${deliverFolder}/`) || copy.to.includes('..')) return { file, why: `its copy is written as ${JSON.stringify(copy.to)}, which does not lie under ${deliverFolder}/` };
    if (!existsSync(rootPath(copy.to))) return { file, to: copy.to, why: `its copy is not there: ${copy.to}` };
    const source = { bytes: statSync(rootPath(file)).size, sha256: fileSha256(rootPath(file)) };
    const fault = copyFault({ source, copy: { bytes: statSync(rootPath(copy.to)).size, sha256: fileSha256(rootPath(copy.to)) } });
    return fault ? { file, to: copy.to, why: `its copy at ${copy.to} is not the film: ${fault}` } : { file, to: copy.to, ...source };
  });
  const unproven = rows.filter((row) => row.why);
  if (unproven.length) {
    for (const row of unproven) say(`render:local --clean-films: NOT proven: ${row.file}: ${row.why}`);
    say(`render:local --clean-films: nothing is removed: a kept joined film goes only where the copies under ${deliverFolder}/ stand proven by length and sha256, every one of them. ${films.length} film(s) stay in ${folder}/.`);
    return { step: 'clean-films', removed: [], kept: films, unproven, code: 1 };
  }
  for (const row of rows) {
    unlinkSync(rootPath(row.file));
    say(`render:local --clean-films: removed ${row.file} (${row.bytes} bytes): its copy ${row.to} stands proven by length and sha256 ${row.sha256}`);
  }
  say(`render:local --clean-films: ${rows.length} film(s) removed. Their records stay in ${folder}/, and nothing under ${deliverFolder}/ was touched.`);
  return { step: 'clean-films', removed: rows.map((row) => row.file), kept: [], proven: rows, code: 0 };
}

/** The opening's chunk from its drawn frames to its record, as every chunk goes (tools/lib/film-run.mjs, finishChunk); whether it stands is read as every chunk's is. */
export const finishOpening = ({ settings, chunk }) => finishChunk({ settings, chunk });
export const openingStands = ({ chunk, settings }) => reuse({ chunks: [chunk], ...readStanding([chunk]), second: secondProof(settings), every: settings.proof.everyFrames })[0];
