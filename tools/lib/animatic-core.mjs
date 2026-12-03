// The picture side of the rough cut, by code alone: a window of a picture is brought down to the size
// of the preview, and the first pick-up message is laid over it as floating words. No picture is shown
// larger than its own pixels, and nothing else is ever drawn on one. The label of a shot stands in a
// plain band under the picture, never across it (kit/05-ARCHITECTURE.md, Rendering).
// kit/08-BUILD-ORDER.md, Phase 1, step 4. Only whole-number and plain float sums here, so the same
// cut list gives the same frames each time.
import { windowAt, moveEnds, windowPx } from './cut-core.mjs';

const EPS = 1e-6;

/**
 * For each of `n` outputs, the source cells its span covers and how much of the span each one is.
 * The span of output i is [start + i * step, start + (i + 1) * step), step = size / n.
 * Throws when a source cell would be shown larger than it is (step under 1).
 */
export function tapsOf(start, size, n, limit) {
  const step = size / n;
  if (step < 1 - EPS) throw new Error(`a window of ${size} over ${n} would show the picture larger than its own pixels`);
  const most = Math.ceil(step) + 1;
  const first = new Int32Array(n);
  const count = new Int32Array(n);
  const weight = new Float32Array(n * most);
  for (let i = 0; i < n; i += 1) {
    const a = start + i * step;
    const b = a + step;
    const s0 = Math.floor(a);
    let c = 0;
    for (let s = s0; s < b && c < most; s += 1) {
      const part = (Math.min(b, s + 1) - Math.max(a, s)) / step;
      if (part <= 0) continue;
      if (c === 0) first[i] = s;
      weight[i * most + c] = part;
      c += 1;
    }
    count[i] = c;
  }
  const clamp = (s) => (s < 0 ? 0 : s >= limit ? limit - 1 : s);
  return { first, count, weight, most, clamp, low: clamp(first[0]), high: clamp(first[n - 1] + count[n - 1] - 1) };
}

/**
 * Brings the window `win` ({x, y, w, h} in the picture's own pixels, floats) of `src`
 * ({data, width, height, channels}) down to `out.width` by `out.height`. Each output pixel is the mean
 * of the part of the picture it covers. Returns the bytes, row by row.
 */
export function resample(src, win, out, into = null) {
  const ch = src.channels;
  const xt = tapsOf(win.x, win.w, out.width, src.width);
  const yt = tapsOf(win.y, win.h, out.height, src.height);
  const rows = yt.high - yt.low + 1;
  const rowLen = out.width * ch;
  const mid = new Float32Array(rows * rowLen);
  const data = src.data;
  const most = xt.most;
  // Where each tap of each output column starts in a row of the picture.
  const tapAt = new Int32Array(out.width * most);
  for (let ox = 0; ox < out.width; ox += 1) for (let k = 0; k < xt.count[ox]; k += 1) tapAt[ox * most + k] = xt.clamp(xt.first[ox] + k) * ch;
  const xCount = xt.count; const xWeight = xt.weight;
  for (let r = 0; r < rows; r += 1) {
    const from = (yt.low + r) * src.width * ch;
    let to = r * rowLen;
    if (ch === 3) {
      for (let ox = 0; ox < out.width; ox += 1, to += 3) {
        const n = xCount[ox]; const w0 = ox * most;
        let s0 = 0; let s1 = 0; let s2 = 0;
        for (let k = 0; k < n; k += 1) { const w = xWeight[w0 + k]; const at = from + tapAt[w0 + k]; s0 += data[at] * w; s1 += data[at + 1] * w; s2 += data[at + 2] * w; }
        mid[to] = s0; mid[to + 1] = s1; mid[to + 2] = s2;
      }
    } else {
      for (let ox = 0; ox < out.width; ox += 1) {
        const n = xCount[ox]; const w0 = ox * most;
        for (let c = 0; c < ch; c += 1) {
          let sum = 0;
          for (let k = 0; k < n; k += 1) sum += data[from + tapAt[w0 + k] + c] * xWeight[w0 + k];
          mid[to + ox * ch + c] = sum;
        }
      }
    }
  }
  const dst = into ?? new Uint8Array(out.width * out.height * ch);
  const sum = new Float32Array(rowLen);
  for (let oy = 0; oy < out.height; oy += 1) {
    const n = yt.count[oy]; const f = yt.first[oy]; const w0 = oy * yt.most;
    for (let k = 0; k < n; k += 1) {
      const w = yt.weight[w0 + k];
      const from = (yt.clamp(f + k) - yt.low) * rowLen;
      if (k === 0) for (let i = 0; i < rowLen; i += 1) sum[i] = mid[from + i] * w;
      else for (let i = 0; i < rowLen; i += 1) sum[i] += mid[from + i] * w;
    }
    const to = oy * rowLen;
    for (let i = 0; i < rowLen; i += 1) { const v = Math.round(sum[i]); dst[to + i] = v < 0 ? 0 : v > 255 ? 255 : v; }
  }
  return dst;
}

