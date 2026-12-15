// The door of the page to its live voice (../main.ts hands what this file makes to the walk as `stepped`,
// ../capture/interface.ts). It is small, because the page's first script carries it: the voice itself
// (./page-voice.ts), the walk's world and the pack index are asked for at the page's load, when the door is made, and
// the voice that comes is asked for its packs at once, before any touch (the lead's ruling SB-65 of Dec 15, 2026,
// points 3 and 8). The page's start still waits for none of them: the door tells whether the sound holds the start
// (soundHoldsStart, below), and while no clause of ../main.ts reads that, nothing waits for it.
//
// Where the build calls the world silent (no pack stood when the site was built) there is no voice: nothing is
// made, nothing is asked for, and the walk is handed nothing.
//
// The ticks that pass while the voice is on its way are kept and handed to it in their order as ticks that are gone:
// the sums meet every tick, a sound of those ticks that runs round begins, and one that does not is not begun late.
//
// The limiter at the device's end (./limiter.ts) runs in a sound worklet. The worklet's module tells its own address
// (./limiter-worklet.ts): it is asked for here with the voice's code, and the browser loads it as the worklet's
// module when the device is made, after the visitor's touch.
//
// A fault never stops the walk: it is said once and the page goes on in silence.
import type { Browser, PageVoice, Stepped } from './page-voice.ts';

/** What makes the voice: handed in, so that a test makes it without a page. Null: a silent world. */
export type MakeVoice = () => Promise<PageVoice | null>;

/** Whether the sound of the door made last holds the start, asked with a bound in seconds. No door made: it holds nothing. */
let holds: (boundSeconds: number) => boolean = () => false;

/**
 * Whether the page's start is to wait for the sound: yes while the sound packs are on their way and fewer than
 * `boundSeconds` seconds have passed since the page was loaded; no from then on, for good. It bounds the packs alone
 * and never the visitor's touch. No where the world is silent, where no voice can be made, and where the voice does
 * not say whether its packs are settled. Past the bound the answer is no and the page says so, once: a pack that
 * comes later sounds from then on, and a sound whose moment has passed is not begun late.
 */
export function soundHoldsStart(boundSeconds: number): boolean {
  return holds(boundSeconds);
}

/**
 * What the walk is handed where the world is not silent; undefined where it is. The voice is asked for here, once,
 * at the page's load. `sinceLoad`: the seconds since the page was loaded, handed in so that a test makes them up.
 */
export function liveSound(silent: boolean, say: (text: string) => void, make: MakeVoice = voiceOfThisPage(say), sinceLoad: () => number = () => performance.now() / 1000): Stepped | undefined {
  if (silent) {
    holds = () => false;
    return undefined;
  }
  let voice: PageVoice | null = null;
  let none = false;
  let free = false;
  const waiting: [number, unknown, readonly unknown[]][] = [];
  holds = (boundSeconds) => {
    if (free) return false;
    if (none || (voice !== null && (voice.settled?.() ?? true))) {
      free = true;
      return false;
    }
    if (sinceLoad() < boundSeconds) return true;
    free = true;
    say(`The walk starts without its sound: the sound packs were not there ${boundSeconds} seconds after the page was loaded. A sound begins when they are; one whose moment has passed is not begun late.`);
    return false;
  };
  make().then(
    (made) => {
      if (made === null) {
        none = true;
      } else {
        // The packs are asked for at once: no touch is waited for, and no sound need be wanted.
        made.warm?.();
        // All but the last tick kept are gone; the last is the tick the page stands at.
        const now = waiting.pop();
        made.gone(waiting);
        if (now) made.stepped(...now);
        voice = made;
      }
      waiting.length = 0;
    },
    (e: unknown) => {
      none = true;
      waiting.length = 0;
      say(`The world's sound is not played: ${e instanceof Error ? e.message : String(e)}.`);
    },
  );
  return (tick, state, events) => {
    if (none) return;
    if (voice !== null) {
      voice.stepped(tick, state, events);
      return;
    }
    waiting.push([tick, state, events]);
  };
}

/**
 * The kinds of event the door takes for the visitor's touch: a pointer pressed, a key pressed, and a click (the
 * lead's ruling SB-69 of Dec 15, 2026, row 2 (a)). A click is heard by itself because a button of the page pressed by
 * a key makes a click and no pointer event, and a listener set earlier may stop the key before it is heard here.
 * A pointer that presses a button is so heard twice: the second telling asks a device that does not run yet to run.
 */
export const TOUCH_KINDS: readonly string[] = ['pointerdown', 'keydown', 'click'];

/** What a touch is listened for on: the window; handed in, so that a test makes one up. */
export interface TouchTarget {
  addEventListener(kind: string, then: () => void, how: { capture: boolean; passive: boolean }): void;
}

/**
 * Tells `then` at each touch of the visitor's: one listener for each kind of TOUCH_KINDS, in the capture phase, so
 * that nothing of the page below the window can stop the event before it is heard, and passive: it stops nothing.
 */
export function atTouch(then: () => void, on: TouchTarget = window): void {
  for (const kind of TOUCH_KINDS) on.addEventListener(kind, then, { capture: true, passive: true });
}

/**
 * The browser's own doors: its audio context, the limiter's sound worklet, the asking for a file of the site, the
 * decoding of a pack by a context that never sounds (and so needs no touch), where the browser has one, and the
 * visitor's touch.
 */
function browser(limiter: Browser['limiter']): Browser {
  return {
    ...(typeof OfflineAudioContext === 'function' ? { decode: (bytes: ArrayBuffer, sampleRate: number) => new OfflineAudioContext({ length: 1, sampleRate }).decodeAudioData(bytes) } : {}),
    context: () => new AudioContext() as unknown as ReturnType<Browser['context']>,
    limiter,
    bytes: async (address) => {
      const answer = await fetch(address);
      if (!answer.ok) throw new Error(`the site answered ${answer.status}`);
      return answer.arrayBuffer();
    },
    atTouch: (then) => atTouch(then),
  };
}

/** The voice of this page: its code, the sources the build handed over and the pack index, each asked for here and not before. */
function voiceOfThisPage(say: (text: string) => void): MakeVoice {
  return async () => {
    const [{ voiceOfPage }, { sources }, { limiterNode }, { address: workletAddress }] = await Promise.all([import('./page-voice.ts'), import('virtual:showcase-world'), import('./limiter-node.ts'), import('./limiter-worklet.ts')]);
    const indexes = import.meta.glob('../../audio/packs.json', { eager: true, import: 'default' }) as Record<string, unknown>;
    return voiceOfPage(sources, Object.values(indexes)[0], browser((context, numbers) => limiterNode(context, workletAddress, numbers, say)), say);
  };
}
