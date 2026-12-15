// What `npm run stress` works out (tools/stress.mjs). Plain functions on data: nothing here draws, reads a disk or starts
// a program; stress-run.mjs has ffmpeg's side.
//
// THE KIT (kit/05-ARCHITECTURE.md, The helper commands): "| `stress` | Encodes the hardest shots at the delivery settings
// and checks what compression does to them | `out/work/stress/` |". kit/08-BUILD-ORDER.md, Phase 4, step 2: "`npm run
// stress` gives the seconds a frame takes at its heaviest."; Phase 7, step 2: "The render host is asked with the seconds
// a frame takes at the film tier at that size (`npm run budget`, `npm run stress`)".
//
// THE LEAD'S RULING (Dec 14, 2026, FC-1 and FC-2): one command does both. For the hardest shots it measures the seconds a
// frame takes at the film tier at the delivery size, and it encodes those shots at the delivery settings and measures by
// numbers what the encoding did to them. Held below, each where it is named:
// - The spans come by a flag or by a small file given by path. Which spans are the hardest the kit does not say; the
//   lead rules which are run. UNTIL THE FILM DRAWS, A SPAN IS FRAMES OF THE WALK'S TAKE IN A UNIT, not a shot of the cut
//   list, and the record says so in words (SPAN_WORDS).
// - The quality comes by a flag while `tools.film.quality` of the config reads null; once the config names it the flag
//   is refused. No number is written into the config.
// - A format and a tier of the config may be named; the film's stand where none is. A run that is not at `formats.film`
//   and `tiers.film` is marked in the record, in words, as a proof of the wiring and not a measure at the delivery
//   settings (WIRING_WORDS).
// - No pass and no fail by a bound: the kit names none for stress (NO_BOUND_WORDS), and this tool makes none.
// - The banding count is a first number: nothing stands behind it yet and no judgment rests on it (BANDING_WORDS).
// - Each number names how many frames stood behind it, and the kinds of the encoded frames.
// - Picture only: stress encodes no sound.
// - Where the machine's ffmpeg lacks a filter, the number is named as not measured with its reason, the rest is
//   measured, and the command ends with a code that is not 0.
import { createHash } from 'node:crypto';
import { encodeKey, filmSettings } from './film-core.mjs';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const isCount = (n) => Number.isInteger(n) && n > 0;
const isWord = (s) => typeof s === 'string' && s.trim() !== '';
const isBlock = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

/** The folder of the command (kit/05-ARCHITECTURE.md, The helper commands). */
export const STRESS_FOLDER = 'out/work/stress';
/** What a span is today, in the words the record carries. */
export const SPAN_WORDS = 'Until the film draws, a span is frames of the walk\'s take in a unit, not a shot of the cut list: the page\'s film is not built, so no shot of cut/CUTLIST.json can be drawn, and each span here names a unit of the route and frames of the take the walk wrote.';
/** The format and the tier of the delivery: the film's. */
export const DELIVERY = Object.freeze({ format: 'film', tier: 'film' });
/** The mark of a run that is not at the delivery's format and tier. */
export const WIRING_WORDS = 'a proof of the wiring and not a measure at the delivery settings';
/** What the kit holds the seconds to: nothing (read Dec 14, 2026: kit/08-BUILD-ORDER.md, Phase 4, step 2; kit/03-METHOD.md, Rooms that break and The fallback chain). */
export const NO_BOUND_WORDS = 'The kit names no number of seconds a frame and no key of the config that the seconds of the escape at its heaviest are held to (kit/08-BUILD-ORDER.md, Phase 4, step 2: "If it falls short, the fallback of `kit/03-METHOD.md`, Rooms that break, is taken."; kit/03-METHOD.md, Rooms that break: "Named fallback: fewer, larger pieces and more spray and stone dust; cut away in the film."). So the seconds stand here beside no bound, this tool passes and fails nothing by them, and whether a fallback is taken is not read from this file.';
/** What stands behind the banding count: nothing yet. */
export const BANDING_WORDS = 'A first number. ffmpeg has no measure of banding, so this one is counted by the tool\'s own code: in the dark smooth parts of a frame (the equal parts of the frame as drawn whose mean luma lies under `darkBelow` of 255 and whose luma spans no more than `spanAtMost` levels), the distinct levels of luma and the lengths of the runs of one level along a row, before the encoding and after it. Fewer levels and longer runs after the encoding are what a band is made of. Nothing stands behind this number yet: no picture was judged against it, its two limits are the builder\'s first values, and no judgment rests on it.';
/** How the dark smooth parts are picked. First values with no measure behind them; they pick where to count and judge nothing. */
export const BANDING = Object.freeze({ darkBelow: 64, spanAtMost: 48 });
/** Stress encodes picture only. */
export const SOUND_WORDS = 'Picture only: stress encodes no sound.';
/** The filters of ffmpeg the numbers come from: each with the numbers that are not measured without it. */
export const FILTERS = Object.freeze({ psnr: 'the PSNR of the encoded frames against the frames as drawn', ssim: 'the SSIM of the encoded frames against the frames as drawn', blockdetect: 'the blockiness before and after the encoding', metadata: 'the blockiness before and after the encoding' });

