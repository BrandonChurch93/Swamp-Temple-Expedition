// The limiter in the page: the module of a sound worklet (the lead's ruling SB-14 of Dec 14, 2026, point 10: "In
// the page it runs in a sound worklet at the end: every joiner goes to it, and it alone goes to the destination").
// It runs where the browser makes its sound, block by block, and does nothing of its own: every block goes through
// the one function of ./limiter.ts, the same that node runs. It holds no number: the limiter's numbers are handed
// to it when its node is made (./limiter-node.ts), and the rate of samples is the device's own.
//
// Both ears go in and both come out. Where nothing is joined to it, silence goes in: the limiter goes on, so that
// what it kept back comes out. It never ends by itself.
//
// ITS ADDRESS IS ITS OWN. The page asks for this file as code (./page.ts) and reads `address` from it: where this
// very file stands in the site. The device's context is then told that address, and the browser loads the file a
// second time, as the worklet's module. So the build needs no row for it: it is a script of the site like any other.
// A page has no `registerProcessor`, so there this file registers nothing; a worklet has it, and there it does.
// The file reaches for ./limiter.ts by a plain import, which a worklet's module may do; it asks for nothing later.
import { LIMITER_NAME, limiterOf, type Limiter, type LimiterNumbers } from './limiter.ts';

// What a sound worklet has that a page has not, as far as this file uses it.
declare const sampleRate: number;
declare class AudioWorkletProcessor { constructor(); }
declare function registerProcessor(name: string, processor: new (options: { processorOptions: LimiterNumbers }) => AudioWorkletProcessor): void;

/** Where this file stands in the site: the address a context is told to load its worklet from. */
export const address = import.meta.url;

if (typeof registerProcessor === 'function') {
  class LimiterProcessor extends AudioWorkletProcessor {
    private readonly limiter: Limiter;
    /** Silence, for an ear that nothing is joined to. */
    private still = new Float32Array(0);

    constructor(options: { processorOptions: LimiterNumbers }) {
      super();
      this.limiter = limiterOf(options.processorOptions, sampleRate);
    }

    process(inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
      const [outLeft, outRight] = outputs[0];
      if (this.still.length !== outLeft.length) this.still = new Float32Array(outLeft.length);
      const [left = this.still, right = left] = inputs[0];
      this.limiter.run(left, right, outLeft, outRight);
      return true;
    }
  }

  registerProcessor(LIMITER_NAME, LimiterProcessor);
}
