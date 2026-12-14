// The lists behind a sampler and behind the listening file of the sound test (kit/12-SOUND.md, 9. What Brandon
// hears: "plain text on a plain dark ground, nothing drawn on a picture"). This file makes lists and numbers and
// nothing else: it reads no file, starts no program, opens no address and reads no clock. Every number is an
// argument; it holds none of its own. ./sampler.mjs hands it the bytes of the face, the sounds and the numbers,
// and starts ffmpeg with what it gives back.
//
// What it gives: the widths of words in a face (read from the face's own tables, so a line is broken before it is
// drawn and never cut); the cards with every line's place; the time of each card in whole frames; the text of the
// filter that draws them; the one gain of a take and the one gain of a whole file; the samples of the whole file;
// and the proof on a drawn frame, by its bytes alone: the ground is one colour, every letter stands inside the
// margin and inside the box of its own line, and no long straight run of ink (a line, a grid, a rule) is there.
import { inflateSync } from 'node:zlib';

const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);
function need(numbers, keys, what) {
  for (const key of keys) if (!isNumber(numbers?.[key])) throw new Error(`${what}: the number \`${key}\` is not handed in`);
}

// ---------------------------------------------------------------------------------------------------------------
// The face. A WOFF file (its tables packed one by one) or a bare TrueType or OpenType file.

function tablesOf(bytes) {
  const tag = bytes.subarray(0, 4).toString('latin1');
  const count = bytes.readUInt16BE(tag === 'wOFF' ? 12 : 4);
  const tables = new Map();
  if (tag === 'wOFF') {
    for (let i = 0; i < count; i += 1) {
      const at = 44 + i * 20;
      const offset = bytes.readUInt32BE(at + 4);
      const packed = bytes.readUInt32BE(at + 8);
      const length = bytes.readUInt32BE(at + 12);
      const body = bytes.subarray(offset, offset + packed);
      tables.set(bytes.subarray(at, at + 4).toString('latin1'), packed < length ? inflateSync(body) : body);
    }
    return tables;
  }
  if (tag === 'wOF2') throw new Error('the face is a WOFF2 file: this reader takes WOFF, TrueType and OpenType');
  for (let i = 0; i < count; i += 1) {
    const at = 12 + i * 16;
    const offset = bytes.readUInt32BE(at + 8);
    tables.set(bytes.subarray(at, at + 4).toString('latin1'), bytes.subarray(offset, offset + bytes.readUInt32BE(at + 12)));
  }
  return tables;
}

function glyphMap(cmap) {
  const count = cmap.readUInt16BE(2);
  const found = [];
  for (let i = 0; i < count; i += 1) {
    const at = 4 + i * 8;
    const offset = cmap.readUInt32BE(at + 4);
    found.push({ platform: cmap.readUInt16BE(at), encoding: cmap.readUInt16BE(at + 2), offset, format: cmap.readUInt16BE(offset) });
  }
  const pick = found.find((t) => t.format === 12) ?? found.find((t) => t.format === 4 && (t.platform === 3 || t.platform === 0));
  if (!pick) throw new Error('the face has no table of letters this reader takes (cmap format 4 or 12)');
  const at = pick.offset;
  if (pick.format === 12) {
    const groups = cmap.readUInt32BE(at + 12);
    return (code) => {
      for (let i = 0; i < groups; i += 1) {
        const g = at + 16 + i * 12;
        const start = cmap.readUInt32BE(g);
        if (code >= start && code <= cmap.readUInt32BE(g + 4)) return cmap.readUInt32BE(g + 8) + (code - start);
      }
      return 0;
    };
  }
  const segs = cmap.readUInt16BE(at + 6) / 2;
  const ends = at + 14;
  const starts = ends + segs * 2 + 2;
  const deltas = starts + segs * 2;
  const ranges = deltas + segs * 2;
  return (code) => {
    if (code > 0xffff) return 0;
    for (let i = 0; i < segs; i += 1) {
      if (code > cmap.readUInt16BE(ends + i * 2)) continue;
      const start = cmap.readUInt16BE(starts + i * 2);
      if (code < start) return 0;
      const delta = cmap.readUInt16BE(deltas + i * 2);
      const range = cmap.readUInt16BE(ranges + i * 2);
      if (range === 0) return (code + delta) & 0xffff;
      const glyph = cmap.readUInt16BE(ranges + i * 2 + range + (code - start) * 2);
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
    }
    return 0;
  };
}