/**
 * The spans of a run. `flag` is what --spans holds: `name:unit:first:count`, several parted by commas. `file` is what the
 * file of --spans-file holds, as read: `{ "spans": [{ "name", "unit", "first", "count" }] }`, or the list alone. One of
 * the two, never both. `first` is the frame of the take the span starts on, `count` its frames. Throws in words.
 */
export function spansOf({ flag, file }) {
  if (flag !== undefined && file !== undefined) throw new Error('give the spans by --spans or by --spans-file, not by both');
  let list;
  if (flag !== undefined) {
    if (!isWord(flag)) throw new Error('--spans takes name:unit:first:count, several parted by commas, as in: --spans murk:flooded:1200:6,run:escape:2400:6');
    list = flag.split(',').map((part) => {
      const [name, unit, first, count, ...more] = part.trim().split(':');
      if (more.length || count === undefined) throw new Error(`--spans: ${JSON.stringify(part)} is not name:unit:first:count`);
      return { name, unit, first: Number(first), count: Number(count) };
    });
  } else if (file !== undefined) {
    list = Array.isArray(file) ? file : file?.spans;
    if (!Array.isArray(list)) throw new Error('the file of --spans-file holds no list: { "spans": [{ "name": a name, "unit": a unit of the route, "first": the frame of the take it starts on, "count": its frames }] }');
  } else throw new Error('give the spans to measure with --spans name:unit:first:count (several parted by commas) or with --spans-file <path>. The kit names no list of the hardest shots: the lead rules which spans are run');
  if (list.length === 0) throw new Error('no span was given');
  const seen = new Set();
  return list.map((span, i) => {
    if (!isBlock(span)) throw new Error(`span ${i + 1} is no span: { name, unit, first, count }`);
    if (typeof span.name !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(span.name)) throw new Error(`span ${i + 1} has no name a file can carry (letters, digits, dot, dash, underline): ${JSON.stringify(span.name ?? null)}`);
    if (seen.has(span.name)) throw new Error(`the span ${span.name} stands twice`);
    seen.add(span.name);
    if (!isWord(span.unit)) throw new Error(`span ${span.name} names no unit of the route`);
    if (!Number.isInteger(span.first) || span.first < 0) throw new Error(`span ${span.name}: its first frame is a whole number, 0 or more (${JSON.stringify(span.first)} was given)`);
    if (!isCount(span.count)) throw new Error(`span ${span.name}: its count of frames is a whole number above 0 (${JSON.stringify(span.count)} was given)`);
    return { name: span.name, unit: span.unit.trim(), first: span.first, count: span.count };
  });
}

