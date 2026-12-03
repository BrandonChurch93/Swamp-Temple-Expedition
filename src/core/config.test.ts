// Config failure cases: each of the startup failures of kit/05-ARCHITECTURE.md, The config,
// and the four cases that must not fail.
import { describe, expect, it, beforeAll } from 'vitest';
import { resolve } from 'node:path';
import { ConfigError, loadConfig, holdsBrandonsWords, finalSize, type ConfigFacts } from './config.ts';
import { readConfigFacts, readRawConfig } from './config-facts.ts';

const ROOT = resolve(__dirname, '..', '..');
let baseRaw: any;
let baseFacts: ConfigFacts;

beforeAll(() => {
  baseRaw = readRawConfig(ROOT);
  baseFacts = readConfigFacts(ROOT, baseRaw);
});

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));

/** Loads a changed copy of the real config and returns the codes of what failed. */
function codes(change: (raw: any, facts: ConfigFacts) => void): string[] {
  const raw = copy(baseRaw);
  const facts = copy(baseFacts);
  change(raw, facts);
  try {
    loadConfig(raw, facts);
    return [];
  } catch (e) {
    if (!(e instanceof ConfigError)) throw e;
    expect(e.message).toContain('config/showcase.json failed its startup check');
    return e.failures.map((f) => f.code);
  }
}

describe('the config as committed', () => {
  it('loads with no failure', () => {
    const loaded = loadConfig(baseRaw, baseFacts);
    expect(loaded.config.seed).toBe(baseRaw.seed);
    expect(loaded.soundCallsAllowed).toBe(true);
  });
  it('gives the final size from film.finalResolution', () => {
    expect(finalSize(loadConfig(baseRaw, baseFacts).config)).toEqual({ width: 3840, height: 2160 });
  });
});

describe('startup fails loudly on', () => {
  it('a missing key at the top', () => {
    expect(codes((r) => { delete r.seed; })).toContain('missing-key');
  });
  it('a missing nested key', () => {
    expect(codes((r) => { delete r.clock.tickHz; })).toContain('missing-key');
  });
  it('a missing name of the browser feature a headset needs, which the page asks about', () => {
    expect(codes((r) => { delete r.host.xrCheck; })).toContain('missing-key');
  });
  it('a view that names a unit that does not exist', () => {
    expect(codes((r) => { r.views['gate.test'].unit = 'nowhere'; })).toContain('bad-reference');
  });
  it('a view beside a key that does not exist', () => {
    expect(codes((r) => { r.views['gate.test'].beside = 'S99'; })).toContain('bad-reference');
  });
  it('a unit that names a key that does not exist', () => {
    expect(codes((r) => { r.units.gate.keys.push('S99'); })).toContain('bad-reference');
  });
  it('a creature whose unit does not exist', () => {
    expect(codes((r) => { r.creatures.spider.unit = 'bat'; })).toContain('bad-reference');
  });
  it('a tool whose picture does not exist', () => {
    expect(codes((r) => { r.hands.items.machete.picture = 'T-Z'; })).toContain('bad-reference');
  });
  it('a sound id that does not exist', () => {
    expect(codes((r) => { r.danger.returnCue = 'Z99'; })).toContain('bad-reference');
    expect(codes((r) => { r.danger.causes[0].cue = 'Z99'; })).toContain('bad-reference');
  });
  it('a unit with no test view', () => {
    expect(codes((r) => { delete r.views['gate.test']; })).toContain('unit-test-view');
  });
  it('a look-sample unit with no look view', () => {
    expect(codes((r) => { delete r.views['boardwalk.look']; })).toContain('unit-look-view');
  });
  it.each(['roots', 'spider', 'escape'])("a low view whose unit has no walker's still: %s", (unit) => {
    expect(codes((r) => { delete r.views[`${unit}.walker`]; })).toContain('low-view-walker');
  });
  it('a view beside none with no look targets', () => {
    expect(codes((r) => { delete r.views['hands.test'].lookTargets; })).toContain('look-targets');
    expect(codes((r) => { r.views['hands.test'].lookTargets = []; })).toContain('look-targets');
  });
  it('a view beside none whose look target is not a picture', () => {
    expect(codes((r) => { r.views['hands.test'].lookTargets = ['T-A', 'T-Z']; })).toContain('look-targets');
  });
  it('a picture of keys that is missing', () => {
    expect(codes((r, f) => { f.files[r.keys.S02.file] = null; })).toContain('key-picture');
  });
  it('a picture of keys whose sha256 is not the one recorded', () => {
    expect(codes((r) => { r.keys.LOOK.sha256 = '0'.repeat(64); })).toContain('key-picture');
  });
  it('a world/layout.json whose sha256 is not world.layout.sha256', () => {
    expect(codes((r) => { r.world.layout.sha256 = '0'.repeat(64); })).toContain('world-layout');
  });
  it('a world/inventory.json whose sha256 is not world.inventory.sha256', () => {
    expect(codes((r, f) => { f.files[r.world.inventory.path] = '1'.repeat(64); })).toContain('world-inventory');
  });
  it('a clock.tickHz that clock.captureFps does not divide evenly', () => {
    expect(codes((r) => { r.clock.tickHz = 50; })).toContain('clock-divide');
  });
  it('a film.fps that is not clock.captureFps', () => {
    expect(codes((r) => { r.film.fps = 24; })).toContain('film-fps');
  });
  it('a formats.preview.fps that is not clock.captureFps', () => {
    expect(codes((r) => { r.formats.preview.fps = 60; })).toContain('preview-fps');
  });
  it('a cap of the window that is missing or is no cap', () => {
    expect(codes((r) => { delete r.formats.window; })).toContain('missing-key');
    expect(codes((r) => { delete r.formats.window.maxPixels; })).toContain('missing-key');
    expect(codes((r) => { r.formats.window.maxPixelRatio = 0.5; })).toContain('window-caps');
    expect(codes((r) => { r.formats.window.maxPixelRatio = '2'; })).toContain('window-caps');
    expect(codes((r) => { r.formats.window.maxPixels = 100; })).toContain('window-caps');
    expect(codes((r) => { r.formats.window.maxPixels = 1000.5; })).toContain('window-caps');
    expect(codes((r) => { r.formats.window.maxPixelRatio = 1; r.formats.window.maxPixels = 256; })).toEqual([]);
  });
  it('a film.bodySeconds over film.maxSeconds', () => {
    expect(codes((r) => { r.film.bodySeconds = r.film.maxSeconds + 1; })).toContain('film-body');
  });
  it('a film.moments that does not hold nine', () => {
    expect(codes((r) => { r.film.moments.pop(); })).toContain('film-moments');
  });
  it('a budgets.site.largestFileMb that is not repo.hostedFileMaxMb', () => {
    expect(codes((r) => { r.budgets.site.largestFileMb = r.repo.hostedFileMaxMb + 1; })).toContain('largest-file');
  });
  it('a thing in messages that hands does not name', () => {
    expect(codes((r) => { r.messages.items[0].thing = 'crowbar'; })).toContain('message-thing');
    expect(codes((r) => { r.messages.neededLater[0].thing = 'crowbar'; })).toContain('message-thing');
  });
  it('a danger.healthBar that is not false', () => {
    expect(codes((r) => { r.danger.healthBar = true; })).toContain('danger-healthBar');
  });
  it('a danger.gameOver that is not false', () => {
    expect(codes((r) => { r.danger.gameOver = true; })).toContain('danger-gameOver');
  });
  it('a quality.hours that is not a number', () => {
    expect(codes((r) => { r.quality.hours = 'thirty-six'; })).toContain('quality-hours');
  });
  it("a quality.pickedOn that does not hold Brandon's words with their date", () => {
    expect(codes((r) => { r.quality.pickedOn = 'Not picked yet. The manager recommends 36.'; })).toContain('quality-picked');
  });
  it("a hold.liftedWords that does not hold Brandon's words lifting the hold", () => {
    expect(codes((r) => { r.hold.liftedWords = 'Not lifted yet.'; })).toContain('hold-lifted');
    expect(codes((r) => { r.hold.liftedWords = ''; })).toContain('hold-lifted');
  });
  it('every failure at once, in one loud message', () => {
    const found = codes((r) => { r.danger.gameOver = true; r.film.fps = 24; delete r.views['gate.test']; });
    expect(found).toEqual(expect.arrayContaining(['danger-gameOver', 'film-fps', 'unit-test-view']));
  });
});

