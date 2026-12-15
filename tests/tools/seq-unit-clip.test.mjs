// The clip of one unit under its own name (the lead's ruling of Dec 15, 2026, 9:40 AM MT): a plain run of frames with
// --unit <unit> and --number NN also writes the video, named by export.files.unitClip. Until then that key stood in the
// config and no command wrote a file by it. What the command works out before a frame is drawn is held here, and what
// its rows say. Nothing is drawn here: no page is opened, no site is built and no encoder is started.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { titled } from '../../tools/lib/judge-core.mjs';
import { seqSettings, unitClip } from '../../tools/lib/seq-core.mjs';

const config = readConfig();
const settings = seqSettings(config);
const copy = () => JSON.parse(JSON.stringify(config));
const KEY = 'unitClip';
const unit = Object.keys(config.units)[0];
const tiers = config.tools.judged.clipTiers;
const whole = Math.round(config.quality.clipSeconds * settings.fps);
const asked = (over = {}) => ({ config, key: KEY, number: '03', unit, tier: tiers.working, frames: whole, settings, ...over });

describe('the clip of one unit under its own name', () => {
  it('is named by export.files.unitClip: the number, the unit by its name as a still names it, and the size the frames have', () => {
    const pattern = config.export.files[KEY];
    expect(pattern).toMatch(/<NN>/);
    expect(pattern).toMatch(/<Unit>/);
    for (const name of Object.keys(config.units)) {
      const clip = unitClip(asked({ unit: name }));
      expect(clip.file).toBe(pattern.replace('<NN>', '03').replace('<Unit>', titled(config.units[name].name)));
      expect(clip.file).not.toContain('<');
      expect(clip.file).toContain(`${settings.width}x${settings.height}`);
      expect(clip.file.endsWith('.mp4')).toBe(true);
    }
    expect(unitClip(asked())).toEqual({
      key: KEY, unit, unitName: config.units[unit].name, number: '03', tier: tiers.working, frames: whole, seconds: config.quality.clipSeconds,
      file: pattern.replace('<NN>', '03').replace('<Unit>', titled(config.units[unit].name)),
    });
    // The record round and a review stop draw the clip at the other tier of tools.judged.clipTiers: the name is the same.
    expect(unitClip(asked({ tier: tiers.record })).file).toBe(unitClip(asked()).file);
    expect(unitClip(asked({ tier: tiers.record })).tier).toBe(tiers.record);
  });

  it('is asked by the number alone: without one a run writes its frames and its record as before, with or without a unit', () => {
    expect(unitClip(asked({ number: undefined }))).toBe(null);
    expect(unitClip(asked({ number: undefined, unit: undefined }))).toBe(null);
    // Nothing else is read where no clip is asked: a run of any tier and any length stays a run of frames.
    expect(unitClip(asked({ number: undefined, tier: settings.tier, frames: 1 }))).toBe(null);
  });

  it('leaves the two previews their own number: under --blockout or --motion the number names that preview, not a unit\'s clip', () => {
    expect(unitClip(asked({ blockout: true }))).toBe(null);
    expect(unitClip(asked({ motion: true }))).toBe(null);
    expect(unitClip(asked({ blockout: true, unit: undefined, tier: settings.tier, frames: 1 }))).toBe(null);
  });

  it('is refused in words without one unit of units', () => {
    const units = Object.keys(config.units);
    expect(() => unitClip(asked({ unit: undefined }))).toThrow(/--number on a run of frames names the clip of one unit.*--unit <unit>/);
    expect(() => unitClip(asked({ unit: true }))).toThrow(/--unit <unit>/);
    expect(() => unitClip(asked({ unit: 'no-such-unit' }))).toThrow(/"no-such-unit" is no unit of units/);
    expect(() => unitClip(asked({ unit: 'no-such-unit' }))).toThrow(new RegExp(units.join(', ')));
    expect(() => unitClip(asked({ unit: `${units[0]},${units[1]}` }))).toThrow(/one clip at a time: --unit names 2/);
  });

  it('is refused in words where the number is not two digits', () => {
    for (const number of ['3', '003', 'a1', '', true]) expect(() => unitClip(asked({ number }))).toThrow(/two digits, as in --number 03/);
  });

  it('is refused at a tier that is no tier of a judged clip (tools.judged.clipTiers)', () => {
    const others = Object.keys(config.tiers).filter((name) => typeof config.tiers[name] === 'object' && name !== tiers.working && name !== tiers.record);
    expect(others.length).toBeGreaterThan(0);
    expect(others).toContain(settings.tier);
    for (const tier of others) expect(() => unitClip(asked({ tier }))).toThrow(new RegExp(`drawn at the ${tiers.working} tier or the ${tiers.record} tier \\(tools\\.judged\\.clipTiers\\).*--tier ${tier}`));
    const changed = copy(); delete changed.tools.judged.clipTiers.working;
    expect(() => unitClip(asked({ config: changed }))).toThrow(/does not hold tools\.judged\.clipTiers\.working and tools\.judged\.clipTiers\.record/);
  });

  it('is refused where the run is shorter or longer than a judged clip (quality.clipSeconds)', () => {
    for (const frames of [1, whole - 1, whole + 1, 2 * whole]) {
      expect(() => unitClip(asked({ frames }))).toThrow(new RegExp(`${config.quality.clipSeconds} s \\(quality\\.clipSeconds\\) at ${settings.fps} frames a second is ${whole} frames, and this run holds ${frames}`));
    }
    const changed = copy(); delete changed.quality.clipSeconds;
    expect(() => unitClip(asked({ config: changed }))).toThrow(/does not hold quality\.clipSeconds/);
  });

  it('is refused under the lower floor of one run, whose run writes frames and its record only', () => {
    expect(() => unitClip(asked({ floor: '930' }))).toThrow(/--disk-floor-mb.*frames and its record only.*--number/);
    // Without a number the lower floor is left as it stands.
    expect(unitClip(asked({ floor: '930', number: undefined }))).toBe(null);
  });

  it('names what the config does not hold, and a pattern that names another size than the frames have', () => {
    let changed = copy(); delete changed.export.files[KEY];
    expect(() => unitClip(asked({ config: changed }))).toThrow(/export\.files\.unitClip/);
    expect(() => unitClip(asked({ key: 'noSuchKey' }))).toThrow(/export\.files\.noSuchKey/);
    changed = copy(); changed.export.files[KEY] = config.export.files[KEY].replace('<NN>', 'NN');
    expect(() => unitClip(asked({ config: changed }))).toThrow(/has no <NN>/);
    changed = copy(); changed.export.files[KEY] = config.export.files[KEY].replace('<Unit>', 'Unit');
    expect(() => unitClip(asked({ config: changed }))).toThrow(/has no <Unit>/);
    changed = copy(); changed.export.files[KEY] = config.export.files[KEY].replace(`${settings.width}x${settings.height}`, `${settings.width + 2}x${settings.height}`);
    expect(() => unitClip(asked({ config: changed }))).toThrow(new RegExp(`names ${settings.width + 2}x${settings.height}, and the frames are ${settings.width}x${settings.height}`));
    changed = copy(); delete changed.units[unit].name;
    expect(() => unitClip(asked({ config: changed }))).toThrow(new RegExp(`units\\.${unit}\\.name`));
  });
});

