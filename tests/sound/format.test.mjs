// Tests of the measurement of the format the world loads (pipeline/sound/lib/format.mjs): the
// test pack is made by sums and is the same every time, its loop joins before any format, and
// the pick takes only a format that decodes with the loop still joining at its own place.
// No browser is started here: what a browser measured is given to the pick as numbers.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { CANDIDATES, passes, pickFormat, shiftOf, sizesOf, testPack } from '../../pipeline/sound/lib/format.mjs';
import { checkSound } from '../../pipeline/sound/lib/checks.mjs';
import { readWav } from '../../pipeline/sound/lib/wav.mjs';
import { FORMAT_RECORD } from '../../pipeline/sound/sound.mjs';
import { config, cues } from './helpers.mjs';

const pass = { pass: true, measured: '' };
const fail = { pass: false, measured: '' };
const result = (over) => ({ id: 'x', name: 'x', lossless: false, made: true, decodes: true, shift: 0, extraFrames: 0, join: pass, ends: pass, bytesPerSecond: 20000, differenceDb: -20, ...over });

describe('the test pack, made at no cost', () => {
  const pack = testPack(config, cues);

  it('holds the sounds of the model test end to end, the loop between two shots, the same every time', () => {
    expect(pack.index.map((e) => e.type)).toEqual(['shot', 'loop', 'shot']);
    expect(pack.index.map((e) => e.seconds).sort()).toEqual(config.elevenlabs.modelTest.sounds.map((s) => s.seconds).sort());
    pack.index.forEach((e, i) => expect(e.start).toBe(i === 0 ? 0 : pack.index[i - 1].start + pack.index[i - 1].length));
    expect(pack.frames).toBe(pack.index.at(-1).start + pack.index.at(-1).length);
    expect(testPack(config, cues).wav.equals(pack.wav)).toBe(true);
    expect(readWav(pack.wav).frames).toBe(pack.frames);
  });

  it('its loop joins on the source, and a decoded pack that stands off the source is found out', () => {
    const loop = pack.index.find((e) => e.type === 'loop');
    const source = { sampleRate: pack.sampleRate, fullScale: 1, frames: pack.frames, channels: pack.channels };
    const slice = { sampleRate: pack.sampleRate, fullScale: 1, frames: loop.length, channels: pack.channels.map((ch) => ch.subarray(loop.start, loop.start + loop.length)) };
    expect(checkSound(slice, { type: 'loop', seconds: loop.seconds }, config).failed).toEqual([]);
    expect(shiftOf(source, source, loop)).toBe(0);
    // A pack whose format put samples before the sound, or took some away, as a lossy format may.
    for (const shift of [-24, 1, 1105]) {
      const moved = { ...source, channels: pack.channels.map((ch) => { const out = new Float32Array(ch.length); for (let i = 0; i < ch.length; i += 1) { const from = i - shift; out[i] = from >= 0 && from < ch.length ? ch[from] : 0; } return out; }) };
      expect(shiftOf(source, moved, loop)).toBe(shift);
    }
  });
});

describe('the pick', () => {
  const measured = (results) => ({ results });

  it('takes no format that does not decode, is shifted, is longer, or whose loop does not join', () => {
    for (const bad of [{ decodes: false }, { made: false }, { shift: -24 }, { extraFrames: 1105 }, { join: fail }, { ends: fail }]) {
      expect(passes(result(bad), cues, config)).toBe(false);
      expect(pickFormat(measured([result(bad)]), cues, config)).toBe(null);
    }
    expect(passes(result({}), cues, config)).toBe(true);
  });

  it('takes no format whose packs do not fit budgets.site', () => {
    const site = config.budgets.site;
    const seconds = cues.cues.reduce((t, c) => t + c.seconds * c.files, 0);
    const longest = Math.max(...cues.cues.map((c) => c.seconds));
    const tooHeavy = result({ bytesPerSecond: site.totalMb * 1024 * 1024 / seconds * 1.01 });
    expect(sizesOf(tooHeavy, cues, config).fitsTotal).toBe(false);
    expect(passes(tooHeavy, cues, config)).toBe(false);
    const tooLong = result({ bytesPerSecond: site.largestFileMb * 1024 * 1024 / longest });
    expect(sizesOf(tooLong, cues, config).fitsLargest).toBe(false);
    expect(passes(tooLong, cues, config)).toBe(false);
  });

  it('puts a format that loses nothing before a lighter one that does, and the lightest first among equals', () => {
    const lossy = result({ id: 'lossy', bytesPerSecond: 18000 });
    const heavy = result({ id: 'heavy', lossless: true, bytesPerSecond: 190000 });
    const light = result({ id: 'light', lossless: true, bytesPerSecond: 80000 });
    expect(pickFormat(measured([lossy, heavy, light]), cues, config).id).toBe('light');
    expect(pickFormat(measured([lossy, result({ id: 'broken', lossless: true, join: fail })]), cues, config).id).toBe('lossy');
  });

  it('the record of the measurement names a format that was a candidate, and what is UNKNOWN', () => {
    const text = readFileSync(rootPath(FORMAT_RECORD), 'utf8');
    const named = /The format the world loads: \*\*(.+?)\*\*/.exec(text);
    expect(named).not.toBe(null);
    expect(CANDIDATES.map((c) => c.name)).toContain(named[1]);
    expect(text).toContain('UNKNOWN: how any format sounds');
    expect(text).toContain('UNKNOWN: Firefox, Safari');
  });

  it('the record counts its sizes on the sound list as it stands now (addendum 006, rule 14)', () => {
    // The counts are read from the list by code; none stands here as a literal.
    const text = readFileSync(rootPath(FORMAT_RECORD), 'utf8');
    const said = /\((\d+) files, ([\d.]+) s\)/.exec(text);
    expect(said).not.toBe(null);
    const files = cues.cues.reduce((t, c) => t + c.files, 0);
    const seconds = cues.cues.reduce((t, c) => t + c.seconds * c.files, 0);
    expect(files).toBe(config.elevenlabs.list.files);
    expect(Number(said[1])).toBe(files);
    expect(Number(said[2])).toBe(Math.round(seconds * 10) / 10);
    expect(Number(said[2])).toBe(config.elevenlabs.list.seconds);
  });
});
