// Tests of `npm run audiomap` for a real music file: the build's own mapper, the conversion of a map of the
// beat-sync skill's script, `--from`, the command and the re-timing of the cut list.
// Every track is made here by code (clicks at times the test knows) into a scratch folder under out/work/,
// which git ignores; none is committed, none is made by a model and nothing is fetched. Each test holds its
// check against a broken copy of what it guards and fails where the copy would pass.
// The path through the skill's script runs only where the skill and its environment are on the machine;
// elsewhere it is reported by name as not run.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { sha256OfFile } from '../../tools/lib/record.mjs';
import { checkCut, gridMap } from '../../tools/lib/cut-core.mjs';
import { LIST_PATH, cutContext } from '../../tools/lib/cut-run.mjs';
import { envelopes, findOnsets, fromSkillMap, mapSamples, segmentsOf } from '../../tools/lib/audiomap-core.mjs';
import { decodeFile, makeMap, musicFileOf, packageList, skillBlockOf } from '../../tools/lib/audiomap-run.mjs';
import { retimeList, spreadBars, strongestMomentOf } from '../../tools/lib/retime-core.mjs';
import { packageLines, runAudiomap } from '../../tools/audiomap.mjs';
import { whoMade } from '../../tools/keep.mjs';

const config = readConfig();
const a = config.tools.audiomap;
const d = a.own;
const fps = config.film.fps;
const beatsPerBar = config.music.grid.beatsPerBar;
const opts = { fps, beatsPerBar, tolerance: config.film.cutToleranceFrames / fps };
const ctx = cutContext(config);
const keptList = () => JSON.parse(readFileSync(rootPath(LIST_PATH), 'utf8'));
const RATE = 22050;
const NEAR = 0.003; // seconds a found bar line may lie from the one the test put there

let root;
beforeAll(() => { mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true }); root = mkdtempSync(rootPath('out', 'work', 'tests', 'audiomap-')); });
afterAll(() => { rmSync(root, { recursive: true, force: true }); });

/** A track of clicks: each hit is a short high click, or a longer low thump, at its time. Made by code. */
function clicks(seconds, hits) {
  const x = new Float32Array(Math.round(seconds * RATE));
  for (const h of hits) {
    const from = Math.round(h.t * RATE); const length = Math.round((h.low ? 0.12 : 0.03) * RATE);
    for (let i = 0; i < length && from + i < x.length; i += 1) { const t = i / RATE; x[from + i] += (h.amp ?? 0.5) * Math.exp(-t / (h.low ? 0.04 : 0.008)) * Math.sin(2 * Math.PI * (h.low ? 70 : 1500) * t + (h.low ? 0 : 1.2)); }
  }
  return x;
}
/** Writes samples as a 16-bit sound file into the scratch folder. */
function wav(name, x, dir = root) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i += 1) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, name);
  writeFileSync(file, b);
  return file;
}
/** Maps a track of the scratch folder with the build's own mapper, through ffmpeg as the command does. */
const mapOf = (file, more = {}, stages = {}) => mapSamples(decodeFile(file, d.rate), d.rate, d, { ...opts, ...more }, stages);
const beatsAt = (start, bpm, count, amp) => Array.from({ length: count }, (_, k) => ({ t: start + (k * 60) / bpm, amp }));
/** The check passes on the good map and fails on the map a broken copy of a stage gives. */
function holds(check, good, broken) {
  check(good);
  expect(() => check(broken)).toThrow();
}

