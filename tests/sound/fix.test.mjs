// The free fixes of `npm run sound -- --fix` (kit/12-SOUND.md, 4 and 6; addendum 005, rules 26, 30,
// 31 and 39): turn up, turn down, trim, join. No network, no call, no clock: the sound is made by
// sums and every number is read from the config.
import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { config as asItStands, copyOf as copyOfAny, cues, firstFormat, prompts, rateOf, workDir } from './helpers.mjs';
import { FADE_KEYS, FIXES, CAUSE_OPEN, listeningGain, mendSound, rowOfTake, runFix, sourceOf } from '../../pipeline/sound/lib/fix.mjs';
import { decodeFile, writeTake } from '../../pipeline/sound/lib/wav.mjs';
import { checkFile, checkSound } from '../../pipeline/sound/lib/checks.mjs';
import { addTake, takeSection } from '../../pipeline/sound/lib/records.mjs';
import { callsOf } from '../../pipeline/sound/sound.mjs';

// The fade of a trim and the crossfade of a join have keys of their own, which the lead brings. Until
// the config holds them, these tests set them on a copy, to the two numbers the builder named for
// them, each read from the config: the slice a level is measured over, and the window of the loop check.
const config = copyOfAny(asItStands);
config.elevenlabs.checks[FADE_KEYS.trim] ??= asItStands.elevenlabs.checks.levelWindowSeconds;
config.elevenlabs.checks[FADE_KEYS.join] ??= asItStands.elevenlabs.checks.loopJoinWindowSeconds;
const copyOf = (x = config) => copyOfAny(x);
const c = config.elevenlabs.checks;
const rate = rateOf(firstFormat);
const linear = (db) => 10 ** (db / 20);
const dbOf = (x) => 20 * Math.log10(x);
const TIME = 'a time from the test';

// Bare 16-bit samples from a function of the sample's number, the channels side by side.
function pcm(fn, { seconds, channels = 2 }) {
  const frames = Math.round(seconds * rate);
  const out = Buffer.alloc(frames * channels * 2);
  for (let i = 0; i < frames; i += 1) {
    const v = Math.max(-32768, Math.min(32767, Math.round(fn(i, frames) * 32768)));
    for (let ch = 0; ch < channels; ch += 1) out.writeInt16LE(v, (i * channels + ch) * 2);
  }
  return out;
}
const tone = (peak, hz = 220) => (i, frames) => Math.sin(2 * Math.PI * hz * i / rate) * peak * Math.min(1, i / (0.01 * rate), (frames - 1 - i) / (0.01 * rate));

// One kept take in folders of its own: the file as bought, written by the one writer, and its record.
function keptTake({ bytes, call, api = 'sound' }) {
  const dir = workDir();
  const privateRoot = join(dir, 'private');
  const file = writeTake({ bytes, api, format: firstFormat, basePath: join(privateRoot, 'source', call.take) });
  const row = { id: call.id, type: call.type, seconds: call.seconds };
  const checks = checkFile(file.path, row, config);
  const record = join(dir, 'records', `${call.id}.md`);
  mkdirSync(dirname(record), { recursive: true });
  writeFileSync(record, `# ${call.id}\n\n## Takes\n\n`);
  addTake(record, takeSection({ call, file, checks, format: firstFormat, charged: call.planned, total: call.planned, time: TIME, config, privatePath: `source/${call.take}.wav` }));
  const paths = { source: file.path, ship: join(privateRoot, 'ship', `${call.take}.wav`), record, privateRoot };
  return { dir, paths, row, checks, call };
}
// The calls of the model test: a one-shot and a loop among them, with the lengths the config asks for.
const calls = callsOf('model', config, cues, prompts);
const shotCall = calls.find((x) => x.type === 'shot');
const loopCall = calls.find((x) => x.type === 'loop');
// The record says the cause of a failed check before a fix is made (rule 39): written here as the builder would.
const nameCause = (record) => writeFileSync(record, readFileSync(record, 'utf8').replace(CAUSE_OPEN, '- Cause: looked into in the test: the take is quiet.'));
const fix = (take, steps, extra = {}) => runFix({ take: take.call.take, steps, row: take.row, config: extra.config ?? config, paths: { ...take.paths, ...(extra.paths ?? {}) }, time: TIME, options: extra.options ?? {}, write: extra.write ?? true });

