// The free fixes of kit/12-SOUND.md, 4 and 6, and of addendum 005, rules 30 and 31: turning a quiet
// take up, turning a loud take down, trimming, and joining a loop on this side. Nothing here makes
// a call and nothing here costs a credit.
//
// The file as it was bought is read and never written: the mended sound is a new file among the
// files the world's packs are made from (elevenlabs.sourceRepo.folders.ship). It is kept only if
// it passes the same machine checks, and what was done stands on the take's record.
// Every peak aimed at and every length is read from the config; the caller's own numbers (--from, --to,
// --crossfade) are arguments and go on the record as given.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { checkFile, checkSound } from './checks.mjs';
import { decodeFile, wavBytes } from './wav.mjs';
import { formatShape, rowOfCall } from './plan.mjs';
import { CAUSE_OPEN } from './records.mjs';

export const FIXES = ['up', 'down', 'trim', 'join'];
export { CAUSE_OPEN };
const FIX_MARK = 'free fix';

// A mended file holds 16-bit samples, as the one writer of the bought files writes them.
const STEPS = 2 ** 15;
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const linear = (dbValue) => 10 ** (dbValue / 20);
const round = (x, places = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** places) / 10 ** places : x);
const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);
// The fade of a trim and the crossfade of a join each have a key of their own under elevenlabs.checks
// (one key, one meaning: the lead, Dec 3, 2026). Until a key holds a number, its fix is not made.
export const FADE_KEYS = { trim: 'trimFadeSeconds', join: 'joinCrossfadeSeconds' };
const noKey = (name, what) => `the config holds no number for elevenlabs.checks.${name}: ${what} is made until that key stands (the lead, Dec 3, 2026)`;

const quantise = (v) => Math.max(-STEPS, Math.min(STEPS - 1, Math.round(v * STEPS))) / STEPS;

function peakOf(sound) {
  let peak = 0;
  for (const ch of sound.channels) for (let i = 0; i < ch.length; i += 1) { const a = Math.abs(ch[i]); if (a > peak) peak = a; }
  return peak;
}

// A new sound of the same rate from new channels, its samples on the steps a 16-bit file can hold.
function soundOf(sound, channels) {
  const out = channels.map((ch) => { const q = new Float32Array(ch.length); for (let i = 0; i < ch.length; i += 1) q[i] = quantise(ch[i]); return q; });
  return { sampleRate: sound.sampleRate, channels: out, frames: out[0].length, fullScale: (STEPS - 1) / STEPS };
}

// One gain for the whole take, which puts its highest peak on the largest step at or under `targetDb`.
function gainTo(sound, targetDb) {
  const peak = peakOf(sound);
  const gain = Math.floor(linear(targetDb) * STEPS) / STEPS / peak;
  const out = soundOf(sound, sound.channels.map((ch) => ch.map((v) => v * gain)));
  return { sound: out, gainDb: db(gain), fromDb: db(peak), toDb: db(peakOf(out)) };
}

// Rule 30: a take that fails only because its peak is under elevenlabs.checks.peakMinDb is turned up.
// Rule 31: a turn-up mends a quiet take, not an empty one.
function turnUp(sound, row, config) {
  const c = config.elevenlabs.checks;
  if (!isNumber(c.turnUpToPeakDb) || !isNumber(c.maxTurnUpDb)) return { refusal: 'the config holds no number for elevenlabs.checks.turnUpToPeakDb or maxTurnUpDb' };
  const now = checkSound(sound, row, config);
  if (now.failed.includes('turn-up')) return { refusal: `it needs more turn-up than elevenlabs.checks.maxTurnUpDb (${c.maxTurnUpDb} dB) allows: a turn-up mends a quiet take, not an empty one (addendum 005, rule 31)` };
  if (!now.failed.includes('not silent')) return { refusal: `its peak (${now.measured.peakDb} dB) is not under elevenlabs.checks.peakMinDb (${c.peakMinDb} dB): there is nothing to turn up` };
  if (now.failed.length > 1) return { refusal: `it fails more than its peak (${now.failed.join(', ')}): a take is turned up when it fails only because its peak is under elevenlabs.checks.peakMinDb (addendum 005, rule 30)` };
  const g = gainTo(sound, c.turnUpToPeakDb);
  // Two numbers, and each is rounded once, here where it is written: what the check names (from the
  // peak up to the aim itself) and the gain that was applied (up to the largest step a 16-bit file
  // holds at or under the aim), which is the smaller of the two by less than one such step.
  return { sound: g.sound, row, did: `turned up by ${round(g.gainDb)} dB, one gain for the whole take: sample peak ${round(g.fromDb)} dB before, ${round(g.toDb)} dB after (the aim is \`elevenlabs.checks.turnUpToPeakDb\`, ${c.turnUpToPeakDb} dB; addendum 005, rule 30). The check names ${round(now.exact.turnUpDb)} dB, from the peak up to the aim itself; the gain applied puts the peak on the largest step a 16-bit file holds at or under the aim, so it is the smaller by ${round(now.exact.turnUpDb - g.gainDb, 4)} dB`, gainDb: g.gainDb, needDb: now.exact.turnUpDb };
}