describe("the build's own mapper, on click tracks made by code", () => {
  it('finds a known tempo and puts every bar line where the clicks are', () => {
    const bpm = 96; const start = 0.2;
    const file = wav('tempo.wav', clicks(41, beatsAt(start, bpm, 64)));
    const check = (map) => {
      expect(Math.abs(map.bpm - bpm)).toBeLessThan(0.05);
      expect(map.tempo.constant).toBe(true);
      expect(map.bars.length).toBe(17);
      map.bars.forEach((b, i) => { expect(Math.abs(b.trackSeconds - (start + (i * beatsPerBar * 60) / bpm))).toBeLessThan(NEAR); expect(b.frame).toBe(Math.round(b.seconds * fps)); });
      expect(map.gates.grid_residual_ms.pass).toBe(true);
      expect(map.gates.second_reading.pass).toBe(true);
      expect(map.gates.bar_count_closes.pass).toBe(true);
      expect(map.gates.click_track_by_ear.pass).toBe(null);
    };
    // The broken copy hears every hit a little later the further into the track it lies: a slower tempo.
    const late = (...args) => findOnsets(...args).map((o) => ({ ...o, t: o.t * 1.01 }));
    holds(check, mapOf(file), mapOf(file, {}, { findOnsets: late }));
  });

  it('finds a change of tempo, where it is, and keeps the bar lines on the clicks after it', () => {
    const start = 0.5; const first = 120; const second = 90; const beats = 32;
    const change = start + (beats * 60) / first;
    const file = wav('change.wav', clicks(change + (beats * 60) / second + 1, [...beatsAt(start, first, beats), ...beatsAt(change, second, beats)]));
    const check = (map) => {
      expect(map.tempo.constant).toBe(false);
      expect(map.tempo.changes.length).toBe(1);
      expect(map.tempo.changes[0].barLine).toBe(beats / beatsPerBar);
      expect(Math.abs(map.tempo.changes[0].bpm - second)).toBeLessThan(0.1);
      expect(Math.abs(map.tempo.changes[0].atTrackSeconds - change)).toBeLessThan(NEAR);
      map.bars.forEach((b, i) => { const k = i * beatsPerBar; const t = k <= beats ? start + (k * 60) / first : change + ((k - beats) * 60) / second; expect(Math.abs(b.trackSeconds - t)).toBeLessThan(NEAR); });
      expect(map.gates.grid_residual_ms.pass).toBe(true);
    };
    // The broken copy takes the whole track for one tempo.
    const oneTempo = (found, settings) => segmentsOf(found, { ...settings, changeRatio: Infinity });
    holds(check, mapOf(file), mapOf(file, {}, { segmentsOf: oneTempo }));
  });

  it('starts bar 1 after a silent lead-in, at the first click and not at the start of the file', () => {
    const lead = 1.37; const bpm = 101.3;
    const file = wav('lead.wav', clicks(50, beatsAt(lead, bpm, 80)));
    const check = (map) => {
      expect(Math.abs(map.grid.barOneTrackSeconds - lead)).toBeLessThan(NEAR);
      expect(Math.abs(map.grid.bodyStartsAtTrackSeconds - lead)).toBeLessThan(NEAR);
      expect(map.bars[0].seconds).toBe(0);
      expect(map.bars[0].frame).toBe(0);
      expect(Math.abs(map.bpm - bpm)).toBeLessThan(0.05);
      expect(map.tempo.snapped).toBe(false);
    };
    // The broken copy counts from the start of the file, as if there were no lead-in.
    const fromZero = (...args) => { const found = findOnsets(...args); return found.map((o) => ({ ...o, t: o.t - found[0].t })); };
    holds(check, mapOf(file), mapOf(file, {}, { findOnsets: fromZero }));
    // And the body can start on a later bar of the track.
    const later = mapOf(file, { startBar: 3 });
    expect(Math.abs(later.bars[0].trackSeconds - (lead + (2 * beatsPerBar * 60) / bpm))).toBeLessThan(NEAR);
    expect(later.bars[0].seconds).toBe(0);
  });

  it('finds the hits at the times they were put, and none where none was put', () => {
    const start = 1; const bpm = 120; const bars = 16; const bare = [5, 9]; const thumps = [4, 7, 12];
    const hits = [];
    for (let k = 0; k < bars * beatsPerBar; k += 1) {
      const bar = Math.floor(k / beatsPerBar); const onLine = k % beatsPerBar === 0;
      if (!(onLine && bare.includes(bar))) hits.push({ t: start + (k * 60) / bpm });
      if (onLine && thumps.includes(bar)) hits.push({ t: start + (k * 60) / bpm, low: true, amp: 0.8 });
    }
    const file = wav('hits.wav', clicks(start + (bars * beatsPerBar * 60) / bpm + 1, hits));
    const check = (map) => {
      expect(map.bars.length).toBe(bars + 1);
      map.bars.slice(0, bars).forEach((b, i) => {
        expect(b.hit === null).toBe(bare.includes(i));
        if (b.hit) { expect(b.hit.low).toBe(thumps.includes(i)); expect(Math.abs(b.hit.offsetMs)).toBeLessThan(NEAR * 1000); }
        expect(b.cells[0] === '.').toBe(bare.includes(i));
      });
      expect(map.hits.found).toBe(bars * beatsPerBar - bare.length);
    };
    // The broken copy assumes a hit on every beat instead of finding them.
    const assumed = (...args) => { const found = findOnsets(...args); return Array.from({ length: bars * beatsPerBar }, (_, k) => ({ ...found[0], t: start + (k * 60) / bpm })); };
    holds(check, mapOf(file), mapOf(file, {}, { findOnsets: assumed }));
  });

  it('finds the sections and the strongest event from the loudness of the bars', () => {
    const start = 1; const bpm = 120; const quiet = 4; const loud = 8;
    const hits = beatsAt(start, bpm, (quiet + loud + quiet) * beatsPerBar).map((h, k) => { const bar = Math.floor(k / beatsPerBar); return { ...h, amp: bar >= quiet && bar < quiet + loud ? 0.5 : 0.05 }; });
    const file = wav('sections.wav', clicks(34, hits));
    const check = (map) => {
      const named = map.sections.filter((s) => s.barLines).map((s) => [s.name, ...s.barLines]);
      expect(named).toEqual([['intro', 0, quiet], ['groove 1', quiet, quiet + loud], ['outro', quiet + loud, quiet + loud + quiet]]);
      expect(map.sections[map.sections.length - 1].name).toBe('tail');
      const strongest = map.events.filter((e) => e.strongest);
      expect(strongest.length).toBe(1);
      expect(strongest[0].barLine).toBe(quiet);
      expect(strongest[0].hitOnTheBarLine).toBe(true);
    };
    // The broken copy hears every bar as loud as every other.
    const flat = (...args) => { const env = envelopes(...args); return { ...env, full: env.full.map(() => -20) }; };
    holds(check, mapOf(file), mapOf(file, {}, { envelopes: flat }));
  });

  it('says in a plain sentence that a track with too few hits has no tempo it can find', () => {
    const file = wav('still.wav', clicks(6, [{ t: 1 }, { t: 3.3 }]));
    expect(() => mapOf(file)).toThrow(/too few to find a tempo/);
  });
});

