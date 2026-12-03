// The machine checks of kit/12-SOUND.md, 6. Checks that need no ears. Every number is read from
// elevenlabs.checks and mix. Nobody in the build can hear: a check says what was measured and
// never that a sound is good.
import { existsSync } from 'node:fs';
import { decodeFile } from './wav.mjs';
import { FACTS } from './plan.mjs';

const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const round = (x, places = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** places) / 10 ** places : x);

// The bound of a turn-up (addendum 005, rule 31): elevenlabs.checks.maxTurnUpDb where the config holds it,
// and until then the manager's starting number, kept in FACTS with its source.
export function turnUpMaxOf(config) {
  const key = config.elevenlabs?.checks?.maxTurnUpDb;
  return typeof key === 'number' && Number.isFinite(key)
    ? { db: key, from: 'elevenlabs.checks.maxTurnUpDb' }
    : { db: FACTS.turnUpMaxDb, from: "the manager's starting number; the config holds no elevenlabs.checks.maxTurnUpDb yet" };
}

function peakOf(channels, from = 0, to = channels[0].length) {
  let peak = 0;
  for (const ch of channels) for (let i = from; i < to; i += 1) { const a = Math.abs(ch[i]); if (a > peak) peak = a; }
  return peak;
}

function rmsOf(channels, from = 0, to = channels[0].length) {
  let sum = 0;
  let n = 0;
  for (const ch of channels) for (let i = from; i < to; i += 1) { sum += ch[i] * ch[i]; n += 1; }
  return n ? Math.sqrt(sum / n) : 0;
}

// Checks decoded sound. `row` is { type: 'loop' | 'shot', seconds: number | null }.
// Returns { results: [{ check, pass, measured }], measured, passed, failed }.
export function checkSound(sound, row, config) {
  const c = config.elevenlabs.checks;
  const { sampleRate, channels, frames } = sound;
  const results = [];
  const add = (check, pass, measured) => results.push({ check, pass, measured });
  const seconds = frames / sampleRate;

  // The length against the row's seconds.
  if (row.seconds === null || row.seconds === undefined) {
    add('length', null, `${round(seconds, 3)} s; no length was asked for in this call, so none is checked`);
  } else {
    const off = Math.abs(seconds - row.seconds);
    add('length', off <= c.lengthToleranceFraction * row.seconds,
      `${round(seconds, 3)} s against ${row.seconds} s asked, ${round(off / row.seconds * 100, 1)} % off (at most ${c.lengthToleranceFraction * 100} %)`);
  }

  // Clipping: a run of samples at or over full scale.
  let longestRun = 0;
  for (const ch of channels) {
    let run = 0;
    for (let i = 0; i < frames; i += 1) {
      if (Math.abs(ch[i]) >= sound.fullScale) { run += 1; if (run > longestRun) longestRun = run; } else run = 0;
    }
  }
  const clipped = longestRun >= c.clipRunSamples;
  add('no clipping', !clipped, `longest run at full scale: ${longestRun} samples (a run of ${c.clipRunSamples} fails)`);

  // Not silent, and the turn-up it would need to reach the ceiling of the mix.
  const peak = peakOf(channels);
  const peakDb = db(peak);
  add('not silent', peakDb > c.peakMinDb, `sample peak ${round(peakDb)} dB (must be above ${c.peakMinDb} dB)`);
  const turnUp = config.mix.truePeakMaxDb - peakDb;
  const turnUpMax = turnUpMaxOf(config);
  add('turn-up', turnUp <= turnUpMax.db,
    `${round(turnUp)} dB from its peak up to mix.truePeakMaxDb (${config.mix.truePeakMaxDb} dB); more than ${turnUpMax.db} dB fails (${turnUpMax.from})`);
  const turnDown = !clipped && peakDb > config.mix.truePeakMaxDb;

  // The loudness of the whole take, measured on its samples (RMS), not as a judgement.
  const loudnessDb = db(rmsOf(channels));

  if (row.type === 'loop') {
    // The step across the join against the largest step near it on each side.
    const w = Math.max(2, Math.min(frames, Math.round(c.loopJoinWindowSeconds * sampleRate)));
    let join = 0;
    let near = 0;
    for (const ch of channels) {
      join = Math.max(join, Math.abs(ch[0] - ch[frames - 1]));
      for (let i = 1; i < w; i += 1) near = Math.max(near, Math.abs(ch[i] - ch[i - 1]), Math.abs(ch[frames - i] - ch[frames - i - 1]));
    }
    add('loop join', join <= c.loopJoinStepMaxRatio * near,
      `step across the join ${round(join, 5)}, largest step within ${c.loopJoinWindowSeconds} s of it ${round(near, 5)} (at most ${c.loopJoinStepMaxRatio} times)`);
    const one = Math.min(frames, Math.round(sampleRate));
    const first = db(rmsOf(channels, 0, one));
    const last = db(rmsOf(channels, frames - one, frames));
    const gap = Math.abs(first - last);
    add('loop ends loudness', gap <= c.loopEndsLoudnessMaxDb,
      `first second ${round(first)} dB, last second ${round(last)} dB, ${round(gap)} dB apart (at most ${c.loopEndsLoudnessMaxDb} dB)`);
  } else {
    // No long silence between two sounding parts.
    const w = Math.max(1, Math.round(c.levelWindowSeconds * sampleRate));
    const floor = peak / 10 ** (c.silenceBelowPeakDb / 20);
    const slices = [];
    for (let at = 0; at < frames; at += w) slices.push(peakOf(channels, at, Math.min(frames, at + w)) >= floor);
    const firstSound = slices.indexOf(true);
    const lastSound = slices.lastIndexOf(true);
    let longest = 0;
    let run = 0;
    for (let i = firstSound; i <= lastSound && firstSound >= 0; i += 1) {
      if (!slices[i]) { run += 1; if (run > longest) longest = run; } else run = 0;
    }
    const longestSeconds = longest * w / sampleRate;
    add('no long silence', longestSeconds <= c.oneSilenceMaxSeconds,
      `longest silence between two sounding parts ${round(longestSeconds, 3)} s (at most ${c.oneSilenceMaxSeconds} s)`);
  }

  const failed = results.filter((r) => r.pass === false).map((r) => r.check);
  return {
    results,
    failed,
    passed: failed.length === 0,
    turnDown,
    measured: {
      seconds: round(seconds, 3), sampleRate, channels: channels.length, peakDb: round(peakDb), loudnessRmsDb: round(loudnessDb), turnUpDb: round(turnUp),
    },
  };
}

// Checks a written file: it exists, it decodes, and then everything above.
export function checkFile(path, row, config) {
  if (!existsSync(path)) {
    return { results: [{ check: 'the file exists and decodes', pass: false, measured: 'no file at its path' }], failed: ['the file exists and decodes'], passed: false, turnDown: false, measured: {} };
  }
  let sound;
  try {
    sound = decodeFile(path);
  } catch (e) {
    return { results: [{ check: 'the file exists and decodes', pass: false, measured: String(e.message) }], failed: ['the file exists and decodes'], passed: false, turnDown: false, measured: {} };
  }
  const out = checkSound(sound, row, config);
  out.results.unshift({ check: 'the file exists and decodes', pass: true, measured: `${sound.channels.length} channel${sound.channels.length === 1 ? '' : 's'}, ${sound.sampleRate} Hz, ${sound.frames} samples a channel` });
  return out;
}