describe('npm run seq, the clip of one unit: what the command refuses before a folder is made or a page opened', () => {
  const run = (...flags) => spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), ...flags], { cwd: rootPath(), encoding: 'utf8' });
  const folder = (name) => rootPath(config.tools.seq.folder, name);

  it('a number with no unit', () => {
    const name = 'test-unit-clip-no-unit';
    const out = run('--from', '0', '--count', String(whole), '--tier', tiers.working, '--name', name, '--number', '03', '--free-disk-gb', '0'); // the handed figure: should this refusal ever fail, the disk rule refuses the run before a folder or a page
    expect(out.status).not.toBe(0);
    expect(out.stderr).toMatch(/--number on a run of frames names the clip of one unit/);
    expect(existsSync(folder(name))).toBe(false);
  });

  it('a run that is no judged clip long, and a tier that is none of a judged clip', () => {
    let name = 'test-unit-clip-short';
    let out = run('--from', '0', '--count', String(whole - 1), '--tier', tiers.working, '--name', name, '--unit', unit, '--number', '03', '--free-disk-gb', '0');
    expect(out.status).not.toBe(0);
    expect(out.stderr).toMatch(new RegExp(`\\(quality\\.clipSeconds\\).*this run holds ${whole - 1}`));
    expect(existsSync(folder(name))).toBe(false);
    name = 'test-unit-clip-tier';
    out = run('--from', '0', '--count', String(whole), '--tier', settings.tier, '--name', name, '--unit', unit, '--number', '03', '--free-disk-gb', '0');
    expect(out.status).not.toBe(0);
    expect(out.stderr).toMatch(/tools\.judged\.clipTiers/);
    expect(existsSync(folder(name))).toBe(false);
  });
});