/**
 * The spans held to the take: each lies whole inside the frames of its unit. `entries` are the areas of the walk's take
 * file in order of entry ({ unit, tick }: the first tick of each), `takeFrames` the frames of the take, `ticksPerFrame`
 * the ticks of the fixed clock a drawn frame (clock.tickHz / clock.captureFps). A unit's frames run from its first tick
 * to the first tick of the area entered after it, or to the take's end. Throws and names the span.
 */
export function spansInTake({ spans, entries, takeFrames, ticksPerFrame }) {
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('the take names no areas with their first ticks: a span is frames of the walk\'s take in a unit');
  if (!isCount(takeFrames)) throw new Error('the take names no count of frames');
  if (!(typeof ticksPerFrame === 'number' && ticksPerFrame > 0)) throw new Error('the ticks a drawn frame are not named (clock.tickHz, clock.captureFps)');
  const frameOf = (tick) => Math.ceil(tick / ticksPerFrame);
  return spans.map((span) => {
    const at = entries.findIndex((e) => e.unit === span.unit);
    if (at < 0) throw new Error(`span ${span.name}: the take never enters the unit ${span.unit} (it enters: ${entries.map((e) => e.unit).join(', ')})`);
    const from = frameOf(entries[at].tick);
    const end = at + 1 < entries.length ? Math.min(frameOf(entries[at + 1].tick), takeFrames) : takeFrames;
    const last = span.first + span.count - 1;
    if (span.first < from || last > end - 1) throw new Error(`span ${span.name}: frames ${span.first} to ${last} do not lie in ${span.unit}, which the take holds in its frames ${from} to ${end - 1}`);
    return { ...span, unitFrames: { first: from, last: end - 1 } };
  });
}

/**
 * The spans of --middle: unit:count, several parted by commas, as in --middle boardwalk:3,heart:3. For each unit the
 * span of `count` frames round the middle frame of the unit's stretch in the take (the lower of the two middle frames
 * where the stretch holds an even count; in a span of an even count the unit's middle is likewise its lower middle).
 * The span is named <unit>-mid. Gives the list as --spans gives it; spansInTake then holds it to the take as any other.
 */
export function middleSpans({ flag, entries, takeFrames, ticksPerFrame }) {
  if (!isWord(flag)) throw new Error('--middle takes unit:count, several parted by commas, as in: --middle boardwalk:3,heart:3,escape:3');
  if (!Array.isArray(entries) || !isCount(takeFrames) || !(ticksPerFrame > 0)) throw new Error('--middle needs the take: its areas with their first ticks, its count of frames and the ticks a drawn frame');
  const frameOf = (tick) => Math.ceil(tick / ticksPerFrame);
  return flag.split(',').map((part) => {
    const [unit, count, ...more] = part.trim().split(':');
    if (more.length || !isWord(unit) || !isCount(Number(count))) throw new Error(`--middle: ${JSON.stringify(part)} is not unit:count, a unit of the route and a whole count of frames above 0`);
    const at = entries.findIndex((e) => e.unit === unit);
    if (at < 0) throw new Error(`--middle: the take never enters the unit ${unit} (it enters: ${entries.map((e) => e.unit).join(', ')})`);
    const from = frameOf(entries[at].tick);
    const last = (at + 1 < entries.length ? Math.min(frameOf(entries[at + 1].tick), takeFrames) : takeFrames) - 1;
    if (Number(count) > last - from + 1) throw new Error(`--middle: ${unit} holds ${last - from + 1} frames of the take (${from} to ${last}), and ${count} were asked for`);
    const middle = Math.floor((from + last) / 2);
    return { name: `${unit}-mid`, unit, first: middle - Math.floor((Number(count) - 1) / 2), count: Number(count) };
  });
}

/**
 * The qualities of a run. `named` is `tools.film.quality` of the config; `flag` what --quality holds: one number or
 * several parted by commas. While the config names none the flag gives them; once it names one the flag is refused.
 */
