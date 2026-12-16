// What a frame of a headset's session spares, in numbers (src/core/session-spare.ts; the lead's rulings SS-26,
// SS-27 and SS-28 of Dec 15, 2026): the four keys and their first values, when the sun's shadow map is drawn, what
// the far limit leaves out, the area a place stands in, and the file a thing is drawn from where a set of lighter
// files is named. No page and no drawing here: the emulator's case (./session-spare-emulator.test.mjs) holds what
// a frame of a session draws by the keys.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { unitBoxes } from '../../src/build/view-cameras.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { BuiltModel } from '../../src/core/draw.ts';
import { MODEL_ENDING, PUBLIC_DIR } from '../../src/core/models.ts';
import { cutForPage } from '../../src/core/page-config.ts';
import { beyondLimit, boxNameAt, HEADSET_SET, nearestM, SampleSpare, SessionSpare, shadowDueAt, spareValuesOf, type SpareAsk } from '../../src/core/session-spare.ts';
import { areaAt, areasOf } from '../../src/world/index.ts';

const ROOT = resolve(__dirname, '..', '..');
const whole = readRawConfig(ROOT) as Record<string, any>;
const config = cutForPage(whole);
const layout = JSON.parse(readFileSync(resolve(ROOT, 'world', 'layout.json'), 'utf8'));

describe('the four keys of what a session spares', () => {
  it('stand in the config beside the headset\'s keys, each with its note, and in the page\'s cut', () => {
    for (const key of ['headsetFarLimitM', 'headsetShadowEveryFrames', 'headsetMirror', 'headsetLighterModels']) {
      expect(typeof whole.engine[key], key).toBe('number');
      expect(typeof whole.engine[`${key}Note`], key).toBe('string');
      expect(whole.engine[`${key}Note`].length, key).toBeGreaterThan(100);
      expect((config.engine as unknown as Record<string, unknown>)[key], key).toBe(whole.engine[key]);
    }
  });

  it('hold the ruled set as their first values: 40 m, the map once and kept, no mirror, and no lighter files while none is baked', () => {
    expect(spareValuesOf(config.engine)).toEqual({ farLimitM: 40, shadowEveryFrames: 0, mirror: false, lighterModels: false });
  });

  it('are read whole or stop the page in words that name the key', () => {
    const keys = { headsetFarLimitM: 40, headsetShadowEveryFrames: 0, headsetMirror: 0, headsetLighterModels: 0 };
    expect(spareValuesOf({ ...keys, headsetFarLimitM: 0, headsetShadowEveryFrames: 4, headsetMirror: 1, headsetLighterModels: 1 })).toEqual({ farLimitM: 0, shadowEveryFrames: 4, mirror: true, lighterModels: true });
    for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY, '40']) expect(() => spareValuesOf({ ...keys, headsetFarLimitM: bad as number })).toThrow(/engine\.headsetFarLimitM/);
    for (const bad of [-1, 1.5, Number.NaN, '2']) expect(() => spareValuesOf({ ...keys, headsetShadowEveryFrames: bad as number })).toThrow(/engine\.headsetShadowEveryFrames/);
    for (const bad of [2, -1, 0.5, 'yes']) expect(() => spareValuesOf({ ...keys, headsetMirror: bad as number })).toThrow(/engine\.headsetMirror/);
    for (const bad of [2, -1, 0.5, 'yes']) expect(() => spareValuesOf({ ...keys, headsetLighterModels: bad as number })).toThrow(/engine\.headsetLighterModels/);
  });

  it('are read by the page once, as the page opens, and a frame of a session tells the drawer its ask once, before its draws', () => {
    const page = readFileSync(resolve(ROOT, 'src', 'capture', 'interface.ts'), 'utf8');
    expect(page.split('new SessionSpare(spareValuesOf(config.engine))').length - 1).toBe(1);
    expect(page.split('spare.frame(').length - 1).toBe(1);
    expect(page.split('grey!.spareInSession(spare.frame(').length - 1).toBe(1);
    expect(page.split('spareInSession(').length - 1).toBe(1);
    // The ask is told above the frame's draws: both draws of a frame that is drawn twice hold the one ask.
    const told = page.indexOf('grey!.spareInSession(spare.frame(');
    const draws = [...page.matchAll(/grey!\.drawInSession\(/g)].map((found) => found.index);
    expect(draws.length).toBe(2);
    expect(draws.every((at) => at > told)).toBe(true);
  });
});