/** A soft copy of a one-channel mask: three passes of a mean over 2 * radius + 1 cells, each way. */
export function soften(mask, width, height, radius) {
  const r = Math.max(0, Math.round(radius));
  if (r === 0) return Uint8Array.from(mask);
  let a = Float32Array.from(mask);
  let b = new Float32Array(a.length);
  const span = 2 * r + 1;
  const pass = (src, dst, n, stride, lines, lineStride) => {
    for (let l = 0; l < lines; l += 1) {
      const base = l * lineStride;
      let sum = 0;
      for (let i = -r; i <= r; i += 1) sum += src[base + Math.min(n - 1, Math.max(0, i)) * stride];
      for (let i = 0; i < n; i += 1) {
        dst[base + i * stride] = sum / span;
        sum += src[base + Math.min(n - 1, i + r + 1) * stride] - src[base + Math.max(0, i - r) * stride];
      }
    }
  };
  for (let p = 0; p < 3; p += 1) {
    pass(a, b, width, 1, height, width);
    pass(b, a, height, width, width, 1);
  }
  return Uint8Array.from(a, (v) => Math.round(v));
}

/** A mask moved by whole pixels; what comes in from outside is empty. */
export function shifted(mask, width, height, dx, dy) {
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    const sy = y - dy; if (sy < 0 || sy >= height) continue;
    for (let x = 0; x < width; x += 1) { const sx = x - dx; if (sx >= 0 && sx < width) out[y * width + x] = mask[sy * width + sx]; }
  }
  return out;
}