describe('npm run seq, the clip of one unit: what the rows of the command say', () => {
  const tool = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
  const code = tool.split('\n').filter((row) => !row.trim().startsWith('//')).join('\n');

  it('the key of export.files stands in the command, once in its code', () => {
    expect(code.match(/'unitClip'/g)).toHaveLength(1);
    expect(code).toContain("const clip = unitClip({ config, key: 'unitClip', number: flags.number, unit: flags.unit, tier, frames: runs.reduce((sum, run) => sum + run.count, 0), settings, blockout: Boolean(flags.blockout), motion, floor: flags[LOWER_FLOOR.flag] });");
  });

  it('the clip is worked out after the take is read and before the lower floor, the disk rule, a folder and a page', () => {
    const at = code.indexOf('const clip = unitClip({');
    expect(at).toBeGreaterThan(-1);
    expect(code.match(/unitClip\(\{/g)).toHaveLength(1);
    expect(at).toBeGreaterThan(code.indexOf('const faults = takeFaults(take);'));
    expect(at).toBeLessThan(code.indexOf('const floor = lowerFloor({'));
    expect(at).toBeLessThan(code.indexOf('floorLog.read('));
    expect(at).toBeLessThan(code.indexOf('checkFreeDisk(config)'));
    expect(at).toBeLessThan(code.indexOf('rmSync(framesDir'));
    expect(at).toBeLessThan(code.indexOf('await openShowcase('));
  });

  it('the video is encoded as the two previews are, into the folder of the run, only where every frame asked was drawn, and is measured', () => {
    const from = code.indexOf('} else if (clip) {');
    expect(from).toBeGreaterThan(code.indexOf('} else if (flags.blockout || motion) {'));
    const part = code.slice(from, code.indexOf('if (watch && watch.said().stopped) {', from));
    expect(part).toMatch(/if \(frames\.length !== clip\.frames\)/);
    expect(part).toMatch(/const file = `\$\{outDir\}\/\$\{clip\.file\}`;/);
    expect(part).toMatch(/execFileSync\('ffmpeg', encodeArgs\(\{ numbers, fps: settings\.fps, frames: `\$\{framesDir\}\/frame-%06d\.png`, to: file \}\)/);
    expect(part).toMatch(/const numbers = roughCutNumbers\(config\);/);
    expect(part).toMatch(/const measured = measureFilm\(file\);/);
    expect(part).toMatch(/ok = measured\.frames === frames\.length && measured\.width === settings\.width && measured\.height === settings\.height;/);
    expect(part).toMatch(/out\.clip = \{/);
    // The encoder is named twice in the command: for the two previews and for this clip. No third way to a video.
    expect(code.match(/execFileSync\('ffmpeg'/g)).toHaveLength(2);
  });

  it('the head of the command says how the clip is asked', () => {
    const head = tool.slice(0, tool.indexOf('\nimport '));
    expect(head).toMatch(/--unit <unit> --number NN/);
    expect(head).toMatch(/export\.files\.unitClip/);
    expect(head).toMatch(/quality\.clipSeconds/);
  });
});