describe('the four cases that must not fail', () => {
  const load = (change: (raw: any, facts: ConfigFacts) => void) => {
    const raw = copy(baseRaw);
    const facts = copy(baseFacts);
    change(raw, facts);
    return loadConfig(raw, facts);
  };
  it('a missing picture of keysPending is a warning', () => {
    const out = load((r) => { r.keysPending.S15 = { file: 'references/approved/none.png', sha256: '0'.repeat(64) }; });
    expect(out.warnings.map((w) => w.code)).toContain('pending-picture');
  });
  it('a changed picture of keysPending is a warning', () => {
    const out = load((r, f) => { r.keysPending.S15 = { file: 'references/approved/x.png', sha256: '0'.repeat(64) }; f.files['references/approved/x.png'] = '1'.repeat(64); });
    expect(out.warnings.map((w) => w.code)).toContain('pending-picture');
  });
  it('an elevenlabs.cap that is not a number means no call', () => {
    const out = load((r) => { r.elevenlabs.cap = 'not set'; });
    expect(out.soundCallsAllowed).toBe(false);
    expect(out.warnings.map((w) => w.code)).toContain('sound-cap');
  });
  it('an elevenlabs.heldForNotes that is not a number means no call', () => {
    const out = load((r) => { r.elevenlabs.heldForNotes = null; });
    expect(out.soundCallsAllowed).toBe(false);
    expect(out.warnings.map((w) => w.code)).toContain('sound-held');
  });
  it('a build with no sound packs is a silent world', () => {
    const out = load((_r, f) => { f.soundPacks = false; });
    expect(out.silentWorld).toBe(true);
    expect(out.warnings.map((w) => w.code)).toContain('silent-world');
  });
});

describe("Brandon's words", () => {
  it('are told from an open slot', () => {
    expect(holdsBrandonsWords('Brandon, Dec 2, 2026, 10:50 AM MT: "Awesome, yeah."')).toBe(true);
    expect(holdsBrandonsWords('Not picked yet.')).toBe(false);
    expect(holdsBrandonsWords('The manager, Dec 2, 2026: "go"')).toBe(false);
    expect(holdsBrandonsWords(36)).toBe(false);
  });
});