describe('the free fixes: what stands whatever the fix', () => {
  it('names exactly the four fixes and nothing that buys', () => {
    expect(FIXES).toEqual(['up', 'down', 'trim', 'join']);
    const code = readFileSync(new URL('../../pipeline/sound/lib/fix.mjs', import.meta.url), 'utf8');
    for (const word of ['service.mjs', 'buy.mjs', 'ledger.mjs', 'child_process', 'fetch(', 'http']) expect(code.includes(word), word).toBe(false);
  });

  it('leaves the file as bought byte for byte, writes the mended file beside it, and puts the fix on the record', () => {
    const quiet = keptTake({ bytes: pcm(tone(linear(c.peakMinDb - 5)), { seconds: shotCall.seconds }), call: shotCall });
    expect(quiet.checks.failed).toEqual(['not silent']);
    nameCause(quiet.paths.record);
    const bought = readFileSync(quiet.paths.source);
    const recordBefore = readFileSync(quiet.paths.record, 'utf8');
    const res = fix(quiet, ['up']);
    expect(res.ok && res.kept).toBe(true);
    expect(readFileSync(quiet.paths.source).equals(bought)).toBe(true);
    expect(existsSync(quiet.paths.ship)).toBe(true);
    expect(checkFile(quiet.paths.ship, quiet.row, config).passed).toBe(true);
    const record = readFileSync(quiet.paths.record, 'utf8');
    expect(record).toContain(`### ${shotCall.take}, free fix, ${TIME}`);
    expect(record).toContain('turned up by');
    expect(record).toContain('No call was made and nothing was charged');
    expect(record).toContain('Listening status: UNKNOWN.');
    expect(record).not.toContain('- Free fix: none.');
    expect(record).toMatch(/- Free fix: up, made a time from the test; the mended file passed the same checks and is kept\./);
    // Every line the record held stays, but for the take's own "Free fix" line.
    for (const line of recordBefore.split('\n').filter((l) => l && !l.startsWith('- Free fix:'))) expect(record, line).toContain(line);
    // The words on the record give the place in the private sound repo and not a path of this machine.
    expect(record).toContain(`\`ship/${shotCall.take}.wav\``);
    expect(record).not.toContain(quiet.dir);
  });

  it('keeps the count of channels and the rate of the take, for both shapes the service sends', () => {
    for (const [api, channels] of [['sound', 2], ['speech', 1]]) {
      const quiet = keptTake({ bytes: pcm(tone(linear(c.peakMinDb - 5)), { seconds: shotCall.seconds, channels }), call: shotCall, api });
      nameCause(quiet.paths.record);
      expect(fix(quiet, ['up']).kept).toBe(true);
      const bought = decodeFile(quiet.paths.source);
      const mended = decodeFile(quiet.paths.ship);
      expect(mended.channels.length).toBe(channels);
      expect(mended.sampleRate).toBe(bought.sampleRate);
      expect(mended.frames).toBe(bought.frames);
    }
  });

  it('refuses a take with no file, with no record, and one whose failed check has no cause on its record yet', () => {
    const quiet = keptTake({ bytes: pcm(tone(linear(c.peakMinDb - 5)), { seconds: shotCall.seconds }), call: shotCall });
    const open = fix(quiet, ['up']);
    expect(open.ok).toBe(false);
    expect(open.refusal).toContain('rule 39');
    expect(existsSync(quiet.paths.ship)).toBe(false);
    expect(fix(quiet, ['up'], { paths: { source: join(quiet.dir, 'none.wav') } }).refusal).toContain('no file as bought');
    expect(fix(quiet, ['up'], { paths: { record: join(quiet.dir, 'none.md') } }).refusal).toContain('has no record');
    expect(runFix({ take: 'Z99.1', steps: ['up'], row: null, config, paths: quiet.paths, time: TIME }).refusal).toContain('no take is named');
    expect(fix(quiet, []).ok).toBe(false);
    nameCause(quiet.paths.record);
    expect(fix(quiet, ['louder']).refusal).toContain('no fix is named');
    expect(fix(quiet, ['up']).ok).toBe(true);
  });

  it('keeps no mended file that fails the same checks, leaves an older mended file where it is, and says so on the record', () => {
    const long = keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds * 2 }), call: shotCall });
    expect(long.checks.failed).toEqual(['length']);
    nameCause(long.paths.record);
    mkdirSync(dirname(long.paths.ship), { recursive: true });
    writeFileSync(long.paths.ship, 'an older mended file');
    // A cut that leaves the take still too long does not mend it.
    const res = fix(long, ['trim'], { options: { to: String(shotCall.seconds * 1.8) } });
    expect(res.ok).toBe(true);
    expect(res.kept).toBe(false);
    expect(res.after.failed).toEqual(['length']);
    expect(readFileSync(long.paths.ship, 'utf8')).toBe('an older mended file');
    expect(existsSync(`${long.paths.ship}.trial.wav`)).toBe(false);
    const record = readFileSync(long.paths.record, 'utf8');
    expect(record).toContain('The mended file: NOT KEPT.');
    expect(record).toMatch(/- Free fix: trim, tried a time from the test; the mended sound failed \(length\) and is not kept\./);
  });

  it('writes nothing in a trial', () => {
    const quiet = keptTake({ bytes: pcm(tone(linear(c.peakMinDb - 5)), { seconds: shotCall.seconds }), call: shotCall });
    nameCause(quiet.paths.record);
    const before = readFileSync(quiet.paths.record, 'utf8');
    const res = fix(quiet, ['up'], { write: false });
    expect(res.ok && res.kept).toBe(true);
    expect(existsSync(quiet.paths.ship)).toBe(false);
    expect(readFileSync(quiet.paths.record, 'utf8')).toBe(before);
    expect(res.section).toContain('This was a trial: nothing was written.');
  });

  it('finds the row of a take in the plans and in the sound list, and the file by the endings of the config', () => {
    expect(rowOfTake(shotCall.take, calls, cues)).toEqual({ id: shotCall.id, type: shotCall.type, seconds: shotCall.seconds });
    const two = cues.cues.find((x) => x.files >= 2);
    expect(rowOfTake(`${two.id}.2`, calls, cues)).toEqual({ id: two.id, type: two.type, seconds: two.seconds });
    expect(rowOfTake(`${two.id}.${two.files + 1}`, calls, cues)).toBe(null);
    expect(rowOfTake('no-such-take', calls, cues)).toBe(null);
    const quiet = keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds }), call: shotCall });
    expect(sourceOf(join(quiet.paths.privateRoot, 'source'), shotCall.take, config)).toBe(quiet.paths.source);
    expect(sourceOf(join(quiet.paths.privateRoot, 'source'), 'no-such-take', config)).toBe(null);
  });
});

