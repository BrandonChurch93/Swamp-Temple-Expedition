// The door of the page to its live voice (../main.ts hands what this file makes to the walk as `stepped`,
// ../capture/interface.ts). It is small, because the page's first script carries it: the voice itself
// (./page-voice.ts), the walk's world and the pack index are asked for at the first tick of a walk, and the page's
// start waits for none of them.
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

/** What the walk is handed where the world is not silent; undefined where it is. */
export function liveSound(silent: boolean, say: (text: string) => void, make: MakeVoice = voiceOfThisPage(say)): Stepped | undefined {
  if (silent) return undefined;
  let voice: PageVoice | null = null;
  let asked = false;
  let none = false;
  const waiting: [number, unknown, readonly unknown[]][] = [];
  return (tick, state, events) => {
    if (none) return;
    if (voice !== null) {
      voice.stepped(tick, state, events);
      return;
    }
    waiting.push([tick, state, events]);
    if (asked) return;
    asked = true;
    make().then(
      (made) => {
        if (made === null) {
          none = true;
        } else {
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
  };
}

/** The browser's own doors: its audio context, the limiter's sound worklet, the asking for a file of the site, and the visitor's touch. */
function browser(limiter: Browser['limiter']): Browser {
  return {
    context: () => new AudioContext() as unknown as ReturnType<Browser['context']>,
    limiter,
    bytes: async (address) => {
      const answer = await fetch(address);
      if (!answer.ok) throw new Error(`the site answered ${answer.status}`);
      return answer.arrayBuffer();
    },
    atTouch: (then) => {
      for (const kind of ['pointerdown', 'keydown']) window.addEventListener(kind, then, { capture: true, passive: true });
    },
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