// Which letters the face joins into one shape (its table `GSUB`, the features `liga`, `clig` and `rlig`, joined
// letters alone), as a drawing program that shapes the text applies it: each lookup once along the line, at each
// place the first joining that fits. A face with no such table joins nothing.
function joiningOf(gsub) {
  if (!gsub) return (glyphs) => glyphs;
  const u16 = (at) => gsub.readUInt16BE(at);
  const featureList = u16(6);
  const lookupList = u16(8);
  const wanted = new Set();
  for (let i = 0; i < u16(featureList); i += 1) {
    const rec = featureList + 2 + i * 6;
    if (!['liga', 'clig', 'rlig'].includes(gsub.subarray(rec, rec + 4).toString('latin1'))) continue;
    const feature = featureList + u16(rec + 4);
    for (let k = 0; k < u16(feature + 2); k += 1) wanted.add(u16(feature + 4 + k * 2));
  }
  const lookups = [];
  for (const index of [...wanted].sort((a, b) => a - b)) {
    const lookup = lookupList + u16(lookupList + 2 + index * 2);
    const subs = [];
    for (let k = 0; k < u16(lookup + 4); k += 1) {
      let at = lookup + u16(lookup + 6 + k * 2);
      let type = u16(lookup);
      if (type === 7) { type = u16(at + 2); at += gsub.readUInt32BE(at + 4); }
      if (type !== 4 || u16(at) !== 1) continue;
      const coverage = at + u16(at + 2);
      const sets = new Map();
      const setOf = (i) => {
        const set = at + u16(at + 6 + i * 2);
        const list = [];
        for (let n = 0; n < u16(set); n += 1) {
          const lig = set + u16(set + 2 + n * 2);
          const rest = [];
          for (let c = 0; c < u16(lig + 2) - 1; c += 1) rest.push(u16(lig + 4 + c * 2));
          list.push({ glyph: u16(lig), rest });
        }
        return list;
      };
      if (u16(coverage) === 1) for (let i = 0; i < u16(coverage + 2); i += 1) sets.set(u16(coverage + 4 + i * 2), setOf(i));
      else for (let i = 0; i < u16(coverage + 2); i += 1) {
        const r = coverage + 4 + i * 6;
        for (let g = u16(r); g <= u16(r + 2); g += 1) sets.set(g, setOf(u16(r + 4) + (g - u16(r))));
      }
      subs.push(sets);
    }
    if (subs.length > 0) lookups.push(subs);
  }
  return (glyphs) => {
    let line = [...glyphs];
    for (const subs of lookups) {
      const out = [];
      for (let i = 0; i < line.length;) {
        let joined = null;
        for (const sets of subs) {
          joined = (sets.get(line[i]) ?? []).find((l) => l.rest.every((g, k) => line[i + 1 + k] === g)) ?? null;
          if (joined) break;
        }
        if (joined) { out.push(joined.glyph); i += 1 + joined.rest.length; } else { out.push(line[i]); i += 1; }
      }
      line = out;
    }
    return line;
  };
}

// How the face draws two letters closer or wider than their own measures (its table `GPOS`, the feature `kern`, pairs
// by name and pairs by class), as a drawing program that shapes the text applies it. A face with no such table kerns
// nothing. Read for the width of a line alone: nothing is drawn here.
function kerningOf(gpos) {
  if (!gpos) return () => 0;
  const u16 = (at) => gpos.readUInt16BE(at);
  const s16 = (at) => gpos.readInt16BE(at);
  const bits = (v) => { let n = 0; for (let b = v; b; b >>= 1) n += b & 1; return n; };
  const featureList = u16(6);
  const lookupList = u16(8);
  const wanted = new Set();
  for (let i = 0; i < u16(featureList); i += 1) {
    const rec = featureList + 2 + i * 6;
    if (gpos.subarray(rec, rec + 4).toString('latin1') !== 'kern') continue;
    const feature = featureList + u16(rec + 4);
    for (let k = 0; k < u16(feature + 2); k += 1) wanted.add(u16(feature + 4 + k * 2));
  }
  const coverageOf = (at) => {
    const format = u16(at);
    const count = u16(at + 2);
    return (glyph) => {
      if (format === 1) { for (let i = 0; i < count; i += 1) if (u16(at + 4 + i * 2) === glyph) return i; return -1; }
      for (let i = 0; i < count; i += 1) {
        const r = at + 4 + i * 6;
        if (glyph >= u16(r) && glyph <= u16(r + 2)) return u16(r + 4) + (glyph - u16(r));
      }
      return -1;
    };
  };
  const classOf = (at) => {
    const format = u16(at);
    return (glyph) => {
      if (format === 1) { const start = u16(at + 2); return glyph >= start && glyph < start + u16(at + 4) ? u16(at + 6 + (glyph - start) * 2) : 0; }
      for (let i = 0; i < u16(at + 2); i += 1) {
        const r = at + 4 + i * 6;
        if (glyph >= u16(r) && glyph <= u16(r + 2)) return u16(r + 4);
      }
      return 0;
    };
  };
  // The way the pen is moved by a value record: its x advance alone (a pair kerns along the line).
  const advanceIn = (at, format) => (format & 0x4 ? s16(at + bits(format & 0x3) * 2) : 0);
  const lookups = [];
  for (const index of [...wanted].sort((a, b) => a - b)) {
    const lookup = lookupList + u16(lookupList + 2 + index * 2);
    let type = u16(lookup);
    const subs = [];
    for (let k = 0; k < u16(lookup + 4); k += 1) {
      let at = lookup + u16(lookup + 6 + k * 2);
      if (type === 9 || u16(lookup) === 9) { type = u16(at + 2); at += gpos.readUInt32BE(at + 4); }
      if (type !== 2) continue;
      const format = u16(at);
      const covered = coverageOf(at + u16(at + 2));
      const f1 = u16(at + 4);
      const f2 = u16(at + 6);
      const size = (bits(f1) + bits(f2)) * 2;
      if (format === 1) {
        subs.push((a, b) => {
          const i = covered(a);
          if (i < 0) return null;
          const set = at + u16(at + 10 + i * 2);
          for (let n = 0; n < u16(set); n += 1) {
            const rec = set + 2 + n * (2 + size);
            if (u16(rec) === b) return advanceIn(rec + 2, f1) + advanceIn(rec + 2 + bits(f1) * 2, f2);
          }
          return null;
        });
      } else if (format === 2) {
        const first = classOf(at + u16(at + 8));
        const second = classOf(at + u16(at + 10));
        const n1 = u16(at + 12);
        const n2 = u16(at + 14);
        subs.push((a, b) => {
          if (covered(a) < 0) return null;
          const c1 = first(a);
          const c2 = second(b);
          if (c2 === 0 || c1 >= n1 || c2 >= n2) return null;
          const rec = at + 16 + (c1 * n2 + c2) * size;
          return advanceIn(rec, f1) + advanceIn(rec + bits(f1) * 2, f2);
        });
      }
    }
    if (subs.length > 0) lookups.push(subs);
  }
  // Each lookup once; in a lookup the first of its parts that holds the pair.
  return (a, b) => {
    let units = 0;
    for (const subs of lookups) {
      for (const sub of subs) { const v = sub(a, b); if (v !== null) { units += v; break; } }
    }
    return units;
  };
}

