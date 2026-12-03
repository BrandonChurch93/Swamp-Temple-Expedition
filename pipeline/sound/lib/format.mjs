// The format the world loads, chosen by measurement (kit/12-SOUND.md, 4, "The format the world
// loads"): the browser the world runs in decodes it, a test loop made at no cost still joins
// after decoding, and the packs fit budgets.site. Nothing here is bought and nothing is generated
// by a service: the test sounds are made by sums, with a fixed seed.
//
// The test pack is three sounds end to end in one file, with the lengths of the model test's
// sounds (elevenlabs.modelTest.sounds): its loop between its two shots, so the loop is proven
// where a pack is hardest on it, with another sound on each side and no gap. The loop is then
// proven on what the world plays: its slice of the decoded pack, cut by the pack's index.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { cueOf, formatShape, FACTS } from './plan.mjs';
import { wavBytes } from './wav.mjs';
import { checkSound } from './checks.mjs';

// The formats that are measured. The rates of the lossy ones are this measurement's own choices.
export const CANDIDATES = Object.freeze([
  { id: 'wav', name: 'WAV, 16-bit samples', file: 'wav', lossless: true, args: ['-c:a', 'pcm_s16le'] },
  { id: 'flac', name: 'FLAC', file: 'flac', lossless: true, args: ['-c:a', 'flac', '-compression_level', '8'] },
  { id: 'opus-webm', name: 'Opus in WebM, 128 kbit/s', file: 'webm', lossless: false, args: ['-c:a', 'libopus', '-b:a', '128k'] },
  { id: 'opus-ogg', name: 'Opus in Ogg, 128 kbit/s', file: 'opus', lossless: false, args: ['-c:a', 'libopus', '-b:a', '128k'] },
  { id: 'vorbis-ogg', name: 'Vorbis in Ogg, quality 6', file: 'ogg', lossless: false, args: ['-c:a', 'libvorbis', '-q:a', '6'] },
  { id: 'mp3', name: 'MP3, 192 kbit/s', file: 'mp3', lossless: false, args: ['-c:a', 'libmp3lame', '-b:a', '192k'] },
  { id: 'aac-mp4', name: 'AAC in MP4, 160 kbit/s', file: 'm4a', lossless: false, args: ['-c:a', 'aac', '-b:a', '160k'] },
]);

// A small seeded source of numbers, so the test sounds are the same on every machine.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A bed that joins end to start by the way it is made: every part of it turns a whole count of
// times in its length. Low parts are louder than high ones, as in a bed of water and insects,
// so a join that is off by even a few samples shows as a step.
function loopSound(frames, sampleRate, random, parts = 140) {
  const out = new Float32Array(frames);
  const seconds = frames / sampleRate;
  for (let p = 0; p < parts; p += 1) {
    const hz = 40 * (9000 / 40) ** random();
    const turns = Math.max(1, Math.round(hz * seconds));
    const amp = 1 / Math.sqrt(turns);
    const phase = random() * 2 * Math.PI;
    const step = 2 * Math.PI * turns / frames;
    for (let i = 0; i < frames; i += 1) out[i] += amp * Math.sin(step * i + phase);
  }
  let peak = 0;
  for (let i = 0; i < frames; i += 1) peak = Math.max(peak, Math.abs(out[i]));
  for (let i = 0; i < frames; i += 1) out[i] *= 0.5 / peak;
  return out;
}

// A shot: a burst of noise that starts hard and dies away to nothing before its end.
function shotSound(frames, sampleRate, random) {
  const out = new Float32Array(frames);
  let low = 0;
  for (let i = 0; i < frames; i += 1) {
    const t = i / frames;
    low += 0.2 * ((random() * 2 - 1) - low);
    out[i] = 0.6 * low * 3 * Math.exp(-6 * t) * Math.min(1, (frames - 1 - i) / (0.02 * sampleRate));
  }
  return out;
}

function toPcm(channels) {
  const frames = channels[0].length;
  const out = Buffer.alloc(frames * channels.length * 2);
  for (let i = 0; i < frames; i += 1) {
    for (let c = 0; c < channels.length; c += 1) {
      out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(channels[c][i] * 32767))), (i * channels.length + c) * 2);
    }
  }
  return out;
}

