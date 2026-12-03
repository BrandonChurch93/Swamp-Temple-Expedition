// Tests of the one writer and of the machine checks (pipeline/sound/lib/wav.mjs, checks.mjs):
// the length through the writer in both shapes the service sends, the 20 dB rule and the other
// checks of kit/12-SOUND.md, section 6. The sound is made by sums; nothing is bought.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FACTS, bracketCalls, formatShape, modelTestCalls, rowOfCall, testListCalls } from '../../pipeline/sound/lib/plan.mjs';
import { writeTake, wavBytes, readWav } from '../../pipeline/sound/lib/wav.mjs';
import { CLIP_NO_LOOP, checkFile, checkSound } from '../../pipeline/sound/lib/checks.mjs';
import { buy } from '../../pipeline/sound/lib/buy.mjs';
import { takeSection } from '../../pipeline/sound/lib/records.mjs';
import { mendSound } from '../../pipeline/sound/lib/fix.mjs';
import { decodeFile } from '../../pipeline/sound/lib/wav.mjs';
import { config, cues, promptOf, fakePorts, tonePcm, workDir, firstFormat, rateOf } from './helpers.mjs';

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
  // The turn-up a take needs is counted from its own peak up to elevenlabs.checks.turnUpToPeakDb.
  const c = el.checks;
  const peakFor = (turnUpDb) => 10 ** ((c.turnUpToPeakDb - turnUpDb) / 20);

  it('the three numbers stand in the config, each with a note, and the manager\'s starting number is 20', () => {
    expect(c.maxTurnUpDb).toBe(20);
    for (const key of ['maxTurnUpDb', 'turnUpToPeakDb', 'turnDownToPeakDb']) {
      expect(typeof c[key]).toBe('number');
      expect(c[`${key}Note`]).toMatch(/starting number/);
    }
    expect(el.soundTest.reviewPeakDb).toBe(-3);
    expect(el.soundTest.reviewPeakDbNote).toMatch(/starting number/);
    // A quiet take can be mended, so the aim lies less than the bound above the floor of "not silent".
    expect(c.turnUpToPeakDb - c.maxTurnUpDb).toBeLessThan(c.peakMinDb);
  });

  it('fails a take that needs more than the bound and passes one that needs less', () => {
    const empty = written({ api: 'sound', channels: 2, seconds: asked, peak: peakFor(c.maxTurnUpDb + 2) }).checks;
    expect(resultOf(empty, 'turn-up').pass).toBe(false);
    expect(empty.failed).toContain('turn-up');
    expect(empty.measured.turnUpDb).toBeGreaterThan(c.maxTurnUpDb);
    // A quiet take: under elevenlabs.checks.peakMinDb as it came, and inside the bound, so a free
    // turn-up mends it (addendum 005, rule 30) and the 20 dB rule does not fail it.
    const quiet = written({ api: 'sound', channels: 2, seconds: asked, peak: peakFor(c.maxTurnUpDb - 2) }).checks;
    expect(resultOf(quiet, 'turn-up').pass).toBe(true);
    expect(quiet.failed).toEqual(['not silent']);
    const loud = written({ api: 'sound', channels: 2, seconds: asked, peak: 0.5 }).checks;
    expect(resultOf(loud, 'turn-up').pass).toBe(true);
    expect(resultOf(loud, 'turn-up').measured).toMatch(/^none /);
    expect(loud.passed).toBe(true);
  });

  it('reads the bound and the aim from the config and from nowhere else (addendum 005, rules 23 and 31)', () => {
    const frames = Math.round(rateOf(firstFormat) * asked);
    const sound = { sampleRate: rateOf(firstFormat), frames, fullScale: 1, channels: [Float32Array.from({ length: frames }, (_, i) => peakFor(14) * Math.sin(i / 20))] };
    const row = { seconds: asked, type: 'shot' };
    expect(checkSound(sound, row, config).failed).not.toContain('turn-up');
    const tighter = JSON.parse(JSON.stringify(config));
    tighter.elevenlabs.checks.maxTurnUpDb = 12;
    expect(checkSound(sound, row, tighter).failed).toContain('turn-up');
    const higher = JSON.parse(JSON.stringify(config));
    higher.elevenlabs.checks.turnUpToPeakDb = c.turnUpToPeakDb + 10;
    expect(checkSound(sound, row, higher).failed).toContain('turn-up');
    const none = JSON.parse(JSON.stringify(config));
    delete none.elevenlabs.checks.maxTurnUpDb;
    expect(checkSound(sound, row, none).failed).toContain('turn-up');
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

describe('a clip of the bracket test is no loop file (addendum 005, rule 33; the lead, Dec 3, 2026)', () => {
  // One channel, as the speech model sends it: quiet at its start and loud at its end, with a gap in
  // its middle, so that every check of a loop and the check of a one-shot would fail on it.
  const uneven = () => {
    const seconds = 2 * el.checks.oneSilenceMaxSeconds + 3;
    const frames = Math.round(seconds * rate);
    const gapFrom = Math.round(1.2 * rate);
    const gapTo = gapFrom + Math.round(2 * el.checks.oneSilenceMaxSeconds * rate);
    const out = Buffer.alloc(frames * 2);
    for (let i = 0; i < frames; i += 1) {
      const amp = i < gapFrom ? 0.05 : i < gapTo ? 0 : 0.5;
      out.writeInt16LE(Math.round(Math.cos(2 * Math.PI * 220 * i / rate) * amp * 32767), i * 2);
    }
    return out;
  };
  const fileOf = () => writeTake({ bytes: uneven(), api: 'speech', format: firstFormat, basePath: join(workDir(), 'clip') });
  const loopCue = cues.cues.find((c) => c.type === 'loop' && el.bracketTest.sounds.includes(c.id));
  const loopCall = () => bracketCalls(config, cues).find((c) => c.id === loopCue.id);
  const anyClip = ['the file exists and decodes', 'length', 'no clipping', 'not silent', 'turn-up'];

  it('the bracket test has a clip of a loop row, every call of it is marked a clip, and no other call is', () => {
    expect(loopCue).toBeDefined();
    const others = [...modelTestCalls(config, cues, promptOf), ...testListCalls(config, cues, promptOf)];
    expect(bracketCalls(config, cues).every((c) => c.clip === true && rowOfCall(c).clip === true)).toBe(true);
    expect(others.some((c) => c.clip || rowOfCall(c).clip)).toBe(false);
    expect(rowOfCall(loopCall())).toEqual({ type: 'loop', seconds: null, clip: true });
  });

  it('the loop checks are not run on it and the result says so in words; the checks that hold for any clip run', () => {
    const file = fileOf();
    const asLoop = checkFile(file.path, { type: 'loop', seconds: null }, config);
    expect(asLoop.failed).toContain('loop ends loudness');
    const asClip = checkFile(file.path, rowOfCall(loopCall()), config);
    expect(asClip.failed).toEqual([]);
    expect(asClip.passed).toBe(true);
    for (const name of ['loop join', 'loop ends loudness']) {
      expect(resultOf(asClip, name).pass).toBe(null);
      expect(resultOf(asClip, name).measured).toBe(CLIP_NO_LOOP);
      expect(resultOf(asClip, name).measured).toMatch(/^not run: a clip of the bracket test is no loop file/);
    }
    expect(asClip.results.map((r) => r.check)).toEqual([...anyClip, 'loop join', 'loop ends loudness']);
    for (const name of anyClip.filter((n) => n !== 'length')) expect(resultOf(asClip, name).pass).toBe(true);
    expect(resultOf(asClip, 'length').pass).toBe(null);
    // A check that holds for any clip still fails on a clip: an empty one is found out.
    const quiet = writeTake({ bytes: tonePcm({ seconds: 2, sampleRate: rate, channels: 1, peak: 0.0005 }), api: 'speech', format: firstFormat, basePath: join(workDir(), 'quiet') });
    expect(checkFile(quiet.path, rowOfCall(loopCall()), config).failed).toEqual(['not silent', 'turn-up']);
  });

  it('a clip of a one-shot row keeps the check of a one-shot, and a loop file keeps the loop checks', () => {
    const file = fileOf();
    const shotCall = bracketCalls(config, cues).find((c) => c.type === 'shot');
    expect(checkFile(file.path, rowOfCall(shotCall), config).failed).toEqual(['no long silence']);
    const bed = modelTestCalls(config, cues, promptOf).find((c) => c.type === 'loop');
    expect(checkFile(file.path, { ...rowOfCall(bed), seconds: null }, config).failed).toContain('loop ends loudness');
  });

  it('through the path that buys: the clip is kept with no failed loop check, and its record says why none was run', async () => {
    const call = loopCall();
    const ports = fakePorts({ answers: () => ({ status: 200, cost: call.planned, bytes: uneven(), words: '' }) });
    const res = await buy({ calls: [call], config, cues, ports, row: 1 });
    expect(res.stopped).toBe(null);
    expect(res.kept[0].failed).toEqual([]);
    expect(ports.ledger.read()[0].note).toContain('checks: all passed');
    const r = ports.records[0];
    const text = takeSection({ ...r, config, privatePath: 'sfx/source/x.wav' });
    expect(text).toContain(`  - loop join: NOT CHECKED. MEASURED: ${CLIP_NO_LOOP}.`);
    expect(text).toContain(`  - loop ends loudness: NOT CHECKED. MEASURED: ${CLIP_NO_LOOP}.`);
    expect(text).toContain('is kept as it comes and is never made again (addendum 005, rule 33): no check on it leads to a remake');
    expect(text).not.toContain('Cause:');
    // The part of a take of the model test holds no such line.
    const [m] = modelTestCalls(config, cues, promptOf);
    expect(takeSection({ ...r, call: m, config, privatePath: 'sfx/source/x.wav' })).not.toContain('no check on it leads to a remake');
  });

  it('it is not joined as a loop on this side', () => {
    const sound = decodeFile(fileOf().path);
    const res = mendSound({ sound, row: rowOfCall(loopCall()), steps: ['join'], config });
    expect(res.refusal).toMatch(/a clip of the bracket test is none/);
  });
});
