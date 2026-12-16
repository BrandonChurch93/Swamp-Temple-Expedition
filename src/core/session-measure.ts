// What a frame of a session cost, as the page says it (the lead's ruling SS-10 of Dec 14, 2026, point C5): the draw
// calls and the triangles of the frame and of each eye, read from the graphics side's own counter, as a frame of
// the flat view has them (./renderer.ts, lastFrame); the buffers an eye is drawn through; and the real time from
// one frame of the session to the next. Pure: the counts and the seconds are handed in. Nothing here says how a
// frame looks or how long one takes in a real headset: a time read on the emulator is the time of the machine the
// browser runs on.

/** Draw calls and triangles, as the graphics side's counter has them at one moment. */
export interface Counted {
  calls: number;
  triangles: number;
}

/** One eye of a frame of a session: its size in pixels, and what was drawn for it alone; null where the eyes are drawn in one draw and none can be told from the other. */
export interface EyeDrawn {
  width: number;
  height: number;
  calls: number | null;
  triangles: number | null;
}

/** What the last frame of a session drew: over the whole frame (every eye, what is drawn once for them all, and the cover where one is laid), and eye by eye. */
export interface SessionDrawn extends Counted {
  eyes: readonly EyeDrawn[];
}

/** What was counted between two readings of the counter: the later less the earlier. Throws where the counter ran backwards: it was reset between the two, and the difference would be no count of anything. */
export function countedBetween(before: Counted, after: Counted): Counted {
  const calls = after.calls - before.calls;
  const triangles = after.triangles - before.triangles;
  if (calls < 0 || triangles < 0) throw new Error(`The counter of draws ran backwards between two readings (${before.calls} to ${after.calls} calls, ${before.triangles} to ${after.triangles} triangles): it was reset between them.`);
  return { calls, triangles };
}

/** The times from one frame of a session to the next, as info() says them: how many, the last, their mean, the least and the greatest, in seconds; null where there is none yet. */
export interface SessionTimes {
  count: number;
  lastSeconds: number | null;
  meanSeconds: number | null;
  leastSeconds: number | null;
  greatestSeconds: number | null;
}

/**
 * Adds up the real time from one frame of a session to the next. `add` is called once a frame with the seconds
 * since the frame before it, as the session's own frames give them; the first frame of a session has no frame
 * before it and hands in 0, which is no time and is not counted, and neither is anything that is no positive number.
 */
export function sessionFrameTimes(): { add(seconds: number): void; says(): SessionTimes } {
  let count = 0;
  let total = 0;
  let last: number | null = null;
  let least: number | null = null;
  let greatest: number | null = null;
  return {
    add(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      count += 1;
      total += seconds;
      last = seconds;
      least = least === null ? seconds : Math.min(least, seconds);
      greatest = greatest === null ? seconds : Math.max(greatest, seconds);
    },
    says: () => ({ count, lastSeconds: last, meanSeconds: count > 0 ? total / count : null, leastSeconds: least, greatestSeconds: greatest }),
  };
}

/** One buffer an eye is drawn through: its name in the drawer, what a colour is held in, and whether it holds a depth. */
export interface EyeBuffer {
  name: string;
  holds: 'half floats' | '8 bits';
  depth: boolean;
}

/** The buffers of an eye of a session, as they stand: their size in pixels, and each of them. */
export interface EyeBuffers {
  width: number;
  height: number;
  buffers: readonly EyeBuffer[];
}