// The test pack and its index: [{ id, type, start, length }] in frames.
export function testPack(config, cues) {
  const { sampleRate } = formatShape(config.elevenlabs.soundFormats[0]);
  const count = FACTS.channels.sound;
  const sounds = config.elevenlabs.modelTest.sounds.map((s) => ({ id: s.cue, seconds: s.seconds, type: cueOf(cues, s.cue).type }));
  const loop = sounds.find((s) => s.type === 'loop');
  const shots = sounds.filter((s) => s.type !== 'loop');
  if (!loop || shots.length < 2) throw new Error('the model test does not hold one loop and two shots to build the test pack from');
  const order = [shots[0], loop, ...shots.slice(1)];
  const random = seeded(20261203);
  const index = [];
  let at = 0;
  const parts = order.map((s) => {
    const frames = Math.round(s.seconds * sampleRate);
    index.push({ id: s.id, type: s.type, start: at, length: frames, seconds: s.seconds });
    at += frames;
    return Array.from({ length: count }, () => (s.type === 'loop' ? loopSound(frames, sampleRate, random) : shotSound(frames, sampleRate, random)));
  });
  const channels = Array.from({ length: count }, (_, c) => {
    const all = new Float32Array(at);
    parts.forEach((p, i) => all.set(p[c], index[i].start));
    return all;
  });
  // What 16 bits keep of it: the source every format is made from and measured against.
  const pcm = toPcm(channels);
  const kept = channels.map((ch, c) => Float32Array.from(ch, (_, i) => pcm.readInt16LE((i * count + c) * 2) / 32768));
  return { sampleRate, channels: kept, frames: at, index, wav: wavBytes(pcm, { channels: count, sampleRate }) };
}

const sliceOf = (sound, entry, shift = 0) => {
  const channels = sound.channels.map((ch) => ch.subarray(entry.start + shift, entry.start + shift + entry.length));
  return { sampleRate: sound.sampleRate, channels, frames: channels[0].length, fullScale: 1 };
};

// How many frames the decoded pack is shifted against the source, found on the loop's first part.
export function shiftOf(source, decoded, entry, reach = 6000) {
  const a = source.channels[0];
  const b = decoded.channels[0];
  const n = Math.min(8192, entry.length);
  let best = { shift: 0, score: -Infinity };
  for (let s = -reach; s <= reach; s += 1) {
    const from = entry.start + s;
    if (from < 0 || from + n > b.length) continue;
    let dot = 0;
    for (let i = 0; i < n; i += 64) dot += a[entry.start + i] * b[from + i];
    if (dot > best.score) best = { shift: s, score: dot };
  }
  // The coarse search steps over samples; settle it on every sample near the best.
  let fine = { shift: best.shift, score: -Infinity };
  for (let s = best.shift - 2; s <= best.shift + 2; s += 1) {
    const from = entry.start + s;
    if (from < 0 || from + n > b.length) continue;
    let dot = 0;
    for (let i = 0; i < n; i += 1) dot += a[entry.start + i] * b[from + i];
    if (dot > fine.score) fine = { shift: s, score: dot };
  }
  return fine.shift;
}

// The largest difference between the source and the decoded slice, in dB under full scale.
function differenceDb(source, decoded, entry) {
  let worst = 0;
  for (let c = 0; c < source.channels.length; c += 1) {
    const a = source.channels[c];
    const b = decoded.channels[c] ?? decoded.channels[0];
    for (let i = 0; i < entry.length; i += 1) {
      if (entry.start + i >= b.length) { worst = 1; break; }
      worst = Math.max(worst, Math.abs(a[entry.start + i] - b[entry.start + i]));
    }
  }
  return worst > 0 ? Math.round(200 * Math.log10(worst)) / 10 : -Infinity;
}

// Decodes a file in the browser the world runs in, by the call the world itself would use.
async function decodeInBrowser(page, bytes, sampleRate, count) {
  return page.evaluate(async ({ b64, rate, n }) => {
    const raw = atob(b64);
    const data = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) data[i] = raw.charCodeAt(i);
    const ctx = new OfflineAudioContext(n, 1, rate);
    let buffer;
    try {
      buffer = await ctx.decodeAudioData(data.buffer);
    } catch (e) {
      return { error: String(e && e.message ? e.message : e) };
    }
    const pack = (f32) => {
      const u8 = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength);
      let s = '';
      for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      return btoa(s);
    };
    return { sampleRate: buffer.sampleRate, frames: buffer.length, channels: Array.from({ length: buffer.numberOfChannels }, (_, c) => pack(buffer.getChannelData(c))) };
  }, { b64: bytes.toString('base64'), rate: sampleRate, n: count });
}

