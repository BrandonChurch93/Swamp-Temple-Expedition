// Tests of the packer (pipeline/sound/lib/pack.mjs; kit/12-SOUND.md, 10. Where the sound files live, and 4):
// the packs the world loads and their index. Every sound here is a tone made by sums, in a scratch folder
// that is removed at the end. No file of the private sound repo is read, no pack of a bought take is made,
// and there is no network, no call and no clock.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import {
  MB, PACK_CHANNELS, PACK_FILE, PACK_FORMAT, PLACING_HOLD,
  foldToOne, indexFaults, indexText, layPack, packFile, planPacks, runPack, takesToPack, upperBytes,
} from '../../pipeline/sound/lib/pack.mjs';
import { OUTCOME, fileLedger } from '../../pipeline/sound/lib/ledger.mjs';
import { takePart } from '../../pipeline/sound/lib/fix.mjs';
import { checkSound } from '../../pipeline/sound/lib/checks.mjs';
import { decodeFile, readWav, wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import { FORMAT_RECORD, LEDGER_PATH, packCommand } from '../../pipeline/sound/sound.mjs';
import { config, copyOf, cues, workDir } from './helpers.mjs';

const RATE = 48000;
const frames = (seconds) => Math.round(seconds * RATE);

// A shot: a tone that fades in and out. A loop: a tone that turns a whole count of times in its length and
// does not start at its steepest, so its end meets its start. `hz` may be one number or one a channel.
function tone({ seconds, type = 'shot', hz = [220, 330], peak = 0.5, rate = RATE, flip = false, whole = true }) {
  const list = Array.isArray(hz) ? hz : [hz];
  const n = Math.round(seconds * rate);
  const pcm = Buffer.alloc(n * list.length * 2);
  for (let i = 0; i < n; i += 1) {
    const edge = type === 'loop' ? 1 : Math.min(1, i / (0.01 * rate), (n - 1 - i) / (0.01 * rate));
    list.forEach((f, c) => {
      const turns = type === 'loop' && whole ? Math.round(f * seconds) : f * seconds;
      const v = Math.sin(2 * Math.PI * turns * i / n + (type === 'loop' ? 1 : 0)) * peak * edge * (flip && c === 1 ? -1 : 1);
      pcm.writeInt16LE(Math.round(v * 32767), (i * list.length + c) * 2);
    });
  }
  return wavBytes(pcm, { channels: list.length, sampleRate: rate });
}

const PASSED = '- Result of the machine checks: all passed.';
const FAILED = '- Result of the machine checks: FAILED (loop ends loudness). The cause is looked into before anything else is said of this take: see "Cause" below.';
const recordText = (parts) => `# A record of the test\n\n## Takes\n${parts.map((p) => `\n### ${p.name}, a time of the test\n\n- Bytes: 1\n${p.failed ? FAILED : PASSED}\n`).join('')}`;
const keptRow = (name) => ({ cue_file: name, outcome: OUTCOME.kept });

// A small world of the test: its own list of cues, a ledger, records, and a ship folder with one tone a take.
// `sounds` are { id, type, seconds } with what `tone` takes; a sound with `file: false` has no file in ship.
function world(sounds, { limitMb = 10 } = {}) {
  const dir = workDir();
  const shipDir = join(dir, 'private', 'sfx', 'ship');
  mkdirSync(shipDir, { recursive: true });
  const list = { cues: [] };
  const records = new Map();
  const rows = [];
  for (const s of sounds) {
    const [cue] = s.id.split('.');
    let entry = list.cues.find((c) => c.id === cue);
    if (!entry) { entry = { id: cue, type: s.type ?? 'shot', seconds: s.asked ?? s.seconds, files: 0 }; list.cues.push(entry); }
    entry.files += 1;
    records.set(cue, [...(records.get(cue) ?? []), { name: s.id, failed: s.failed === true }]);
    rows.push(keptRow(s.id));
    if (s.file !== false) writeFileSync(join(shipDir, `${s.id}.wav`), tone({ type: entry.type, ...s }));
  }
  const cfg = copyOf();
  cfg.repo.hostedFileMaxMb = limitMb;
  return {
    dir, shipDir, cues: list, rows, config: cfg,
    packsDir: join(dir, 'private', 'packs'), indexPath: join(dir, 'public', 'audio', 'packs.json'),
    recordOf: (id) => (records.has(id) ? recordText(records.get(id)) : null),
    source: (id) => readWav(readFileSync(join(shipDir, `${id}.wav`))),
  };
}
const run = (w, over = {}) => runPack({ config: w.config, cues: w.cues, rows: w.rows, recordOf: w.recordOf, shipDir: w.shipDir, packsDir: w.packsDir, indexPath: w.indexPath, write: true, ...over });
const ints = (floats) => Int16Array.from(floats, (x) => Math.round(x * 32768));
// Every file under a folder with the sum of its bytes: what a run that writes nothing leaves as it was.
const filesOf = (dir, under = '') => readdirSync(join(dir, under), { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? filesOf(dir, join(under, e.name))
  : [`${join(under, e.name)} ${createHash('sha256').update(readFileSync(join(dir, under, e.name))).digest('hex')}`])).sort();

// Three shots and a loop between two of them, in two channels that differ, as a bought sound comes.
const FOUR = [
  { id: 'T01.1', seconds: 1 },
  { id: 'T02.1', type: 'loop', seconds: 2, hz: [110, 165] },
  { id: 'T03.1', seconds: 0.5, hz: [440, 660] },
  { id: 'T03.2', seconds: 0.5, hz: [550, 700] },
];
// A limit that two sounds of one second pass together and three do not.
const TWO_SECONDS_MB = (upperBytes(frames(2)) + 2) / MB;

describe('which takes may go in a pack, from the ledger and the records', () => {
  const list = { cues: [{ id: 'B01', type: 'shot', seconds: 1, files: 2 }, { id: 'A01', type: 'loop', seconds: 4, files: 1 }, { id: 'C01', type: 'shot', seconds: 1, files: 1 }] };
  const records = {
    B01: recordText([{ name: 'B01.1' }, { name: 'B01.2' }]),
    A01: recordText([{ name: 'model-test/A01.1.eleven_text_to_sound_v2', failed: true }, { name: 'A01.1' }]),
    C01: recordText([{ name: 'C01.1', failed: true }]),
  };
  const recordOf = (id) => records[id] ?? null;
  const pick = (rows) => takesToPack({ rows, cues: list, recordOf });

  it('takes the kept takes of the sound list, in the order of the list and then by their number', () => {
    const { takes, leftOut } = pick([keptRow('A01.1'), keptRow('B01.2'), keptRow('B01.1')]);
    expect(takes).toEqual([
      { id: 'B01.1', cue: 'B01', type: 'shot', seconds: 1 },
      { id: 'B01.2', cue: 'B01', type: 'shot', seconds: 1 },
      { id: 'A01.1', cue: 'A01', type: 'loop', seconds: 4 },
    ]);
    expect(leftOut).toEqual([]);
  });

  it('leaves out the clips of the model test and of the bracket test, though their rows are kept', () => {
    const { takes, leftOut } = pick([keptRow('model-test/A01.1.eleven_text_to_sound_v2'), keptRow('bracket-test/A01.1.eleven_v4'), keptRow('B01.1'), keptRow('B01.2')]);
    expect(takes.map((t) => t.id)).toEqual(['B01.1', 'B01.2']);
    expect(leftOut.map((o) => o.name)).toEqual(['model-test/A01.1.eleven_text_to_sound_v2', 'bracket-test/A01.1.eleven_v4']);
    for (const o of leftOut) expect(o.why).toContain('goes in no pack');
  });

  it('leaves out a take whose own part of the record holds a FAILED line, and no other take for it', () => {
    const { takes, leftOut } = pick([keptRow('C01.1'), keptRow('A01.1'), keptRow('B01.1')]);
    // A01's record holds a FAILED line too, on a clip of the model test: that is not A01.1's own part.
    expect(takes.map((t) => t.id)).toEqual(['B01.1', 'A01.1']);
    expect(leftOut).toEqual([{ name: 'C01.1', why: expect.stringContaining('FAILED') }]);
  });

  it('leaves out a row that is not kept, a take past the files of its cue, one named twice and one with no record', () => {
    const rows = [{ cue_file: 'B01.1', outcome: 'failed' }, keptRow('B01.3'), keptRow('B01.2'), keptRow('B01.2'), keptRow('Z09.1')];
    const { takes, leftOut } = pick(rows);
    expect(takes.map((t) => t.id)).toEqual(['B01.2']);
    expect(leftOut.map((o) => o.name)).toEqual(['B01.1', 'B01.3', 'B01.2', 'Z09.1']);
    expect(takesToPack({ rows: [keptRow('B01.1')], cues: list, recordOf: () => null })).toEqual({ takes: [], leftOut: [{ name: 'B01.1', why: 'its record holds no part for it' }] });
    expect(takesToPack({ rows: [keptRow('B01.1')], cues: list, recordOf: () => '# A record\n\n### B01.1, a time\n\n- Bytes: 1\n' }).takes).toEqual([]);
  });
});

describe('the fold to one channel', () => {
  it('is the mean of the channels, sample by sample, and leaves a sound of one channel as it was', () => {
    const two = readWav(tone({ seconds: 0.2, hz: [220, 330] }));
    const folded = foldToOne(two);
    const left = ints(two.channels[0]);
    const right = ints(two.channels[1]);
    expect(folded).toHaveLength(two.frames);
    let differ = 0;
    for (let i = 0; i < two.frames; i += 1) {
      expect(folded[i]).toBe(Math.round((left[i] + right[i]) / 2));
      if (left[i] !== right[i]) differ += 1;
    }
    expect(differ).toBeGreaterThan(two.frames / 2);
    const one = readWav(tone({ seconds: 0.2, hz: 220 }));
    expect(Array.from(foldToOne(one))).toEqual(Array.from(ints(one.channels[0])));
  });

  it('stays inside 16 bits at both ends', () => {
    const full = { sampleRate: RATE, frames: 2, fullScale: 1, channels: [Float32Array.from([-1, 32767 / 32768]), Float32Array.from([-1, 32767 / 32768])] };
    expect(Array.from(foldToOne(full))).toEqual([-32768, 32767]);
    expect(() => foldToOne({ frames: 1, channels: [] })).toThrow('no channel');
  });
});

describe('which sounds go in which pack', () => {
  const s = (id, seconds) => ({ id, frames: frames(seconds) });
  const ids = (plan) => plan.packs.map((p) => p.map((x) => x.id));
  const limit = Math.round(TWO_SECONDS_MB * MB);

  it('lays them in one pack where they pass the limit together', () => {
    expect(ids(planPacks([s('a', 1), s('b', 0.5), s('c', 0.5)], limit))).toEqual([['a', 'b', 'c']]);
  });

  it('splits where one pack would be over the limit, the fewest packs, the earlier ones fullest, none over it', () => {
    const sounds = [s('a', 0.5), s('b', 0.5), s('c', 0.5), s('d', 0.5), s('e', 0.5), s('f', 0.5)];
    const plan = planPacks(sounds, limit);
    expect(ids(plan)).toEqual([['a', 'b', 'c', 'd'], ['e', 'f']]);
    for (const pack of plan.packs) expect(upperBytes(pack.reduce((t, x) => t + x.frames, 0))).toBeLessThanOrEqual(limit);
    expect(planPacks(sounds, limit)).toEqual(plan);
  });

  it('never leaves a sound alone: the last two share a pack where a fuller split would strand one', () => {
    const plan = planPacks([s('a', 0.5), s('b', 0.5), s('c', 0.5), s('d', 0.5), s('e', 0.5)], limit);
    expect(ids(plan)).toEqual([['a', 'b', 'c'], ['d', 'e']]);
    for (const pack of plan.packs) expect(pack.length).toBeGreaterThanOrEqual(2);
  });

  it('refuses, in words, what cannot be laid by the rule', () => {
    expect(planPacks([], limit)).toEqual({ ok: false, refusal: expect.stringContaining('no sound makes no pack') });
    expect(planPacks([s('a', 1)], limit)).toEqual({ ok: false, refusal: expect.stringContaining('one sound alone (a)') });
    expect(planPacks([s('a', 1), s('big', 3)], limit)).toEqual({ ok: false, refusal: expect.stringContaining('over the limit of a pack alone') });
    expect(planPacks([s('a', 1), s('big', 3)], limit).refusal).toContain('big');
    // Three sounds of one second: two pass together and the third would stand alone.
    expect(planPacks([s('a', 1), s('b', 1), s('c', 1)], limit)).toEqual({ ok: false, refusal: expect.stringContaining('no split') });
  });

  it('lays a pack end to end with no gap and names each start and length in whole frames', () => {
    const laid = layPack([
      { id: 'T01.1', cue: 'T01', type: 'shot', samples: Int16Array.from([1, 2, 3]) },
      { id: 'T02.1', cue: 'T02', type: 'loop', samples: Int16Array.from([4, 5]) },
    ], 4);
    expect(Array.from(laid.samples)).toEqual([1, 2, 3, 4, 5]);
    expect(laid.frames).toBe(5);
    expect(laid.sounds).toEqual([
      { id: 'T01.1', cue: 'T01', type: 'shot', start: 0, length: 3, seconds: 0.75 },
      { id: 'T02.1', cue: 'T02', type: 'loop', start: 3, length: 2, seconds: 0.5 },
    ]);
  });
});

describe('a run that writes, on tones', () => {
  it('keeps one pack and an index in which each sound is its source folded, sample for sample', () => {
    const w = world(FOUR);
    const res = run(w);
    expect(res.refusal).toBeUndefined();
    expect(res).toMatchObject({ ok: true, written: true, sampleRate: RATE });
    expect(readdirSync(w.packsDir)).toEqual(['pack-01.flac']);
    expect(readFileSync(w.indexPath, 'utf8')).toBe(res.text);
    expect(JSON.parse(res.text)).toEqual(res.index);

    const [pack] = res.index.packs;
    const bytes = readFileSync(join(w.packsDir, pack.file));
    expect(pack).toMatchObject({ file: 'pack-01.flac', channels: 1, frames: frames(4), bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
    expect(pack.sounds.map((s) => [s.id, s.cue, s.type, s.start, s.length, s.seconds])).toEqual([
      ['T01.1', 'T01', 'shot', 0, frames(1), 1],
      ['T02.1', 'T02', 'loop', frames(1), frames(2), 2],
      ['T03.1', 'T03', 'shot', frames(3), frames(0.5), 0.5],
      ['T03.2', 'T03', 'shot', frames(3.5), frames(0.5), 0.5],
    ]);

    const decoded = decodeFile(join(w.packsDir, pack.file));
    expect(decoded.channels).toHaveLength(PACK_CHANNELS);
    expect(decoded.sampleRate).toBe(RATE);
    expect(decoded.frames).toBe(pack.frames);
    const got = ints(decoded.channels[0]);
    for (const s of pack.sounds) {
      const want = foldToOne(w.source(s.id));
      expect(want).toHaveLength(s.length);
      let differ = 0;
      for (let i = 0; i < s.length; i += 1) if (got[s.start + i] !== want[i]) differ += 1;
      expect(differ, `${s.id}: samples of its slice that differ from its source folded`).toBe(0);
    }
  });

  it('writes the form the reader takes: these keys, in this order, and no other', () => {
    const { index, text } = run(world(FOUR));
    expect(Object.keys(index)).toEqual(['sampleRate', 'packs']);
    for (const pack of index.packs) {
      expect(Object.keys(pack)).toEqual(['file', 'channels', 'frames', 'bytes', 'sha256', 'sounds']);
      expect(pack.file).toMatch(PACK_FILE);
      for (const s of pack.sounds) {
        expect(Object.keys(s)).toEqual(['id', 'cue', 'type', 'start', 'length', 'seconds']);
        expect(s.seconds).toBe(s.length / index.sampleRate);
        expect(['loop', 'shot']).toContain(s.type);
      }
    }
    expect(text.endsWith('}\n')).toBe(true);
    // No path of a machine and no day: the text holds no slash and no word but its keys, names and sums.
    expect(text).not.toMatch(/sound-test-|\/|:\d\d|AM|PM/);
  });

  it('gives the same index text and the same packs, byte for byte, from the same input twice', () => {
    const a = world(FOUR);
    const b = world(FOUR);
    const first = run(a);
    const second = run(b);
    expect(second.text).toBe(first.text);
    expect(readFileSync(join(b.packsDir, 'pack-01.flac')).equals(readFileSync(join(a.packsDir, 'pack-01.flac')))).toBe(true);
    // And over its own packs, a second time: the same again, nothing beside them.
    const again = run(a);
    expect(again.text).toBe(first.text);
    expect(readdirSync(a.packsDir)).toEqual(['pack-01.flac']);
  });

  it('a loop between two shots still passes the checks of a loop on its slice of the decoded pack', () => {
    const w = world(FOUR);
    const { index } = run(w);
    const [pack] = index.packs;
    const at = pack.sounds.findIndex((s) => s.type === 'loop');
    expect(pack.sounds[at - 1].type).toBe('shot');
    expect(pack.sounds[at + 1].type).toBe('shot');
    const loop = pack.sounds[at];
    const decoded = decodeFile(join(w.packsDir, pack.file));
    const slice = (start) => ({ sampleRate: RATE, fullScale: 1, frames: loop.length, channels: [decoded.channels[0].subarray(start, start + loop.length)] });
    const checks = checkSound(slice(loop.start), { type: 'loop', seconds: 2 }, w.config);
    expect(checks.failed).toEqual([]);
    expect(checks.results.filter((r) => r.check.startsWith('loop')).map((r) => r.pass)).toEqual([true, true]);
    // The same checks on a slice that stands off its place by a part of a turn fail: the start named is the loop's own.
    expect(checkSound(slice(loop.start - 150), { type: 'loop', seconds: 2 }, w.config).failed).toContain('loop join');
  });

  it('splits over several packs where one would be over the limit: none over it and none of one sound', () => {
    const six = ['T01.1', 'T02.1', 'T03.1', 'T04.1', 'T05.1', 'T06.1'].map((id, n) => ({ id, seconds: 0.5, hz: [200 + 40 * n, 300 + 40 * n] }));
    const w = world(six, { limitMb: TWO_SECONDS_MB });
    const res = run(w);
    expect(res.refusal).toBeUndefined();
    expect(readdirSync(w.packsDir).sort()).toEqual(['pack-01.flac', 'pack-02.flac']);
    expect(res.index.packs.map((p) => p.sounds.map((s) => s.id))).toEqual([['T01.1', 'T02.1', 'T03.1', 'T04.1'], ['T05.1', 'T06.1']]);
    for (const pack of res.index.packs) {
      expect(pack.sounds.length).toBeGreaterThanOrEqual(2);
      expect(pack.bytes).toBe(readFileSync(join(w.packsDir, pack.file)).length);
      expect(pack.bytes).toBeLessThanOrEqual(w.config.repo.hostedFileMaxMb * MB);
      expect(pack.sounds[0].start).toBe(0);
    }
    expect(indexFaults(res.index, { limitBytes: w.config.repo.hostedFileMaxMb * MB, takes: six.map((s) => s.id) })).toEqual([]);
  });

  it('leaves a take of a FAILED line and the clips of a test out of the pack', () => {
    const w = world([...FOUR, { id: 'T04.1', seconds: 0.5, failed: true }]);
    w.rows.push(keptRow('model-test/T01.1.eleven_text_to_sound_v2'), keptRow('bracket-test/T01.1.eleven_v4'));
    const res = run(w);
    expect(res.index.packs.flatMap((p) => p.sounds.map((s) => s.id))).toEqual(FOUR.map((s) => s.id));
    expect(res.leftOut.map((o) => o.name)).toEqual(['T04.1', 'model-test/T01.1.eleven_text_to_sound_v2', 'bracket-test/T01.1.eleven_v4']);
  });
});

describe('a run that is refused keeps nothing', () => {
  const nothingKept = (w) => { expect(existsSync(w.packsDir)).toBe(false); expect(existsSync(w.indexPath)).toBe(false); };

  it('a take with no file in ship is named, and no pack is made of the others', () => {
    const w = world([...FOUR, { id: 'T05.1', seconds: 0.5, file: false }, { id: 'T06.1', seconds: 0.5, file: false }]);
    const before = filesOf(w.dir);
    const res = run(w);
    expect(res.ok).toBe(false);
    expect(res.refusal).toContain('no file stands in ship for 2 of 6 takes: T05.1, T06.1');
    expect(res.refusal).toContain('reads ship only');
    nothingKept(w);
    expect(filesOf(w.dir)).toEqual(before);
  });

  it('it reads ship only: the same take standing in another folder of the store is not taken', () => {
    const w = world([...FOUR, { id: 'T05.1', seconds: 0.5, file: false }]);
    const bought = join(w.dir, 'private', 'sfx', 'bought');
    mkdirSync(bought, { recursive: true });
    writeFileSync(join(bought, 'T05.1.wav'), tone({ seconds: 0.5 }));
    expect(run(w).refusal).toContain('T05.1');
    nothingKept(w);
  });

  it('one sound alone, and a sound over the limit alone, make no pack', () => {
    const one = world([{ id: 'T01.1', seconds: 1 }]);
    expect(run(one).refusal).toContain('one sound alone (T01.1)');
    nothingKept(one);
    const big = world([{ id: 'T01.1', seconds: 1 }, { id: 'T02.1', seconds: 3 }], { limitMb: TWO_SECONDS_MB });
    expect(run(big).refusal).toContain('over the limit of a pack alone');
    nothingKept(big);
    const three = world([{ id: 'T01.1', seconds: 1 }, { id: 'T02.1', seconds: 1 }, { id: 'T03.1', seconds: 1 }], { limitMb: TWO_SECONDS_MB });
    expect(run(three).refusal).toContain('no split');
    nothingKept(three);
  });

  it('a loop that does not join, and a sound the fold empties, are found on the decoded pack', () => {
    // A loop whose tone does not turn a whole count of times: its end does not meet its start.
    const w = world([{ id: 'T01.1', seconds: 1 }, { id: 'T02.1', type: 'loop', seconds: 2 }]);
    writeFileSync(join(w.shipDir, 'T02.1.wav'), tone({ type: 'loop', whole: false, seconds: 2, hz: [110.37, 165.41] }));
    expect(run(w).refusal).toMatch(/T02\.1, in one channel, fails on its slice of the decoded pack: .*loop/);
    nothingKept(w);
    // Two channels that are each other turned over: their mean is nothing.
    const flat = world([{ id: 'T01.1', seconds: 1 }, { id: 'T02.1', seconds: 1, hz: [220, 220], flip: true }]);
    expect(run(flat).refusal).toMatch(/T02\.1, in one channel, fails on its slice of the decoded pack: .*not silent/);
    nothingKept(flat);
  });

  it('takes at two rates, a file that is no sound, and no take at all', () => {
    const w = world([{ id: 'T01.1', seconds: 1 }, { id: 'T02.1', seconds: 1, rate: 44100 }]);
    expect(run(w).refusal).toContain('a pack has one rate');
    nothingKept(w);
    const bad = world(FOUR);
    writeFileSync(join(bad.shipDir, 'T03.1.wav'), 'not a sound');
    expect(run(bad).refusal).toContain('the file of T03.1 in ship does not read');
    nothingKept(bad);
    const none = world(FOUR);
    expect(run(none, { rows: [] }).refusal).toContain('no kept take');
    nothingKept(none);
  });

  it('an older pack the new index would not name stops the run: it is not removed and nothing is written beside it', () => {
    const w = world(FOUR);
    mkdirSync(w.packsDir, { recursive: true });
    writeFileSync(join(w.packsDir, 'pack-07.flac'), 'an older pack');
    const before = filesOf(w.dir);
    const res = run(w);
    expect(res.ok).toBe(false);
    expect(res.refusal).toContain('pack-07.flac');
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.indexPath)).toBe(false);
  });
});

describe('a dry run', () => {
  it('names the packs it would make and writes nothing anywhere', () => {
    const w = world(FOUR);
    const before = filesOf(w.dir);
    const res = run(w, { write: false });
    expect(res).toMatchObject({ ok: true, written: false, sampleRate: RATE });
    expect(res.index).toBeUndefined();
    expect(res.plan).toEqual([{
      file: 'pack-01.flac', frames: frames(4), upperBytes: upperBytes(frames(4)),
      sounds: [
        { id: 'T01.1', cue: 'T01', type: 'shot', frames: frames(1), channelsWas: 2 },
        { id: 'T02.1', cue: 'T02', type: 'loop', frames: frames(2), channelsWas: 2 },
        { id: 'T03.1', cue: 'T03', type: 'shot', frames: frames(0.5), channelsWas: 2 },
        { id: 'T03.2', cue: 'T03', type: 'shot', frames: frames(0.5), channelsWas: 2 },
      ],
    }]);
    expect(filesOf(w.dir)).toEqual(before);
    expect(existsSync(w.packsDir)).toBe(false);
    expect(existsSync(w.indexPath)).toBe(false);
  });
});

describe('the faults of an index, each shown failing', () => {
  const limitBytes = 10 * MB;
  const good = () => ({
    sampleRate: RATE,
    packs: [{
      file: 'pack-01.flac', channels: 1, frames: 300, bytes: 4000, sha256: 'a'.repeat(64),
      sounds: [
        { id: 'T01.1', cue: 'T01', type: 'shot', start: 0, length: 100, seconds: 100 / RATE },
        { id: 'T02.1', cue: 'T02', type: 'loop', start: 100, length: 200, seconds: 200 / RATE },
      ],
    }],
  });
  const takes = ['T01.1', 'T02.1'];
  const faultsOf = (change, options = {}) => { const index = good(); change(index); return indexFaults(index, { limitBytes, takes, ...options }); };

  it('passes a good index and one a run wrote', () => {
    expect(faultsOf(() => {})).toEqual([]);
    const w = world(FOUR);
    expect(indexFaults(run(w).index, { limitBytes, totalBytes: w.config.budgets.site.totalMb * MB, takes: FOUR.map((s) => s.id) })).toEqual([]);
  });

  const cases = [
    ['a pack of one sound', (x) => { x.packs[0].sounds.pop(); x.packs[0].frames = 100; }, 'one sound alone', ['T01.1']],
    ['a pack over the limit', (x) => { x.packs[0].bytes = limitBytes + 1; }, 'over the limit of a pack'],
    ['a gap between two sounds', (x) => { x.packs[0].sounds[1].start = 101; x.packs[0].frames = 301; }, 'a gap of 1 frames'],
    ['a sound inside the one before it', (x) => { x.packs[0].sounds[1].start = 99; x.packs[0].frames = 299; }, '1 frames inside the sound before it'],
    ['a sound past the end of its pack', (x) => { x.packs[0].frames = 299; }, 'past the end of its pack'],
    ['frames that no sound owns', (x) => { x.packs[0].frames = 301; }, 'that no sound owns'],
    ['a take named twice', (x) => { x.packs[0].sounds[1].id = 'T01.1'; x.packs[0].sounds[1].cue = 'T01'; }, 'the take T01.1 is named twice', ['T01.1']],
    ['a kept take that stands in no pack', () => {}, 'kept takes that stand in no pack: T09.1', ['T01.1', 'T02.1', 'T09.1']],
    ['a sound that is no kept take', () => {}, 'sounds in a pack that are no kept take: T02.1', ['T01.1']],
    ['a file that is a path', (x) => { x.packs[0].file = '../packs/pack-01.flac'; }, 'names no plain file of its own'],
    ['a pack named twice', (x) => { x.packs.push({ ...x.packs[0], sounds: [{ id: 'T03.1', cue: 'T03', type: 'shot', start: 0, length: 100, seconds: 100 / RATE }, { id: 'T03.2', cue: 'T03', type: 'shot', start: 100, length: 200, seconds: 200 / RATE }] }); }, 'the pack pack-01.flac is named twice', ['T01.1', 'T02.1', 'T03.1', 'T03.2']],
    ['two channels', (x) => { x.packs[0].channels = 2; }, '`channels` is 1'],
    ['seconds that are not the length over the rate', (x) => { x.packs[0].sounds[0].seconds = 1; }, '`seconds` is its length over the sample rate'],
    ['a start that is no whole frame', (x) => { x.packs[0].sounds[1].start = 100.5; }, 'a whole count of frames'],
    ['a type that is neither', (x) => { x.packs[0].sounds[0].type = 'bed'; }, '"loop" or "shot"'],
    ['a take that is not its cue\'s', (x) => { x.packs[0].sounds[0].cue = 'T02'; }, 'is no take of the cue T02'],
    ['no sample rate', (x) => { delete x.sampleRate; }, '`sampleRate` is a whole number over 0'],
    ['a sum that is no sum', (x) => { x.packs[0].sha256 = 'abc'; }, '`sha256` is 64 hex digits'],
    ['no weight', (x) => { delete x.packs[0].bytes; }, '`bytes` is a whole number over 0'],
  ];
  it.each(cases)('%s', (_name, change, words, takesOfCase) => {
    const faults = faultsOf(change, takesOfCase ? { takes: takesOfCase } : {});
    expect(faults.join('\n')).toContain(words);
  });

  it('the packs together over the budget of the site, and an index that is none', () => {
    expect(faultsOf(() => {}, { totalBytes: 3999 }).join('\n')).toContain('over budgets.site.totalMb');
    expect(faultsOf(() => {}, { totalBytes: 4000 })).toEqual([]);
    expect(indexFaults(null, { limitBytes })).toEqual(['the index is not an object with a list `packs`']);
    expect(indexFaults({ sampleRate: RATE, packs: {} }, { limitBytes })).toEqual(['the index is not an object with a list `packs`']);
  });
});

describe('the command, npm run sound -- --pack', () => {
  const said = () => { const lines = []; return { lines, say: (l) => lines.push(l) }; };

  it('holds: on this repo\'s own ledger and records it lists the takes and stops, and --write is refused', () => {
    expect(PLACING_HOLD).toContain('Nothing is packed but a placeholder the allow list lets through; nothing about sound is marked approved, passed or complete; no call.');
    const indexFile = rootPath(config.elevenlabs.sourceRepo.packIndex);
    const indexWas = existsSync(indexFile) ? readFileSync(indexFile, 'utf8') : null;
    const ledgerRows = fileLedger(rootPath(LEDGER_PATH)).read();
    const dry = said();
    const res = packCommand({ pack: true }, config, cues, { say: dry.say });
    expect(res).toMatchObject({ exitCode: 0, held: true });
    expect(res.res).toBeUndefined();
    expect(dry.lines.at(-2)).toBe(`HELD: ${PLACING_HOLD}`);
    expect(dry.lines.at(-1)).toBe('No file of the private sound repo was read and nothing was written.');
    // The rulings on the repo's own text: no clip of a test, and no take whose own part holds a FAILED line.
    const ownPart = (cue, name) => { const text = readFileSync(rootPath(`audio/records/${cue}.md`), 'utf8'); const part = takePart(text, name); return text.slice(part.start, part.end); };
    expect(res.takes.length).toBeGreaterThan(0);
    for (const take of res.takes) {
      expect(take.id).toMatch(/^[A-Z]\d\d\.\d+$/);
      expect(ownPart(take.cue, take.id)).toContain(PASSED);
      expect(ownPart(take.cue, take.id)).not.toContain('FAILED');
    }
    for (const row of ledgerRows) {
      const name = String(row.cue_file);
      const test = name.startsWith('model-test/') || name.startsWith('bracket-test/');
      if (test) expect(res.leftOut.map((o) => o.name)).toContain(name);
      if (test) expect(res.takes.map((t) => t.id)).not.toContain(name);
    }
    expect(res.takes.length + res.leftOut.length).toBe(ledgerRows.length);

    const write = said();
    expect(packCommand({ pack: true, write: true }, config, cues, { say: write.say })).toMatchObject({ exitCode: 2, held: true });
    expect(write.lines.at(-2)).toBe(`HELD: ${PLACING_HOLD}`);
    expect(existsSync(indexFile) ? readFileSync(indexFile, 'utf8') : null).toBe(indexWas);
  });

  it('while it holds, a store that stands with every file in it is not read and nothing is written', () => {
    const w = world(FOUR);
    const before = filesOf(w.dir);
    const out = said();
    const ports = { say: out.say, rows: w.rows, recordOf: w.recordOf, privateDir: join(w.dir, 'private'), indexPath: w.indexPath, code: { ok: true, why: '' } };
    const res = packCommand({ pack: true, write: true }, w.config, w.cues, ports);
    expect(res).toMatchObject({ exitCode: 2, held: true });
    expect(res.res).toBeUndefined();
    expect(out.lines.join('\n')).not.toContain('pack-01');
    expect(filesOf(w.dir)).toEqual(before);
  });

  it('with the hold lifted, on tones: dry by default, written with --write, stopped where the code is not on main', () => {
    const w = world(FOUR);
    const before = filesOf(w.dir);
    const ports = (say, code = { ok: true, why: '' }) => ({ say, hold: null, rows: w.rows, recordOf: w.recordOf, privateDir: join(w.dir, 'private'), indexPath: w.indexPath, code });
    const dry = said();
    expect(packCommand({ pack: true }, w.config, w.cues, ports(dry.say))).toMatchObject({ exitCode: 0, held: false });
    expect(dry.lines.at(-1)).toContain('A dry run: nothing was encoded and nothing was written.');
    expect(dry.lines.join('\n')).toContain('pack-01.flac: 4 sounds');
    expect(filesOf(w.dir)).toEqual(before);

    const stopped = said();
    expect(packCommand({ pack: true, write: true }, w.config, w.cues, ports(stopped.say, { ok: false, why: 'the code is not on main' }))).toMatchObject({ exitCode: 2 });
    expect(stopped.lines.slice(-2)).toEqual(['STOPPED: the code is not on main', 'Nothing was written.']);
    expect(filesOf(w.dir)).toEqual(before);

    const kept = said();
    expect(packCommand({ pack: true, write: true }, w.config, w.cues, ports(kept.say))).toMatchObject({ exitCode: 0, held: false });
    expect(readdirSync(w.packsDir)).toEqual(['pack-01.flac']);
    expect(JSON.parse(readFileSync(w.indexPath, 'utf8')).packs[0].sounds.map((s) => s.id)).toEqual(FOUR.map((s) => s.id));
    expect(kept.lines.at(-1)).toBe(`The index is written: ${w.config.elevenlabs.sourceRepo.packIndex}.`);

    const missing = said();
    const bare = world([...FOUR, { id: 'T05.1', seconds: 0.5, file: false }]);
    const res = packCommand({ pack: true, write: true }, bare.config, bare.cues, { ...ports(missing.say), rows: bare.rows, recordOf: bare.recordOf, privateDir: join(bare.dir, 'private'), indexPath: bare.indexPath });
    expect(res.exitCode).toBe(1);
    expect(missing.lines.at(-1)).toBe('Nothing was written.');
    expect(existsSync(bare.indexPath)).toBe(false);
  });
});

describe('the format of a pack', () => {
  it('is the one the measurement chose, FLAC, with the arguments it was measured with', () => {
    expect(readFileSync(rootPath(FORMAT_RECORD), 'utf8')).toContain('- The format the world loads: **FLAC** (files ending `.flac`).');
    expect(PACK_FORMAT).toMatchObject({ id: 'flac', file: 'flac', lossless: true, args: ['-c:a', 'flac', '-compression_level', '8'] });
    expect(packFile(1)).toBe('pack-01.flac');
    expect(packFile(12)).toBe('pack-12.flac');
    expect(PACK_CHANNELS).toBe(1);
    expect(indexText({ sampleRate: RATE, packs: [] })).toBe(`{\n  "sampleRate": ${RATE},\n  "packs": []\n}\n`);
  });
});