/** The measures of a face from its file's bytes: the units of its square, how high and how low it reaches, how far each letter carries the pen, and how far a pair of letters is drawn together or apart. */
export function readFace(bytes) {
  const tables = tablesOf(bytes);
  for (const name of ['head', 'hhea', 'hmtx', 'cmap']) if (!tables.has(name)) throw new Error(`the face has no table \`${name}\``);
  const hhea = tables.get('hhea');
  const hmtx = tables.get('hmtx');
  const metrics = hhea.readUInt16BE(34);
  const glyphOf = glyphMap(tables.get('cmap'));
  const kern = kerningOf(tables.get('GPOS'));
  const join = joiningOf(tables.get('GSUB'));
  const advanceOfGlyph = (glyph) => hmtx.readUInt16BE(Math.min(glyph, metrics - 1) * 4);
  return {
    unitsPerEm: tables.get('head').readUInt16BE(18),
    ascender: hhea.readInt16BE(4),
    descender: hhea.readInt16BE(6),
    /** The pen's way for one letter, in the units of the square, or null where the face has no such letter. */
    advanceOf(code) {
      const glyph = glyphOf(code);
      if (glyph === 0) return null;
      return hmtx.readUInt16BE(Math.min(glyph, metrics - 1) * 4);
    },
    /**
     * The pen's way for a whole line of letters, in the units of the square, as a program that shapes the text draws
     * it: letters the face joins are one shape, and each pair of shapes side by side is drawn together or apart as the
     * face says. Null where the face lacks a letter of the line.
     */
    lineOf(codes) {
      const glyphs = codes.map((code) => glyphOf(code));
      if (glyphs.includes(0)) return null;
      const shapes = join(glyphs);
      let units = 0;
      shapes.forEach((glyph, i) => { units += advanceOfGlyph(glyph) + (i > 0 ? kern(shapes[i - 1], glyph) : 0); });
      return units;
    },
  };
}

/** How wide a line of text stands at a size, in pixels, by the face's own measures, as it is drawn. A letter the face lacks is refused. */
export function widthOf(text, sizePx, face) {
  const codes = [...String(text)].map((ch) => ch.codePointAt(0));
  for (const code of codes) {
    if (face.advanceOf(code) === null) throw new Error(`the face has no letter for ${JSON.stringify(String.fromCodePoint(code))} (U+${code.toString(16)}) in ${JSON.stringify(text)}`);
  }
  // A face read from a file measures the line as it is drawn (joined letters, pairs drawn together); a face of plain
  // measures (a test's own) is the sum of its letters.
  const units = typeof face.lineOf === 'function' ? face.lineOf(codes) : codes.reduce((sum, code) => sum + face.advanceOf(code), 0);
  return (units / face.unitsPerEm) * sizePx;
}

