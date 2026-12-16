import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from './config-facts.ts';
import { cutForPage, finalSize, PAGE_PATHS, strict } from './page-config.ts';

const ROOT = resolve(__dirname, '..', '..');
const whole = readRawConfig(ROOT) as Record<string, any>;

/** One key ruled into the page's cut since the bound of Dec 5, 2026: its path in the cut, the date, and the name of the ruling. */
interface RuledKey {
  path: string;
  date: string;
  ruling: string;
}

/**
 * The keys ruled into the page's cut since the bound of Dec 5, 2026 (the lead's ruling SS-4 of Dec 14, 2026). A key
 * that the page reads brings its own row here in the commit that brings the key; no room is made ahead for a key
 * that is not built. A listed key holds one number, or true or false: a key whose value is words or a list, or a
 * key that brings a new group into the cut, goes to the lead first. At a join with a side line that added rows of
 * its own, both sides' rows are kept.
 */
const RULED_KEYS: readonly RuledKey[] = [
  { path: 'engine.headsetFlashStrength01', date: 'Dec 14, 2026', ruling: 'SS-2, thing 1a: the greatest strength of the set-back\'s sign in a session' },
  { path: 'engine.headsetAgainHoldSeconds', date: 'Dec 14, 2026', ruling: 'SS-2, thing 3, 3b: the length both triggers are held through to walk it again' },
  { path: 'engine.headsetEndingAwayDegrees', date: 'Dec 14, 2026', ruling: 'SS-2, thing 3, 3f: how far the head looks away before the end\'s line is laid anew' },
  { path: 'engine.headsetEndingAwaySeconds', date: 'Dec 14, 2026', ruling: 'SS-2, thing 3, 3f: how long the head looks away before the end\'s line is laid anew' },
  { path: 'engine.headsetAgainDarkSeconds', date: 'Dec 14, 2026', ruling: 'SS-2, thing 3, 3h: the count the eyes come back over from the dark of the start-again' },
  { path: 'messages.headsetLineLowestM', date: 'Dec 14, 2026', ruling: 'SS-3, thing 5: the lowest height of the line of words in a session' },
  { path: 'messages.headsetLineHighestM', date: 'Dec 14, 2026', ruling: 'SS-3, thing 5: the highest height of the line of words in a session' },
  { path: 'messages.headsetLineDropM', date: 'Dec 14, 2026', ruling: 'SS-3, thing 5: the drop of the line of words under the head in a session' },
  { path: 'engine.headsetLowerMps', date: 'Dec 14, 2026', ruling: 'SS-10, point 3: the speed the main hand\'s lower face button lowers the head by' },
  { path: 'engine.headsetLiftSeconds', date: 'Dec 14, 2026', ruling: 'SS-10, point 8: over how long the head\'s greatest height is read for the lift' },
  { path: 'engine.headsetLiftMarginM', date: 'Dec 14, 2026', ruling: 'SS-10, point 8: how much lower than the walk\'s eyes a head must stand for the lift' },
  { path: 'engine.headsetLiftBackSeconds', date: 'Dec 14, 2026', ruling: 'SS-19, point 2 (b), and SS-20, point 5: how long a higher head is held before the lift comes down' },
  { path: 'engine.headsetTurnLineSeconds', date: 'Dec 14, 2026', ruling: 'SS-10, point 5, and SS-12, point 8: how long the line that names the turn stands' },
  { path: 'engine.headsetFarLimitM', date: 'Dec 15, 2026', ruling: 'SS-26, row 1, and SS-27, row 3: the far limit of the models in a frame of a session (the set B40)' },
  { path: 'engine.headsetShadowEveryFrames', date: 'Dec 15, 2026', ruling: 'SS-27, row 5 (b): how often the sun\'s shadow map is drawn in a session; 0: once, and kept' },
  { path: 'engine.headsetMirror', date: 'Dec 15, 2026', ruling: 'SS-26, row 1, and SS-27, row 3: whether the water\'s mirror is drawn in a session (the set D (ii))' },
  { path: 'engine.headsetLighterModels', date: 'Dec 15, 2026', ruling: 'SS-26, row 1, and SS-27, rows 3 and 6: whether the lighter files of a session are drawn; none is baked yet' },
  { path: 'engine.headsetRoomFarLimitM', date: 'Dec 15, 2026', ruling: 'SS-31, rows 7 and 8: the far limit of the models under the roof in a frame of a session' },
  { path: 'engine.headsetRoomMirror', date: 'Dec 15, 2026', ruling: 'SS-31, rows 7 and 8: whether the mirror of a room\'s water is drawn in a session' },
];

/** The bound of the cut's length as it stood on Dec 5, 2026, in characters: the cut is shorter than it and what the ruled keys add. */
const BOUND_OF_DEC_5 = 2700;

/**
 * The characters a ruled key adds to a cut as text: its name in its quote marks, the colon, its value as it stands
 * in the cut, and one comma. Reckoned from the cut itself. It throws where the key does not stand in the cut, and
 * where its value is anything but one number, or true or false.
 */
