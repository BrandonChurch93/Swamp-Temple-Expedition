// The letters of the words that float in the world (kit/03-METHOD.md, Words in the world), as plain numbers:
// a line of text is set from the outlines of one font and filled into a small picture of two channels, the
// letters and their soft shadow. No text of the machine is used: a browser's own letters differ from machine to
// machine, and these may not. Every step is whole-number or plain arithmetic (+ - * / and the square root), so
// the same text gives the same bytes on every machine. No three.js and no font reader here: src/core/words-font.ts
// reads the font, src/core/words.ts draws the picture in the world.

/** One step of an outline, in the font's own units with y up. */
export type PathStep =
  | { type: 'M' | 'L'; x: number; y: number }
  | { type: 'Q'; x1: number; y1: number; x: number; y: number }
  | { type: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
  | { type: 'Z' };

/** As much of a font as a line of letters needs. Sizes are in the font's own units. */
export interface LetterFont {
  /** The height of a capital letter above the line it stands on. */
  capHeight: number;
  /** One letter: how far the pen moves on, and its outline. Throws on a letter the font does not hold. */
  glyph(letter: string): { advance: number; path: readonly PathStep[] };
  /** How far the pen is moved between two letters that stand side by side (below nothing: together). A font without it moves no pair. */
  kern?(before: string, after: string): number;
}

/** The numbers of the letters' picture. Each is a key of `engine` in config/showcase.json. */
export interface LetterNumbers {
  /** How many pixels of the picture a capital letter is high. */
  pixelsPerLetterHeight: number;
  /** The widest a picture may be, in pixels: a longer line is filled smaller. */
  maxWidthPx: number;
  /** How far the shadow's soft edge reaches past a letter, in heights of a capital. */
  shadowReachLetterHeights: number;
  /** How far below its letter the shadow lies, in heights of a capital. */
  shadowDropLetterHeights: number;
  /** How far the soft edge of the stronger shadow reaches past a letter, in heights of a capital. Left out, or under the shadow's own reach: the shadow's own. */
  strongerReachLetterHeights?: number;
}

/** A line of letters, filled. Its middle is the middle of the line's width and of a capital's height. */
export interface LetterPicture {
  text: string;
  widthPx: number;
  heightPx: number;
  /** Two bytes a pixel, row by row from the top: how much of the pixel a letter covers, and how much its shadow. */
  data: Uint8Array;
  /** One byte a pixel, row by row from the top: the shadow softened as far as the stronger shadow reaches. */
  wide: Uint8Array;
  /** The pixels a capital is high in this picture: the number asked for, or fewer for a line that would be too wide. */
  pixelsPerLetterHeight: number;
  /** The width of the line of letters alone and the size of the whole picture, in heights of a capital. */
  lineLetterHeights: number;
  widthLetterHeights: number;
  heightLetterHeights: number;
  /** How far the shadow and the wide picture reach past a letter as they are filled here, in heights of a capital: the whole pixels of the softening over the pixels a capital is high. */
  reachLetterHeights: number;
  wideLetterHeights: number;
}

/** Where the pen stands before each letter of a line and where it stands after the last, in the font's units: the letters' own widths, one after another, and what the font moves each pair. */
function penOf(font: LetterFont, text: string): { before: number[]; end: number } {
  const before: number[] = [];
  let [pen, last] = [0, null as string | null];
  for (const letter of text) {
    if (last !== null && font.kern) pen += font.kern(last, letter);
    before.push(pen);
    pen += font.glyph(letter).advance;
    last = letter;
  }
  return { before, end: pen };
}

/** The width of a line of letters, in heights of a capital: the letters' own widths, one after another, and what the font moves each pair. */
export function lineWidth(font: LetterFont, text: string): number {
  return penOf(font, text).end / font.capHeight;
}

/** How many straight pieces a curve is cut into: more for a curve that bends further, so that none is seen. */
function pieces(bend: number): number {
  // A piece strays from its curve by about bend / (4 n n) pixels; a tenth of a pixel is held.
  return Math.max(1, Math.min(64, Math.ceil(Math.sqrt(bend * 2.5))));
}

/**
 * Adds one straight edge to the sums of a picture: for each pixel it crosses, the share of the pixel that lies to
 * its right, signed by the way the edge runs. A running sum along each row then gives how much of each pixel the
 * outline covers, exactly, with no sample taken. `sums` is `width` + 2 wide.
 */
function addEdge(sums: Float64Array, stride: number, rows: number, ax: number, ay: number, bx: number, by: number): void {
  if (ay === by) return;
  const way = ay < by ? 1 : -1;
  const [x0, y0, x1, y1] = way > 0 ? [ax, ay, bx, by] : [bx, by, ax, ay];
  const slope = (x1 - x0) / (y1 - y0);
  let x = x0;
  if (y0 < 0) x -= y0 * slope;
  const last = Math.min(rows, Math.ceil(y1));
  for (let row = Math.max(0, Math.floor(y0)); row < last; row += 1) {
    const at = row * stride;
    const tall = Math.min(row + 1, y1) - Math.max(row, y0);
    const next = x + slope * tall;
    const d = tall * way;
    const left = x < next ? x : next;
    const right = x < next ? next : x;
    const first = Math.floor(left);
    const end = Math.ceil(right);
    if (end <= first + 1) {
      const middle = 0.5 * (x + next) - first;
      sums[at + first] += d - d * middle;
      sums[at + first + 1] += d * middle;
    } else {
      const s = 1 / (right - left);
      const inFirst = left - first;
      const a0 = 0.5 * s * (1 - inFirst) * (1 - inFirst);
      const inLast = right - end + 1;
      const am = 0.5 * s * inLast * inLast;
      sums[at + first] += d * a0;
      if (end === first + 2) sums[at + first + 1] += d * (1 - a0 - am);
      else {
        const a1 = s * (1.5 - inFirst);
        sums[at + first + 1] += d * (a1 - a0);
        for (let i = first + 2; i < end - 1; i += 1) sums[at + i] += d * s;
        const a2 = a1 + (end - first - 3) * s;
        sums[at + end - 1] += d * (1 - a2 - am);
      }
      sums[at + end] += d * am;
    }
    x = next;
  }
}

/** Adds an outline to the sums: `toX` and `toY` place a point of the font in the picture, in pixels with y down. */
function addOutline(sums: Float64Array, stride: number, rows: number, path: readonly PathStep[], toX: (x: number) => number, toY: (y: number) => number): void {
  let [startX, startY, penX, penY] = [0, 0, 0, 0];
  const lineTo = (x: number, y: number): void => {
    addEdge(sums, stride, rows, penX, penY, x, y);
    penX = x;
    penY = y;
  };
  for (const step of path) {
    if (step.type === 'M') {
      if (penX !== startX || penY !== startY) lineTo(startX, startY);
      startX = penX = toX(step.x);
      startY = penY = toY(step.y);
    } else if (step.type === 'L') lineTo(toX(step.x), toY(step.y));
    else if (step.type === 'Q') {
      const [ax, ay, cx, cy, bx, by] = [penX, penY, toX(step.x1), toY(step.y1), toX(step.x), toY(step.y)];
      const n = pieces(Math.abs(ax - 2 * cx + bx) + Math.abs(ay - 2 * cy + by));
      for (let i = 1; i < n; i += 1) {
        const t = i / n;
        const u = 1 - t;
        lineTo(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by);
      }
      lineTo(bx, by);
    } else if (step.type === 'C') {
      const [ax, ay, cx, cy, dx, dy, bx, by] = [penX, penY, toX(step.x1), toY(step.y1), toX(step.x2), toY(step.y2), toX(step.x), toY(step.y)];
      const bend = Math.max(Math.abs(ax - 2 * cx + dx) + Math.abs(ay - 2 * cy + dy), Math.abs(cx - 2 * dx + bx) + Math.abs(cy - 2 * dy + by));
      const n = pieces(3 * bend);
      for (let i = 1; i < n; i += 1) {
        const t = i / n;
        const u = 1 - t;
        lineTo(u * u * u * ax + 3 * u * u * t * cx + 3 * u * t * t * dx + t * t * t * bx, u * u * u * ay + 3 * u * u * t * cy + 3 * u * t * t * dy + t * t * t * by);
      }
      lineTo(bx, by);
    } else lineTo(startX, startY);
  }
  if (penX !== startX || penY !== startY) lineTo(startX, startY);
}

/** How much of each pixel a set of outlines covers, 0 to 255, row by row from the top. */
export function fill(width: number, height: number, add: (edges: (path: readonly PathStep[], toX: (x: number) => number, toY: (y: number) => number) => void) => void): Uint8Array {
  const stride = width + 2;
  const sums = new Float64Array(stride * height);
  add((path, toX, toY) => addOutline(sums, stride, height, path, toX, toY));
  const out = new Uint8Array(width * height);
  for (let row = 0; row < height; row += 1) {
    let running = 0;
    for (let x = 0; x < width; x += 1) {
      running += sums[row * stride + x];
      const covered = running < 0 ? -running : running;
      out[row * width + x] = covered >= 1 ? 255 : Math.floor(covered * 255 + 0.5);
    }
  }
  return out;
}

/** One pass of a soft edge: each pixel becomes the mean of the pixels up to `reach` to either side of it along a row or a column. Whole numbers only. */
function soften(from: Uint8Array, width: number, height: number, reach: number, alongRows: boolean): Uint8Array {
  const out = new Uint8Array(from.length);
  const [lines, length, step, lineStep] = alongRows ? [height, width, 1, width] : [width, height, width, 1];
  const span = 2 * reach + 1;
  for (let line = 0; line < lines; line += 1) {
    const start = line * lineStep;
    let sum = 0;
    for (let i = 0; i <= reach && i < length; i += 1) sum += from[start + i * step];
    for (let i = 0; i < length; i += 1) {
      out[start + i * step] = Math.floor((sum + (span >> 1)) / span);
      const leaves = i - reach;
      const enters = i + reach + 1;
      if (leaves >= 0) sum -= from[start + leaves * step];
      if (enters < length) sum += from[start + enters * step];
    }
  }
  return out;
}

/** How many times the shadow is softened along each way: three passes of a mean come close to a bell. */
const SOFTEN_PASSES = 3;

/** The size of the picture of a line, before it is filled: its pixels, and where the line and the first letter lie in it. */
function frameOf(font: LetterFont, text: string, n: LetterNumbers): { perHeight: number; widthPx: number; heightPx: number; lineLetterHeights: number; leftPx: number; baselinePx: number; reachPx: number; widePx: number; dropPx: number } {
  const lineLetterHeights = lineWidth(font, text);
  // How far the line's own letters rise above the line they stand on and hang below it, from their outlines.
  let [top, foot] = [font.capHeight, 0];
  for (const letter of text) {
    for (const step of font.glyph(letter).path) {
      if (step.type === 'Z') continue;
      const ys = step.type === 'Q' ? [step.y1, step.y] : step.type === 'C' ? [step.y1, step.y2, step.y] : [step.y];
      for (const y of ys) {
        if (y > top) top = y;
        if (y < foot) foot = y;
      }
    }
  }
  const rise = top / font.capHeight;
  const hang = -foot / font.capHeight;
  // Above and below the middle of a capital the picture is as high as the taller of the two sides needs, so that its middle is the line's.
  const halfLetterHeights = Math.max(rise - 0.5, hang + 0.5);
  // The wider of the two shadows sets the margin: the stronger one reaches further than the look's own.
  const wideLetterHeights = Math.max(n.shadowReachLetterHeights, n.strongerReachLetterHeights ?? 0);
  const marginLetterHeights = wideLetterHeights + n.shadowDropLetterHeights;
  const wide = lineLetterHeights + 2 * marginLetterHeights;
  let perHeight = Math.max(1, Math.floor(n.pixelsPerLetterHeight));
  // Two pixels of nothing stay at each side, so that no letter touches the edge of its picture.
  if (wide * perHeight + 4 > n.maxWidthPx) perHeight = Math.max(1, Math.floor((n.maxWidthPx - 4) / wide));
  const reachPx = Math.max(0, Math.round((n.shadowReachLetterHeights * perHeight) / SOFTEN_PASSES)) * SOFTEN_PASSES;
  const widePx = Math.max(reachPx, Math.round((wideLetterHeights * perHeight) / SOFTEN_PASSES) * SOFTEN_PASSES);
  const dropPx = Math.round(n.shadowDropLetterHeights * perHeight);
  const marginPx = widePx + dropPx + 2;
  const halfWidthPx = Math.ceil((lineLetterHeights * perHeight) / 2) + marginPx;
  const halfHeightPx = Math.ceil(halfLetterHeights * perHeight) + marginPx;
  return {
    perHeight,
    widthPx: 2 * halfWidthPx,
    heightPx: 2 * halfHeightPx,
    lineLetterHeights,
    leftPx: halfWidthPx - (lineLetterHeights * perHeight) / 2,
    baselinePx: halfHeightPx + perHeight / 2,
    reachPx,
    widePx,
    dropPx,
  };
}

/** The size a line of letters takes in the world, in heights of a capital, without filling it. */
export function lineSize(font: LetterFont, text: string, n: LetterNumbers): { lineLetterHeights: number; widthLetterHeights: number; heightLetterHeights: number } {
  const f = frameOf(font, text, n);
  return { lineLetterHeights: f.lineLetterHeights, widthLetterHeights: f.widthPx / f.perHeight, heightLetterHeights: f.heightPx / f.perHeight };
}

/** Sets a line of text and fills it: the letters, and their shadow softened and laid a little lower. */
export function letterPicture(font: LetterFont, text: string, n: LetterNumbers): LetterPicture {
  const f = frameOf(font, text, n);
  const scale = f.perHeight / font.capHeight;
  const letters = fill(f.widthPx, f.heightPx, (edges) => {
    const pen = penOf(font, text).before;
    let i = 0;
    for (const letter of text) {
      const left = f.leftPx + pen[i] * scale;
      edges(font.glyph(letter).path, (x) => left + x * scale, (y) => f.baselinePx - y * scale);
      i += 1;
    }
  });
  // The shadow: the letters, a little lower, softened along the rows and along the columns.
  const lowered = new Uint8Array(letters.length);
  for (let row = f.dropPx; row < f.heightPx; row += 1) lowered.set(letters.subarray((row - f.dropPx) * f.widthPx, (row - f.dropPx + 1) * f.widthPx), row * f.widthPx);
  const softened = (reachPx: number): Uint8Array => {
    let out: Uint8Array = lowered;
    const reach = reachPx / SOFTEN_PASSES;
    if (reach > 0) {
      for (let pass = 0; pass < SOFTEN_PASSES; pass += 1) out = soften(soften(out, f.widthPx, f.heightPx, reach, true), f.widthPx, f.heightPx, reach, false);
    }
    return out;
  };
  const shadow = softened(f.reachPx);
  // The stronger shadow's own picture: the same letters softened further, so that it falls off smoothly outward.
  const wide = f.widePx === f.reachPx ? shadow : softened(f.widePx);
  const data = new Uint8Array(2 * letters.length);
  for (let i = 0; i < letters.length; i += 1) {
    data[2 * i] = letters[i];
    data[2 * i + 1] = shadow[i];
  }
  return {
    text,
    widthPx: f.widthPx,
    heightPx: f.heightPx,
    data,
    wide,
    pixelsPerLetterHeight: f.perHeight,
    lineLetterHeights: f.lineLetterHeights,
    widthLetterHeights: f.widthPx / f.perHeight,
    heightLetterHeights: f.heightPx / f.perHeight,
    reachLetterHeights: f.reachPx / f.perHeight,
    wideLetterHeights: f.widePx / f.perHeight,
  };
}

/**
 * How a line of words is turned so that it faces the walker: its three ways in the world, each of length one.
 * `out` points from the words to the eyes, `up` stays as upright as that allows and `right` is the way the line
 * runs, read from the eyes. It is a turn about the words' own place, so a line never rolls with the head and is
 * never fixed to the screen. Right above or below the words no way is upright: the line then lies as it would
 * for eyes a little to the south (+z), so that the answer never jumps to nothing.
 */
export function facing(at: readonly [number, number, number], eyes: readonly [number, number, number]): { right: [number, number, number]; up: [number, number, number]; out: [number, number, number] } {
  let [ox, oy, oz] = [eyes[0] - at[0], eyes[1] - at[1], eyes[2] - at[2]];
  const far = Math.sqrt(ox * ox + oy * oy + oz * oz);
  if (far === 0) [ox, oy, oz] = [0, 0, 1];
  else [ox, oy, oz] = [ox / far, oy / far, oz / far];
  // right = the upright crossed with out; where they run the same way, the upright gives way to +z's left hand.
  let [rx, ry, rz] = [oz, 0, -ox];
  const flat = Math.sqrt(rx * rx + rz * rz);
  if (flat < 1e-9) [rx, ry, rz] = [1, 0, 0];
  else [rx, ry, rz] = [rx / flat, 0, rz / flat];
  // up = out crossed with right.
  const up: [number, number, number] = [oy * rz - oz * ry, oz * rx - ox * rz, ox * ry - oy * rx];
  return { right: [rx, ry, rz], up, out: [ox, oy, oz] };
}