// kit/12-SOUND.md, 6: a take that is not clipped and peaks over mix.truePeakMaxDb is turned down.
function turnDown(sound, row, config) {
  const c = config.elevenlabs.checks;
  if (!isNumber(c.turnDownToPeakDb)) return { refusal: 'the config holds no number for elevenlabs.checks.turnDownToPeakDb' };
  const now = checkSound(sound, row, config);
  if (now.failed.includes('no clipping')) return { refusal: 'it is clipped: turning it down does not mend a clipped take' };
  if (!now.turnDown) return { refusal: `its peak (${now.measured.peakDb} dB) is not over mix.truePeakMaxDb (${config.mix.truePeakMaxDb} dB): there is nothing to turn down` };
  const g = gainTo(sound, c.turnDownToPeakDb);
  return { sound: g.sound, row, did: `turned down by ${round(-g.gainDb)} dB, one gain for the whole take: sample peak ${round(g.fromDb)} dB before, ${round(g.toDb)} dB after (the aim is \`elevenlabs.checks.turnDownToPeakDb\`, ${c.turnDownToPeakDb} dB; \`kit/12-SOUND.md\`, 6)`, gainDb: g.gainDb };
}

// The count of samples before the first sounding slice, by the kit's own reading of silence.
function headSilence(sound, config) {
  const c = config.elevenlabs.checks;
  const w = Math.max(1, Math.round(c.levelWindowSeconds * sound.sampleRate));
  const floor = peakOf(sound) / linear(c.silenceBelowPeakDb);
  for (let at = 0; at < sound.frames; at += w) {
    for (const ch of sound.channels) for (let i = at; i < Math.min(sound.frames, at + w); i += 1) if (Math.abs(ch[i]) >= floor) return at;
  }
  return sound.frames;
}