function addedBy(cut: unknown, path: string): number {
  const names = path.split('.');
  let value: unknown = cut;
  for (const name of names) {
    if (value === null || typeof value !== 'object' || Array.isArray(value) || !Object.prototype.hasOwnProperty.call(value, name)) throw new Error(`The ruled key \`${path}\` does not stand in the cut: a row for a key that is not there.`);
    value = (value as Record<string, unknown>)[name];
  }
  if (!(typeof value === 'number' && Number.isFinite(value)) && typeof value !== 'boolean') throw new Error(`The ruled key \`${path}\` holds ${JSON.stringify(value)}: a ruled key holds one number, or true or false. Words, a list or a group go to the lead first.`);
  return JSON.stringify(names[names.length - 1]).length + 1 + JSON.stringify(value).length + 1;
}

/**
 * The bound of a cut's length, in characters: 2,700 and, for each ruled key, the characters it adds. It throws on
 * a row whose key is not in the cut or holds no number and no true or false, on a path listed twice (its room
 * would be made twice), on a row with no date or no ruling, and on a ruled key that stands in a group with no key
 * of before beside it (a new group in the cut goes to the lead first).
 */
function boundOf(cut: unknown, ruled: readonly RuledKey[]): number {
  let bound = BOUND_OF_DEC_5;
  const paths = ruled.map((row) => row.path);
  for (const row of ruled) {
    if (paths.filter((path) => path === row.path).length !== 1) throw new Error(`The ruled key \`${row.path}\` is listed more than once.`);
    if (!row.date || !row.ruling) throw new Error(`The ruled key \`${row.path}\` names no date or no ruling.`);
    bound += addedBy(cut, row.path);
    const group = row.path.split('.').slice(0, -1);
    const beside = Object.keys(group.reduce((v, k) => (v as Record<string, unknown>)[k], cut) as Record<string, unknown>);
    if (beside.every((name) => paths.includes([...group, name].join('.')))) throw new Error(`The ruled key \`${row.path}\` brings a new group into the cut: that goes to the lead first.`);
  }
  return bound;
}

/** Whether a cut is small enough: its text is shorter than its bound. */
function small(cut: unknown, ruled: readonly RuledKey[]): boolean {
  return JSON.stringify(cut).length < boundOf(cut, ruled);
}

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
    // shadow's wide part (Dec 4, 2026; 2,500 was the bound before them); 2,605 with the key of the sharper read of the
    // letters' sheet (Dec 5, 2026; 2,600 was the bound before it).
    // Dec 14, 2026, SS-4 (the lead's ruling): the bound is 2,700 as it stood, and no round number above it. It is
    // tied to keys by name: each key ruled into the cut since Dec 5, 2026 stands in RULED_KEYS below with its date
    // and its ruling, and adds to the bound just the characters it adds to the cut. A round number with room in it
    // would let the next key in unseen, and seeing each key is what this bound is for.
    expect(text.length).toBeLessThan(boundOf(cut, RULED_KEYS));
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

