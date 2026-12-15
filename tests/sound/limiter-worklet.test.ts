// The limiter's module for a sound worklet (src/sound/limiter-worklet.ts) and what makes its node in a page
// (src/sound/limiter-node.ts), in node, against a made-up worklet and a made-up browser (the lead's ruling SB-14 of
// Dec 14, 2026, points 10 and 11). It makes no file and opens nothing. That a real browser loads the module and that
// the sound behind it holds the ceiling is measured in a browser (tests/apart-sound/hearing-browser.test.mjs).
//
// What is held:
//   read by a page the module registers nothing and tells its own address; in a worklet it registers once, under the
//   limiter's name;
//   the worklet does nothing of its own: block by block it gives, sample for sample, what the one function gives;
//   where nothing is joined to it, silence goes in, and what it kept back still comes out; it never ends by itself;
//   its numbers are the ones handed to its node, and the rate is the device's;
//   the node is made with two ears in and two out, is told the address handed in, and where a browser has no
//   worklet, refuses the module or refuses the numbers, the making fails with words: nothing else is made instead.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import type { DeviceContext } from '../../src/sound/device.ts';
import { LIMITER_NAME, limiterOf, type LimiterNumbers } from '../../src/sound/limiter.ts';
import { limiterNode } from '../../src/sound/limiter-node.ts';
import { gainOf } from '../../src/sound/mixing.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NUMBERS: LimiterNumbers = soundNumbers(JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8'))).limiter;
const RATE = 48000;
const BLOCK = 128;
const world = globalThis as Record<string, unknown>;

interface Processor { process(inputs: Float32Array[][], outputs: Float32Array[][]): boolean }
type Registered = [string, new (options: { processorOptions: LimiterNumbers }) => Processor];

/** The module, read anew where a worklet's own things stand (`rate` given) or where they do not (a page). */
async function read(rate: number | null): Promise<{ address: string; registered: Registered[] }> {
  const registered: Registered[] = [];
  vi.resetModules();
  if (rate !== null) {
    world.sampleRate = rate;
    world.AudioWorkletProcessor = class {};
    world.registerProcessor = (...row: Registered) => { registered.push(row); };
  }
  const { address } = await import('../../src/sound/limiter-worklet.ts');
  return { address, registered };
}

afterEach(() => {
  for (const name of ['sampleRate', 'AudioWorkletProcessor', 'registerProcessor', 'AudioWorkletNode']) delete world[name];
});

/** A wave of chance, far over the ceiling in bursts, unlike in the two ears. */
function loud(samples: number): [Float32Array, Float32Array] {
  const stream = new Stream(1, 'tests/limiter-worklet/loud');
  const left = new Float32Array(samples);
  const right = new Float32Array(samples);
  for (let i = 0; i < samples; i += 1) {
    const burst = Math.floor(i / 3000) % 2 === 0 ? 4 : 0.3;
    left[i] = (stream.next() * 2 - 1) * burst;
    right[i] = (stream.next() * 2 - 1) * burst * 0.5;
  }
  return [left, right];
}