/** A map as the skill's script writes it (its references/map-format.md), of a track the test knows. */
function skillMap({ barOne = 1.329348, barS = 2.4, bars = 80, bare = [], strongestBar = 25 } = {}) {
  return {
    schema: a.skill.schema,
    source: { file: 'track.wav', bytes: 1000, sha256: 'ab'.repeat(32), sample_rate: 44100, samples: 44100 * 200, seconds: 200 },
    fps: 60, confidence: 'normal',
    tempo: { bpm: (60 * beatsPerBar) / barS, constant: true, snapped: true, fit: { onsets: 'snare', count: 65, rms_ms: 1.13, worst_ms: 2.25 }, trackers: [] },
    meter: { beats_per_bar: beatsPerBar, cells_per_bar: beatsPerBar * 2, beat_s: barS / beatsPerBar, bar_s: barS },
    grid: { bar1_s: barOne, pickup: [{ t: 0.351, hit: 'K' }] },
    bars: Array.from({ length: bars }, (_, i) => ({ bar: i + 1, t: barOne + i * barS, source_bar: i + 1, cells: bare.includes(i) ? '..S...S.' : 'K.S.K.S.' })),
    sections: [{ name: 'groove 1', bars: [1, bars] }, { name: 'tail', from_s: barOne + bars * barS, to_s: 200 }],
    events: [{ type: 'return', at: `${strongestBar}.1`, strongest: true }, { type: 'break', at: '17.3' }],
    gates: { grid_residual_ms: { rms: 1.13, worst: 2.25, pass: true }, click_track_by_ear: { pass: null } },
  };
}

