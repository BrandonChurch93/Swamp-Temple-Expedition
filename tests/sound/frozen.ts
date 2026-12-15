// A state frozen whole, for the tests that ask whether the walk writes into a state it has already made
// (./kept-state.test.ts and ../apart-sound/live-whole.test.ts). No test file.
//
// Why it is asked: the door of the page to its voice (src/sound/page.ts) keeps the ticks that pass while the voice is
// on its way by the state objects it was handed, and copies none. That is sound only if a tick's state is never
// written into again.
//
// How it is asked: every object and every array a state reaches is frozen as soon as the state is made. A module of
// the walk is a module of strict code, so a write into a frozen thing does not pass unseen: it throws, and names the
// key. What freezing does not hold (a map, a set, a row of bytes, a thing of a class) is not frozen and is named
// instead, so that it cannot pass unseen either.

/** What was frozen so far, and what could not be. One count for one walk: a thing met again is not counted twice. */
export class Frozen {
  /** How many objects and arrays were frozen. */
  objects = 0;
  /** What freezing does not hold, each by the way to it from the state and its kind; the first twenty. */
  readonly strange: string[] = [];
  private readonly seen = new WeakSet<object>();

  /** Freezes everything `value` reaches that this count has not met yet. */
  whole(value: unknown, way: string[] = []): void {
    if (value === null || typeof value !== 'object') return;
    if (this.seen.has(value)) return;
    this.seen.add(value);
    const proto: unknown = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) {
      if (this.strange.length < 20) this.strange.push(`${way.join('.') || 'the state itself'}: a ${(proto as { constructor?: { name?: string } }).constructor?.name ?? 'thing of no name'}`);
      return;
    }
    Object.freeze(value);
    this.objects += 1;
    for (const key of Object.keys(value)) {
      way.push(key);
      this.whole((value as Record<string, unknown>)[key], way);
      way.pop();
    }
  }
}