/** A text broken into lines no wider than `maxPx`, at spaces only. A word wider than a line is refused, never cut. */
export function wrapText(text, maxPx, sizePx, face) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (widthOf(word, sizePx, face) > maxPx) throw new Error(`the word ${JSON.stringify(word)} is wider than a line of ${maxPx} px at ${sizePx} px`);
    const tried = line === '' ? word : `${line} ${word}`;
    if (widthOf(tried, sizePx, face) <= maxPx) { line = tried; continue; }
    lines.push(line);
    line = word;
  }
  if (line !== '') lines.push(line);
  return lines;
}

// ---------------------------------------------------------------------------------------------------------------
// The cards.

/** The words of the first card: what the file is, how many sounds it holds, and that he may answer by number. */
export function firstCardBlocks({ kind, count, project, number = '', group = '' }) {
  const sounds = count === 1 ? '1 sound' : `${count} sounds`;
  if (kind === 'listening') {
    return [
      { style: 'title', text: project },
      { style: 'title', text: 'Sound test: listening file' },
      { style: 'body', gap: true, text: `This video holds the ${sounds} of the sound test. Each plays once, on a card of its own.` },
      { style: 'body', gap: true, text: 'Each card shows the number of the sound, its cue, its name and its description. You may answer by number.' },
      { style: 'body', gap: true, text: 'Every sound plays at one peak level for listening. The mix sets the levels in the world later.' },
    ];
  }
  if (kind === 'sampler') {
    return [
      { style: 'title', text: project },
      { style: 'title', text: `Sound sampler ${number}: ${group}` },
      { style: 'body', gap: true, text: `This video holds ${sounds} of the group ${group}. Each plays once, on a card of its own.` },
      { style: 'body', gap: true, text: 'Each card shows the number of the sound, its cue, its name and its description. You may answer by number.' },
      { style: 'body', gap: true, text: 'The whole video plays with one gain: the levels of the sounds against each other are as the files hold them.' },
    ];
  }
  if (kind === 'modelTest') {
    return [
      { style: 'title', text: project },
      { style: 'title', text: `Sound test: the model test ${number}`.trim() },
      { style: 'body', gap: true, text: `This video holds ${count / PAIR === 1 ? '1 sound' : `${count / PAIR} sounds`}. Each plays twice, first as A and then as B, each on a card of its own.` },
      { style: 'body', gap: true, text: 'A and B are the same sound asked of two sound models, with the same words and the same length. Which model is A is picked anew for each sound. Each card shows the cue, its name and the letter. You may answer by cue and letter.' },
      { style: 'body', gap: true, text: 'Every sound plays at one peak level for listening. The mix sets the levels in the world later.' },
    ];
  }
  if (kind === 'bracketTest') {
    return [
      { style: 'title', text: project },
      { style: 'title', text: `Sound test: the bracket test ${number}`.trim() },
      { style: 'body', gap: true, text: `This video holds ${count / PAIR === 1 ? '1 sound' : `${count / PAIR} sounds`}. Each plays twice, each time on a card of its own: first as the speech model made it from words in brackets, then as the sound-effects model made it.` },
      { style: 'body', gap: true, text: 'Each card shows the cue, its name and how the sound was made. You may answer by cue.' },
      { style: 'body', gap: true, text: 'Every sound plays at one peak level for listening. The mix sets the levels in the world later.' },
    ];
  }
  throw new Error(`a first card is of a listening file or of a sampler, of the model test or of the bracket test, not of ${JSON.stringify(kind)}`);
}

/** The kinds of video whose sounds come two by two: the same cue made in two ways, one card each. */
export const PAIR_KINDS = Object.freeze(['modelTest', 'bracketTest']);
/** A pair is two cards. */
const PAIR = 2;

/**
 * The words of one card of a pair (the model test, the bracket test): the cue's id, its name, and `mark`, which is
 * the letter of the card or the plain words that say how the sound was made. Nothing else: no take, no file's name,
 * no model's name, no prompt, no result of a check.
 */
export function pairCardBlocks(sound) {
  if (typeof sound.mark !== 'string' || sound.mark.trim() === '') throw new Error(`${sound.cue}: a card of a pair needs its mark, a letter or plain words`);
  const blocks = [
    { style: 'body', text: `Cue ${sound.cue}` },
    { style: 'title', gap: true, text: sound.name },
    { style: 'title', gap: true, text: sound.mark },
  ];
  if (!sound.found) blocks.push({ style: 'body', gap: true, text: FILE_NOT_FOUND });
  return blocks;
}

/** The words of the line that says whether a sound passed its machine checks, and which failed. */
export function checksLine(checks) {
  if (!checks || typeof checks.passed !== 'boolean') return 'Machine checks: not known';
  const failed = (checks.failed ?? []).join(', ');
  const base = checks.passed ? 'Machine checks: passed' : `Machine checks: failed (${failed === '' ? 'which is not written' : failed})`;
  return checks.note ? `${base}. ${checks.note}` : base;
}

/** What a card says where the sound list gives a cue no description: said, never left out. */
export const NO_DESCRIPTION = 'No description in the sound list.';

