// Tests of the one writer and of the machine checks (pipeline/sound/lib/wav.mjs, checks.mjs):
// the length through the writer in both shapes the service sends, the 20 dB rule and the other
// checks of kit/12-SOUND.md, section 6. The sound is made by sums; nothing is bought.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FACTS, formatShape } from '../../pipeline/sound/lib/plan.mjs';
import { writeTake, wavBytes, readWav } from '../../pipeline/sound/lib/wav.mjs';
import { checkFile, checkSound, turnUpMaxOf } from '../../pipeline/sound/lib/checks.mjs';
import { config, tonePcm, workDir, firstFormat, rateOf } from './helpers.mjs';

const el = config.elevenlabs;
const tol = el.checks.lengthToleranceFraction;
const rate = rateOf(firstFormat);
const resultOf = (checks, name) => checks.results.find((r) => r.check === name);
const asked = el.priceTest.seconds;

// One file written by the one writer, then checked as a take of `seconds` asked.
function written({ api, channels, seconds, askedSeconds = seconds, type = 'shot', peak = 0.5 }) {
  const pcm = tonePcm({ seconds, sampleRate: rate, channels, peak });
  const file = writeTake({ bytes: pcm, api, format: firstFormat, basePath: join(workDir(), 'take') });
  return { file, checks: checkFile(file.path, { type, seconds: askedSeconds }, config) };
}

describe('the length, through the one writer, in both shapes the service sends', () => {
  it('the first format of the config is bare samples at 48,000 Hz, and the writer knows both shapes', () => {
    expect(formatShape(firstFormat)).toEqual({ codec: 'pcm', sampleRate: rate });
    expect(FACTS.channels).toEqual({ sound: 2, speech: 1 });
  });

  it('two channels of sound effects come out at the asked length', () => {
    const { file, checks } = written({ api: 'sound', channels: 2, seconds: asked });
    expect(file.path.endsWith('.wav')).toBe(true);
    expect(checks.measured).toMatchObject({ channels: 2, sampleRate: rate, seconds: asked });
    expect(resultOf(checks, 'length').pass).toBe(true);
    expect(checks.passed).toBe(true);
  });

  it('one channel of the speech model comes out at its own length', () => {
    const { checks } = written({ api: 'speech', channels: 1, seconds: 2 });
    expect(checks.measured).toMatchObject({ channels: 1, sampleRate: rate, seconds: 2 });
    expect(resultOf(checks, 'length').pass).toBe(true);
    // A speech call asks for no length: the check says so and fails nothing.
    const none = checkFile(written({ api: 'speech', channels: 1, seconds: 2 }).file.path, { type: 'shot', seconds: null }, config);
    expect(resultOf(none, 'length').pass).toBe(null);
    expect(none.passed).toBe(true);
  });

  it('fails a file whose length differs from the asked length by more than the tolerance', () => {
    for (const [seconds, pass] of [[asked * (1 + tol + 0.02), false], [asked * (1 - tol - 0.02), false], [asked * (1 + tol - 0.02), true], [asked * (1 - tol + 0.02), true]]) {
      const { checks } = written({ api: 'sound', channels: 2, seconds, askedSeconds: asked });
      expect(resultOf(checks, 'length').pass).toBe(pass);
      expect(checks.failed.includes('length')).toBe(!pass);
    }
  });

  it('fails a header that names one channel over two channels of sound', () => {
    // What the Desert build met: two channels of sound under a header of one. It plays at half speed.
    const pcm = tonePcm({ seconds: asked, sampleRate: rate, channels: 2 });
    const path = join(workDir(), 'half-speed.wav');
    writeFileSync(path, wavBytes(pcm, { channels: 1, sampleRate: rate }));
    const checks = checkFile(path, { type: 'shot', seconds: asked }, config);
    expect(checks.measured.seconds).toBe(asked * 2);
    expect(resultOf(checks, 'length').pass).toBe(false);
    expect(checks.passed).toBe(false);
    // The same through the writer itself: sound of two channels written as a speech clip.
    const wrong = writeTake({ bytes: pcm, api: 'speech', format: firstFormat, basePath: join(workDir(), 'take') });
    expect(resultOf(checkFile(wrong.path, { type: 'shot', seconds: asked }, config), 'length').pass).toBe(false);
    // And the other way round: one channel of sound under a header of two plays at double speed.
    const mono = tonePcm({ seconds: asked, sampleRate: rate, channels: 1 });
    const fast = writeTake({ bytes: mono, api: 'sound', format: firstFormat, basePath: join(workDir(), 'take') });
    expect(resultOf(checkFile(fast.path, { type: 'shot', seconds: asked }, config), 'length').pass).toBe(false);
  });

  it('the header the writer writes names what it was given, and the samples come back as they went in', () => {
    const pcm = tonePcm({ seconds: 0.25, sampleRate: rate, channels: 2 });
    const file = writeTake({ bytes: pcm, api: 'sound', format: firstFormat, basePath: join(workDir(), 'take') });
    const bytes = readFileSync(file.path);
    expect(bytes.readUInt16LE(22)).toBe(2);
    expect(bytes.readUInt32LE(24)).toBe(rate);
    expect(bytes.subarray(44).equals(pcm)).toBe(true);
    expect(readWav(bytes).frames).toBe(0.25 * rate);
  });

  it('writes nothing where the service sent no sound, or no whole count of samples', () => {
    const base = join(workDir(), 'take');
    expect(() => writeTake({ bytes: Buffer.alloc(0), api: 'sound', format: firstFormat, basePath: base })).toThrow(/no sound/);
    expect(() => writeTake({ bytes: Buffer.alloc(6), api: 'sound', format: firstFormat, basePath: base })).toThrow(/no whole count/);
    expect(existsSync(`${base}.wav`)).toBe(false);
  });

  it('a file that is not there, or does not decode, fails the first check', () => {
    expect(checkFile(join(workDir(), 'none.wav'), { type: 'shot', seconds: 1 }, config).failed).toEqual(['the file exists and decodes']);
    const path = join(workDir(), 'broken.wav');
    writeFileSync(path, Buffer.from('this is no sound'));
    expect(checkFile(path, { type: 'shot', seconds: 1 }, config).passed).toBe(false);
  });
});

