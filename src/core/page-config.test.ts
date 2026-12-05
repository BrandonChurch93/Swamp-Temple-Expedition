import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from './config-facts.ts';
import { cutForPage, finalSize, PAGE_PATHS, strict } from './page-config.ts';

const ROOT = resolve(__dirname, '..', '..');
const whole = readRawConfig(ROOT) as Record<string, any>;

/** Every key and every string of a value, with its path. */
function walk(v: unknown, path: string, keys: string[], strings: string[]): void {
  if (typeof v === 'string') strings.push(`${path}=${v}`);
  else if (v !== null && typeof v === 'object') {
    for (const [k, child] of Object.entries(v)) {
      keys.push(`${path}.${k}`);
      walk(child, `${path}.${k}`, keys, strings);
    }
  }
}

describe('the cut of the config that the page carries', () => {
  const cut = cutForPage(whole);

  it('holds the keys the page reads, with the whole config\'s values', () => {
    for (const path of Object.keys(PAGE_PATHS)) {
      const read = (o: any) => path.split('.').reduce((v, k) => v[k], o);
      expect(read(cut), path).toEqual(read(whole));
    }
    expect(Object.keys(cut.units)).toEqual(Object.keys(whole.units));
    for (const [id, u] of Object.entries(cut.units)) expect(u).toEqual({ lookSample: whole.units[id].lookSample === true });
    expect(cut.views).toEqual(Object.keys(whole.views));
    expect(Object.keys(cut).sort()).toEqual(['clock', 'engine', 'film', 'formats', 'host', 'messages', 'name', 'seed', 'tiers', 'units', 'views', 'walk']);
  });

  it('carries the two caps of the window, which the page reads, and not their note', () => {
    expect(Object.keys(PAGE_PATHS)).toContain('formats.window.maxPixelRatio');
    expect(Object.keys(PAGE_PATHS)).toContain('formats.window.maxPixels');
    expect(cut.formats.window).toEqual({ maxPixelRatio: whole.formats.window.maxPixelRatio, maxPixels: whole.formats.window.maxPixels });
    expect(typeof whole.formats.window.note).toBe('string');
    expect(Object.keys(cut.formats).sort()).toEqual(['captureFovDegrees', 'preview', 'sceneStill', 'window']);
  });

  it('carries the name of the browser feature a headset needs, which the page asks about, and nothing else of the host', () => {
    expect(Object.keys(PAGE_PATHS)).toContain('host.xrCheck');
    expect(cut.host).toEqual({ xrCheck: whole.host.xrCheck });
    expect(Object.keys(whole.host).length).toBeGreaterThan(1);
  });

  it('holds no note, no quoted words, no address and no name of a service', () => {
    const keys: string[] = [];
    const strings: string[] = [];
    walk(cut, 'config', keys, strings);
    // A key that ends in "words" holds somebody's quoted words; the engine's numbers of the words that float (engine.words...) begin with it and are numbers.
    expect(keys.filter((k) => /note|words$|url|address|chat|prompt/i.test(k.split('.').pop()!))).toEqual([]);
    expect(keys.filter((k) => /^words/i.test(k.split('.').pop()!)).every((k) => k.startsWith('config.engine.'))).toBe(true);
    // The strings it holds: the name of the showcase, the browser feature a headset needs, the final resolution, the way a headset turns, and the ids of the views.
    expect(strings.filter((s) => !s.startsWith('config.views.')).sort()).toEqual([`config.name=${whole.name}`, `config.host.xrCheck=${whole.host.xrCheck}`, `config.film.finalResolution=${whole.film.finalResolution}`, `config.walk.turn.headset=${whole.walk.turn.headset}`].sort());
    const text = JSON.stringify(cut);
    expect(text).not.toMatch(/https?:|www\.|perplexity|elevenlabs|github|brandon|["“”]\s*:\s*"[^"]{120,}/i);
    // The cut stays small: a few thousand characters beside a config of far more. 2,537 with the two keys of the stronger
    // shadow's wide part (Dec 4, 2026; 2,500 was the bound before them); 2,600 with the ground at which that shadow is
    // whole and with the trial of sight's key (Dec 5, 2026), where the bound of 2,600 itself went red by one character.
    expect(text.length).toBeLessThan(2700);
    expect(text.length).toBeLessThan(JSON.stringify(whole).length / 10);
  });

  it('fails loudly when the config lacks a key of the cut', () => {
    const broken = JSON.parse(JSON.stringify(whole));
    delete broken.walk.eyeHeightM;
    broken.clock.tickHz = '60';
    delete broken.views;
    expect(() => cutForPage(broken)).toThrow(/`walk\.eyeHeightM` is missing[\s\S]*`clock\.tickHz` is not a number[\s\S]*`views` is missing|`clock\.tickHz` is not a number[\s\S]*`walk\.eyeHeightM` is missing[\s\S]*`views` is missing/);
  });
});

describe('reading the cut strictly', () => {
  const config = strict(cutForPage(whole));

  it('answers the keys that are there, at any depth', () => {
    expect(config.clock.tickHz).toBe(whole.clock.tickHz);
    expect(config.tiers.film.samples).toBe(whole.tiers.film.samples);
    expect(Object.keys(config.units)).toEqual(Object.keys(whole.units));
    expect(Object.entries(config.units).every(([, u]) => typeof u.lookSample === 'boolean')).toBe(true);
    expect(config.views.length).toBe(Object.keys(whole.views).length);
    expect({ ...config.formats.preview }).toEqual({ width: 1280, height: 720, fps: 30 });
    expect(JSON.parse(JSON.stringify(config))).toEqual(cutForPage(whole));
    expect(finalSize(config)).toEqual({ width: 3840, height: 2160 });
  });

  it('throws on a key the cut lacks, with its path: never a silent undefined', () => {
    const open = config as unknown as Record<string, any>;
    expect(() => open.elevenlabs).toThrow(/no key `config\.elevenlabs`/);
    expect(() => open.walk.walkSpeedMps).toThrow(/no key `config\.walk\.walkSpeedMps`/);
    expect(() => open.formats.note).toThrow(/no key `config\.formats\.note`/);
    expect(() => open.formats.window.note).toThrow(/no key `config\.formats\.window\.note`/);
    expect(() => open.tiers.film.what).toThrow(/no key `config\.tiers\.film\.what`/);
    expect(() => open.units.nosuchunit).toThrow(/no key `config\.units\.nosuchunit`/);
    expect(() => { open.seed = 1; }).toThrow(/read only/);
  });
});