// Trimming. With --from or --to the caller names the cut, in seconds of the take. With neither, the
// one failure a trim mends is mended: a take longer than asked by more than the tolerance is cut to
// the asked length, silence at its head first and the rest from its end.
function trim(sound, row, config, options) {
  const c = config.elevenlabs.checks;
  if (!isNumber(c[FADE_KEYS.trim]) || c[FADE_KEYS.trim] <= 0) return { refusal: noKey(FADE_KEYS.trim, 'no trim') };
  const rate = sound.sampleRate;
  const named = options.from !== undefined || options.to !== undefined;
  let from = 0;
  let to = sound.frames;
  let how;
  if (named) {
    const f = options.from === undefined ? 0 : Number(options.from);
    const t = options.to === undefined ? sound.frames / rate : Number(options.to);
    if (!isNumber(f) || !isNumber(t)) return { refusal: '--from and --to take seconds as numbers' };
    from = Math.round(f * rate);
    to = Math.round(t * rate);
    if (from < 0 || to > sound.frames || from >= to) return { refusal: `the cut from ${f} s to ${t} s does not lie inside the take, which is ${round(sound.frames / rate, 3)} s long` };
    if (from === 0 && to === sound.frames) return { refusal: 'the cut named is the whole take: nothing is trimmed' };
    how = `as the caller named it, from ${round(from / rate, 3)} s to ${round(to / rate, 3)} s of the take`;
  } else {
    if (!isNumber(row.seconds)) return { refusal: 'no length was asked for in this call, so a trim needs --from or --to' };
    const asked = Math.round(row.seconds * rate);
    if (sound.frames <= asked * (1 + c.lengthToleranceFraction)) return { refusal: `its length (${round(sound.frames / rate, 3)} s) is not over the ${row.seconds} s asked by more than elevenlabs.checks.lengthToleranceFraction: a trim mends a take that is too long; any other cut needs --from or --to` };
    const excess = sound.frames - asked;
    from = Math.min(excess, headSilence(sound, config));
    to = sound.frames - (excess - from);
    how = `to the ${row.seconds} s asked: ${round(from / rate, 3)} s of silence cut from its head and ${round((sound.frames - to) / rate, 3)} s from its end`;
  }
  const channels = sound.channels.map((ch) => Float32Array.from(ch.subarray(from, to)));
  // A cut end of a one-shot is faded over elevenlabs.checks.trimFadeSeconds, so the cut makes no
  // click. A loop is not faded: its ends are proven by the loop checks and mended by the join.
  let fade = 'no fade, for a loop\'s ends are checked as a join';
  if (row.type !== 'loop' || row.clip) {
    const w = Math.max(1, Math.min(Math.floor((to - from) / 2), Math.round(c[FADE_KEYS.trim] * rate)));
    for (const ch of channels) {
      for (let i = 0; i < w; i += 1) {
        if (from > 0) ch[i] *= i / w;
        if (to < sound.frames) ch[ch.length - 1 - i] *= i / w;
      }
    }
    fade = `each cut end faded over ${c[FADE_KEYS.trim]} s (\`elevenlabs.checks.${FADE_KEYS.trim}\`), so the cut makes no click`;
  }
  return { sound: soundOf(sound, channels), row, did: `trimmed ${how}; ${round(sound.frames / rate, 3)} s before, ${round((to - from) / rate, 3)} s after; ${fade}` };
}

// `a` runs into `b`: the last `x` samples of `a` fade out while the first `x` of `b` fade in, at
// equal power, so two unlike stretches keep their loudness through the seam.
function crossfade(a, b, x) {
  const out = new Float32Array(a.length + b.length - x);
  out.set(a.subarray(0, a.length - x), 0);
  for (let i = 0; i < x; i += 1) {
    const angle = (i / x) * (Math.PI / 2);
    out[a.length - x + i] = a[a.length - x + i] * Math.cos(angle) + b[i] * Math.sin(angle);
  }
  out.set(b.subarray(x), a.length);
  return out;
}

// Joining a loop on this side (kit/12-SOUND.md, 4). The end of the take is faded into its start, so
// the last sample runs on into the first. With a second take the two are first joined into one bed.
function join(sound, row, config, options) {
  const c = config.elevenlabs.checks;
  if (row.clip) return { refusal: 'a join is the fix of a loop file, and a clip of the bracket test is none: it is kept as it comes (addendum 005, rule 33)' };
  if (row.type !== 'loop') return { refusal: 'a join is the fix of a loop, and this row is a one-shot' };
  if (!isNumber(c[FADE_KEYS.join]) || c[FADE_KEYS.join] <= 0) return { refusal: noKey(FADE_KEYS.join, 'no join') };
  const seconds = options.crossfade === undefined ? c[FADE_KEYS.join] : Number(options.crossfade);
  if (!isNumber(seconds) || seconds <= 0) return { refusal: '--crossfade takes seconds as a number over 0' };
  const x = Math.round(seconds * sound.sampleRate);
  const other = options.withSound;
  let channels = sound.channels;
  let words = '';
  let outRow = row;
  if (other) {
    if (other.sampleRate !== sound.sampleRate || other.channels.length !== sound.channels.length) return { refusal: 'the two takes differ in rate or in channels: they are not joined' };
    if (x < 1 || 2 * x >= sound.frames || 2 * x >= other.frames) return { refusal: `a crossfade of ${seconds} s is too long for these takes` };
    channels = sound.channels.map((ch, i) => crossfade(ch, other.channels[i], x));
    words = `the take ${options.withTake} joined to its end as one bed, and `;
    outRow = { ...row, seconds: isNumber(row.seconds) && isNumber(options.withRow?.seconds) ? row.seconds + options.withRow.seconds : null };
  }
  const frames = channels[0].length;
  if (x < 1 || 2 * x >= frames) return { refusal: `a crossfade of ${seconds} s is too long for this take` };
  // The loop starts with its old end fading into its old start, and ends where that fade began.
  const looped = channels.map((ch) => crossfade(ch.subarray(frames - x), ch.subarray(0, frames - x), x));
  const source = options.crossfade === undefined ? `\`elevenlabs.checks.${FADE_KEYS.join}\`` : 'the caller\'s --crossfade';
  return { sound: soundOf(sound, looped), row: outRow, did: `joined as a loop on this side: ${words}the last ${seconds} s faded into the first at equal power (${source}); ${round((other ? sound.frames + other.frames : sound.frames) / sound.sampleRate, 3)} s before, ${round(looped[0].length / sound.sampleRate, 3)} s after` };
}

