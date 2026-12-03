// The picture in a window (the lead's item 7, Dec 2, 2026). In the modes a visitor sees, the drawing
// fills the window and is drawn at the size it is shown: the buffer is the window's size in CSS pixels
// times the device pixel ratio, under the two caps of the config (formats.window). In capture and probe the picture keeps its own fixed
// size, and the page only fits it: centred, inside the window, never larger than its own pixels.
// Pure sums: no window and no clock is read here.
import { SMALLEST_SIDE } from '../core/page-config.ts';

/**
 * The caps of a visitor's drawing buffer: `formats.window` of config/showcase.json, read through the
 * loader, with the machine's largest texture side beside them where it is known.
 */
export interface WindowCaps {
  /** The most buffer pixels to one CSS pixel. */
  maxPixelRatio: number;
  /** The most pixels the buffer may hold. */
  maxPixels: number;
  /** The longest side a buffer may have on this machine. */
  maxSide?: number;
}


export interface WindowBuffer {
  width: number;
  height: number;
  /** Buffer pixels to one CSS pixel, as it came out under the caps. */
  ratio: number;
  /** Which cap held it down, if one did. */
  capped: 'none' | 'ratio' | 'pixels' | 'side';
}

/** The drawing buffer for a window of cssWidth x cssHeight CSS pixels at a device pixel ratio. */
export function windowBuffer(cssWidth: number, cssHeight: number, devicePixelRatio: number, caps: WindowCaps): WindowBuffer {
  if (!(cssWidth > 0) || !(cssHeight > 0)) throw new Error(`A window has a width and a height over 0; got ${cssWidth}x${cssHeight}.`);
  const asked = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  let ratio = Math.min(asked, caps.maxPixelRatio);
  let capped: WindowBuffer['capped'] = ratio < asked ? 'ratio' : 'none';
  if (cssWidth * ratio * cssHeight * ratio > caps.maxPixels) {
    ratio = Math.sqrt(caps.maxPixels / (cssWidth * cssHeight));
    capped = 'pixels';
  }
  if (caps.maxSide !== undefined && Math.max(cssWidth, cssHeight) * ratio > caps.maxSide) {
    ratio = caps.maxSide / Math.max(cssWidth, cssHeight);
    capped = 'side';
  }
  // Rounded down under a cap, so that the cap holds; to the nearest pixel otherwise.
  const side = (css: number) => Math.max(SMALLEST_SIDE, capped === 'pixels' || capped === 'side' ? Math.floor(css * ratio) : Math.round(css * ratio));
  return { width: side(cssWidth), height: side(cssHeight), ratio, capped };
}

/**
 * The size, in CSS pixels, at which a picture of fixed size is shown in a window: fitted inside it,
 * its shape kept, and never larger than its own pixels (one picture pixel to at most one device pixel).
 */
export function fittedSize(width: number, height: number, cssWidth: number, cssHeight: number, devicePixelRatio: number): { width: number; height: number; scale: number } {
  const dpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const scale = Math.min(1 / dpr, cssWidth > 0 ? cssWidth / width : 1 / dpr, cssHeight > 0 ? cssHeight / height : 1 / dpr);
  return { width: width * scale, height: height * scale, scale };
}
