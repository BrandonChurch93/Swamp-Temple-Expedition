// How many pixels of an eye of a session were drawn, told from the layer's own bytes (./interface.ts,
// headsetEyes). A session's layer is cleared before its eyes are drawn, and a pixel that nothing draws keeps
// the colour of that clear. Read from one draw over a black clear, such a pixel and a pixel that was drawn
// black are the same bytes (MEASURED Dec 10, 2026: the stronger shadow of a small line, one pixel of 0, 0, 0
// in an eye drawn whole). So the frame whose eyes are asked is drawn twice at the same tick and the same pose:
// first over a clear of a mark's colour, then over the black clear of every frame, and read after each. A
// pixel is not drawn where it holds the clear's colour both times, and nowhere else: what was drawn black is
// black over both, and what was drawn over the mark in part is not the mark.

/** The colour of the first clear, red, green and blue of 255. Its parts are 0 or 255, which no transfer of a colour moves. */
export const EYE_MARK: readonly [number, number, number] = [255, 0, 255];

/**
 * The pixels of an eye that were drawn. `shown` is the eye as the frame leaves it, over the black clear;
 * `marked` is the same eye of the draw before it, over the clear of the mark; both red, green, blue, alpha,
 * a byte each, of the same pixels in the same order.
 */
export function eyeDrawn(shown: Uint8Array, marked: Uint8Array, mark: readonly [number, number, number] = EYE_MARK): number {
  if (shown.length !== marked.length || shown.length % 4 !== 0) throw new Error(`The two reads of an eye are not of the same pixels (${shown.length} and ${marked.length} bytes).`);
  let drawn = 0;
  for (let i = 0; i < shown.length; i += 4) {
    const cleared = shown[i] + shown[i + 1] + shown[i + 2] === 0 && marked[i] === mark[0] && marked[i + 1] === mark[1] && marked[i + 2] === mark[2];
    if (!cleared) drawn += 1;
  }
  return drawn;
}