/** The words of one sound's card. `FILE_NOT_FOUND` stands on the card of a sound whose file is missing or unlike. */
export const FILE_NOT_FOUND = 'file not found';
export const PLACEHOLDER = 'placeholder';
export function soundCardBlocks(sound, n, of) {
  const blocks = [
    { style: 'small', text: `Sound ${n} of ${of}` },
    { style: 'body', text: `Cue ${sound.cue}, take ${sound.takeNumber}` },
    { style: 'title', gap: true, text: sound.name },
    { style: 'body', gap: true, text: String(sound.description ?? '').trim() === '' ? NO_DESCRIPTION : sound.description },
  ];
  if (sound.found) blocks.push({ style: 'body', gap: true, text: `Length: ${sound.seconds.toFixed(2)} seconds` });
  else blocks.push({ style: 'body', gap: true, text: sound.notFoundWhy ? `${FILE_NOT_FOUND}: ${sound.notFoundWhy}` : FILE_NOT_FOUND });
  blocks.push({ style: 'body', text: checksLine(sound.checks) });
  if (sound.placed === PLACEHOLDER) blocks.push({ style: 'body', text: `In the world: ${PLACEHOLDER}` });
  else if (typeof sound.placed === 'string' && sound.placed !== '') blocks.push({ style: 'body', text: `In the world: ${sound.placed}` });
  return blocks;
}

/**
 * The lines of a card with their places. `layout`: { width, height, marginPx, slackPx, gapPx, styles: { name:
 * { sizePx, pitchPx } } }. Every line starts at the left margin; a line is as high as the face reaches up and down at
 * its size and no line's box meets the next. A card that does not fit between the margins is refused, never cut.
 */
export function layoutCard(blocks, layout, face) {
  need(layout, ['width', 'height', 'marginPx', 'slackPx', 'gapPx'], 'the layout of a card');
  const maxPx = layout.width - 2 * layout.marginPx - layout.slackPx;
  const lines = [];
  let y = layout.marginPx;
  for (const block of blocks) {
    const style = layout.styles?.[block.style];
    need(style, ['sizePx', 'pitchPx'], `the style \`${block.style}\` of a card`);
    const heightPx = Math.ceil(((face.ascender - face.descender) / face.unitsPerEm) * style.sizePx);
    if (style.pitchPx < heightPx) throw new Error(`the style \`${block.style}\`: its lines stand ${style.pitchPx} px apart and are ${heightPx} px high: they would meet`);
    if (block.gap && lines.length > 0) y += layout.gapPx;
    for (const text of wrapText(block.text, maxPx, style.sizePx, face)) {
      lines.push({ text, style: block.style, sizePx: style.sizePx, x: layout.marginPx, y, widthPx: widthOf(text, style.sizePx, face), heightPx });
      y += style.pitchPx;
    }
  }
  const last = lines[lines.length - 1];
  if (!last) throw new Error('a card with no line');
  const bottom = last.y + last.heightPx;
  if (bottom > layout.height - layout.marginPx) throw new Error(`a card does not fit: its last line ends at ${bottom} px and the margin begins at ${layout.height - layout.marginPx} px (first line: ${JSON.stringify(lines[0].text)})`);
  return lines;
}

/**
 * The whole file as a list: the first card and then one card a sound, each a whole number of frames, and where in
 * the samples each sound begins. `timing`: { fps, sampleRate, firstCardSeconds, leadSeconds, tailSeconds,
 * minCardSeconds }. `sounds[i].frames` is the length of that sound in samples at `sampleRate` (0 where not found).
 */
export function planOf({ kind, sounds, project, number, group }, layout, timing, face) {
  need(timing, ['fps', 'sampleRate', 'firstCardSeconds', 'leadSeconds', 'tailSeconds', 'minCardSeconds'], 'the timing of the cards');
  const perFrame = timing.sampleRate / timing.fps;
  if (!Number.isInteger(perFrame)) throw new Error(`a frame at ${timing.fps} a second is no whole number of samples at ${timing.sampleRate} a second`);
  const framesOf = (seconds) => Math.ceil(seconds * timing.fps - 1e-9);
  const cards = [];
  let startFrame = 0;
  const add = (card, frames) => { cards.push({ ...card, startFrame, frames, startSeconds: startFrame / timing.fps, seconds: frames / timing.fps }); startFrame += frames; };
  const pairs = PAIR_KINDS.includes(kind);
  if (pairs && sounds.length % PAIR !== 0) throw new Error(`${kind}: its sounds come two by two, and ${sounds.length} were handed in`);
  add({ n: 0, first: true, lines: layoutCard(firstCardBlocks({ kind, count: sounds.length, project, number, group }), layout, face) }, framesOf(timing.firstCardSeconds));
  const lead = Math.round(timing.leadSeconds * timing.sampleRate);
  sounds.forEach((sound, i) => {
    const samples = sound.found ? sound.frames : 0;
    const frames = Math.max(framesOf(timing.minCardSeconds), framesOf(timing.leadSeconds + samples / timing.sampleRate + timing.tailSeconds));
    const startSample = startFrame * perFrame + lead;
    add({
      n: i + 1, first: false, cue: sound.cue, take: sound.take, name: sound.name, found: Boolean(sound.found),
      lines: layoutCard(pairs ? pairCardBlocks(sound) : soundCardBlocks(sound, i + 1, sounds.length), layout, face),
      soundStartSample: startSample, soundSamples: samples, soundStartSeconds: startSample / timing.sampleRate, soundSeconds: samples / timing.sampleRate,
    }, frames);
  });
  return { kind, fps: timing.fps, sampleRate: timing.sampleRate, width: layout.width, height: layout.height, cards, frames: startFrame, seconds: startFrame / timing.fps, samples: startFrame * perFrame };
}