describe('the limiter\'s module for a sound worklet', () => {
  it('read by a page it registers nothing and throws nothing, and tells its own address: where the file itself stands', async () => {
    expect(typeof world.registerProcessor).toBe('undefined');
    const { address, registered } = await read(null);
    expect(registered).toEqual([]);
    expect(address.replace(/[?#].*$/, '')).toBe(pathToFileURL(resolve(ROOT, 'src/sound/limiter-worklet.ts')).href);
  });

  it('in a worklet it registers once, under the limiter\'s name, and gives block by block what the one function gives, sample for sample', async () => {
    const { registered } = await read(RATE);
    expect(registered.map(([name]) => name)).toEqual([LIMITER_NAME]);
    const processor = new registered[0][1]({ processorOptions: NUMBERS });
    const blocks = 200;
    const [left, right] = loud(blocks * BLOCK);
    const whole = limiterOf(NUMBERS, RATE);
    const [wantLeft, wantRight] = [new Float32Array(left.length), new Float32Array(right.length)];
    whole.run(left, right, wantLeft, wantRight);
    const [gotLeft, gotRight] = [new Float32Array(left.length), new Float32Array(right.length)];
    for (let b = 0; b < blocks; b += 1) {
      const [from, to] = [b * BLOCK, (b + 1) * BLOCK];
      const out = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
      expect(processor.process([[left.subarray(from, to), right.subarray(from, to)]], [out])).toBe(true);
      gotLeft.set(out[0], from);
      gotRight.set(out[1], from);
    }
    expect(Buffer.from(gotLeft.buffer).equals(Buffer.from(wantLeft.buffer))).toBe(true);
    expect(Buffer.from(gotRight.buffer).equals(Buffer.from(wantRight.buffer))).toBe(true);
    // The wave was over the ceiling going in, and no sample of either ear is over it coming out.
    const ceiling = gainOf(NUMBERS.ceilingDb);
    expect(Math.max(...left.map(Math.abs))).toBeGreaterThan(3);
    expect(Math.max(...gotLeft.map(Math.abs), ...gotRight.map(Math.abs))).toBeLessThanOrEqual(ceiling);
    expect(Math.max(...gotLeft.map(Math.abs))).toBeGreaterThan(ceiling * 0.999);
  });

  it('where nothing is joined to it, silence goes in: what it kept back still comes out, then silence, and it never ends by itself; one ear alone goes to both', async () => {
    const { registered } = await read(RATE);
    const kept = Math.round(NUMBERS.lookAheadSeconds * RATE);
    expect(kept).toBeGreaterThan(BLOCK);
    const processor = new registered[0][1]({ processorOptions: NUMBERS });
    const tone = Float32Array.from({ length: BLOCK }, (_, i) => 0.25 * Math.sin((2 * Math.PI * 1000 * i) / RATE));
    const got: number[] = [];
    const other: number[] = [];
    const step = (inputs: Float32Array[][]): void => {
      const out = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
      expect(processor.process(inputs, [out])).toBe(true);
      got.push(...out[0]);
      other.push(...out[1]);
    };
    // One block of one ear alone, and then nothing joined at all.
    step([[tone]]);
    for (let b = 0; b < 4; b += 1) step([[]]);
    // What went in comes out the look-ahead later, in both ears alike, though nothing was joined any more by then.
    expect(got.slice(0, kept).every((v) => v === 0)).toBe(true);
    expect(got.slice(kept, kept + BLOCK)).toEqual([...tone]);
    expect(got.slice(kept + BLOCK).every((v) => v === 0)).toBe(true);
    expect(other).toEqual(got);
  });

  it('its numbers are the ones handed to its node and the rate is the device\'s: numbers the limiter refuses are refused in its words, and another rate is another look-ahead', async () => {
    const { registered } = await read(RATE / 2);
    const Processor = registered[0][1];
    expect(() => new Processor({ processorOptions: { ...NUMBERS, ceilingDb: 1 } })).toThrow(/the limiter: ceilingDb is 0 or less/);
    expect(() => new Processor({ processorOptions: {} as LimiterNumbers })).toThrow(/the limiter/);
    const processor = new Processor({ processorOptions: { ...NUMBERS, lookAheadSeconds: 0.002 } });
    const click = new Float32Array(BLOCK);
    click[0] = 0.5;
    const out = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
    processor.process([[click, click]], [out]);
    expect(out[0].indexOf(0.5)).toBe(Math.round(0.002 * (RATE / 2)));
  });

  it('the text of the module: it reaches for the limiter alone, by a plain import, asks for nothing later and holds no number', () => {
    const text = readFileSync(resolve(ROOT, 'src/sound/limiter-worklet.ts'), 'utf8');
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
    expect([...code.matchAll(/^\s*import\s+[^;]*?from\s+'([^']+)';/gm)].map((m) => m[1])).toEqual(['./limiter.ts']);
    for (const word of [/\bimport\s*\(/, /\bfetch\b/, /\bwindow\b/, /\bdocument\b/, /\bnavigator\b/, /\bDate\b/, /\bperformance\b/, /Math\.random/, /\bsetTimeout\b/, /\bconsole\b/, /\bpostMessage\b|\.port\b/]) expect(code, String(word)).not.toMatch(word);
    const bare = code.replace(/'(?:[^'\\\n]|\\.)*'/g, "''");
    expect([...new Set([...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]))]).toEqual(['0']);
    // It registers where a worklet's own door stands, and nowhere else.
    expect(code.match(/registerProcessor\(LIMITER_NAME, LimiterProcessor\)/g)).toHaveLength(1);
    expect(code).toMatch(/if \(typeof registerProcessor === 'function'\) \{/);
  });
});

describe('the limiter\'s node in a page', () => {
  /** A made-up browser: what is asked of its worklet and what node is made. */
  function browser(way: 'has' | 'none' | 'refuses' = 'has'): { context: DeviceContext; modules: string[]; nodes: unknown[][]; last(): { onprocessorerror: (() => void) | null } } {
    const modules: string[] = [];
    const nodes: unknown[][] = [];
    let last: { onprocessorerror: (() => void) | null } = { onprocessorerror: null };
    const context = { sampleRate: RATE, audioWorklet: way === 'none' ? undefined : { addModule: async (address: string) => { modules.push(address); if (way === 'refuses') throw new Error('the module did not load'); } } };
    world.AudioWorkletNode = class { onprocessorerror: (() => void) | null = null; constructor(...row: unknown[]) { nodes.push(row); last = this; } };
    return { context: context as unknown as DeviceContext, modules, nodes, last: () => last };
  }

  it('the context is told the address handed in, and one node is made under the limiter\'s name: two ears in, two out, never fewer, with the numbers handed in', async () => {
    const b = browser();
    const node = await limiterNode(b.context, '/assets/where-it-stands.js', NUMBERS, () => undefined);
    expect(b.modules).toEqual(['/assets/where-it-stands.js']);
    expect(b.nodes).toEqual([[b.context, LIMITER_NAME, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'speakers', processorOptions: NUMBERS }]]);
    expect(node).toBe(b.last());
  });

  it('a worklet that stops while it runs is told in words', async () => {
    const b = browser();
    const said: string[] = [];
    await limiterNode(b.context, '/a.js', NUMBERS, (text) => { said.push(text); });
    expect(said).toEqual([]);
    b.last().onprocessorerror!();
    expect(said).toEqual(["The world's sound has stopped: its limiter has stopped, and without it no sound is let out."]);
  });

  it('no worklet in the browser, a module that does not load, and numbers the limiter refuses: the making fails with words and no node is made', async () => {
    const none = browser('none');
    await expect(limiterNode(none.context, '/a.js', NUMBERS, () => undefined)).rejects.toThrow('this browser gives the page no sound worklet (it gives one to a page that is served securely)');
    expect(none.nodes).toEqual([]);
    const refuses = browser('refuses');
    await expect(limiterNode(refuses.context, '/a.js', NUMBERS, () => undefined)).rejects.toThrow('the module did not load');
    expect([refuses.modules, refuses.nodes]).toEqual([['/a.js'], []]);
    const bad = browser();
    await expect(limiterNode(bad.context, '/a.js', { ...NUMBERS, releaseSeconds: 0 }, () => undefined)).rejects.toThrow(/the limiter/);
    expect([bad.modules, bad.nodes]).toEqual([[], []]);
    // A browser that has the worklet's door and no node for it.
    const half = browser();
    delete world.AudioWorkletNode;
    await expect(limiterNode(half.context, '/a.js', NUMBERS, () => undefined)).rejects.toThrow(/no sound worklet/);
    expect(half.modules).toEqual([]);
  });

  it('the text of the node\'s file: it makes no other limiter and joins nothing; the device alone joins it', () => {
    const text = readFileSync(resolve(ROOT, 'src/sound/limiter-node.ts'), 'utf8');
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
    expect([...code.matchAll(/^\s*import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)].map((m) => ({ typeOnly: m[1] !== undefined, from: m[2] }))).toEqual([{ typeOnly: true, from: './device.ts' }, { typeOnly: false, from: './limiter.ts' }]);
    for (const word of [/DynamicsCompressor/, /createDynamicsCompressor/, /WaveShaper/, /ScriptProcessor/, /\.connect\(/, /\.destination\b/, /\bimport\s*\(/, /\bfetch\b/, /\bdocument\b/]) expect(code, String(word)).not.toMatch(word);
  });
});