describe('the bound of the cut, tied to the keys ruled into it by name (the lead\'s ruling SS-4 of Dec 14, 2026)', () => {
  const cut = cutForPage(whole);
  /** A made-up cut whose text is as long as asked, with one made-up key in a group that stood before it. */
  const madeUp = (length: number, key: Record<string, unknown>): Record<string, unknown> => {
    const base = { fill: '', engine: { before: 1, ...key } };
    return { ...base, fill: 'x'.repeat(length - JSON.stringify(base).length) };
  };

  it('holds every ruled key in the cut the page carries, as a key the page reads, with its date and its ruling, and the cut is shorter than 2,700 and what those keys add', () => {
    for (const row of RULED_KEYS) {
      expect(Object.keys(PAGE_PATHS), row.path).toContain(row.path);
      expect(row.date, row.path).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/);
      expect(row.ruling.length, row.path).toBeGreaterThan(0);
    }
    const added = RULED_KEYS.map((row) => addedBy(cut, row.path));
    expect(boundOf(cut, RULED_KEYS)).toBe(BOUND_OF_DEC_5 + added.reduce((sum, n) => sum + n, 0));
    expect(small(cut, RULED_KEYS)).toBe(true);
    // With no ruled key the bound is the one of Dec 5, 2026.
    expect(boundOf(cut, [])).toBe(2700);
  });

  it('reckons what a key adds from the cut itself: its name in its quote marks, the colon, its value as it stands, and one comma', () => {
    // engine.headsetFlashStrength01 at 1: "headsetFlashStrength01":1, is 27 characters.
    const one = { engine: { before: 1, headsetFlashStrength01: 1 } };
    expect(addedBy(one, 'engine.headsetFlashStrength01')).toBe(27);
    expect(JSON.stringify(one).length - JSON.stringify({ engine: { before: 1 } }).length).toBe(27);
    expect(boundOf(one, [{ path: 'engine.headsetFlashStrength01', date: 'Dec 14, 2026', ruling: 'SS-2, 1a' }])).toBe(2727);
    // A longer value adds as many characters more; true and false are values too.
    expect(addedBy({ engine: { before: 1, headsetFlashStrength01: 0.25 } }, 'engine.headsetFlashStrength01')).toBe(30);
    expect(addedBy({ engine: { before: 1, on: true } }, 'engine.on')).toBe(10);
    expect(addedBy({ engine: { before: 1, on: false } }, 'engine.on')).toBe(11);
  });

  it('engine.headsetFlashStrength01, at 1 in the cut the page carries, adds 27 characters: the bound stands 27 over what it is without that row', () => {
    expect(RULED_KEYS.map((row) => row.path)).toContain('engine.headsetFlashStrength01');
    expect(cut.engine.headsetFlashStrength01).toBe(1);
    expect(addedBy(cut, 'engine.headsetFlashStrength01')).toBe(27);
    expect(boundOf(cut, RULED_KEYS) - boundOf(cut, RULED_KEYS.filter((row) => row.path !== 'engine.headsetFlashStrength01'))).toBe(27);
    // Without the key the cut is 27 characters shorter, to the character.
    const without = JSON.parse(JSON.stringify(cut)) as { engine: Record<string, unknown> };
    delete without.engine.headsetFlashStrength01;
    expect(JSON.stringify(cut).length - JSON.stringify(without).length).toBe(27);
  });

  it('is red for a ruled key that does not stand in the cut', () => {
    const made = madeUp(200, { there: 1 });
    expect(small(made, [{ path: 'engine.there', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }])).toBe(true);
    expect(() => small(made, [{ path: 'engine.notThere', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }])).toThrow(/`engine\.notThere` does not stand in the cut/);
    expect(() => small(made, [{ path: 'nogroup.there', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }])).toThrow(/`nogroup\.there` does not stand in the cut/);
    expect(() => small(cut, [{ path: 'engine.notThere', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }])).toThrow(/does not stand in the cut/);
  });

  it('is red for a ruled key whose value is words, a list or a group: one number, or true or false, and nothing else', () => {
    const row = [{ path: 'engine.there', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }];
    for (const value of ['words', [1, 2], { a: 1 }, null]) expect(() => small(madeUp(200, { there: value }), row), JSON.stringify(value)).toThrow(/holds .*: a ruled key holds one number, or true or false/);
    for (const value of [1, 0.5, -2, true, false]) expect(small(madeUp(200, { there: value }), row), JSON.stringify(value)).toBe(true);
    // Of the cut the page carries: its name is words, and no row can make room for it.
    expect(() => small(cut, [{ path: 'name', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }])).toThrow(/a ruled key holds one number, or true or false/);
  });

  it('is red for a cut as long as the bound, and green for one a character shorter', () => {
    // With no ruled key: the bound of Dec 5, 2026.
    expect(JSON.stringify(madeUp(2700, { there: 1 })).length).toBe(2700);
    expect(small(madeUp(2700, { there: 1 }), [])).toBe(false);
    expect(small(madeUp(2701, { there: 1 }), [])).toBe(false);
    expect(small(madeUp(2699, { there: 1 }), [])).toBe(true);
    // With a ruled key: the bound is higher by what the key adds, and no more.
    const row = [{ path: 'engine.there', date: 'Dec 14, 2026', ruling: 'a made-up ruling' }];
    const added = addedBy(madeUp(200, { there: 1 }), 'engine.there');
    expect(added).toBe('"there":1,'.length);
    expect(small(madeUp(2700 + added, { there: 1 }), row)).toBe(false);
    expect(small(madeUp(2700 + added - 1, { there: 1 }), row)).toBe(true);
    // The room is the key's own: the same cut without the row is too long.
    expect(small(madeUp(2700 + added - 1, { there: 1 }), [])).toBe(false);
  });

  it('is red for a path listed twice, for a row with no date or no ruling, and for a ruled key that brings a new group into the cut', () => {
    const made = madeUp(200, { there: 1 });
    const row = { path: 'engine.there', date: 'Dec 14, 2026', ruling: 'a made-up ruling' };
    expect(() => small(made, [row, row])).toThrow(/listed more than once/);
    expect(() => small(made, [{ ...row, date: '' }])).toThrow(/no date or no ruling/);
    expect(() => small(made, [{ ...row, ruling: '' }])).toThrow(/no date or no ruling/);
    const group = { fill: 'x', engine: { before: 1 }, fresh: { there: 1 } };
    expect(() => small(group, [{ ...row, path: 'fresh.there' }])).toThrow(/brings a new group into the cut/);
    // Two ruled keys that fill a group between them bring it too; beside a key of before they do not.
    const two = { fill: 'x', engine: { before: 1 }, fresh: { there: 1, too: 2 } };
    expect(() => small(two, [{ ...row, path: 'fresh.there' }, { ...row, path: 'fresh.too' }])).toThrow(/brings a new group into the cut/);
    expect(small(two, [{ ...row, path: 'fresh.there' }])).toBe(true);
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
