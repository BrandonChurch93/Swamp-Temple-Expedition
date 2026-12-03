// The judged list is held to the config: every view of `views` once, every unit of `units` with its clip,
// sizes from the pictures' own files and from `formats`. Nothing is drawn and no picture is opened.
import { describe, expect, it } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { blockUnder, judgedCheck, judgedList, judgedSettings, judgedText } from '../../tools/lib/judged-core.mjs';
import { sizeOfKey } from '../../tools/judged.mjs';

const config = readConfig();
const settings = judgedSettings(config);
const sizeOf = sizeOfKey(config);
const list = judgedList(config, sizeOf);
const copy = () => JSON.parse(JSON.stringify(config));
const none = (v) => String(v.beside).toLowerCase() === 'none';

describe('the judged list, from the config as it stands', () => {
  it('has no fault', () => {
    expect(list.faults).toEqual([]);
  });
  it('holds every view of views exactly once, in the order of the config', () => {
    const inList = [...list.stills.map((r) => r.view), ...list.films.map((r) => r.view)].sort();
    expect(inList).toEqual(Object.keys(config.views).sort());
    expect(list.stills.map((r) => r.view)).toEqual(Object.keys(config.views).filter((id) => config.units[config.views[id].unit]));
  });
  it('gives every unit of units one clip, as long as quality.clipSeconds and as large as the format of a clip', () => {
    expect(list.clips.map((c) => c.unit)).toEqual(Object.keys(config.units));
    const size = config.formats[settings.clipFormat];
    for (const clip of list.clips) {
      expect(clip.seconds).toBe(config.quality.clipSeconds);
      expect(clip.size).toBe(`${size.width}x${size.height}`);
      expect(clip.tiers).toEqual(config.tools.judged.clipTiers);
    }
  });
  it('makes every still at the tier of a judged still', () => {
    for (const row of list.stills) expect(row.tier).toBe(settings.stillTier);
  });
  it('gives a still beside a picture the size read from that picture\'s own file, and its file', () => {
    const rows = list.stills.filter((r) => r.beside);
    expect(rows.length).toBe(Object.values(config.views).filter((v) => config.units[v.unit] && !none(v)).length);
    for (const row of rows) {
      const size = sizeOf(row.beside);
      expect(row.size).toBe(`${size.width}x${size.height}`);
      expect(row.picture).toBe(config.keys[row.beside].file);
      expect(config.units[row.unit].keys).toContain(row.beside);
    }
  });
  it('gives a still beside no picture the size and the width of view its view names in formats, and its look targets', () => {
    for (const row of list.stills.filter((r) => !r.beside)) {
      const view = config.views[row.view];
      const format = view.format.split('.').reduce((o, k) => o[k], config);
      expect(row.size).toBe(`${format.width}x${format.height}`);
      expect(row.fovDegrees).toBe(view.fovDegrees.split('.').reduce((o, k) => o[k], config));
      expect(row.lookTargets).toEqual(view.lookTargets);
      for (const key of row.lookTargets) expect(config.keys[key]).toBeTruthy();
    }
  });
  it('has the walker\'s still of a low view judged by every critic but the picture critic, and the low test still by that critic alone', () => {
    for (const row of list.stills) {
      const views = Object.values(config.views).filter((v) => v.unit === row.unit);
      const mixed = views.some((v) => none(v)) && views.some((v) => !none(v));
      if (!mixed) expect(row.judgedBy).toBe('every critic');
      else if (row.beside) expect(row.judgedBy).toBe(`${settings.pictureCritic} only`);
      else expect(row.judgedBy).toBe(`every critic but ${settings.pictureCritic}`);
    }
    expect(list.stills.some((r) => r.judgedBy !== 'every critic')).toBe(true);
  });
  it('leaves no picture of a unit out: each is beside a view, a compare still or a look target', () => {
    for (const clip of list.clips) {
      const besides = list.stills.filter((r) => r.unit === clip.unit && r.beside).map((r) => r.beside);
      expect([...besides, ...clip.further].sort()).toEqual([...config.units[clip.unit].keys].sort());
      expect(clip.furtherAs).toBe(besides.length ? 'compare still' : 'look target');
    }
  });
  it('writes the whole piece at the tier and the size its own view names', () => {
    expect(list.films.length).toBe(1);
    const view = config.views[list.films[0].view];
    expect(list.films[0].tier).toBe(view.tier);
    expect(list.films[0].sizeFrom).toBe(view.format);
  });
  it('names every view, every unit and every picture in its text', () => {
    const text = judgedText(config, list);
    for (const id of Object.keys(config.views)) expect(text).toContain(`\`${id}\``);
    for (const id of Object.keys(config.units)) expect(text).toContain(`\`${id}\``);
    for (const unit of Object.values(config.units)) for (const key of unit.keys) expect(text).toContain(`\`${key}\``);
  });
});

