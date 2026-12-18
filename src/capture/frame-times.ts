// The timing of the stats line (the lead's mend 3, Dec 2, 2026). The line used to time the handing over
// of a frame to the graphics side, which is over in a few milliseconds also where the drawing itself
// takes seconds. It now gives the real time from one shown frame to the next, as the display loop
// measures it (src/capture/realtime.ts), and says so in its own words. Beside the latest time it gives
// the mean of all so far: a browser that draws in software now and then hands two frames over in quick
// succession, so one time alone can read short where the mean does not. Pure: the seconds are handed in.

/** What the timer answers when a frame has been shown. */
export interface ShownTimes {
  /** Seconds since the frame shown before this one; null for the first. */
  seconds: number | null;
  /** How many such times there have been so far, this one included. */
  count: number;
  /** Their mean, in seconds; null where there is none yet. */
  meanSeconds: number | null;
}

/**
 * Adds up the real time between shown frames. The display loop calls `passed` once a display frame with
 * the seconds since its last call, and `shown` each time it has drawn a frame. A display frame in which
 * nothing was drawn (the clock held) lengthens the time to the next shown frame; it is not counted as a frame.
 */
export function shownFrameTimer(): { passed(elapsedSeconds: number): void; shown(): ShownTimes } {
  let since: number | null = null;
  let total = 0;
  let count = 0;
  return {
    passed(elapsedSeconds) {
      if (since !== null) since += elapsedSeconds;
    },
    shown() {
      const seconds = since;
      since = 0;
      if (seconds !== null) {
        total += seconds;
        count += 1;
      }
      return { seconds, count, meanSeconds: count > 0 ? total / count : null };
    },
  };
}

/** Milliseconds as they are written: one decimal under ten, whole above. */
function milliseconds(seconds: number): string {
  const ms = seconds * 1000;
  return ms < 10 ? ms.toFixed(1) : ms.toFixed(0);
}

/** Frames a second as they are written: two decimals under ten, whole above. */
function aSecond(seconds: number): string {
  const rate = 1 / seconds;
  return rate < 10 ? rate.toFixed(2) : rate.toFixed(0);
}

const real = (seconds: number | null): seconds is number => seconds !== null && Number.isFinite(seconds) && seconds > 0;

/** The timing part of the stats line: the latest time from one shown frame to the next, and the mean of all so far. */
export function shownFrameText(times: ShownTimes): string {
  if (!real(times.seconds) || !real(times.meanSeconds)) return 'no time from one shown frame to the next yet';
  return `${milliseconds(times.seconds)} ms from one shown frame to the next (mean of ${times.count} so far: ${milliseconds(times.meanSeconds)} ms, ${aSecond(times.meanSeconds)} shown a second)`;
}

/** The last display callback that owned the picture, and the canvas's own count of returns. */
interface GraphicsSample {
  session: boolean;
  lost: boolean;
  givenBacks: number;
}

/** Null skips the frame. Zero still draws, without stepping through a loss or time already handled in a session. */
export function graphicsFrame(previous: GraphicsSample, current: GraphicsSample, seconds: number, tickSeconds = 0) {
  const restore = !current.lost && (previous.lost || current.givenBacks !== previous.givenBacks);
  const countLoss = !previous.lost && (current.lost || restore);
  const backOnPage = previous.session && !current.session;
  // Flat callbacks continued through the loss. Count only the fresh interval ending at the first
  // visible frame, never a gap of two ticks or more; timestamp jitter cannot add a second tick.
  if (restore) {
    const fresh = previous.lost && !previous.session && !current.session &&
      current.givenBacks === previous.givenBacks + 1 && real(tickSeconds) && real(seconds) && seconds < 2 * tickSeconds;
    return { countLoss, restore, elapsed: fresh ? Math.min(seconds, tickSeconds) : 0 };
  }
  return { countLoss, restore, elapsed: current.lost ? null : backOnPage ? 0 : seconds };
}