// Measures every candidate. `launch` starts the browser (tools/lib/browser.mjs, the one place that does).
export async function measureFormats({ config, cues, workDir, launch }) {
  mkdirSync(workDir, { recursive: true });
  const pack = testPack(config, cues);
  const source = { sampleRate: pack.sampleRate, channels: pack.channels, frames: pack.frames, fullScale: 1 };
  const loop = pack.index.find((e) => e.type === 'loop');
  const sourcePath = join(workDir, 'test-pack-source.wav');
  writeFileSync(sourcePath, pack.wav);
  const sourceLoop = checkSound(sliceOf(source, loop), { type: 'loop', seconds: loop.seconds }, config);
  const packSeconds = pack.frames / pack.sampleRate;

  const { browser, build, kind } = await launch();
  const page = await (await browser.newContext()).newPage();
  const agent = await page.evaluate(() => navigator.userAgent);
  const results = [];
  try {
    for (const cand of CANDIDATES) {
      const path = join(workDir, `test-pack.${cand.file}`);
      const enc = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', sourcePath, ...cand.args, path], { encoding: 'utf8' });
      if (enc.status !== 0) { results.push({ ...cand, made: false, why: String(enc.stderr).trim().split('\n').pop() }); continue; }
      const bytes = statSync(path).size;
      const res = await decodeInBrowser(page, readFileSync(path), pack.sampleRate, pack.channels.length);
      const base = { ...cand, made: true, bytes, bytesPerSecond: bytes / packSeconds };
      if (res.error) { results.push({ ...base, decodes: false, why: res.error }); continue; }
      const decoded = {
        sampleRate: res.sampleRate, frames: res.frames, fullScale: 1,
        channels: res.channels.map((b64) => { const b = Buffer.from(b64, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); }),
      };
      const shift = shiftOf(source, decoded, loop);
      const slice = sliceOf(decoded, loop);
      const checks = slice.frames === loop.length ? checkSound(slice, { type: 'loop', seconds: loop.seconds }, config) : null;
      const find = (name) => checks?.results.find((r) => r.check === name);
      results.push({
        ...base, decodes: true, decodedChannels: decoded.channels.length, decodedRate: decoded.sampleRate,
        extraFrames: decoded.frames - pack.frames, shift,
        differenceDb: differenceDb(source, decoded, loop),
        join: find('loop join') ?? { pass: false, measured: 'the slice is not whole in the decoded pack' },
        ends: find('loop ends loudness') ?? { pass: false, measured: 'the slice is not whole in the decoded pack' },
      });
    }
  } finally {
    await browser.close();
  }
  return { pack: { seconds: packSeconds, sampleRate: pack.sampleRate, channels: pack.channels.length, index: pack.index }, sourceLoop, browser: { build, kind, agent }, results };
}

// What the whole sound list would weigh in a format, against budgets.site.
export function sizesOf(result, cues, config) {
  const site = config.budgets.site;
  const mb = (bytes) => bytes / (1024 * 1024);
  const all = cues.cues.reduce((t, c) => t + c.seconds * c.files, 0);
  const longest = Math.max(...cues.cues.map((c) => c.seconds));
  const shortest = Math.min(...cues.cues.map((c) => c.seconds));
  const totalMb = mb(all * result.bytesPerSecond);
  // No pack holds one sound alone: the largest pack must hold the longest sound and one more.
  const pairMb = mb((longest + shortest) * result.bytesPerSecond);
  const packs = Math.ceil(totalMb / site.largestFileMb);
  return {
    seconds: all, totalMb, pairMb, packsAtLeast: Math.max(1, packs), secondsInOnePack: site.largestFileMb * 1024 * 1024 / result.bytesPerSecond,
    fitsTotal: totalMb <= site.totalMb, fitsLargest: pairMb <= site.largestFileMb, underFirstLoad: totalMb <= site.firstLoadMb,
  };
}