describe("a map of the beat-sync skill's script", () => {
  const turn = (map, more = {}) => fromSkillMap(map, { fps, schema: a.skill.schema, tolerance: opts.tolerance, ...more });

  it('becomes the map the cut reads: bar lines from bar 1, hits as found, the strongest event on its bar line', () => {
    const skill = skillMap({ bare: [3, 10] });
    const check = (map) => {
      expect(map.bars.length).toBe(skill.bars.length + 1);
      map.bars.forEach((b, i) => { expect(b.bar).toBe(i); expect(Math.abs(b.seconds - i * skill.meter.bar_s)).toBeLessThan(1e-5); expect(b.frame).toBe(Math.round(b.seconds * fps)); });
      expect(map.bars[0].trackSeconds).toBe(skill.grid.bar1_s);
      expect(map.bars.filter((b, i) => i < skill.bars.length && !b.hit).map((b) => b.bar)).toEqual([3, 10]);
      expect(map.events.find((e) => e.strongest).barLine).toBe(24);
      expect(map.events.find((e) => e.type === 'break').barLine).toBe(null);
      expect(map.sections[0].barLines).toEqual([0, skill.bars.length]);
      expect(map.barSeconds).toBe(skill.meter.bar_s);
      expect(map.gates.click_track_by_ear.pass).toBe(null);
    };
    const good = turn(skill);
    // The broken copy leaves the lead-in of the track in the bar lines of the body.
    holds(check, good, { ...good, bars: good.bars.map((b) => ({ ...b, seconds: b.trackSeconds })) });
    const later = turn(skill, { startBar: 5 });
    expect(later.bars[0].trackSeconds).toBeCloseTo(skill.grid.bar1_s + 4 * skill.meter.bar_s, 5);
    expect(later.events.find((e) => e.strongest).barLine).toBe(20);
  });

  it('is refused where it is no map of the skill', () => {
    expect(() => turn({ ...skillMap(), schema: 'another/map 2' })).toThrow(/no map of the skill/);
    expect(() => turn({ ...skillMap(), bars: [] })).toThrow(/holds no bars/);
  });

  it('is read with --from, and the map says who made it', () => {
    const file = join(root, 'from-skill.json');
    writeFileSync(file, JSON.stringify(skillMap()));
    const map = makeMap(config, { from: file });
    expect(map.format).toBe(a.format);
    expect(map.madeBy.maker).toBe(a.makers.skill);
    expect(map.madeBy.line).toContain('from-skill.json');
    expect(map.file).toBe('track.wav');
    expect(map.source).toContain(a.makers.skill);
    // A map of this command's own format comes back as it was made, its maker unchanged.
    const own = join(root, 'from-own.json');
    writeFileSync(own, JSON.stringify({ ...map, madeBy: { maker: a.makers.own, version: null, line: 'Made by the other one.' } }));
    expect(makeMap(config, { from: own }).madeBy.maker).toBe(a.makers.own);
    writeFileSync(file, JSON.stringify({ schema: 'another/map 2' }));
    expect(() => makeMap(config, { from: file })).toThrow(/no map of the skill/);
  });
});