// ---------------------------------------------------------------------------------------------------------------
// The drawing: one text file a line, and the text of the filter that lays each line on the ground for its frames.

const colourOf = (rgb) => `0x${rgb.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
// A path inside a filter's text: the marks the filter reads as its own are set off.
const inFilter = (path) => `'${String(path).replace(/\\/g, '\\\\').replace(/'/g, "'\\\\\\''").replace(/:/g, '\\:')}'`;

/** The text files of a plan: `{ name, text }` a line, to be written into one folder. */
export function textFilesOf(plan) {
  return plan.cards.flatMap((card) => card.lines.map((line, i) => ({ name: `card-${String(card.n).padStart(3, '0')}-line-${String(i + 1).padStart(2, '0')}.txt`, text: line.text })));
}

/** The filter: a ground of one colour for the whole length, and each line drawn on it for the frames of its card. `paint`: { ground: [r, g, b], ink: [r, g, b] }. */
export function filterOf(plan, paint, { fontFile, textDir }) {
  const parts = [`color=c=${colourOf(paint.ground)}:s=${plan.width}x${plan.height}:r=${plan.fps}:d=${plan.frames / plan.fps},format=yuv420p`];
  for (const card of plan.cards) {
    card.lines.forEach((line, i) => {
      const file = `${textDir}/card-${String(card.n).padStart(3, '0')}-line-${String(i + 1).padStart(2, '0')}.txt`;
      parts.push(`drawtext=fontfile=${inFilter(fontFile)}:textfile=${inFilter(file)}:expansion=none:fontsize=${line.sizePx}:fontcolor=${colourOf(paint.ink)}:x=${line.x}:y=${line.y}:y_align=font:enable='between(n\\,${card.startFrame}\\,${card.startFrame + card.frames - 1})'`);
    });
  }
  return `${parts.join(',\n')}[v]\n`;
}

// ---------------------------------------------------------------------------------------------------------------
// The levels and the samples.

const db = (v) => 20 * Math.log10(v);

/** The highest sample of a sound, as a part of full scale, over all its channels. */
export function peakOfSound(sound) {
  let peak = 0;
  for (const channel of sound.channels) for (let i = 0; i < channel.length; i += 1) { const v = Math.abs(channel[i]); if (v > peak) peak = v; }
  return peak;
}

/**
 * The one gain of a take in the listening file: the gain that puts its highest peak at `aimDb`, and never more
 * turn-up than `maxTurnUpDb`. One number for the whole take; no limiter, no compressor, no gain that moves.
 */
export function takeGain(peakDb, { aimDb, maxTurnUpDb }) {
  need({ peakDb, aimDb, maxTurnUpDb }, ['peakDb', 'aimDb', 'maxTurnUpDb'], 'the gain of a take');
  const asked = aimDb - peakDb;
  const gainDb = Math.min(asked, maxTurnUpDb);
  return { gainDb, askedDb: asked, held: gainDb < asked, peakDb, peakAfterDb: peakDb + gainDb };
}

/**
 * The one gain of a whole file: the gain that brings its loudness to `programLufs`, and where that would lift the
 * true peak over `truePeakMaxDb`, the gain that puts the true peak at that bound: the peak bound wins.
 */
export function wholeGain({ loudnessLufs, truePeakDb }, { programLufs, truePeakMaxDb }) {
  need({ loudnessLufs, truePeakDb, programLufs, truePeakMaxDb }, ['loudnessLufs', 'truePeakDb', 'programLufs', 'truePeakMaxDb'], 'the gain of a whole file');
  const forLoudness = programLufs - loudnessLufs;
  const forPeak = truePeakMaxDb - truePeakDb;
  const gainDb = Math.min(forLoudness, forPeak);
  return { gainDb, forLoudnessDb: forLoudness, forPeakDb: forPeak, peakBoundWon: forPeak < forLoudness, loudnessPlannedLufs: loudnessLufs + gainDb, truePeakPlannedDb: truePeakDb + gainDb };
}