describe('when the sun\'s shadow map is drawn in a session', () => {
  it('at 1 in every frame; at 2 or more in every Nth, whatever is asked anew; at 0 in the frames that ask it anew alone', () => {
    for (let frame = 0; frame < 12; frame += 1) {
      expect(shadowDueAt(1, frame, false)).toBe(true);
      expect(shadowDueAt(2, frame, false)).toBe(frame % 2 === 0);
      expect(shadowDueAt(4, frame, false)).toBe(frame % 4 === 0);
      expect(shadowDueAt(4, frame, true)).toBe(frame % 4 === 0);
      expect(shadowDueAt(0, frame, false)).toBe(false);
      expect(shadowDueAt(0, frame, true)).toBe(true);
    }
    expect(() => shadowDueAt(-1, 0, false)).toThrow(/shadow number/);
    expect(() => shadowDueAt(1.5, 0, false)).toThrow(/shadow number/);
    expect(() => shadowDueAt(1, -1, false)).toThrow(/frame's count/);
  });

  const due = (asks: readonly SpareAsk[]): boolean[] => asks.map((ask) => ask.shadowDue);

  it('a kept map is drawn in the first frame of a session, after a set-back or a start-again, and in another area: and in no other frame', () => {
    const spare = new SessionSpare({ farLimitM: 40, shadowEveryFrames: 0, mirror: false, lighterModels: false });
    // A walk made anew before any session asks nothing of a session that is entered later but its first frame.
    spare.again();
    spare.begin();
    const first = spare.frame('landing');
    expect(first).toEqual({ farLimitM: 40, shadowDue: true, shadowKept: true, anew: true, mirror: false });
    expect(due([spare.frame('landing'), spare.frame('landing'), spare.frame('landing')])).toEqual([false, false, false]);
    spare.again();
    expect(due([spare.frame('landing'), spare.frame('landing')])).toEqual([true, false]);
    expect(due([spare.frame('boardwalk'), spare.frame('boardwalk'), spare.frame(null), spare.frame(null), spare.frame('boardwalk')])).toEqual([true, false, true, false, true]);
    // A frame that is not drawn anew is no kept map asked anew: what moved stays what moved.
    const rest = spare.frame('boardwalk');
    expect([rest.shadowDue, rest.anew, rest.shadowKept]).toEqual([false, false, true]);
    // A session entered again counts from its first frame.
    spare.begin();
    expect(due([spare.frame('boardwalk'), spare.frame('boardwalk')])).toEqual([true, false]);
  });

  it('at 1 every frame draws it, at 4 every fourth of the session, and neither is a kept map nor asks the movers anew', () => {
    const every = new SessionSpare({ farLimitM: 0, shadowEveryFrames: 1, mirror: true, lighterModels: false });
    every.begin();
    const one = [every.frame('a'), every.frame('b'), every.frame('b')];
    expect(due(one)).toEqual([true, true, true]);
    expect(one.every((ask) => !ask.shadowKept && !ask.anew && ask.mirror && ask.farLimitM === 0)).toBe(true);
    const fourth = new SessionSpare({ farLimitM: 40, shadowEveryFrames: 4, mirror: false, lighterModels: false });
    fourth.begin();
    const asks: SpareAsk[] = [];
    for (let frame = 0; frame < 9; frame += 1) {
      if (frame === 2) fourth.again();
      asks.push(fourth.frame(frame < 5 ? 'a' : 'b'));
    }
    expect(due(asks)).toEqual([true, false, false, false, true, false, false, false, true]);
    expect(asks.every((ask) => !ask.shadowKept && !ask.anew)).toBe(true);
  });

  it('the page\'s function sets what is named and leaves the rest; a new shadow number draws the map in the next frame; a value no key holds changes nothing', () => {
    const spare = new SessionSpare(spareValuesOf(config.engine));
    spare.begin();
    spare.frame('a');
    expect(spare.set({ mirror: true })).toEqual({ farLimitM: 40, shadowEveryFrames: 0, mirror: true, lighterModels: false });
    // The mirror and the limit change no shadow map.
    expect(spare.frame('a')).toEqual({ farLimitM: 40, shadowDue: false, shadowKept: true, anew: false, mirror: true });
    expect(spare.set({ farLimitM: 0, mirror: 0 })).toEqual({ farLimitM: 0, shadowEveryFrames: 0, mirror: false, lighterModels: false });
    expect(spare.frame('a').shadowDue).toBe(false);
    // From every frame back to the kept map: the next frame draws it as a kept one, anew.
    spare.set({ shadowEveryFrames: 1 });
    expect(due([spare.frame('a'), spare.frame('a')])).toEqual([true, true]);
    spare.set({ shadowEveryFrames: 0 });
    const back = spare.frame('a');
    expect([back.shadowDue, back.shadowKept, back.anew]).toEqual([true, true, true]);
    expect(spare.frame('a').shadowDue).toBe(false);
    // The same number again asks nothing.
    spare.set({ shadowEveryFrames: 0 });
    expect(spare.frame('a').shadowDue).toBe(false);
    for (const bad of [{ farLimitM: -1 }, { shadowEveryFrames: 2.5 }, { mirror: 3 }]) {
      const before = spare.values;
      expect(() => spare.set(bad)).toThrow(/engine\.headset/);
      expect(spare.values).toEqual(before);
    }
  });
});

describe('what a look\'s sample is handed in a frame that spares', () => {
  // Models that stand for the drawer's: roots that are shown or hidden, a mark of the still things, and what is asked of them, written down.
  const stand = () => {
    const root = (name: string) => ({ name, visible: true });
    const far = [root('far a'), root('far b')];
    const moving = [root('animal'), root('hand')];
    const said: string[] = [];
    const models = {
      mark: 7,
      stillMark: () => models.mark,
      calm: () => { said.push('calm'); },
      movers: () => { said.push('movers'); return moving; },
      beyond: (from: readonly number[], limitM: number) => { said.push(`beyond ${from.join(' ')} at ${limitM}`); return far; },
    };
    return { far, moving, said, models };
  };
  const ask = (over: Partial<SpareAsk> = {}): SpareAsk => ({ farLimitM: 40, shadowDue: false, shadowKept: true, anew: false, mirror: false, ...over });
  const shown = (roots: readonly { visible: boolean }[]): boolean[] => roots.map((each) => each.visible);

  it('hides the models beyond the limit for the eye alone and the movers for a kept map alone, shows each again, and says what the frame spared', () => {
    const { far, moving, said, models } = stand();
    const maker = new SampleSpare<{ name: string; visible: boolean }>();
    expect(maker.said).toBeNull();
    const first = maker.of(ask({ shadowDue: true, anew: true }), models, [1, 2, 3]);
    expect(said).toEqual(['calm', 'beyond 1 2 3 at 40']);
    expect([first.shadowDue, first.mirror]).toEqual([true, false]);
    expect(maker.said).toEqual({ hidden: 0, shadowDrawn: false });
    const moversBack = first.forShadow();
    expect([shown(moving), shown(far)]).toEqual([[false, false], [true, true]]);
    moversBack();
    expect(shown(moving)).toEqual([true, true]);
    const farBack = first.forEye();
    expect([shown(moving), shown(far)]).toEqual([[true, true], [false, false]]);
    farBack();
    expect(shown(far)).toEqual([true, true]);
    expect(maker.said).toEqual({ hidden: 2, shadowDrawn: true });
    // A root that was hidden before stays hidden after, and is not counted as shown again.
    far[0].visible = false;
    const next = maker.of(ask(), models, [1, 2, 3]);
    next.forEye()();
    expect(shown(far)).toEqual([false, true]);
    // A frame begins: nothing is said of it until a sample is made.
    maker.forget();
    expect(maker.said).toBeNull();
  });

  it('draws a kept map again where the still things have changed since it was drawn, once, and finds it once for an ask so that a frame drawn twice is drawn alike', () => {
    const { said, models } = stand();
    const maker = new SampleSpare<{ name: string; visible: boolean }>();
    const first = ask({ shadowDue: true, anew: true });
    maker.of(first, models, [0, 0, 0]).forShadow()();
    // At rest: the ask says no map, the still things are as they were, and none is drawn.
    const rest = ask();
    expect(maker.of(rest, models, [0, 0, 0]).shadowDue).toBe(false);
    // A model is laid: the next ask draws the map though it asks none. Both draws of that frame say so, also once the first has drawn it.
    models.mark = 8;
    const changed = ask();
    const one = maker.of(changed, models, [0, 0, 0]);
    expect(one.shadowDue).toBe(true);
    one.forShadow()();
    expect(maker.of(changed, models, [0, 0, 0]).shadowDue).toBe(true);
    // The frame after it is at rest again.
    expect(maker.of(ask(), models, [0, 0, 0]).shadowDue).toBe(false);
    // What moved is asked to count as still only where the ask says anew, and once an ask.
    expect(said.filter((word) => word === 'calm').length).toBe(1);
  });

  it('with a map that is not kept hides no mover and draws by the ask alone; with no limit and with no models hides nothing', () => {
    const { far, moving, said, models } = stand();
    const maker = new SampleSpare<{ name: string; visible: boolean }>();
    const every = maker.of(ask({ farLimitM: 0, shadowDue: true, shadowKept: false, mirror: true }), models, [0, 0, 0]);
    expect([every.shadowDue, every.mirror]).toEqual([true, true]);
    every.forShadow()();
    every.forEye()();
    expect(said).toEqual([]);
    expect([shown(moving), shown(far)]).toEqual([[true, true], [true, true]]);
    expect(maker.said).toEqual({ hidden: 0, shadowDrawn: true });
    // The still things change: a map that is not kept is drawn by its number alone.
    models.mark = 9;
    expect(maker.of(ask({ shadowDue: false, shadowKept: false }), models, [0, 0, 0]).shadowDue).toBe(false);
    const none = maker.of(ask({ shadowDue: true, anew: true }), null, [0, 0, 0]);
    none.forShadow()();
    none.forEye()();
    expect(maker.said).toEqual({ hidden: 0, shadowDrawn: true });
  });

  it('is read by the look of the open sky, which calls back what each of the two gives it, also where a draw throws: the movers and the far models are shown again', () => {
    // Read as text. No count of a frame holds the row of the far models (seen on the emulator with the row taken
    // out, Dec 15, 2026): the drawer of the models shows every model again before a draw (src/core/models.ts,
    // dress), so a look that forgot to call back would draw the next frame alike.
    const look = readFileSync(resolve(ROOT, 'src', 'world', 'outside.ts'), 'utf8');
    expect(look).toMatch(/const moversBack = spared\?\.forShadow\(\);\n\s+try \{\n\s+this\.castShadows\(r\);\n\s+\} finally \{\n\s+moversBack\?\.\(\);\n\s+\}/);
    expect(look).toMatch(/const farBack = spared\?\.forEye\(\);[\s\S]{0,700}?try \{\n\s+this\.drawCut\(ctx\);\n\s+\} finally \{\n\s+uncut\(\);\n\s+farBack\?\.\(\);\n\s+\}/);
    expect(look.split('spared?.forShadow()').length - 1).toBe(1);
    expect(look.split('spared?.forEye()').length - 1).toBe(1);
  });

  it('is made outside the drawer of stand-ins, whose code names no shadow and no mirror', () => {
    const drawer = readFileSync(resolve(ROOT, 'src', 'core', 'standins.ts'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    // The one such word its code holds is the grade's own number of the tint (`shadowTint`), which is no drawing of a shadow.
    expect(drawer).not.toMatch(/shadow(?!Tint)|mirror/i);
    expect(drawer).toContain('this.sessionSpare.of(this.spareAsked, this.spareModels(), this.sessionHead())');
  });
});

describe('the far limit of the models', () => {
  it('measures to the nearest point of a ball and of a box, and is 0 inside either', () => {
    expect(nearestM([0, 0, 0], [0, 0, -50, 10])).toBe(40);
    expect(nearestM([0, 0, 0], [3, 4, 0, 1])).toBe(4);
    expect(nearestM([1, 1, 1], [0, 0, 0, 5])).toBe(0);
    expect(nearestM([0, 0, 0], [-1, 0, -50, 1, 3, -40])).toBe(40);
    expect(nearestM([3, 5, -20], [-1, 0, -30, 1, 3, -22])).toBeCloseTo(Math.hypot(2, 2, 2), 12);
    expect(nearestM([0, 1, -45], [-1, 0, -50, 1, 3, -40])).toBe(0);
    // A wide thing whose middle is far and whose near side is close is close: the limit goes by the near side.
    expect(nearestM([0, 0, 0], [-100, 0, -300, 100, 30, -39])).toBe(39);
  });

  it('leaves out what lies wholly further than the limit, draws what lies at it, and leaves out nothing at 0', () => {
    const box = [-1, 0, -50, 1, 3, -40] as const;
    expect(beyondLimit([0, 0, 0], box, 39.999)).toBe(true);
    expect(beyondLimit([0, 0, 0], box, 40)).toBe(false);
    expect(beyondLimit([0, 0, 0], box, 60)).toBe(false);
    expect(beyondLimit([0, 0, 0], box, 0)).toBe(false);
    expect(beyondLimit([0, 0, -3000], box, 0)).toBe(false);
    // The walker has come 1 cm nearer: the thing is drawn.
    expect(beyondLimit([0, 0, -0.01], box, 39.999)).toBe(false);
  });
});

describe('the area a place stands in', () => {
  const boxes = unitBoxes(layout);
  const areas = areasOf(layout);
  const units = Object.fromEntries((layout.areas as { id: string; unit: string }[]).map((area) => [String(area.id), area.unit]));

  it('is found among the layout\'s boxes, one a unit, as the look finds its area: the smallest box that holds the place', () => {
    expect(Object.keys(boxes).sort()).toEqual(Object.values(units).sort());
    let held = 0;
    let none = 0;
    const names = new Set<string>();
    // A grid over the whole layout and a little beyond it, at three heights.
    for (let x = -20; x <= 26; x += 1.5) {
      for (let z = -54; z <= 92; z += 1.5) {
        for (const y of [-1, 1.6, 12]) {
          const look = areaAt(areas, [x, y, z]);
          const name = boxNameAt(boxes, [x, y, z]);
          expect(name, `${x} ${y} ${z}`).toBe(look === null ? null : units[look.id]);
          if (name === null) none += 1;
          else {
            held += 1;
            names.add(name);
          }
        }
      }
    }
    expect(held).toBeGreaterThan(1000);
    expect(none).toBeGreaterThan(10);
    // Every unit that has an area is met by the grid.
    expect([...names].sort()).toEqual(Object.keys(boxes).sort());
  });

  it('is the smaller of two boxes that both hold the place, the one whose name sorts first where they are as large, and none outside every box', () => {
    const two = { wide: { min: [-10, 0, -10], max: [10, 5, 10] }, small: { min: [-1, 0, -1], max: [1, 5, 1] }, also: { min: [-1, 0, -1], max: [1, 5, 1] } };
    expect(boxNameAt(two, [0, 1, 0])).toBe('also');
    expect(boxNameAt(two, [5, 1, 0])).toBe('wide');
    expect(boxNameAt(two, [1, 5, 1])).toBe('also');
    expect(boxNameAt(two, [11, 1, 0])).toBeNull();
    expect(boxNameAt({}, [0, 0, 0])).toBeNull();
  });
});

describe('the file a thing is drawn from where a set of lighter files is named', () => {
  const file = (name: string): string => `${PUBLIC_DIR}/models/${name}${MODEL_ENDING}`;
  const pose = { p: [0, 0, 0] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] };
  const list: BuiltModel[] = [
    { is: 'model' as const, part: 'u.both', unit: 'u', standIn: false as const, file: file('both'), files: { rough: file('both-rough'), [HEADSET_SET]: file('both-headset') }, pose },
    { is: 'model' as const, part: 'u.tier', unit: 'u', standIn: false as const, file: file('tier'), files: { rough: file('tier-rough') }, pose },
    { is: 'model' as const, part: 'u.set', unit: 'u', standIn: false as const, file: file('set'), files: { [HEADSET_SET]: file('set-headset') }, pose },
    { is: 'model' as const, part: 'u.plain', unit: 'u', standIn: false as const, file: file('plain'), pose },
  ];
  const reader = () => {
    const asked: string[] = [];
    const read = (address: string) => {
      asked.push(address.slice(address.indexOf('models/') + 'models/'.length, -MODEL_ENDING.length));
      return Promise.resolve(new ArrayBuffer(0));
    };
    return { asked, read };
  };

  it('is the set\'s where the thing names one, else the tier\'s, else its own; with no set named, as before', async () => {
    const { ModelsDrawer } = await import('../../src/core/models.ts');
    expect(HEADSET_SET).toBe('headset');
    const before = reader();
    new ModelsDrawer('http://site.test/', before.read, null, () => 'rough').show(list, undefined);
    expect(before.asked).toEqual(['both-rough', 'tier-rough', 'set', 'plain']);
    const none = reader();
    new ModelsDrawer('http://site.test/', none.read, null, () => 'rough', null, () => null).show(list, undefined);
    expect(none.asked).toEqual(before.asked);
    const lighter = reader();
    new ModelsDrawer('http://site.test/', lighter.read, null, () => 'rough', null, () => HEADSET_SET).show(list, undefined);
    expect(lighter.asked).toEqual(['both-headset', 'tier-rough', 'set-headset', 'plain']);
    // A tier that no thing names a file for: the set's still goes first.
    const film = reader();
    new ModelsDrawer('http://site.test/', film.read, null, () => 'film', null, () => HEADSET_SET).show(list, undefined);
    expect(film.asked).toEqual(['both-headset', 'tier', 'set-headset', 'plain']);
  });

  it('changes as the set is named and not named: a session that is entered asks for the lighter files, one that is left for the tier\'s again', async () => {
    const { ModelsDrawer } = await import('../../src/core/models.ts');
    const { asked, read } = reader();
    let set: string | null = null;
    const drawer = new ModelsDrawer('http://site.test/', read, null, () => 'rough', null, () => set);
    drawer.show(list, undefined);
    expect(asked).toEqual(['both-rough', 'tier-rough', 'set', 'plain']);
    set = HEADSET_SET;
    drawer.show(list, undefined);
    expect(asked).toEqual(['both-rough', 'tier-rough', 'set', 'plain', 'both-headset', 'set-headset']);
    // A file is asked for once: back at the tier's, nothing more is read.
    set = null;
    drawer.show(list, undefined);
    expect(asked).toHaveLength(6);
    await drawer.settled();
  });
});