describe('the 20 dB rule: a take that needs more than 20 dB of turn-up fails', () => {
  const peakFor = (turnUpDb) => 10 ** ((config.mix.truePeakMaxDb - turnUpDb) / 20);

  it('fails at more than 20 dB under the ceiling of the mix and passes at less', () => {
    expect(FACTS.turnUpMaxDb).toBe(20);
    const quiet = written({ api: 'sound', channels: 2, seconds: asked, peak: peakFor(22) }).checks;
    expect(resultOf(quiet, 'turn-up').pass).toBe(false);
    expect(quiet.failed).toContain('turn-up');
    expect(quiet.measured.turnUpDb).toBeGreaterThan(20);
    // It is not silent by elevenlabs.checks.peakMinDb, so the 20 dB rule alone fails it.
    expect(resultOf(quiet, 'not silent').pass).toBe(true);
    const loud = written({ api: 'sound', channels: 2, seconds: asked, peak: peakFor(18) }).checks;
    expect(resultOf(loud, 'turn-up').pass).toBe(true);
    expect(loud.passed).toBe(true);
  });

  it('takes the bound from elevenlabs.checks.maxTurnUpDb once the config holds it (addendum 005, rule 31)', () => {
    expect(turnUpMaxOf(config).db).toBe(config.elevenlabs.checks.maxTurnUpDb ?? FACTS.turnUpMaxDb);
    const tighter = JSON.parse(JSON.stringify(config));
    tighter.elevenlabs.checks.maxTurnUpDb = 12;
    expect(turnUpMaxOf(tighter)).toEqual({ db: 12, from: 'elevenlabs.checks.maxTurnUpDb' });
    const frames = Math.round(rateOf(firstFormat) * asked);
    const sound = { sampleRate: rateOf(firstFormat), frames, channels: [Float32Array.from({ length: frames }, (_, i) => peakFor(14) * Math.sin(i / 20))] };
    const row = { seconds: asked, type: 'shot' };
    expect(checkSound(sound, row, tighter).failed).toContain('turn-up');
    expect(checkSound(sound, row, config).failed).not.toContain('turn-up');
  });
});

describe('the other checks of section 6', () => {
  const sound = (channels) => ({ sampleRate: rate, channels, frames: channels[0].length, fullScale: 32767 / 32768 });
  const tone = (seconds, peak = 0.5, hz = 220) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => Math.sin(2 * Math.PI * hz * i / rate) * peak);

  it('clipping: a run of samples at full scale fails, a take under it passes', () => {
    const clipped = tone(1, 0.5);
    for (let i = 100; i < 100 + el.checks.clipRunSamples; i += 1) clipped[i] = 1;
    expect(checkSound(sound([clipped]), { type: 'shot', seconds: 1 }, config).failed).toContain('no clipping');
    const short = tone(1, 0.5);
    for (let i = 100; i < 100 + el.checks.clipRunSamples - 1; i += 1) short[i] = 1;
    expect(checkSound(sound([short]), { type: 'shot', seconds: 1 }, config).failed).not.toContain('no clipping');
  });

  it('a silent take fails; a take over the ceiling of the mix is turned down and is no failed take', () => {
    const silent = tone(1, 10 ** ((el.checks.peakMinDb - 3) / 20));
    expect(checkSound(sound([silent]), { type: 'shot', seconds: 1 }, config).failed).toContain('not silent');
    const hot = checkSound(sound([tone(1, 0.97)]), { type: 'shot', seconds: 1 }, config);
    expect(hot.turnDown).toBe(true);
    expect(hot.passed).toBe(true);
  });

  it('shot: a silence longer than the config allows between two sounding parts fails', () => {
    const gap = (seconds) => {
      const a = tone(0.3);
      const out = new Float32Array(a.length * 2 + Math.round(seconds * rate));
      out.set(a, 0); out.set(a, out.length - a.length);
      return checkSound(sound([out]), { type: 'shot', seconds: out.length / rate }, config);
    };
    expect(gap(el.checks.oneSilenceMaxSeconds + 0.2).failed).toContain('no long silence');
    expect(gap(el.checks.oneSilenceMaxSeconds - 0.2).failed).not.toContain('no long silence');
  });

  it('loop: a step at the join fails, a whole count of cycles joins; the ends are within the config', () => {
    // 220 Hz for a whole count of cycles: the last sample leads into the first.
    const whole = checkSound(sound([tone(2, 0.5, 220)]), { type: 'loop', seconds: 2 }, config);
    expect(whole.failed).toEqual([]);
    const cut = tone(2, 0.5, 220).slice(0, Math.round(2 * rate) - Math.round(rate / 220 / 4));
    expect(checkSound(sound([cut]), { type: 'loop', seconds: 2 }, config).failed).toContain('loop join');
    const fading = tone(3, 0.5, 220).map((v, i, all) => v * (1 - 0.5 * i / all.length));
    expect(checkSound(sound([fading]), { type: 'loop', seconds: 3 }, config).failed).toContain('loop ends loudness');
  });
});