/**
 * The samples of the whole file, `channels` side by side, 32-bit floats: silence, and each sound once at the place
 * its card gives, times its one gain. A sound of one channel sounds alike in every channel; a sound of as many
 * channels as the file is laid as it is; any other count is refused. `sounds[i]` is { channels: Float32Array[] } or
 * null for a sound that is not there; `gainsDb[i]` is that sound's gain.
 */
export function samplesOf(plan, sounds, gainsDb, channels) {
  const out = new Float32Array(plan.samples * channels);
  const cards = plan.cards.filter((c) => !c.first);
  if (cards.length !== sounds.length || gainsDb.length !== sounds.length) throw new Error('the samples of a file: as many sounds and gains as cards');
  cards.forEach((card, i) => {
    const sound = sounds[i];
    if (sound === null) return;
    if (sound.channels.length !== 1 && sound.channels.length !== channels) throw new Error(`${card.take}: ${sound.channels.length} channels in a file of ${channels}`);
    if (sound.channels[0].length !== card.soundSamples) throw new Error(`${card.take}: ${sound.channels[0].length} samples, and its card holds ${card.soundSamples}`);
    const gain = 10 ** (gainsDb[i] / 20);
    for (let c = 0; c < channels; c += 1) {
      const from = sound.channels[sound.channels.length === 1 ? 0 : c];
      for (let s = 0; s < card.soundSamples; s += 1) out[(card.soundStartSample + s) * channels + c] = from[s] * gain;
    }
  });
  return out;
}

/** The whole file's samples times one gain, as new samples. */
export function withGain(samples, gainDb) {
  const gain = 10 ** (gainDb / 20);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) out[i] = samples[i] * gain;
  return out;
}

