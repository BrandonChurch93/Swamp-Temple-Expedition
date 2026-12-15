// The limiter's node in a page: what makes the sound worklet of ./limiter-worklet.ts and hands it its numbers (the
// lead's ruling SB-14 of Dec 14, 2026). The device (./device.ts) asks for it through its door and joins it, and it
// alone, to the device's output.
//
// The address of the worklet's module is handed in: the built page has it from the build (./page.ts), a test from
// its own made-up site. Nothing is made up for a browser that cannot make it: the making fails with words, and the
// device then stays silent (./device.ts, NO LIMITER, NO SOUND). There is no other limiter to fall back on.
//
// A browser gives a sound worklet to a page that is served securely, and to no other.
import type { DeviceContext, DeviceNode } from './device.ts';
import { LIMITER_NAME, limiterOf, type LimiterNumbers } from './limiter.ts';

/** The two ears. */
const EARS = 2;

/** The part of a browser's audio context this file uses beside the device's. */
interface WorkletContext {
  readonly audioWorklet?: { addModule(address: string): Promise<void> };
}

/**
 * The limiter's node for this context, with these numbers. `fault`: told in words if the worklet stops while it
 * runs; from then the browser lets nothing through it, and so nothing out.
 */
export async function limiterNode(context: DeviceContext, address: string, numbers: LimiterNumbers, fault: (text: string) => void): Promise<DeviceNode> {
  // Numbers the limiter refuses are refused here, in its own words: in the worklet nobody would hear of it.
  limiterOf(numbers, context.sampleRate);
  const worklet = (context as unknown as WorkletContext).audioWorklet;
  if (worklet === undefined || typeof AudioWorkletNode !== 'function') throw new Error('this browser gives the page no sound worklet (it gives one to a page that is served securely)');
  await worklet.addModule(address);
  const node = new AudioWorkletNode(context as unknown as BaseAudioContext, LIMITER_NAME, {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [EARS],
    channelCount: EARS,
    channelCountMode: 'explicit',
    channelInterpretation: 'speakers',
    processorOptions: numbers,
  });
  node.onprocessorerror = () => fault("The world's sound has stopped: its limiter has stopped, and without it no sound is let out.");
  return node as unknown as DeviceNode;
}