export function qualitiesOf({ flag, named }) {
  if (typeof named === 'number') {
    if (flag !== undefined) throw new Error(`--quality is refused: the config names the quality of the film (tools.film.quality reads ${named}), and stress measures at that one`);
    return { from: 'tools.film.quality', values: [named], words: `The quality is the config's own: tools.film.quality reads ${named}.` };
  }
  if (flag === undefined || flag === true) throw new Error('give the quality to measure at with --quality, one number or several parted by commas (as in --quality 18,23): tools.film.quality of the config reads null, and stress writes no number into the config');
  const values = String(flag).split(',').map((part) => (part.trim() === '' ? NaN : Number(part)));
  if (values.some((v) => !Number.isFinite(v) || v < 0 || v > 51)) throw new Error(`--quality takes numbers of 0 to 51, the encoder's own scale (${JSON.stringify(flag)} was given)`);
  if (new Set(values).size !== values.length) throw new Error(`--quality names a quality twice (${flag})`);
  return { from: '--quality', values, words: 'The qualities came by the flag --quality: tools.film.quality of the config reads null. None of them is the delivery\'s quality until the lead names one there; stress writes no number into the config.' };
}

/** The format and the tier of a run, each a name of the config, the film's where none is given; and the mark of a run that is not at the delivery's. */
export function formatAndTier({ config, format = DELIVERY.format, tier = DELIVERY.tier }) {
  const formats = Object.keys(config?.formats ?? {}).filter((name) => isBlock(config.formats[name]) && isCount(config.formats[name].width) && isCount(config.formats[name].height));
  if (!isWord(format) || !formats.includes(format)) throw new Error(`--format takes a format of the config that holds a width and a height: one of ${formats.join(', ')} (${JSON.stringify(format)} was given)`);
  const tiers = Object.keys(config?.tiers ?? {}).filter((name) => isBlock(config.tiers[name]));
  if (!isWord(tier) || !tiers.includes(tier)) throw new Error(`--tier takes a tier of the config: one of ${tiers.join(', ')} (${JSON.stringify(tier)} was given)`);
  const atDelivery = format === DELIVERY.format && tier === DELIVERY.tier;
  const { width, height } = config.formats[format];
  return {
    format, tier, width, height, atDelivery,
    words: atDelivery
      ? `Drawn at formats.${format} (${width} by ${height}) at tiers.${tier}: the delivery's size and tier.`
      : `Drawn at formats.${format} (${width} by ${height}) at tiers.${tier}, not at formats.${DELIVERY.format} and tiers.${DELIVERY.tier}: this run is ${WIRING_WORDS}.`,
  };
}

/**
 * The settings of an encode of stress at one quality, in the film's own form (film-core's filmSettings): the film's
 * encoder block, the build's words of a file, the film's frame rate. Nothing here is stress's own but the folder.
 */
export function stressSettings({ config, width, height, tier, quality, folder = STRESS_FOLDER }) {
  const block = config?.tools?.film;
  if (!isBlock(block)) throw new Error('config/showcase.json holds no block tools.film: stress encodes with the film\'s own settings, read there');
  return filmSettings({
    folder, fps: config.film?.fps, width, height, tier, quality,
    processes: config.work?.renderProcessesPerMachine, freeDiskGb: config.work?.freeDiskGb,
    encoder: block.encoder, file: config.tools?.animatic?.file,
    proof: { maxMeanDifference: block.proof?.maxMeanDifference, everyFrames: block.proof?.everyFrames, ...(isBlock(block.proof?.parts) ? { parts: block.proof.parts, maxPartDifference: block.proof.maxPartDifference } : {}) },
  });
}

/**
 * The key a kept span is held to: the code (the commit the page was built from with its changed flag, the config's hash,
 * the hashes over tools/ and src/), the browser, the machine, the take, the span's frames, the tier, the size, and what
 * of the settings makes the bytes of each encode. A span whose key has changed is drawn again. Throws where a part is
 * not known: a kept span is then no proof of anything.
 */