describe('the cut list, from the marked grid to the real bars', () => {
  /** A map of even bars `barS` long with a hit on the bar lines `hitOn` picks. */
  const mapWith = (barS, count, hitOn = () => true, events = []) => ({ source: 'a test map', file: 'track.wav', bpm: (60 * beatsPerBar) / barS, beatsPerBar, fps, barSeconds: barS, framesPerBar: barS * fps, bars: Array.from({ length: count }, (_, i) => ({ bar: i, seconds: Math.round(i * barS * 1e6) / 1e6, frame: Math.round(i * barS * fps), hit: hitOn(i) ? { cell: 'K' } : null })), sections: [], events });
  const onGrid = { ...ctx, map: gridMap(config) };

  it('gives each part the whole number of bars nearest its seconds, and the list then stands on the map', () => {
    const map = mapWith(2.4, 70);
    const got = retimeList(keptList(), onGrid, map);
    expect(got.problems).toEqual([]);
    for (const p of got.parts) {
      const off = Math.abs(p.seconds - p.timingSeconds);
      expect(off).toBeLessThanOrEqual(map.barSeconds / 2 + 1e-9);
    }
    expect(got.list.shots.map((s) => s.id)).toEqual(keptList().shots.map((s) => s.id));
    expect(got.list.shots.every((s) => Number.isInteger(s.bars) && s.bars >= 1)).toBe(true);
    expect(JSON.parse(got.text).byFrame.body.frames).toBe(got.checked.body.frames);
    // The broken copy leaves the list as it was on the grid: on the new map its parts are no longer the nearest bars.
    expect(checkCut(keptList(), { ...ctx, map }).problems.length).toBeGreaterThan(0);
  });

  it('moves each hit to a bar line where the map found a hit', () => {
    const odd = (i) => i % 2 === 1;
    const map = mapWith(2.4, 70, odd);
    const got = retimeList(keptList(), onGrid, map);
    const movable = got.parts.filter((p) => p.hitLine !== null && p.hitOnAFoundHit);
    expect(movable.length).toBeGreaterThan(0);
    for (const p of got.parts) if (p.hitLine !== null) expect(p.hitOnAFoundHit).toBe(odd(p.hitLine));
    for (const p of got.parts.filter((q) => q.hitLine !== null && !q.hitOnAFoundHit)) expect(got.notes.some((n) => n.startsWith(`${p.id}:`))).toBe(true);
    // With hits on no bar line at all every hit is named as one to settle: none is assumed.
    const none = retimeList(keptList(), onGrid, mapWith(2.4, 70, () => false));
    expect(none.parts.filter((p) => p.hitLine !== null).every((p) => p.hitOnAFoundHit === false)).toBe(true);
    expect(none.notes.length).toBeGreaterThanOrEqual(none.parts.filter((p) => p.hitLine !== null).length);
  });

  it('gives the strongest event of the track to the moment the kit names, or says how far off it is', () => {
    const number = strongestMomentOf(ctx.brief, a.strongestHit);
    expect(Number.isInteger(number)).toBe(true);
    const plain = retimeList(keptList(), onGrid, mapWith(2.4, 70), { strongestPattern: a.strongestHit });
    const part = plain.parts.find((p) => p.id === config.film.timing[number - 1].id);
    expect(plain.notes.some((n) => n.startsWith(`${part.id}:`) && n.includes('names none'))).toBe(true);
    const near = part.hitLine - 1;
    const moved = retimeList(keptList(), onGrid, mapWith(2.4, 70, () => true, [{ type: 'jump', barLine: near, strongest: true }]), { strongestPattern: a.strongestHit });
    expect(moved.parts.find((p) => p.id === part.id).hitLine).toBe(near);
    expect(moved.problems).toEqual([]);
    const far = retimeList(keptList(), onGrid, mapWith(2.4, 70, () => true, [{ type: 'jump', barLine: 2, strongest: true }]), { strongestPattern: a.strongestHit });
    expect(far.parts.find((p) => p.id === part.id).hitLine).not.toBe(2);
    expect(far.notes.some((n) => n.startsWith(`${part.id}:`) && n.includes('--start-bar'))).toBe(true);
  });

  it('stops where the track is shorter than the body, and time-stretches nothing', () => {
    expect(() => retimeList(keptList(), onGrid, mapWith(2.4, 30))).toThrow(/shorter than the body/);
    expect(spreadBars(6, [1, 2, 3], [1, 1, 1])).toEqual([1, 2, 3]);
    expect(spreadBars(3, [1, 1, 1], [1, 1, 1])).toEqual([1, 1, 1]);
    const spread = spreadBars(9, [5, 1, 1], [1, 2, 1]);
    expect(spread.reduce((sum, v) => sum + v, 0)).toBe(9);
    expect(spread[1]).toBeGreaterThanOrEqual(2);
  });
});