describe('the judged list follows the config', () => {
  it('a view taken out of views is gone from the list, and its unit is named as left without one', () => {
    const changed = copy();
    const [id] = Object.keys(changed.views);
    const unit = changed.views[id].unit;
    delete changed.views[id];
    const got = judgedList(changed, sizeOf);
    expect(got.stills.map((r) => r.view)).not.toContain(id);
    expect(got.faults.join(' ')).toContain(`units.${unit}`);
  });
  it('another clip length and another size of the preview show in the list', () => {
    const changed = copy();
    changed.quality.clipSeconds += 3; changed.formats[settings.clipFormat].width += 2;
    const got = judgedList(changed, sizeOf);
    expect(got.clips[0].seconds).toBe(config.quality.clipSeconds + 3);
    expect(got.clips[0].size.startsWith(`${config.formats[settings.clipFormat].width + 2}x`)).toBe(true);
    expect(judgedText(changed, got)).not.toBe(judgedText(config, list));
  });
  it('names a view beside a picture that is no key, a picture of another unit, a picture whose size cannot be read and a still at another tier', () => {
    const [id, other] = Object.keys(config.views).filter((v) => config.units[config.views[v].unit] && !none(config.views[v]));
    let changed = copy(); changed.views[id].beside = 'no such picture';
    expect(judgedList(changed, sizeOf).faults.join(' ')).toContain(`views.${id}`);
    changed = copy(); changed.views[id].beside = Object.keys(config.keys).find((k) => !config.units[config.views[id].unit].keys.includes(k));
    expect(judgedList(changed, sizeOf).faults.join(' ')).toMatch(/is no picture of the unit/);
    expect(judgedList(config, () => null).faults.length).toBe(list.stills.filter((r) => r.beside).length);
    changed = copy(); changed.views[other].tier = Object.keys(config.tiers).find((t) => t !== settings.stillTier && typeof config.tiers[t] === 'object');
    expect(judgedList(changed, sizeOf).faults.join(' ')).toContain(`views.${other}`);
  });
  it('names a key of tools.judged that is missing', () => {
    const changed = copy(); delete changed.tools.judged.stillTier;
    expect(() => judgedSettings(changed)).toThrow(/tools\.judged\.stillTier/);
  });
});

describe('the check of the progress file', () => {
  const text = judgedText(config, list);
  const progress = (block) => `# Progress\n\n## Earlier\n\nwords\n\n## ${settings.heading}\n\n${block}\n\n## Look lock\n\nnone\n`;
  it('reads the block under a heading to the next heading', () => {
    expect(blockUnder(progress('a\nb'), settings.heading)).toBe('a\nb');
    expect(blockUnder('# no such heading\n', settings.heading)).toBe(null);
  });
  it('passes when the file holds the list as views gives it', () => {
    expect(judgedCheck(config, list, progress(text)).ok).toBe(true);
  });
  it('fails on "none", on no heading, on a list with a line changed and on a list of another config', () => {
    expect(judgedCheck(config, list, progress('none')).ok).toBe(false);
    expect(judgedCheck(config, list, '# Progress\n').ok).toBe(false);
    const broken = judgedCheck(config, list, progress(text.replace(list.stills[2].view, 'another.view')));
    expect(broken.ok).toBe(false);
    expect(broken.text).toMatch(/first at its line/);
    const changed = copy(); changed.quality.clipSeconds += 1;
    expect(judgedCheck(changed, judgedList(changed, sizeOf), progress(text)).ok).toBe(false);
  });
  it('fails when the list itself has a fault, whatever the file holds', () => {
    expect(judgedCheck(config, judgedList(config, () => null), progress(text)).ok).toBe(false);
  });
});