// Applies the named fixes in their order to decoded sound. Returns { refusal } or { sound, row, done }.
export function mendSound({ sound, row, steps, options = {}, config }) {
  if (!Array.isArray(steps) || steps.length === 0) return { refusal: `no fix was named: the fixes are ${FIXES.join(', ')}` };
  const strangers = steps.filter((s) => !FIXES.includes(s));
  if (strangers.length) return { refusal: `no fix is named "${strangers.join(', ')}": the fixes are ${FIXES.join(', ')}` };
  let now = { sound, row };
  const done = [];
  for (const step of steps) {
    const next = step === 'up' ? turnUp(now.sound, now.row, config)
      : step === 'down' ? turnDown(now.sound, now.row, config)
        : step === 'trim' ? trim(now.sound, now.row, config, options)
          : join(now.sound, now.row, config, options);
    if (next.refusal) return { refusal: `${step}: ${next.refusal}` };
    now = next;
    done.push(next.did);
  }
  return { sound: now.sound, row: now.row, done };
}

// Addendum 005, rule 49: in the videos and in the audio file of the sound test each take plays with
// one gain, the same for the whole take, that puts its highest peak at elevenlabs.soundTest.reviewPeakDb.
// That gain is a number for the tool that makes them, for listening alone. It is no fix: nothing is
// written for it, and no file under the private sound repo's sfx folders changes.
export function listeningGain(sound, config) {
  const aim = config.elevenlabs.soundTest.reviewPeakDb;
  if (!isNumber(aim)) return { refusal: 'the config holds no number for elevenlabs.soundTest.reviewPeakDb' };
  const peak = peakOf(sound);
  if (!(peak > 0)) return { refusal: 'the take is silent: no gain puts its peak anywhere' };
  return { gainDb: aim - db(peak), peakDb: db(peak), aimDb: aim };
}

// The 16-bit samples of a mended sound, the channels side by side.
export function pcmOf(sound) {
  const count = sound.channels.length;
  const out = Buffer.alloc(sound.frames * count * 2);
  for (let i = 0; i < sound.frames; i += 1) {
    for (let c = 0; c < count; c += 1) out.writeInt16LE(Math.max(-STEPS, Math.min(STEPS - 1, Math.round(sound.channels[c][i] * STEPS))), (i * count + c) * 2);
  }
  return out;
}

// The row a take is checked against, { id, type, seconds }, from the plans of the three tests and of
// the test list, and for any other file of the sound list from its own row.
export function rowOfTake(take, calls, cues) {
  const call = calls.find((c) => c.take === take);
  if (call) return { id: call.id, ...rowOfCall(call) };
  const m = /^([^./]+)\.(\d+)$/.exec(String(take));
  const cue = m && cues.cues.find((c) => c.id === m[1]);
  if (cue && Number(m[2]) >= 1 && Number(m[2]) <= cue.files) return { id: cue.id, type: cue.type, seconds: cue.seconds };
  return null;
}

