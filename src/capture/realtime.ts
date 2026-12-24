// The one place that follows real time (kit/05-ARCHITECTURE.md, Determinism; Modes): the drawing loop
// of `live` and `autopilot`, and the stopwatch of `probe`. It hands the fixed clock elapsed seconds and
// reports how long drawing took. It never touches the state or a pixel: what is drawn is a function of the tick.

/** Calls `each` once a display frame with the real seconds since the last one. Returns a stop function. */
export function followDisplay(each: (elapsedSeconds: number) => void): () => void {
  let last: number | null = null;
  let handle = 0;
  let stopped = false;
  const tick = (now: number) => {
    if (stopped) return;
    const elapsed = last === null ? 0 : (now - last) / 1000;
    last = now;
    each(elapsed);
    handle = requestAnimationFrame(tick);
  };
  handle = requestAnimationFrame(tick);
  return () => {
    stopped = true;
    cancelAnimationFrame(handle);
  };
}

/** A tab can hide and return between display frames. Skip the time away, not a slow visible frame. */
export function visibleWalkTime(page: EventTarget & { readonly hidden: boolean }, signal: AbortSignal): (seconds: number) => number | null {
  let wasHidden = page.hidden;
  // The page may already be visible again when we hear about the change.
  page.addEventListener('visibilitychange', () => { wasHidden = true; }, { signal });
  return seconds => {
    if (page.hidden) {
      wasHidden = true;
      return null;
    }
    if (!wasHidden) return seconds;
    wasHidden = false;
    return 0;
  };
}

/** A stopwatch for measuring only: how many seconds a piece of drawing took. */
export function stopwatch(): () => number {
  const start = performance.now();
  return () => (performance.now() - start) / 1000;
}

/**
 * Calls `run` once the calls to the returned function have rested for `restMs` (a window being dragged
 * to a new size sends many). It decides when buffers are made anew, never what is drawn in them.
 */
export function afterRest(run: () => void, restMs: number): () => void {
  let handle: ReturnType<typeof setTimeout> | null = null;
  return () => {
    if (handle !== null) clearTimeout(handle);
    handle = setTimeout(() => {
      handle = null;
      run();
    }, restMs);
  };
}