describe('turn up (addendum 005, rules 30 and 31)', () => {
  const sound = (peakDb) => decodeFile(keptTake({ bytes: pcm(tone(linear(peakDb)), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
  const row = { type: 'shot', seconds: shotCall.seconds };

  it('puts the peak of a quiet take at elevenlabs.checks.turnUpToPeakDb with one gain, and the gain is on the record', () => {
    const quiet = keptTake({ bytes: pcm(tone(linear(c.peakMinDb - 5)), { seconds: shotCall.seconds }), call: shotCall });
    nameCause(quiet.paths.record);
    const res = fix(quiet, ['up']);
    expect(res.after.measured.peakDb).toBeLessThanOrEqual(c.turnUpToPeakDb);
    expect(res.after.measured.peakDb).toBeGreaterThan(c.turnUpToPeakDb - 0.05);
    const gain = c.turnUpToPeakDb - res.before.measured.peakDb;
    expect(Math.abs(Number(/turned up by ([\d.]+) dB/.exec(res.done[0])[1]) - gain)).toBeLessThanOrEqual(0.02);
    expect(readFileSync(quiet.paths.record, 'utf8')).toContain(res.done[0]);
    // One gain for the whole take: every sample grew by the same factor, within a step of the file.
    const a = decodeFile(quiet.paths.source).channels[0];
    const b = decodeFile(quiet.paths.ship).channels[0];
    const g = Math.max(...b.map(Math.abs)) / Math.max(...a.map(Math.abs));
    expect(Math.abs(dbOf(g) - gain)).toBeLessThanOrEqual(0.02);
    let worst = 0;
    for (let i = 0; i < a.length; i += 1) worst = Math.max(worst, Math.abs(b[i] - a[i] * g));
    expect(worst).toBeLessThanOrEqual(0.75 / 32768);
  });

  it('refuses a take that needs more than elevenlabs.checks.maxTurnUpDb, and reads that number from the config', () => {
    const empty = sound(c.turnUpToPeakDb - c.maxTurnUpDb - 3);
    const res = mendSound({ sound: empty, row, steps: ['up'], config });
    expect(res.refusal).toContain('rule 31');
    const wider = copyOf();
    wider.elevenlabs.checks.maxTurnUpDb = c.maxTurnUpDb + 6;
    expect(mendSound({ sound: empty, row, steps: ['up'], config: wider }).refusal).toBeUndefined();
    // The aim is the config's too: another number there, another peak here.
    const higher = copyOf();
    higher.elevenlabs.checks.turnUpToPeakDb = c.turnUpToPeakDb + 5;
    const up = mendSound({ sound: sound(c.peakMinDb - 1), row, steps: ['up'], config: higher });
    const peak = Math.max(...up.sound.channels[0].map(Math.abs));
    expect(dbOf(peak)).toBeLessThanOrEqual(c.turnUpToPeakDb + 5);
    expect(dbOf(peak)).toBeGreaterThan(c.turnUpToPeakDb + 5 - 0.05);
    const none = copyOf();
    delete none.elevenlabs.checks.turnUpToPeakDb;
    expect(mendSound({ sound: sound(c.peakMinDb - 5), row, steps: ['up'], config: none }).refusal).toContain('holds no number');
  });

  it('a check compares the number as it is, not as it is written: a take a hair past a limit fails though both round to the same', () => {
    // A sound in numbers, with its peak set to the thousandth of a dB (no file between, so no step of one).
    const at = (peakDb) => {
      const s = sound(c.peakMinDb - 5);
      const k = linear(peakDb) / Math.max(...s.channels[0].map(Math.abs));
      return { ...s, channels: s.channels.map((ch) => Float64Array.from(ch, (v) => v * k)) };
    };
    const hair = 0.004;
    const written = (res, name) => res.results.find((r) => r.check === name).measured;
    // The turn-up: past elevenlabs.checks.maxTurnUpDb by a hair fails, under it by a hair passes.
    const edge = c.turnUpToPeakDb - c.maxTurnUpDb;
    const over = checkSound(at(edge - hair), row, config);
    const under = checkSound(at(edge + hair), row, config);
    expect(over.measured.turnUpDb).toBe(c.maxTurnUpDb);
    expect(under.measured.turnUpDb).toBe(c.maxTurnUpDb);
    expect(written(over, 'turn-up')).toBe(written(under, 'turn-up'));
    expect(over.failed).toContain('turn-up');
    expect(under.failed).not.toContain('turn-up');
    expect(Math.abs(over.exact.turnUpDb - (c.maxTurnUpDb + hair))).toBeLessThan(1e-4);
    expect(Math.abs(under.exact.turnUpDb - (c.maxTurnUpDb - hair))).toBeLessThan(1e-4);
    // The fix decides with the check, on the same number: it refuses the one and mends the other.
    expect(mendSound({ sound: at(edge - hair), row, steps: ['up'], config }).refusal).toContain('rule 31');
    expect(mendSound({ sound: at(edge + hair), row, steps: ['up'], config }).refusal).toBeUndefined();
    // The peak: under elevenlabs.checks.peakMinDb by a hair fails, over it by a hair passes.
    const low = checkSound(at(c.peakMinDb - hair), row, config);
    const high = checkSound(at(c.peakMinDb + hair), row, config);
    expect(low.measured.peakDb).toBe(c.peakMinDb);
    expect(high.measured.peakDb).toBe(c.peakMinDb);
    expect(low.failed).toEqual(['not silent']);
    expect(high.failed).toEqual([]);
    expect(mendSound({ sound: at(c.peakMinDb - hair), row, steps: ['up'], config }).refusal).toBeUndefined();
    expect(mendSound({ sound: at(c.peakMinDb + hair), row, steps: ['up'], config }).refusal).toContain('nothing to turn up');
  });

  it('the record of a turn-up holds both numbers, each rounded once: what the check names and the gain that was applied', () => {
    const quiet = sound(c.peakMinDb - 2.08);
    const before = checkSound(quiet, row, config);
    const res = mendSound({ sound: quiet, row, steps: ['up'], config });
    const two = (x) => Math.round(x * 100) / 100;
    const need = before.exact.turnUpDb;
    expect(need).toBe(c.turnUpToPeakDb - before.exact.peakDb);
    const peakAfter = Math.max(...res.sound.channels[0].map(Math.abs));
    const applied = dbOf(peakAfter / Math.max(...quiet.channels[0].map(Math.abs)));
    // The gain applied never passes the aim, and is short of the check's number by less than one step of the file.
    expect(applied).toBeLessThanOrEqual(need);
    expect(need - applied).toBeLessThan(dbOf((linear(c.turnUpToPeakDb) * 32768 + 1) / (linear(c.turnUpToPeakDb) * 32768)));
    expect(res.done[0]).toContain(`turned up by ${two(applied)} dB, one gain for the whole take`);
    expect(res.done[0]).toContain(`The check names ${two(need)} dB, from the peak up to the aim itself`);
    // The words of the check hold the same number as the fix's line does.
    expect(before.results.find((r) => r.check === 'turn-up').measured.startsWith(`${two(need)} dB from its peak up to`)).toBe(true);
    expect(res.done[0]).toContain(`so it is the smaller by ${Math.round((need - applied) * 1e4) / 1e4} dB`);
    // The take's own part names the fix that is due with the check's number, as the check's number.
    const part = takeSection({ call: shotCall, prompt: 'a text from the test', time: TIME, status: 200, charged: 0, total: 0, file: { path: 'x', channels: 2, sampleRate: rate, bytes: 0 }, checks: before, config, privatePath: 'sfx/source/x.wav' });
    expect(part).toContain(`which the check names as ${two(need)} dB above its peak, checked again`);
    expect(part).not.toMatch(/turned up at no cost by/);
  });

  it('refuses a take whose peak is not under elevenlabs.checks.peakMinDb, and one that fails more than its peak', () => {
    expect(mendSound({ sound: sound(c.peakMinDb + 6), row, steps: ['up'], config }).refusal).toContain('nothing to turn up');
    const long = decodeFile(keptTake({ bytes: pcm(tone(linear(c.peakMinDb - 5)), { seconds: shotCall.seconds * 2 }), call: shotCall }).paths.source);
    expect(mendSound({ sound: long, row, steps: ['up'], config }).refusal).toContain('rule 30');
    // The same take is mended when the trim comes first.
    const both = mendSound({ sound: long, row, steps: ['trim', 'up'], config });
    expect(both.refusal).toBeUndefined();
    expect(both.done.length).toBe(2);
  });
});

describe('turn down (kit/12-SOUND.md, 6)', () => {
  const row = { type: 'shot', seconds: shotCall.seconds };
  const over = linear((config.mix.truePeakMaxDb + 0) / 2);

  it('puts the peak of a loud take at or under elevenlabs.checks.turnDownToPeakDb, and no longer over mix.truePeakMaxDb', () => {
    const loud = keptTake({ bytes: pcm(tone(over), { seconds: shotCall.seconds }), call: shotCall });
    expect(loud.checks.passed).toBe(true);
    expect(loud.checks.turnDown).toBe(true);
    const res = fix(loud, ['down']);
    expect(res.kept).toBe(true);
    expect(res.after.turnDown).toBe(false);
    const peak = Math.max(...decodeFile(loud.paths.ship).channels[0].map(Math.abs));
    expect(dbOf(peak)).toBeLessThanOrEqual(c.turnDownToPeakDb);
    expect(dbOf(peak)).toBeGreaterThan(c.turnDownToPeakDb - 0.01);
    expect(res.done[0]).toContain('turned down by');
    expect(res.done[0]).toContain('elevenlabs.checks.turnDownToPeakDb');
  });

  it('reads its aim from the config', () => {
    const lower = copyOf();
    lower.elevenlabs.checks.turnDownToPeakDb = c.turnDownToPeakDb - 5;
    const loud = decodeFile(keptTake({ bytes: pcm(tone(over), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
    const res = mendSound({ sound: loud, row, steps: ['down'], config: lower });
    const peak = Math.max(...res.sound.channels[0].map(Math.abs));
    expect(dbOf(peak)).toBeLessThanOrEqual(c.turnDownToPeakDb - 5);
    expect(dbOf(peak)).toBeGreaterThan(c.turnDownToPeakDb - 5.01);
  });

  it('refuses a take that does not peak over mix.truePeakMaxDb, and a clipped one', () => {
    const fine = decodeFile(keptTake({ bytes: pcm(tone(linear(config.mix.truePeakMaxDb - 6)), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
    expect(mendSound({ sound: fine, row, steps: ['down'], config }).refusal).toContain('nothing to turn down');
    const clipped = decodeFile(keptTake({ bytes: pcm((i, n) => tone(4)(i, n), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
    expect(mendSound({ sound: clipped, row, steps: ['down'], config }).refusal).toContain('clipped');
  });
});

describe('trim', () => {
  const row = { type: 'shot', seconds: shotCall.seconds };
  const frames = (s) => Math.round(s * rate);

  it('cuts a take that is too long to the length asked, and the mended file passes the length check', () => {
    const long = keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds * 1.5 }), call: shotCall });
    expect(long.checks.failed).toEqual(['length']);
    nameCause(long.paths.record);
    const res = fix(long, ['trim']);
    expect(res.kept).toBe(true);
    const mended = decodeFile(long.paths.ship);
    expect(mended.frames).toBe(frames(shotCall.seconds));
    // The cut end is faded: the last sample is silent and the cut makes no click.
    expect(Math.abs(mended.channels[0][mended.frames - 1])).toBeLessThanOrEqual(1 / 32768);
    // The start was not cut, so it is as it was bought.
    const bought = decodeFile(long.paths.source);
    expect(mended.channels[0][frames(0.2)]).toBe(bought.channels[0][frames(0.2)]);
  });

  it('cuts silence at the head first, and only the rest from the end', () => {
    const lead = 0.4 * shotCall.seconds;
    const withHead = pcm((i, n) => (i < frames(lead) ? 0 : tone(0.5)(i - frames(lead), n - frames(lead))), { seconds: shotCall.seconds * 1.5 });
    const sound = decodeFile(keptTake({ bytes: withHead, call: shotCall }).paths.source);
    const res = mendSound({ sound, row, steps: ['trim'], config });
    expect(res.sound.frames).toBe(frames(shotCall.seconds));
    expect(res.done[0]).toContain('of silence cut from its head');
    // Sound starts within two slices of the start of the mended take.
    const first = res.sound.channels[0].findIndex((v) => Math.abs(v) > 0.01);
    expect(first).toBeLessThan(frames(c.levelWindowSeconds) + frames(c[FADE_KEYS.trim]) + frames(0.005));
  });

  it('cuts where the caller names it, and refuses a cut outside the take', () => {
    const sound = decodeFile(keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
    const res = mendSound({ sound, row, steps: ['trim'], options: { from: '0.1', to: '1.2' }, config });
    expect(res.sound.frames).toBe(frames(1.2) - frames(0.1));
    expect(mendSound({ sound, row, steps: ['trim'], options: { from: '1.2', to: '0.1' }, config }).refusal).toContain('does not lie inside the take');
    expect(mendSound({ sound, row, steps: ['trim'], options: { to: String(shotCall.seconds * 3) }, config }).refusal).toContain('does not lie inside the take');
    expect(mendSound({ sound, row, steps: ['trim'], options: { from: 'soon' }, config }).refusal).toContain('seconds as numbers');
  });

  it('refuses, with no cut named, a take that is not too long: a trim makes nothing longer', () => {
    const right = decodeFile(keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
    expect(mendSound({ sound: right, row, steps: ['trim'], config }).refusal).toContain('a trim mends a take that is too long');
    const short = decodeFile(keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds / 2 }), call: shotCall }).paths.source);
    expect(mendSound({ sound: short, row, steps: ['trim'], config }).refusal).toContain('a trim mends a take that is too long');
    expect(mendSound({ sound: right, row: { type: 'shot', seconds: null }, steps: ['trim'], config }).refusal).toContain('needs --from or --to');
  });
});

describe('join', () => {
  // A steady tone that ends a quarter of a wave from where it began: a step across the join.
  const hz = 220;
  const seconds = (Math.round(loopCall.seconds * hz) + 0.25) / hz;
  const steady = (peak, shift = 0) => (i) => Math.sin(2 * Math.PI * hz * i / rate + shift) * peak;
  const row = { type: 'loop', seconds: loopCall.seconds };

  it('mends a loop whose end does not meet its start, and the mended file passes the loop checks', () => {
    const loop = keptTake({ bytes: pcm(steady(0.4, 1.2), { seconds }), call: loopCall });
    expect(loop.checks.failed).toEqual(['loop join']);
    nameCause(loop.paths.record);
    const res = fix(loop, ['join']);
    expect(res.kept).toBe(true);
    expect(res.after.failed).toEqual([]);
    const bought = decodeFile(loop.paths.source);
    const mended = decodeFile(loop.paths.ship);
    const x = Math.round(c[FADE_KEYS.join] * rate);
    // Shorter by the fade, and the last sample runs on into the first as it did in the take.
    expect(mended.frames).toBe(bought.frames - x);
    expect(mended.channels[0][mended.frames - 1]).toBe(bought.channels[0][bought.frames - x - 1]);
    expect(Math.abs(mended.channels[0][0] - bought.channels[0][bought.frames - x])).toBeLessThanOrEqual(1 / 32768);
    expect(res.done[0]).toContain(`elevenlabs.checks.${FADE_KEYS.join}`);
  });

  it('takes the length of its fade from the caller where one is named', () => {
    const sound = decodeFile(keptTake({ bytes: pcm(steady(0.4, 1.2), { seconds }), call: loopCall }).paths.source);
    const res = mendSound({ sound, row, steps: ['join'], options: { crossfade: '0.2' }, config });
    expect(res.sound.frames).toBe(sound.frames - Math.round(0.2 * rate));
    expect(res.done[0]).toContain("the caller's --crossfade");
    expect(mendSound({ sound, row, steps: ['join'], options: { crossfade: String(seconds) }, config }).refusal).toContain('too long');
    expect(mendSound({ sound, row, steps: ['join'], options: { crossfade: '0' }, config }).refusal).toContain('over 0');
  });

  it('joins two takes into one bed that is checked as one loop against both lengths', () => {
    const a = decodeFile(keptTake({ bytes: pcm(steady(0.4, 1.2), { seconds }), call: loopCall }).paths.source);
    const b = decodeFile(keptTake({ bytes: pcm(steady(0.4, 0.3), { seconds }), call: loopCall }).paths.source);
    const res = mendSound({ sound: a, row, steps: ['join'], options: { withSound: b, withTake: 'the second take', withRow: row }, config });
    const x = Math.round(c[FADE_KEYS.join] * rate);
    expect(res.sound.frames).toBe(a.frames + b.frames - 2 * x);
    expect(res.row.seconds).toBe(2 * loopCall.seconds);
    expect(res.done[0]).toContain('the take the second take joined to its end as one bed');
    const one = { ...b, channels: [b.channels[0]] };
    expect(mendSound({ sound: a, row, steps: ['join'], options: { withSound: one, withRow: row }, config }).refusal).toContain('differ in rate or in channels');
  });

  it('refuses a one-shot', () => {
    const sound = decodeFile(keptTake({ bytes: pcm(tone(0.5), { seconds: shotCall.seconds }), call: shotCall }).paths.source);
    expect(mendSound({ sound, row: { type: 'shot', seconds: shotCall.seconds }, steps: ['join'], config }).refusal).toContain('one-shot');
  });
});

describe('the one gain for listening (addendum 005, rule 49)', () => {
  it('is a number that puts the peak at elevenlabs.soundTest.reviewPeakDb, read from the config, and changes no sample and no file', () => {
    const take = keptTake({ bytes: pcm(tone(0.25), { seconds: shotCall.seconds }), call: shotCall });
    const bought = readFileSync(take.paths.source);
    const sound = decodeFile(take.paths.source);
    const samples = Float32Array.from(sound.channels[0]);
    const aim = config.elevenlabs.soundTest.reviewPeakDb;
    const g = listeningGain(sound, config);
    expect(Math.abs(g.peakDb + g.gainDb - aim)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(g.peakDb - dbOf(0.25))).toBeLessThanOrEqual(0.01);
    const other = copyOf();
    other.elevenlabs.soundTest.reviewPeakDb = aim - 4;
    expect(Math.abs(listeningGain(sound, other).gainDb - (g.gainDb - 4))).toBeLessThanOrEqual(1e-9);
    delete other.elevenlabs.soundTest.reviewPeakDb;
    expect(listeningGain(sound, other).refusal).toContain('holds no number');
    expect(listeningGain({ ...sound, channels: [new Float32Array(8)] }, config).refusal).toContain('silent');
    expect(sound.channels[0]).toEqual(samples);
    expect(readFileSync(take.paths.source).equals(bought)).toBe(true);
    expect(existsSync(take.paths.ship)).toBe(false);
  });
});

describe('no trim and no join until their numbers stand as keys of the config (the lead, Dec 3, 2026)', () => {
  const without = (name) => { const x = copyOf(); delete x.elevenlabs.checks[name]; return x; };
  const shot = { type: 'shot', seconds: shotCall.seconds };
  const loop = { type: 'loop', seconds: loopCall.seconds };
  const long = () => decodeFile(keptTake({ bytes: pcm(tone(0.3), { seconds: shotCall.seconds * 2 }), call: shotCall }).paths.source);
  const bed = () => decodeFile(keptTake({ bytes: pcm(tone(0.3), { seconds: loopCall.seconds }), call: loopCall }).paths.source);

  it('a trim refuses while its key holds no number, whatever the cut and the row, and is made when it does', () => {
    for (const cfg of [without(FADE_KEYS.trim), { ...copyOf(), elevenlabs: { ...copyOf().elevenlabs, checks: { ...c, [FADE_KEYS.trim]: 0 } } }]) {
      for (const options of [{}, { to: String(shotCall.seconds) }, { from: '0.1' }]) {
        expect(mendSound({ sound: long(), row: shot, steps: ['trim'], options, config: cfg }).refusal).toContain(`elevenlabs.checks.${FADE_KEYS.trim}`);
        expect(mendSound({ sound: long(), row: loop, steps: ['trim'], options, config: cfg }).refusal).toContain('no trim is made until that key stands');
      }
    }
    const made = mendSound({ sound: long(), row: shot, steps: ['trim'], config });
    expect(made.refusal).toBeUndefined();
    expect(made.done[0]).toContain(`each cut end faded over ${c[FADE_KEYS.trim]} s (\`elevenlabs.checks.${FADE_KEYS.trim}\`)`);
    // The fade is that key's number and no other: twice the number, twice the fade.
    const twice = copyOf();
    twice.elevenlabs.checks[FADE_KEYS.trim] = 2 * c[FADE_KEYS.trim];
    const wide = mendSound({ sound: long(), row: shot, steps: ['trim'], config: twice });
    const end = (res) => { const ch = res.sound.channels[0]; let n = 0; while (Math.abs(ch[ch.length - 1 - n]) < 0.15) n += 1; return n; };
    expect(end(wide)).toBeGreaterThan(1.5 * end(made));
    // The key of the join does not stand in for it.
    expect(mendSound({ sound: long(), row: shot, steps: ['trim'], config: without(FADE_KEYS.join) }).refusal).toBeUndefined();
  });

  it('a join refuses while its key holds no number, with a crossfade named by the caller as without, and is made when it does', () => {
    const cfg = without(FADE_KEYS.join);
    expect(mendSound({ sound: bed(), row: loop, steps: ['join'], config: cfg }).refusal).toContain(`elevenlabs.checks.${FADE_KEYS.join}`);
    expect(mendSound({ sound: bed(), row: loop, steps: ['join'], options: { crossfade: '0.2' }, config: cfg }).refusal).toContain('no join is made until that key stands');
    expect(mendSound({ sound: bed(), row: loop, steps: ['join'], options: { withSound: bed(), withTake: 'a second take', withRow: loop }, config: cfg }).refusal).toContain('no join is made');
    const made = mendSound({ sound: bed(), row: loop, steps: ['join'], config });
    expect(made.refusal).toBeUndefined();
    expect(made.done[0]).toContain(`the last ${c[FADE_KEYS.join]} s faded into the first at equal power (\`elevenlabs.checks.${FADE_KEYS.join}\`)`);
    expect(mendSound({ sound: bed(), row: loop, steps: ['join'], config: without(FADE_KEYS.trim) }).refusal).toBeUndefined();
    // The crossfade is that key's number and no other: twice the number, and the bed is shorter by twice as much.
    const twice = copyOf();
    twice.elevenlabs.checks[FADE_KEYS.join] = 2 * c[FADE_KEYS.join];
    const wide = mendSound({ sound: bed(), row: loop, steps: ['join'], config: twice });
    const whole = bed().frames;
    expect(whole - made.sound.frames).toBe(Math.round(c[FADE_KEYS.join] * rate));
    expect(whole - wide.sound.frames).toBe(Math.round(2 * c[FADE_KEYS.join] * rate));
  });

  it('the config as it stands: if it holds the keys they are numbers over 0, and if not the tool refuses a trim and a join on it', () => {
    const real = asItStands.elevenlabs.checks;
    for (const [step, row, sound] of [['trim', shot, long()], ['join', loop, bed()]]) {
      const res = mendSound({ sound, row, steps: [step], config: asItStands });
      if (real[FADE_KEYS[step]] === undefined) expect(res.refusal).toContain(`elevenlabs.checks.${FADE_KEYS[step]}`);
      else { expect(real[FADE_KEYS[step]]).toBeGreaterThan(0); expect(res.refusal).toBeUndefined(); }
    }
  });
});