export function spanKey({ hashes, code, browser, host, take, span, tier, width, height, settings }) {
  const missing = [];
  if (!hashes || !isWord(hashes.commit)) missing.push('the commit the page was built from');
  if (!isWord(code?.tools?.sha256)) missing.push('the hash over tools/');
  if (!isWord(code?.src?.sha256)) missing.push('the hash over src/');
  if (!isWord(browser)) missing.push('the version of the browser');
  if (!isWord(host)) missing.push('the name of the machine');
  if (!/^[0-9a-f]{64}$/.test(take ?? '')) missing.push('the sha256 of the take\'s file');
  if (!Array.isArray(settings) || settings.length === 0) missing.push('the settings of the encodes');
  if (missing.length) throw new Error(`a span cannot be named without: ${missing.join('; ')}`);
  return sha256(JSON.stringify({
    code: [`${hashes.commit}${hashes.commitDirty ? '+changes' : ''}`, hashes.config ?? null, code.tools.sha256, code.src.sha256], browser, host, take,
    span: { unit: span.unit, first: span.first, count: span.count }, tier, width, height,
    encodes: settings.map((s) => ({ quality: s.quality, encode: encodeKey(s) })),
  }));
}

/** The name of a span's encoded file at a quality: a quality with a point is written with a `p`. */
export const encodedName = (span, quality) => `${span.name}.q${String(quality).replace('.', 'p')}.mp4`;

/** A number of several frames: the least, the mean and the most, and how many frames stood behind them. Null where none did. */
export function summary(values) {
  const got = (values ?? []).filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (got.length === 0) return null;
  return { least: Math.min(...got), mean: got.reduce((sum, v) => sum + v, 0) / got.length, most: Math.max(...got), frames: got.length };
}

/** The rows `key:value key:value` of a stats file of ffmpeg's psnr or ssim, one a frame, as lists of numbers by key. `inf` reads as null: the two frames are the same. */
function statRows(text) {
  return String(text ?? '').split('\n').map((row) => row.trim()).filter((row) => /^n:\d+/.test(row)).map((row) => {
    const got = {};
    for (const [, key, value] of row.matchAll(/(\w+):(\S+)/g)) got[key] = /^-?inf$/i.test(value) ? null : Number(value);
    return got;
  });
}

/**
 * What ffmpeg's psnr filter wrote for each frame (its stats file), as the least, mean and most of Y, U, V and the whole
 * (dB). A frame that is the same in a plane reads `inf` there: it is counted in `same` and is in no mean.
 */
export function psnrOf(text) {
  const rows = statRows(text);
  const plane = (key) => ({ ...(summary(rows.map((r) => r[key]).filter((v) => v !== null)) ?? { least: null, mean: null, most: null, frames: 0 }), same: rows.filter((r) => r[key] === null).length });
  return { unit: 'dB', frames: rows.length, y: plane('psnr_y'), u: plane('psnr_u'), v: plane('psnr_v'), all: plane('psnr_avg') };
}

/** What ffmpeg's ssim filter wrote for each frame (its stats file), as the least, mean and most of Y, U, V and the whole (1 is the same). */
export function ssimOf(text) {
  const rows = statRows(text);
  const plane = (key) => summary(rows.map((r) => r[key]));
  return { unit: 'of 1', frames: rows.length, y: plane('Y'), u: plane('U'), v: plane('V'), all: plane('All') };
}

/** The values ffmpeg's blockdetect wrote for each frame, as its metadata printed them (`lavfi.block=<number>`), in order. */
export function blocksOf(text) {
  return [...String(text ?? '').matchAll(/lavfi\.block=(\S+)/g)].map(([, value]) => Number(value));
}