// Where a take lies as it was bought: its name with the ending of one of elevenlabs.soundFormats.
export function sourceOf(dir, take, config) {
  const endings = [...new Set(config.elevenlabs.soundFormats.map((f) => (formatShape(f).codec === 'pcm' ? 'wav' : formatShape(f).codec)))];
  for (const e of endings) if (existsSync(`${dir}/${take}.${e}`)) return `${dir}/${take}.${e}`;
  return null;
}

// The part of a record that is the take as it was bought: from its heading to the next heading.
export function takePart(text, take) {
  const head = `\n### ${take}, `;
  let at = -1;
  for (let i = text.indexOf(head); i >= 0; i = text.indexOf(head, i + 1)) {
    if (!text.startsWith(`${head}${FIX_MARK}`, i)) at = i;
  }
  if (at < 0) return null;
  const next = text.indexOf('\n### ', at + 1);
  return { start: at + 1, end: next < 0 ? text.length : next + 1 };
}

// The record with the take's own "Free fix" line saying what was done, and the fix's part at its end.
export function recordWithFix(text, take, summary, section) {
  const part = takePart(text, take);
  if (!part) throw new Error(`the record holds no take ${take}`);
  const lines = text.slice(part.start, part.end).split('\n');
  const at = lines.findIndex((l) => l.startsWith('- Free fix:'));
  const line = `- Free fix: ${summary}`;
  if (at >= 0) lines[at] = line; else lines.splice(lines.length - (lines[lines.length - 1] === '' ? 1 : 0), 0, line);
  const out = `${text.slice(0, part.start)}${lines.join('\n')}${text.slice(part.end)}`;
  return `${out.endsWith('\n') ? out : `${out}\n`}${out.endsWith('\n\n') ? '' : '\n'}${section}`;
}

const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

// What a free fix adds to a take's record.
export function fixSection({ take, time, steps, done, sourcePath, sourceBytes, sourceSha, shipPath, shipBytes, before, after, kept, tried }) {
  const checksOf = (c) => c.results.map((r) => `  - ${r.check}: ${r.pass === null ? 'NOT CHECKED' : r.pass ? 'pass' : 'FAIL'}. MEASURED: ${r.measured}.`);
  const measured = (c) => `length ${c.measured.seconds ?? 'none'} s, ${c.measured.channels ?? '?'} channel(s) at ${c.measured.sampleRate ?? '?'} Hz; sample peak ${c.measured.peakDb ?? 'none'} dB; loudness (measured on its samples, RMS) ${c.measured.loudnessRmsDb ?? 'none'} dB`;
  const lines = [
    `### ${take}, ${FIX_MARK}, ${time}`,
    '',
    `- What it is: a fix made on this side at no cost (\`kit/12-SOUND.md\`, 4 and 6; addendum 005, rules 30 and 31). No call was made and nothing was charged; the ledger gets no row.${tried ? ' This was a trial: nothing was written.' : ''}`,
    `- The fixes, in the order they were made (\`${steps.join(', ')}\`):`,
    ...done.map((d) => `  - ${d}.`),
    `- The file as it was bought: \`${sourcePath}\` in the private sound repo, ${sourceBytes} bytes, SHA-256 \`${sourceSha}\`. It was read and not written: its bytes are the same after the fix as before.`,
    `- MEASURED on the file as bought: ${measured(before)}. Checks it failed: ${before.failed.join(', ') || 'none'}.`,
    kept
      ? `- The mended file: \`${shipPath}\` in the private sound repo; a header written here for ${after.measured.channels} channel(s) at ${after.measured.sampleRate} Hz, 16 bits; ${shipBytes} bytes. It is not in this repo.`
      : '- The mended file: NOT KEPT. It failed the checks below, so no mended file was written among the files the packs are made from, and the take stands as it was bought.',
    `- MEASURED on the mended sound: ${measured(after)}.`,
    '- The same machine checks on the mended sound (`kit/12-SOUND.md`, 6):',
    ...checksOf(after),
    `- Result: ${kept ? 'all passed; the mended file is kept' : `FAILED (${after.failed.join(', ')}); the fix did not mend the take`}.`,
  ];
  if (after.turnDown) lines.push('- Still due: its peak is over `mix.truePeakMaxDb` and it is not clipped, so it is turned down at no cost before it is kept for the world.');
  lines.push('- Listening status: UNKNOWN.', '');
  return lines.join('\n');
}