/** A WAV file of 32-bit float samples: the header, then the samples. */
export function floatWavBytes(samples, { channels, sampleRate }) {
  const data = Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(3, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * channels * 4, 28);
  header.writeUInt16LE(channels * 4, 32);
  header.writeUInt16LE(32, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

/** The loudness of the whole and the true peak, from what ffmpeg's ebur128 writes at its end. */
export function loudnessOf(text) {
  const summary = String(text).slice(String(text).lastIndexOf('Summary:'));
  const loud = /\bI:\s+(-?[\d.]+|-?inf)\s+LUFS/.exec(summary);
  const peak = /\bPeak:\s+(-?[\d.]+|-?inf)\s+dBFS/.exec(summary);
  if (!loud || !peak) throw new Error('the measure of loudness wrote no summary with a loudness and a true peak');
  const number = (t) => (t.endsWith('inf') ? Number.NEGATIVE_INFINITY : Number(t));
  return { loudnessLufs: number(loud[1]), truePeakDb: number(peak[1]) };
}

export const dbOf = db;

// ---------------------------------------------------------------------------------------------------------------
// The proof on a drawn frame, by its bytes (three a pixel: red, green, blue). No frame is opened by anyone.

/**
 * What a frame holds, against its card. `proof`: { groundTolerance, inkThreshold, marginPx, boxPadPx, maxRunPx,
 * widthToleranceOfSize }. A pixel is of the ground when no colour of it is further than `groundTolerance` from the
 * ground's; it is ink when one is further than `inkThreshold`. Faults:
 *   outside the boxes of the card's lines a pixel is not of the ground (a thing drawn that is no line of the card);
 *   ink stands inside the margin of `marginPx` on any side;
 *   a line of the card has no ink in its box, or its ink is narrower or wider than the line by more than
 *   `widthToleranceOfSize` times the size of its letters (a word lost or a word too many is seen; the line's width is
 *   the face's own, as it is drawn: letters joined and pairs drawn together);
 *   a straight run of ink along a row is longer than `maxRunPx`, or one down a column is longer than a line is high.
 */
export function frameFacts(rgb, card, { width, height, ground }, proof) {
  need(proof, ['groundTolerance', 'inkThreshold', 'marginPx', 'boxPadPx', 'maxRunPx', 'widthToleranceOfSize'], 'the proof of a frame');
  if (rgb.length !== width * height * 3) throw new Error(`a frame of ${rgb.length} bytes is not ${width} by ${height}`);
  const boxes = card.lines.map((line) => ({ x0: Math.floor(line.x - proof.boxPadPx), x1: Math.ceil(line.x + line.widthPx + proof.boxPadPx), y0: line.y, y1: line.y + line.heightPx - 1, ink: 0, minX: width, maxX: -1 }));
  const rowBox = new Int32Array(height).fill(-1);
  boxes.forEach((b, i) => { for (let y = Math.max(0, b.y0); y <= Math.min(height - 1, b.y1); y += 1) rowBox[y] = i; });
  const facts = {
    ink: 0, inkBox: { minX: width, maxX: -1, minY: height, maxY: -1 }, groundFurthest: 0, notGroundOutside: 0, inkInMargin: 0,
    longestRunAlong: 0, longestRunDown: 0, corners: [0, width - 1, (height - 1) * width, height * width - 1].map((p) => [rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]]),
  };
  const down = new Int32Array(width);
  for (let y = 0; y < height; y += 1) {
    const box = rowBox[y] === -1 ? null : boxes[rowBox[y]];
    let run = 0;
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 3;
      const far = Math.max(Math.abs(rgb[at] - ground[0]), Math.abs(rgb[at + 1] - ground[1]), Math.abs(rgb[at + 2] - ground[2]));
      const inBox = box !== null && x >= box.x0 && x <= box.x1;
      if (!inBox) {
        if (far > facts.groundFurthest) facts.groundFurthest = far;
        if (far > proof.groundTolerance) facts.notGroundOutside += 1;
      }
      if (far > proof.inkThreshold) {
        facts.ink += 1;
        if (x < facts.inkBox.minX) facts.inkBox.minX = x;
        if (x > facts.inkBox.maxX) facts.inkBox.maxX = x;
        if (y < facts.inkBox.minY) facts.inkBox.minY = y;
        if (y > facts.inkBox.maxY) facts.inkBox.maxY = y;
        if (x < proof.marginPx || x >= width - proof.marginPx || y < proof.marginPx || y >= height - proof.marginPx) facts.inkInMargin += 1;
        if (inBox) { box.ink += 1; if (x < box.minX) box.minX = x; if (x > box.maxX) box.maxX = x; }
        run += 1;
        down[x] += 1;
        if (run > facts.longestRunAlong) facts.longestRunAlong = run;
        if (down[x] > facts.longestRunDown) facts.longestRunDown = down[x];
      } else { run = 0; down[x] = 0; }
    }
  }
  const highest = Math.max(...card.lines.map((l) => l.heightPx));
  const faults = [];
  if (facts.notGroundOutside > 0) faults.push(`${facts.notGroundOutside} pixels outside the lines of the card are not of the ground (the furthest by ${facts.groundFurthest})`);
  if (facts.inkInMargin > 0) faults.push(`${facts.inkInMargin} pixels of ink stand inside the margin of ${proof.marginPx} px`);
  facts.lines = boxes.map((b, i) => {
    const line = card.lines[i];
    const inkWidth = b.ink === 0 ? 0 : b.maxX - b.minX + 1;
    if (b.ink === 0) faults.push(`line ${i + 1} (${JSON.stringify(line.text)}) has no ink`);
    else if (Math.abs(inkWidth - line.widthPx) > proof.widthToleranceOfSize * line.sizePx) faults.push(`line ${i + 1} (${JSON.stringify(line.text)}): its ink is ${inkWidth} px wide and the line is ${line.widthPx.toFixed(1)} px`);
    return { ink: b.ink, inkWidth, widthPx: line.widthPx, apart: inkWidth - line.widthPx, apartOfSize: (inkWidth - line.widthPx) / line.sizePx };
  });
  if (facts.longestRunAlong > proof.maxRunPx) faults.push(`a straight run of ink ${facts.longestRunAlong} px long along a row (the longest allowed: ${proof.maxRunPx})`);
  if (facts.longestRunDown > highest) faults.push(`a straight run of ink ${facts.longestRunDown} px long down a column (a line is ${highest} px high)`);
  facts.linesWithInk = facts.lines.filter((l) => l.ink > 0).length;
  facts.linesPlanned = card.lines.length;
  facts.faults = faults;
  return facts;
}

/** The frames of a plan that are proved: of each card its first, its middle and its last, by number. */
export function proofFrames(plan) {
  return plan.cards.flatMap((card) => [...new Set([card.startFrame, card.startFrame + Math.floor(card.frames / 2), card.startFrame + card.frames - 1])].map((frame) => ({ frame, n: card.n })));
}

/** The time list: one row a card, with the start of the card, the start and the length of its sound, and its gain. */
export function timeListOf(plan, rows) {
  const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${(seconds % 60).toFixed(2).padStart(5, '0')}`;
  const out = ['number | cue and take | card starts | sound starts | sound length s | peak as it is dBFS | gain dB | peak after dBFS | note'];
  for (const card of plan.cards) {
    if (card.first) { out.push(`0 | the first card | ${clock(card.startSeconds)} | | | | | | ${card.seconds.toFixed(2)} s of words, no sound`); continue; }
    const row = rows[card.n - 1];
    const fixed = (v) => (isNumber(v) ? v.toFixed(2) : '');
    out.push(`${card.n} | ${card.take} | ${clock(card.startSeconds)} | ${card.found ? clock(card.soundStartSeconds) : ''} | ${card.found ? card.soundSeconds.toFixed(2) : ''} | ${fixed(row.peakDb)} | ${fixed(row.gainDb)} | ${fixed(row.peakAfterDb)} | ${row.note ?? ''}`);
  }
  return `${out.join('\n')}\n`;
}