/**
 * The blockiness before the encoding and after it, and the gain: the mean after less the mean before. For a frame with
 * nothing to find an edge in (a flat frame, as the coarsest quality leaves one) blockdetect prints `nan`: such a frame is
 * counted in `noNumber` and is in no mean, and where one side has no frame with a number the gain is null.
 */
export function blockGain({ before, after }) {
  const side = (values) => ({ ...(summary(values) ?? { least: null, mean: null, most: null, frames: 0 }), noNumber: (values ?? []).filter((v) => !Number.isFinite(v)).length });
  const b = side(before); const a = side(after);
  return { of: 'ffmpeg blockdetect, its lavfi.block of each frame; before: the frames as drawn, brought through the encode\'s own filter; after: the encoded frames; noNumber: the frames for which blockdetect gave no number (it prints nan on a flat frame), which are in no mean', before: b, after: a, gain: b.frames && a.frames ? a.mean - b.mean : null };
}

/** The kinds of the encoded frames, as ffprobe names them (I, P, B), counted, and in order where they are few. */
export function kindsOf(frames) {
  const kinds = (frames ?? []).map((f) => f.pict_type ?? '?');
  const count = {};
  for (const k of kinds) count[k] = (count[k] ?? 0) + 1;
  return { frames: kinds.length, count, inOrder: kinds.length <= 400 ? kinds.join('') : `${kinds.slice(0, 400).join('')} (the first 400)` };
}

/** The names of the filters this machine's ffmpeg has, from what `ffmpeg -filters` prints. */
export function filtersIn(text) {
  return new Set(String(text ?? '').split('\n').map((row) => /^\s*[A-Z.|]{2,3}\s+(\w+)\s+\S+->\S+/.exec(row)?.[1]).filter(Boolean));
}

/** Which numbers cannot be measured on this machine, and why: one row for each filter of FILTERS that its ffmpeg lacks. */
export function filtersMissing(text) {
  const there = filtersIn(text);
  return Object.entries(FILTERS).filter(([name]) => !there.has(name)).map(([name, number]) => ({ filter: name, number, why: `this machine's ffmpeg has no filter named ${name}` }));
}

/** The luma of a frame of R, G, B bytes, by the weights of BT.709, a whole number of 0 to 255 a pixel. */
export function lumaOf(rgb) {
  const luma = new Uint8Array(rgb.length / 3);
  for (let p = 0, i = 0; p < rgb.length; p += 3, i += 1) luma[i] = Math.round(0.2126 * rgb[p] + 0.7152 * rgb[p + 1] + 0.0722 * rgb[p + 2]);
  return luma;
}

/**
 * The banding count of one frame (BANDING_WORDS). `drawn` and `encoded` are the frame as drawn and the same frame read
 * back from the encoded file, as R, G, B bytes of `width` by `height`; the frame is taken as `across` by `down` equal
 * parts (the parts of the film's second proof; they are counted, nothing is drawn on a frame). The dark smooth parts are
 * picked on the frame as drawn. Over them, before and after: `levels`, the mean count of distinct levels of luma a part;
 * `meanRun`, the mean length of a run of one level along a row, in pixels; `longestRun`, the longest such run.
 */