// One run of the free fixes on one kept take. `paths` are whole paths: the file as bought, the
// mended file to write, the take's record, and the root of the private sound repo (for the words on
// the record). With `write` false it is a trial: nothing is written anywhere.
// Returns { ok: false, refusal } or { ok: true, kept, before, after, done, shipPath, section }.
export function runFix({ take, steps, options = {}, row, config, paths, time, write = true }) {
  if (!row) return { ok: false, refusal: `no take is named ${take} in the plans or in the sound list` };
  if (!paths.source || !existsSync(paths.source)) return { ok: false, refusal: `no file as bought stands for ${take}: only a kept take is mended` };
  if (!existsSync(paths.record)) return { ok: false, refusal: `the take ${take} has no record: only a kept take is mended` };
  const record = readFileSync(paths.record, 'utf8');
  const part = takePart(record, take);
  if (!part) return { ok: false, refusal: `the record holds no take ${take}: only a kept take is mended` };
  // Addendum 005, rule 39: the cause of a failed check stands on the record before anything else is done.
  if (record.slice(part.start, part.end).includes(CAUSE_OPEN)) return { ok: false, refusal: `the take ${take} failed a machine check and its record does not name the cause yet: the cause is looked into and written first (addendum 005, rule 39)` };

  const shaBefore = sha(paths.source);
  const sourceBytes = readFileSync(paths.source).length;
  const sound = decodeFile(paths.source);
  const before = checkSound(sound, row, config);
  const fixOptions = { ...options };
  if (options.withTake) {
    if (!paths.withSource || !existsSync(paths.withSource)) return { ok: false, refusal: `no file as bought stands for ${options.withTake}` };
    fixOptions.withSound = decodeFile(paths.withSource);
  }
  const mended = mendSound({ sound, row, steps, options: fixOptions, config });
  if (mended.refusal) return { ok: false, refusal: mended.refusal };

  const bytes = wavBytes(pcmOf(mended.sound), { channels: mended.sound.channels.length, sampleRate: mended.sound.sampleRate });
  let after;
  let kept;
  if (write) {
    // Written beside its place first and checked as a file; it takes its place only if it passes.
    const trial = `${paths.ship}.trial.wav`;
    mkdirSync(dirname(trial), { recursive: true });
    writeFileSync(trial, bytes);
    after = checkFile(trial, mended.row, config);
    kept = after.passed;
    if (kept) renameSync(trial, paths.ship); else rmSync(trial);
  } else {
    after = checkSound(mended.sound, mended.row, config);
    kept = after.passed;
  }
  if (sha(paths.source) !== shaBefore) throw new Error(`the file as bought changed during the fix of ${take}: that is a fault of this tool`);

  const rel = (p) => (paths.privateRoot && p.startsWith(`${paths.privateRoot}/`) ? p.slice(paths.privateRoot.length + 1) : p);
  const section = fixSection({
    take, time, steps, done: mended.done, sourcePath: rel(paths.source), sourceBytes, sourceSha: shaBefore,
    shipPath: rel(paths.ship), shipBytes: bytes.length, before, after, kept, tried: !write,
  });
  if (write) {
    const heading = section.split('\n')[0].replace(/^### /, '');
    const summary = kept
      ? `${steps.join(', ')}, made ${time}; the mended file passed the same checks and is kept. See "${heading}" below.`
      : `${steps.join(', ')}, tried ${time}; the mended sound failed (${after.failed.join(', ')}) and is not kept. See "${heading}" below.`;
    writeFileSync(paths.record, recordWithFix(record, take, summary, section));
  }
  return { ok: true, kept, before, after, done: mended.done, shipPath: paths.ship, section };
}