// The pick, as this build reads the kit: of the formats the browser decodes with the loop still
// joining, at its own place and its own length, that fit the budgets, one that gives the samples
// back as they went in comes before one that does not (quality is not trimmed where the budget
// does not ask for it), and among those the one that weighs least.
export function passes(r, cues, config) {
  if (!(r.made && r.decodes)) return false;
  const size = sizesOf(r, cues, config);
  return r.shift === 0 && r.extraFrames === 0 && r.join.pass && r.ends.pass && size.fitsTotal && size.fitsLargest;
}

export function pickFormat(measured, cues, config) {
  const good = measured.results.filter((r) => passes(r, cues, config));
  good.sort((a, b) => (Number(b.lossless) - Number(a.lossless)) || (a.bytesPerSecond - b.bytesPerSecond));
  return good[0] ?? null;
}

const one = (x, places = 1) => (Number.isFinite(x) ? (Math.round(x * 10 ** places) / 10 ** places).toFixed(places) : String(x));

// The record of the measurement, as text for audio/records/FORMAT.md.
export function formatRecord({ measured, cues, config, time }) {
  const site = config.budgets.site;
  const pick = pickFormat(measured, cues, config);
  const loop = measured.pack.index.find((e) => e.type === 'loop');
  const lines = [
    '# The format the world loads',
    '',
    `Measured ${time}, at no cost, by \`npm run sound -- --format\` (\`kit/12-SOUND.md\`, 4, "The format the world loads"). No call to a service was made and no bought sound was used: the test sounds are made by sums, with a fixed seed, and are kept nowhere in this repo.`,
    '',
    '## What was measured',
    '',
    `- The test pack: ${measured.pack.index.length} sounds end to end in one file with no gap, ${one(measured.pack.seconds, 1)} s, ${measured.pack.channels} channels at ${measured.pack.sampleRate} Hz, with the lengths of the sounds of \`elevenlabs.modelTest.sounds\`: ${measured.pack.index.map((e) => `${e.type} ${e.seconds} s`).join(', ')}. The loop stands between the two shots, so it has another sound on each side.`,
    `- The loop joins end to start by the way it is made. MEASURED on the source, before any format: loop join ${measured.sourceLoop.results.find((r) => r.check === 'loop join').pass ? 'pass' : 'FAIL'} (${measured.sourceLoop.results.find((r) => r.check === 'loop join').measured}); loop ends loudness ${measured.sourceLoop.results.find((r) => r.check === 'loop ends loudness').pass ? 'pass' : 'FAIL'} (${measured.sourceLoop.results.find((r) => r.check === 'loop ends loudness').measured}).`,
    `- The browser: the workspace's own Chromium (build ${measured.browser.build}, ${measured.browser.kind}), started by \`tools/lib/browser.mjs\`. It reads: \`${measured.browser.agent}\`. Each file is decoded by \`decodeAudioData\`, the call a world in a browser decodes sound with, at ${measured.pack.sampleRate} Hz.`,
    `- The loop is then proven on what the world plays: its slice of the decoded pack, frames ${loop.start} to ${loop.start + loop.length}, cut by the pack's index, with the loop checks of \`elevenlabs.checks\` (\`kit/12-SOUND.md\`, 6).`,
    '- "Shift" is how many samples the decoded pack stands off the source, found by laying one over the other; "extra" is how many samples the decoded pack is longer than the source. A format with a shift or with extra samples would play each slice from the wrong place unless the index were mended for it.',
    '- "Difference" is the largest difference between the source and the decoded slice of the loop, in dB under full scale. It is a number, not a claim about how anything sounds: nobody in the build can hear.',
    `- The sizes: every file of every row of \`${config.elevenlabs.list.file}\` (${cues.cues.reduce((t, c) => t + c.files, 0)} files, ${one(cues.cues.reduce((t, c) => t + c.seconds * c.files, 0), 1)} s) at the bytes a second the test pack came to, in ${measured.pack.channels} channels. That is an upper count: a sound placed in the world is loaded as one channel (STATED, \`kit/12-SOUND.md\`, 4), and the test sounds are noise, which the formats that lose nothing pack worst.`,
    '',
    '## MEASURED',
    '',
    '| Format | Decodes | Shift | Extra | Loop join on the decoded slice | Loop ends loudness | Difference | Bytes a second | Whole list | Longest sound and one more | Passes |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const r of measured.results) {
    if (!r.made) { lines.push(`| ${r.name} | not made: ${r.why} | | | | | | | | | no |`); continue; }
    const size = sizesOf(r, cues, config);
    const sizeCells = `${Math.round(r.bytesPerSecond)} | ${one(size.totalMb)} MB of ${site.totalMb} | ${one(size.pairMb, 2)} MB of ${site.largestFileMb} |`;
    if (!r.decodes) { lines.push(`| ${r.name} | NO: ${String(r.why).replace(/\|/g, '/')} | | | | | | ${sizeCells} no |`); continue; }
    lines.push(`| ${r.name} | yes, ${r.decodedChannels} channels at ${r.decodedRate} Hz | ${r.shift} | ${r.extraFrames} | ${r.join.pass ? 'pass' : 'FAIL'}: ${r.join.measured} | ${r.ends.pass ? 'pass' : 'FAIL'}: ${r.ends.measured} | ${one(r.differenceDb)} dB | ${sizeCells} ${passes(r, cues, config) ? 'yes' : 'no'} |`);
  }
  lines.push('', '## The choice', '');
  if (!pick) {
    lines.push('No format passed every measurement. None is chosen: this is an open point for the lead.');
  } else {
    const size = sizesOf(pick, cues, config);
    const others = measured.results.filter((r) => r !== pick && passes(r, cues, config));
    lines.push(
      `- The format the world loads: **${pick.name}** (files ending \`.${pick.file}\`).`,
      `- Why, by the numbers above: the browser decodes it; the test loop still joins on its slice of the decoded pack; the decoded pack has no shift and no extra samples, so the index cuts each sound at its own place; the whole list in it is ${one(size.totalMb)} MB at most, under \`budgets.site.totalMb\` (${site.totalMb}); and a pack of the longest sound and one more is ${one(size.pairMb, 2)} MB, under \`budgets.site.largestFileMb\` (${site.largestFileMb}), so no pack need hold one sound alone.`,
      `- The rule of the pick, which is this build's reading and can be overruled: of the formats that pass, one that gives the samples back as they went in comes before one that does not, and among those the lightest. ${pick.lossless ? `This format loses nothing: MEASURED, the largest difference between the source and the decoded slice is ${one(pick.differenceDb)} dB, under one step of a 16-bit sample (${one(20 * Math.log10(1 / 32768))} dB).` : 'No format that loses nothing passed, so the lightest that passed is taken.'}`,
      `- What it asks of the packs: at most ${one(size.secondsInOnePack, 1)} s of sound in ${measured.pack.channels} channels fit one pack of ${site.largestFileMb} MB, so the list needs ${size.packsAtLeast} packs or more at this upper count. The whole list is ${size.underFirstLoad ? 'under' : 'over'} \`budgets.site.firstLoadMb\` (${site.firstLoadMb} MB)${size.underFirstLoad ? '' : ', so the packs cannot all be part of the first load: which packs load first is settled where the packs are built, and is not part of this measurement'}.`,
      others.length ? `- The others that passed, lightest first, should the choice be overruled: ${others.sort((a, b) => a.bytesPerSecond - b.bytesPerSecond).map((r) => `${r.name} (${one(sizesOf(r, cues, config).totalMb)} MB for the whole list, difference ${one(r.differenceDb)} dB)`).join('; ')}.` : '- No other format passed.',
    );
  }
  lines.push(
    '',
    '## UNKNOWN and STATED',
    '',
    '- UNKNOWN: Firefox, Safari and the headset\'s browser. Only Chromium can be driven in this workspace, so no second engine was measured (`kit/05-ARCHITECTURE.md`, Browsers: current Chrome and Edge at a desktop are the browsers the world must run in; they share this engine). Not tested in a second engine: logged here.',
    '- UNKNOWN: how any format sounds. Nobody in the build can hear.',
    '- STATED, not measured here: the sizes are counted on test sounds made of noise; real takes will weigh less in a format that loses nothing, and about the same in the others.',
    '- The loop of every pack is proven again on its own slice of its own decoded pack when the packs are built (`kit/12-SOUND.md`, 6 and 10). This record proves the format, not a pack.',
    '',
  );
  return lines.join('\n');
}