export function bandingOf({ drawn, encoded, width, height, across, down, darkBelow = BANDING.darkBelow, spanAtMost = BANDING.spanAtMost }) {
  if (![width, height, across, down].every(isCount) || width % across || height % down) throw new Error(`the banding count takes a frame as equal parts: ${across} across does not divide the width ${width}, or ${down} down the height ${height}`);
  if (!drawn || !encoded || drawn.length !== width * height * 3 || encoded.length !== drawn.length) throw new Error(`the banding count takes two frames of ${width}x${height}, as R, G, B bytes: these hold ${drawn?.length ?? 0} and ${encoded?.length ?? 0} bytes`);
  const before = lumaOf(drawn); const after = lumaOf(encoded);
  const partWidth = width / across; const partHeight = height / down;
  const read = (luma, col, row) => {
    const seen = new Uint8Array(256); let levels = 0; let sum = 0; let least = 255; let most = 0; let runs = 0; let longest = 0;
    for (let y = row * partHeight; y < (row + 1) * partHeight; y += 1) {
      let run = 0; let last = -1;
      for (let x = col * partWidth; x < (col + 1) * partWidth; x += 1) {
        const v = luma[y * width + x];
        if (!seen[v]) { seen[v] = 1; levels += 1; }
        sum += v; if (v < least) least = v; if (v > most) most = v;
        if (v === last) run += 1; else { if (run > longest) longest = run; if (run > 0) runs += 1; run = 1; last = v; }
      }
      if (run > longest) longest = run; if (run > 0) runs += 1;
    }
    return { levels, mean: sum / (partWidth * partHeight), span: most - least, meanRun: (partWidth * partHeight) / runs, longestRun: longest };
  };
  const picked = [];
  // What the rule read on the frame as drawn, beside its two bounds: kept so that a frame with no part picked says why.
  const seen = { darkBelow, spanAtMost, partsDark: 0, partsSmooth: 0, leastMean: Infinity, mostMean: 0, leastSpan: Infinity, leastSpanOfDark: null, leastMeanOfSmooth: null };
  for (let row = 0; row < down; row += 1) for (let col = 0; col < across; col += 1) {
    const b = read(before, col, row);
    const dark = b.mean < darkBelow; const smooth = b.span <= spanAtMost;
    if (dark) { seen.partsDark += 1; if (seen.leastSpanOfDark === null || b.span < seen.leastSpanOfDark) seen.leastSpanOfDark = b.span; }
    if (smooth) { seen.partsSmooth += 1; if (seen.leastMeanOfSmooth === null || b.mean < seen.leastMeanOfSmooth) seen.leastMeanOfSmooth = b.mean; }
    seen.leastMean = Math.min(seen.leastMean, b.mean); seen.mostMean = Math.max(seen.mostMean, b.mean); seen.leastSpan = Math.min(seen.leastSpan, b.span);
    if (dark && smooth) picked.push({ before: b, after: read(after, col, row) });
  }
  if (picked.length === 0) return { parts: 0, of: across * down, before: null, after: null, read: seen };
  const side = (key) => ({ levels: picked.reduce((s, p) => s + p[key].levels, 0) / picked.length, meanRun: picked.reduce((s, p) => s + p[key].meanRun, 0) / picked.length, longestRun: Math.max(...picked.map((p) => p[key].longestRun)) });
  return { parts: picked.length, of: across * down, before: side('before'), after: side('after'), read: seen };
}

/** The banding counts of several frames as one: the means of the levels and of the mean run, the longest run of all, and the frames that held a dark smooth part. */
export function bandingSummary(frames) {
  const held = (frames ?? []).filter((f) => f && f.parts > 0);
  if (held.length === 0) return { frames: 0, framesRead: (frames ?? []).length, before: null, after: null, note: 'no frame read held a dark smooth part: the banding count has nothing to count on these frames', read: (frames ?? []).map((f) => f?.read ?? null), readIs: 'for each frame read, what the rule read on the frame as drawn: a part is dark where its mean luma is below darkBelow and smooth where the span of its luma (most less least) is at most spanAtMost; a part is counted where it is both' };
  const side = (key) => ({ levels: held.reduce((s, f) => s + f[key].levels, 0) / held.length, meanRun: held.reduce((s, f) => s + f[key].meanRun, 0) / held.length, longestRun: Math.max(...held.map((f) => f[key].longestRun)) });
  return { frames: held.length, framesRead: frames.length, partsAFrame: summary(held.map((f) => f.parts)), before: side('before'), after: side('after') };
}

/** The bits a second of an encoded file: its bytes over its frames at the frame rate. */
export const bitsASecond = ({ bytes, frames, fps }) => (isCount(frames) && isCount(fps) ? Math.round((bytes * 8) / (frames / fps)) : null);