/** The smallest box round everything in a mask that is not empty, or null. */
export function boxOf(mask, width, height) {
  let x0 = width; let y0 = height; let x1 = -1; let y1 = -1;
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) if (mask[y * width + x] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

/**
 * How strongly the message is seen on frame `i` of its shot: 0 to 1, coming and going over fadeBeats.
 * Words that are there from the first frame of the shot do not come: they stand, as they do in the world
 * before the walker reaches them. They are gone on the frame of toBeat, the frame their thing is picked up.
 */
export function messageStrength(message, i, framesPerBeat) {
  const from = message.fromBeat * framesPerBeat;
  const to = message.toBeat * framesPerBeat;
  const fade = message.fadeBeats * framesPerBeat;
  if (i < from || i >= to) return 0;
  if (fade <= 0) return 1;
  const coming = from <= 0 ? 1 : (i - from) / fade;
  return Math.max(0, Math.min(1, coming, (to - i) / fade));
}

/**
 * Lays the floating words over a frame (rgb bytes): first their soft dark shadow, then the letters.
 * `letters` and `shadow` are one-channel masks already brought to the frame's size.
 */
export function layWords(frame, letters, shadow, look, strength) {
  if (strength <= 0) return frame;
  const [lr, lg, lb] = look.letters; const [sr, sg, sb] = look.shadow;
  const sk = look.shadowStrength * strength / 255; const lk = strength / 255;
  for (let p = 0, i = 0; p < letters.length; p += 1, i += 3) {
    const s = shadow[p]; const l = letters[p];
    if (s === 0 && l === 0) continue;
    const sa = s * sk; const la = l * lk;
    frame[i] = Math.round((frame[i] * (1 - sa) + sr * sa) * (1 - la) + lr * la);
    frame[i + 1] = Math.round((frame[i + 1] * (1 - sa) + sg * sa) * (1 - la) + lg * la);
    frame[i + 2] = Math.round((frame[i + 2] * (1 - sa) + sb * sa) * (1 - la) + lb * la);
  }
  return frame;
}

/** The window of a shot on its frame `i`, in the picture's own pixels. */
export function shotWindow(shot, preview, i) {
  const ends = moveEnds(shot.move, shot.pictureSize, preview);
  return windowAt(ends, shot.pictureSize, preview, i, shot.frames);
}

/** True where the window of a shot never moves, so that one frame serves the whole shot. */
export function holdsStill(shot) {
  return shot.move.kind === 'whole';
}

/**
 * One frame of a shot. `picture` is {data, width, height, channels: 3}; `words` is null or
 * {letters, shadow, look} with the masks at the picture's size.
 */
export function shotFrame(shot, picture, preview, i, framesPerBeat, words = null, label = null) {
  const win = shotWindow(shot, preview, i);
  // With a label the picture is set in its rectangle above the band; the window keeps the shape of the preview.
  const size = label ? { width: label.layout.picture.width, height: label.layout.picture.height } : preview;
  const frame = resample(picture, win, size);
  if (shot.message && words) {
    const strength = messageStrength(shot.message, i, framesPerBeat);
    if (strength > 0) {
      const one = (data) => resample({ data, width: picture.width, height: picture.height, channels: 1 }, win, size);
      layWords(frame, one(words.letters), one(words.shadow), words.look, strength);
    }
  }
  return label ? setOverBand(frame, preview, label) : frame;
}

/**
 * The numbers of the rough cut, read from `film.roughCut` of the config: the quality and the encoder's
 * numbers, the look of the floating words, the label under the picture, the steps of the copy for the
 * page. With them, from `tools.animatic`: `folder`, where the tool writes, and `file`, the words of the
 * file it writes. Throws with the name of every key that is missing or is no number (or no colour of
 * three bytes, or no name).
 */
export function roughCutNumbers(config) {
  const from = config?.film?.roughCut;
  const wrong = [];
  const at = (path) => path.split('.').reduce((o, k) => (o === null || typeof o !== 'object' ? undefined : o[k]), from);
  const number = (path) => { const v = at(path); if (typeof v !== 'number' || !Number.isFinite(v)) wrong.push(`film.roughCut.${path}`); return v; };
  const colour = (path) => { const v = at(path); if (!Array.isArray(v) || v.length !== 3 || v.some((c) => !Number.isInteger(c) || c < 0 || c > 255)) wrong.push(`film.roughCut.${path}`); return v; };
  const name = (path) => { const v = at(path); if (typeof v !== 'string' || !v.trim()) wrong.push(`film.roughCut.${path}`); return v; };
  const fonts = at('fonts');
  if (!Array.isArray(fonts) || fonts.length === 0 || fonts.some((f) => typeof f !== 'string' || !f.trim())) wrong.push('film.roughCut.fonts');
  const numbers = {
    quality: number('quality'),
    fonts,
    encoder: { threads: number('encoder.threads'), aqMode: number('encoder.aqMode'), preset: name('encoder.preset'), filter: name('encoder.filter') },
    words: {
      letters: colour('words.letters'), shadow: colour('words.shadow'), shadowStrength: number('words.shadowStrength'),
      shadowGain: number('words.shadowGain'), softPart: number('words.softPart'), dropPart: number('words.dropPart'),
    },
    label: {
      bandPart: number('label.bandPart'), letterPart: number('label.letterPart'), baselinePart: number('label.baselinePart'),
      clearPart: number('label.clearPart'), marginPart: number('label.marginPart'), ground: colour('label.ground'), letters: colour('label.letters'),
    },
    pageCopy: {
      roughestQuality: number('pageCopy.roughestQuality'), qualityStep: number('pageCopy.qualityStep'), smallQualityStep: number('pageCopy.smallQualityStep'),
      preset: name('pageCopy.preset'), mark: name('pageCopy.mark'),
    },
  };
  // The folder and the words of the file stand in `tools.animatic`, each with its note.
  const tool = config?.tools?.animatic;
  const toolAt = (path) => path.split('.').reduce((o, k) => (o === null || typeof o !== 'object' ? undefined : o[k]), tool);
  const word = (path) => { const v = toolAt(path); if (typeof v !== 'string' || !v.trim()) wrong.push(`tools.animatic.${path}`); return v; };
  const plain = toolAt('file.plain');
  if (!Array.isArray(plain) || plain.length === 0 || plain.some((w) => typeof w !== 'string' || !w.trim())) wrong.push('tools.animatic.file.plain');
  numbers.folder = word('folder');
  numbers.file = {
    encoder: word('file.encoder'), codec: word('file.codec'), pixelFormat: word('file.pixelFormat'),
    colour: { space: word('file.colour.space'), primaries: word('file.colour.primaries'), transfer: word('file.colour.transfer'), range: word('file.colour.range') },
    plain, start: word('file.start'),
  };
  if (wrong.length) throw new Error(`config/showcase.json holds no number (or no colour of three bytes, or no name) in ${wrong.join(', ')}`);
  return numbers;
}

/**
 * The words of the file as ffmpeg takes them, from `numbers.file` of roughCutNumbers (`tools.animatic.file`):
 * { codec, pixels, colour, plain, start }, each a list of arguments in the order they are given.
 */
export function fileArgs(file) {
  return {
    codec: ['-c:v', file.encoder],
    pixels: ['-pix_fmt', file.pixelFormat],
    colour: ['-colorspace', file.colour.space, '-color_primaries', file.colour.primaries, '-color_trc', file.colour.transfer, '-color_range', file.colour.range],
    plain: [...file.plain],
    start: ['-movflags', file.start],
  };
}

/** The label of a shot: its id as the cut list has it; then the name of its picture in `keys` and its bars. */
export function labelText(shot, idAlone = false) {
  if (typeof shot.id !== 'string' || !shot.id) throw new Error('a shot with no id has no label');
  return idAlone ? shot.id : `${shot.id}   ${shot.picture}   ${shot.bars} ${shot.bars === 1 ? 'bar' : 'bars'}`;
}

/**
 * Where the picture and the band of the label stand in a frame of the preview's size. The band lies under
 * the picture, across the whole width, and is `bandPart` of the frame's height. The picture keeps the
 * shape of the frame to the pixel, stands at the top and in the middle, and what is left at its two sides
 * is the same plain ground as the band. Throws where the shape could not be kept.
 */
export function labelLayout(preview, bandPart) {
  const band = preview.height * bandPart;
  if (!(bandPart > 0 && bandPart < 1) || !Number.isInteger(band)) throw new Error(`a band of ${bandPart} of ${preview.height} pixels is not a whole number of pixels`);
  const height = preview.height - band;
  if ((preview.width * height) % preview.height !== 0) throw new Error(`a picture ${height} pixels high does not keep the shape of ${preview.width}x${preview.height} to the pixel`);
  const width = (preview.width * height) / preview.height;
  if ((preview.width - width) % 2 !== 0) throw new Error(`a picture ${width} pixels wide cannot stand in the middle of ${preview.width} pixels`);
  return { picture: { x: (preview.width - width) / 2, y: 0, width, height }, band: { x: 0, y: height, width: preview.width, height: band } };
}

/**
 * A frame of the preview's size: the plain ground, the picture (rgb bytes at the size of its rectangle)
 * set in its rectangle unchanged, and the label's letters in the band under it. `label` is
 * {layout, ground, letters, mask}; the mask is one channel at the band's size, so that no letter of the
 * label can reach the picture.
 */
export function setOverBand(picture, preview, label) {
  const { layout, ground, letters, mask } = label;
  const { picture: at, band } = layout;
  if (picture.length !== at.width * at.height * 3) throw new Error(`the picture is ${picture.length} bytes; its rectangle of ${at.width}x${at.height} takes ${at.width * at.height * 3}`);
  if (mask.length !== band.width * band.height) throw new Error(`the mask of the label is ${mask.length} bytes; the band of ${band.width}x${band.height} takes ${band.width * band.height}`);
  if (at.y + at.height > band.y) throw new Error('the band of the label does not lie under the picture');
  const frame = new Uint8Array(preview.width * preview.height * 3);
  for (let i = 0; i < frame.length; i += 3) { frame[i] = ground[0]; frame[i + 1] = ground[1]; frame[i + 2] = ground[2]; }
  for (let y = 0; y < at.height; y += 1) frame.set(picture.subarray(y * at.width * 3, (y + 1) * at.width * 3), ((at.y + y) * preview.width + at.x) * 3);
  for (let y = 0; y < band.height; y += 1) {
    for (let x = 0; x < band.width; x += 1) {
      const a = mask[y * band.width + x] / 255;
      if (a === 0) continue;
      const i = ((band.y + y) * preview.width + band.x + x) * 3;
      for (let c = 0; c < 3; c += 1) frame[i + c] = Math.round(ground[c] * (1 - a) + letters[c] * a);
    }
  }
  return frame;
}

/**
 * Whether the letters of a label (their box in the band's mask, from boxOf) fit: under the picture's width,
 * and with `clear` pixels of plain ground above and below them inside the band.
 */
export function labelFits(box, layout, clear) {
  if (!box) return false;
  const { picture, band } = layout;
  return box.x0 >= picture.x && box.x1 <= picture.x + picture.width - 1 && box.y0 >= clear && box.y1 <= band.height - 1 - clear;
}

/** Whether the box of the words lies inside the window of the shot on each frame the words are seen. */
export function wordsInside(shot, preview, box, framesPerBeat) {
  for (let i = 0; i < shot.frames; i += 1) {
    if (messageStrength(shot.message, i, framesPerBeat) <= 0) continue;
    const w = shotWindow(shot, preview, i);
    if (box.x0 < w.x || box.y0 < w.y || box.x1 + 1 > w.x + w.w || box.y1 + 1 > w.y + w.h) return false;
  }
  return true;
}

/** The boxes of an MP4, top of the file only: [{type, at, size}]. */
export function topBoxes(buffer) {
  const boxes = [];
  let at = 0;
  while (at + 8 <= buffer.length) {
    let size = buffer.readUInt32BE(at);
    const type = buffer.toString('latin1', at + 4, at + 8);
    if (size === 1 && at + 16 <= buffer.length) size = Number(buffer.readBigUInt64BE(at + 8));
    if (size === 0) size = buffer.length - at;
    if (size < 8) break;
    boxes.push({ type, at, size });
    at += size;
  }
  return boxes;
}

/** The names of the chunks of a PNG, in order. */
export function pngChunks(buffer) {
  const names = [];
  let at = 8;
  while (at + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(at);
    names.push(buffer.toString('latin1', at + 4, at + 8));
    at += 12 + length;
  }
  return names;
}

export { windowPx };