describe('npm run audiomap', () => {
  /** A track long enough for the body: quiet bars, then loud ones with a thump on every bar line. */
  function longTrack(dir) {
    const beat = 0.6; const lead = 1.2; const hits = [];
    for (let k = 0; k < 296; k += 1) { const bar = Math.floor(k / beatsPerBar); hits.push({ t: lead + k * beat, amp: bar < 8 ? 0.05 : 0.3 }); if (k % beatsPerBar === 0 && bar >= 8) hits.push({ t: lead + k * beat, low: true, amp: 0.6 }); }
    return wav('long.wav', clicks(180, hits), dir);
  }

  it('maps the one file of the source folder with its own mapper where the skill cannot run, says so, and re-times the list', () => {
    const sourceDir = join(root, 'source'); const outDir = join(root, 'out-own');
    const file = longTrack(sourceDir);
    const got = runAudiomap(config, { sourceDir, outDir, skill: { why: 'the test has no skill' } });
    expect(got.code).toBe(0);
    const map = JSON.parse(readFileSync(join(outDir, a.mapFile), 'utf8'));
    expect(map.madeBy.maker).toBe(a.makers.own);
    expect(map.madeBy.line).toContain('the test has no skill');
    expect(got.lines[0]).toContain(map.madeBy.line);
    expect(map.track).toEqual({ name: 'long.wav', bytes: readFileSync(file).length, sha256: sha256OfFile(file) });
    expect(map.bpm).toBe(100);
    expect(Math.abs(map.grid.bodyStartsAtTrackSeconds - 1.2)).toBeLessThan(NEAR);
    expect(map.gates.click_track_by_ear.pass).toBe(null);
    expect(got.lines.some((l) => l.startsWith('UNKNOWN') && l.includes('click_track_by_ear'))).toBe(true);
    const record = JSON.parse(readFileSync(join(outDir, 'record.json'), 'utf8'));
    expect(record.madeBy.maker).toBe(a.makers.own);
    expect(record.mapSha256).toBe(sha256OfFile(join(outDir, a.mapFile)));
    // The list on the map: it stands by the check of `npm run cut`, and the kept list is untouched.
    const before = readFileSync(rootPath(LIST_PATH), 'utf8');
    const retimed = JSON.parse(readFileSync(join(outDir, a.retimedFile), 'utf8'));
    expect(checkCut(retimed, { ...ctx, map }).problems).toEqual([]);
    expect(checkCut(keptList(), { ...ctx, map }).problems.length).toBeGreaterThan(0);
    expect(readFileSync(rootPath(LIST_PATH), 'utf8')).toBe(before);
    expect(whoMade(join(outDir, a.mapFile))).toBe(map.madeBy.line);
    expect(whoMade(join(outDir, a.retimedFile))).toBe(null);
  });

  it('writes the marked grid where no file lies in the source folder, as before', () => {
    const outDir = join(root, 'out-grid');
    const got = runAudiomap(config, { sourceDir: join(root, 'empty'), outDir });
    expect(got.code).toBe(0);
    const map = JSON.parse(readFileSync(join(outDir, a.mapFile), 'utf8'));
    expect(map.source).toBe(a.makers.grid);
    expect(map.madeBy.maker).toBe(a.makers.grid);
    expect(map.bars).toEqual(gridMap(config).bars);
    expect(existsSync(join(outDir, a.retimedFile))).toBe(false);
  });

  it('refuses to pick among several files that music.file does not name, and a file that is not there', () => {
    const sourceDir = join(root, 'two');
    wav('one.wav', clicks(1, [{ t: 0.1 }]), sourceDir); wav('other.wav', clicks(1, [{ t: 0.1 }]), sourceDir);
    expect(() => musicFileOf(config, null, sourceDir)).toThrow(/names none of them/);
    expect(musicFileOf({ ...config, music: { ...config.music, file: 'other.wav' } }, null, sourceDir)).toBe(join(sourceDir, 'other.wav'));
    expect(() => musicFileOf(config, join(root, 'nothing.wav'))).toThrow(/no such file/);
    expect(musicFileOf(config, null, join(root, 'empty'))).toBe(null);
  });

  // The path through the skill's script: only where the skill and its environment are on this machine.
  const block = skillBlockOf(config);
  it.skipIf(block !== null)(`maps with the beat-sync skill's script where its environment exists${block ? ` (NOT RUN here: ${block.why})` : ''}`, () => {
    const sourceDir = join(root, 'source-skill'); const outDir = join(root, 'out-skill');
    longTrack(sourceDir);
    const got = runAudiomap(config, { sourceDir, outDir });
    const map = JSON.parse(readFileSync(join(outDir, a.mapFile), 'utf8'));
    expect(map.madeBy.maker).toBe(a.makers.skill);
    expect(map.madeBy.version).toMatch(/^sha256 [0-9a-f]{16}$/);
    expect(got.lines[0]).toContain(a.makers.skill);
    expect(map.bpm).toBe(100);
    expect(Math.abs(map.grid.bodyStartsAtTrackSeconds - 1.2)).toBeLessThan(0.01);
    expect(map.gates.click_track_by_ear.pass).toBe(null);
    expect(checkCut(JSON.parse(readFileSync(join(outDir, a.retimedFile), 'utf8')), { ...ctx, map }).problems).toEqual([]);
    // The record of a map the skill's script made carries the packages of its environment, each with its version and licence.
    const record = JSON.parse(readFileSync(join(outDir, 'record.json'), 'utf8'));
    expect(record.environment.dir).toBe(a.skill.envDir);
    expect(record.environment.packages).toEqual(packageList(config).list);
  }, 120000);

  // The packages of the skill's environment, as the tool is recorded (the manager's call of Dec 3, 2026, 3:24 AM MT).
  it('records every package of the skill\'s environment with its version and its licence, and names one that lacks either', () => {
    const s = a.skill;
    const { list, faults } = packageList(config);
    expect(faults).toEqual([]);
    expect(list.map((p) => p.name)).toEqual(Object.keys(s.packages));
    expect(Object.keys(s.licences).sort()).toEqual(Object.keys(s.packages).sort());
    for (const p of list) {
      expect(p.version).toBe(s.packages[p.name]);
      expect(p.licence).toBe(s.licences[p.name]);
      expect(p.licence.trim()).not.toBe('');
    }
    expect(typeof s.licencesNote).toBe('string');
    // The lines the command prints: one for each package, with both.
    const lines = packageLines({ list, faults });
    expect(lines).toHaveLength(list.length + 1);
    expect(lines[0]).toContain(`the ${list.length} packages`);
    list.forEach((p, i) => expect(lines[i + 1]).toBe(`audiomap:   ${p.name} ${p.version}  ${p.licence}`));
    // A package with no licence beside it, and a licence of a package that is not pinned, are named.
    const broken = structuredClone(config);
    const [first, second] = Object.keys(s.packages);
    delete broken.tools.audiomap.skill.licences[first];
    broken.tools.audiomap.skill.licences[second] = ' ';
    broken.tools.audiomap.skill.licences['not-pinned'] = 'MIT';
    const got = packageList(broken);
    expect(got.faults).toEqual([
      `tools.audiomap.skill.licences names no licence for ${first}`,
      `tools.audiomap.skill.licences names no licence for ${second}`,
      'tools.audiomap.skill.licences names not-pinned, which tools.audiomap.skill.packages does not pin',
    ]);
    expect(packageLines(got).filter((l) => l.startsWith('FAIL  '))).toHaveLength(3);
    expect(packageLines(got)[1]).toContain('NO LICENCE NAMED');
    const none = structuredClone(config);
    delete none.tools.audiomap.skill.licences;
    expect(packageList(none).faults).toHaveLength(list.length);
    // No record of a map the skill's script did not make claims the environment.
    const outDir = join(root, 'out-grid-packages');
    runAudiomap(config, { sourceDir: join(root, 'no-source'), outDir });
    expect(JSON.parse(readFileSync(join(outDir, 'record.json'), 'utf8')).environment).toBe(null);
  });

  it.skipIf(block !== null)(`the licences recorded are those the packages name in the environment${block ? ` (NOT RUN here: ${block.why})` : ''}`, () => {
    const code = 'import importlib.metadata as m, json\nout = {}\nfor d in m.distributions():\n    md = d.metadata\n    out[md["Name"]] = [md.get("License-Expression") or "", (md.get("License") or "").strip().split("\\n")[0], [c.split(" :: ")[-1] for c in (md.get_all("Classifier") or []) if c.startswith("License ::")]]\nprint(json.dumps(out))';
    const held = JSON.parse(execFileSync(join(rootPath(a.skill.envDir), 'bin', a.skill.python), ['-c', code], { encoding: 'utf8' }));
    const norm = (n) => n.toLowerCase().replace(/[-_.]+/g, '-');
    const byName = Object.fromEntries(Object.entries(held).map(([n, v]) => [norm(n), v]));
    for (const { name, licence } of packageList(config).list) {
      const [expression, field, classifiers] = byName[norm(name)];
      // The expression where the package gives one; else its licence field or its classifier, one of which the recorded words begin with.
      if (expression) expect(licence, name).toBe(expression);
      else expect([field, ...classifiers].filter(Boolean).some((said) => licence === said || licence.startsWith(said)), `${name}: ${licence} against ${JSON.stringify([field, classifiers])}`).toBe(true);
    }
  }, 60000);
});
