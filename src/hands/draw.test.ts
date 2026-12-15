// The drawing of the hands (src/core/draw.ts) and the shapes the other folders meet: the same tick draws the
// same frame, the parts drawn are the rows of ./parts.json, a message is handed in as words only while it shows,
// and the swing of the machete and the lantern held up are shapes of the state. Each test here fails on a
// broken copy of what it guards.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf, type BuiltModel, type DrawThing, type Words } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import type { ToolRow } from '../walk/types.ts';
import type { WalkSources } from '../walk/sources.ts';
import { drawing, partOf } from './draw.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { bodyOf, gripPoint, kindOf, ridePoint } from './places.ts';
import { bladeShape, handShapes, handsOf, holding, lanternInHandShape, lanternShape, lightAt, swingShape, swingSpeedMps } from './shapes.ts';
import { systems } from './systems.ts';
import { ROOT, Walk, sources, ticksUntil, withLetterHeight } from './testing.ts';

const units = Object.keys(sources.config.units);
const partsOf = (sources.config as unknown as { tools: { parts: { file: string; handsUnit: string; scriptMade: string; folders: Record<string, string>; madeBy: Record<string, string[]> } } }).tools.parts;
const toolOf = (w: Walk, id: string): ToolRow => w.world.table.tools.find((t) => t.id === id) as ToolRow;
const carried = (w: Walk): ToolRow[] => w.world.table.tools.filter((t) => t.mustCarry);
const gripOf = (w: Walk, id: string): Vec3 => gripPoint(w.world, toolOf(w, id), w.hands.things[id].pose as Pose);
const grip = (w: Walk, hand: HandName, id: string): Walk => w.tick({ [hand]: { at: gripOf(w, id), closed: true } });
const away = (w: Walk, alongM = 1): Vec3 => [w.state.walker.feet[0], w.state.walker.feet[1] + buildOf(w.world).reachM * 2, w.state.walker.feet[2] - alongM];
const wordsIn = (list: readonly DrawThing[]): Words[] => list.filter((t): t is Words => t.is === 'words');
const draw = (w: Walk) => drawing.draw(w.hands, w.state.tick, w.world);

/** A walk that keeps, for every tick, the bytes of what is drawn and of the whole state. */
class Kept extends Walk {
  frames: string[] = [];
  drawn: DrawThing[][] = [];
  override tick(ask: Parameters<Walk['tick']>[0] = {}): this {
    super.tick(ask);
    const list = [...draw(this)];
    (this.drawn ??= []).push(list);
    (this.frames ??= []).push(JSON.stringify({ tick: this.state.tick, list, state: this.state }));
    return this;
  }
}

/** The walk of these tests: off the boat, both things taken, a swing, the light held up, one put away, one let down until its words show, and picked up. */
function walked(from?: WalkSources): Kept {
  const w = new Kept(from ? { sources: from } : {});
  const [first, second] = carried(w);
  w.to(first.foundIn);
  grip(w, 'main', first.id);
  grip(w, 'other', second.id);
  const n = buildOf(w.world);
  const at = w.hands.hands.main.pose.p;
  w.tick({ main: { at: [at[0], at[1], at[2] - n.swingMinSpeedMps * w.world.tickSeconds * 2] } });
  const eyes = w.state.walker.head.p;
  w.tick({ other: { at: [eyes[0], eyes[1] - n.lanternUpBelowEyesM / 2, eyes[2] - n.reachM] } });
  w.tick({ main: { at: ridePoint(w.world, first, bodyOf(w.state.walker)) as Vec3 } }).tick({ main: { closed: false } });
  w.tick({ other: { at: away(w) } }).tick({ other: { closed: false } });
  w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds) + 2);
  w.tick({ other: { at: gripOf(w, second.id), closed: true } });
  return w;
}

describe('the drawing of the hands', () => {
  it('draws the same frame at the same tick: two walks of the same inputs are the same bytes at every tick, and drawing changes nothing', () => {
    const [a, b] = [walked(), walked()];
    expect(a.frames.length).toBeGreaterThan(ticksUntil(a.world, a.world.table.numbers.dropSeconds));
    expect(b.frames.length).toBe(a.frames.length);
    for (let i = 0; i < a.frames.length; i += 1) expect(b.frames[i] === a.frames[i], `tick ${i + 1}`).toBe(true);
    // The walk is not one frame over and over: its things move.
    expect(new Set(a.frames.map((f) => f.slice(f.indexOf('"list"'), f.indexOf('"state"')))).size).toBeGreaterThan(5);
    // Drawing a state again gives the same list and leaves the state as it was.
    const before = JSON.stringify(a.state);
    const again = JSON.stringify(draw(a));
    expect(JSON.stringify(draw(a))).toBe(again);
    expect(JSON.stringify(a.state)).toBe(before);
    for (const list of a.drawn) expect(faultsOf(list, units)).toEqual([]);
  });

  it('draws the parts that ./parts.json lists and no other: the two hands, the machete, its sheath, the lantern, the two hooks it hangs on, the stone disc and the idol as built files made by script, the pick-up messages built by code, every other part a stand-in of the unit of the hands', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, partsOf.folders.hands, partsOf.file), 'utf8')) as { unit: string; parts: { id: string; state: string; method: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] };
    expect(file.unit).toBe(partsOf.handsUnit);
    expect(file.unit).toBe(HANDS);
    const w = walked();
    const standIns = new Set(w.drawn.flatMap((list) => standInsOf(list).map((s) => s.part)));
    const models = new Set(w.drawn.flat().filter((t): t is BuiltModel => t.is === 'model').map((t) => t.part));
    const drawnParts = new Set([...standIns, ...models]);
    // The row of the messages is drawn as words, by the engine; every other row is drawn by this drawing.
    const words = file.parts.filter((p) => p.id === partOf('messages'));
    expect(words.length).toBe(1);
    expect([...drawnParts].sort()).toEqual(file.parts.filter((p) => p.id !== partOf('messages')).map((p) => p.id).sort());
    // A part is drawn as a built file or as a stand-in, never as both; the hands are built, and so are the blade, its sheath and the light.
    const tools = w.world.table.tools.filter((t) => kindOf(w.world, t.id) !== 'plain').map((t) => partOf(t.id));
    expect(tools.length).toBe(2);
    const things = [...tools, partOf('sheath')];
    // The two hooks are built files too, a take of their own on the bake branch (the lead's note n2510 of Dec 4, 2026, 2:59 PM MT, point 1).
    // So is each plain thing the config names a file for (the stone disc; the idol, its first form, by the lead's
    // note n2610 of Dec 4, 2026, 6:51 PM MT, point 5); one it names none for stays a stand-in.
    const plain = w.world.table.tools.filter((t) => kindOf(w.world, t.id) === 'plain');
    const filed = plain.filter((t) => Object.hasOwn(buildOf(w.world).toolModels, t.id)).map((t) => partOf(t.id));
    expect(filed.length).toBeGreaterThan(0);
    expect(filed.length).toBeLessThanOrEqual(plain.length);
    const hooks = [partOf('beltHook'), partOf('postHook'), ...filed];
    expect([...models].sort()).toEqual([...HAND_NAMES.map((hand) => partOf(hand)), ...things, ...hooks, 'hands.stone', 'hands.stone.flooded.1'].sort());
    for (const part of models) expect(standIns.has(part), part).toBe(false);
    const whole = JSON.parse(readFileSync(resolve(ROOT, partsOf.folders.hands, 'model.json'), 'utf8')) as { branch: string; commit: string; scripts: string[]; tools: { branch: string; commit: string; more: { branch: string; commit: string } } };
    // The hands and the things are takes of their own on the one bake branch: each row names the commit of its own.
    for (const row of file.parts) {
      expect(row.madeOf.files).toContain(`${partsOf.folders.hands}/draw.ts`);
      for (const path of row.madeOf.files) expect(existsSync(resolve(ROOT, path)), path).toBe(true);
      if (models.has(row.id)) {
        // A built row names the script that made it, as the record beside the file has it (addendum 005, rule 56).
        expect(row.state).toBe('built');
        expect(row.madeOf.by).toBe(partsOf.scriptMade);
        const record = row.id === 'hands.stone' || row.id === 'hands.stone.flooded.1' ? (whole.tools as unknown as { stone: { branch: string; commit: string } }).stone : hooks.includes(row.id) ? whole.tools.more : things.includes(row.id) ? whole.tools : whole;
        expect(row.madeOf.script?.branch).toBe(record.branch);
        expect(row.madeOf.script?.commit).toBe(record.commit);
        expect(whole.scripts).toContain(row.madeOf.script?.path);
      } else if (row.id === partOf('messages')) {
        // The row of the messages is built by code, the method its section of the kit plans (addendum 005, rule 55): no script made it.
        expect(row.state).toBe('built');
        expect(partsOf.madeBy.built).toContain(row.madeOf.by);
        expect(row.madeOf.by).not.toBe(partsOf.scriptMade);
        expect(row.madeOf.script).toBeUndefined();
      } else {
        expect(row.state).toBe('stand-in');
        expect(partsOf.madeBy['stand-in']).toContain(row.madeOf.by);
      }
    }
    for (const thing of w.drawn.flat()) {
      expect(thing.unit).toBe(HANDS);
      if (thing.is === 'standin') expect(thing.standIn).toBe(true);
      if (thing.is === 'model') expect(thing.standIn).toBe(false);
    }
    // The two hands and every thing of the hands' config are among them.
    for (const name of ['main', 'other', ...Object.keys(sources.config.hands.items)]) expect(drawnParts.has(partOf(name)), name).toBe(true);
  });

  it('hands in one line of words for each message that shows, with its text and its place, and none for one that does not show', () => {
    const letterM = sources.config.walk.bodyWidthM / 10;
    const w = new Walk({ sources: withLetterHeight(letterM) });
    const check = (): number => {
      const showing = w.hands.messages.filter((m) => m.showing);
      // A line that shows no longer is handed in still while it goes (the engine lets it go softly), and no longer.
      const going = w.hands.messages.filter((m) => !m.showing && m.goesInTicks !== null && m.at !== null);
      const words = wordsIn(draw(w));
      expect(words.map((x) => x.id).sort()).toEqual([...showing, ...going].map((m) => m.id).sort());
      for (const m of [...showing, ...going]) {
        const line = words.find((x) => x.id === m.id) as Words;
        expect(line.text).toBe(m.text);
        expect(line.at).toEqual(m.at);
        expect(line.letterHeightM).toBe(m.showing ? letterM : m.letterHeightM);
        expect(line.unit).toBe(HANDS);
        // How long it has stood, and in how many ticks it is gone where it goes: the state's two counts.
        expect(line.shownTicks).toBe(m.shownTicks);
        expect(line.goesInTicks).toBe(m.goesInTicks ?? undefined);
        expect(Object.hasOwn(line, 'goesInTicks')).toBe(m.goesInTicks !== null);
      }
      expect(faultsOf(draw(w), units)).toEqual([]);
      return showing.length;
    };
    expect(check()).toBe(carried(w).length);
    const [first, second] = carried(w);
    w.to(first.foundIn);
    grip(w, 'main', first.id);
    expect(check()).toBe(1);
    grip(w, 'other', second.id);
    // Both taken: their words still have a place, and none is handed in.
    expect(w.hands.messages.filter((m) => m.at !== null).length).toBeGreaterThan(0);
    expect(check()).toBe(0);
    w.tick({ other: { at: away(w) } }).tick({ other: { closed: false } });
    expect(check()).toBe(0);
    w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds));
    expect(check()).toBe(1);
    // A config without the engine's letter height is refused by the key's name: the hands put no number of their own in its place.
    const none = { ...sources, config: { ...sources.config, engine: { ...(sources.config as unknown as { engine: Record<string, unknown> }).engine, wordsLetterHeightM: undefined } } } as unknown as typeof sources;
    expect(() => draw(new Walk({ sources: none }))).toThrow(/engine\.wordsLetterHeightM/);
  });
});

describe('the shapes the other folders meet', () => {
  it('give the swing of the machete only while its tip moves fast enough, the lantern held up only while it is up, and which hand holds what', () => {
    const w = new Walk();
    const [blade, light] = [toolOf(w, buildOf(w.world).bladeThing), toolOf(w, buildOf(w.world).lightThing)];
    const n = buildOf(w.world);
    const moving = () => systems[0].moving?.(w.hands, w.state.tick, w.world)?.shapes ?? [];
    expect(holding(handsOf(w.state))).toEqual({ main: null, other: null });
    expect(bladeShape(w.hands, w.world)).toBeNull();
    expect(lanternInHandShape(w.hands, w.world)).toBeNull();
    expect(moving()).toEqual([]);
    w.to(blade.foundIn);
    grip(w, 'main', blade.id);
    grip(w, 'other', light.id);
    expect(holding(w.hands)).toEqual({ main: blade.id, other: light.id });
    // A hand of the walk's own shapes for each hand, where the hand is.
    const hands = handShapes(w.hands, w.world);
    for (const h of ['main', 'other'] as const) expect((hands[h] as { centre: Vec3 }).centre).toEqual(w.hands.hands[h].pose.p);

    // Held still, and moved slowly: the blade is a shape, and no swing.
    w.wait(2);
    expect(swingSpeedMps(w.hands)).toBe(0);
    const step = (by: number): void => { const at = w.hands.hands.main.pose.p; w.tick({ main: { at: [at[0], at[1], at[2] - by] } }); };
    step((n.swingMinSpeedMps * w.world.tickSeconds) / 2);
    expect(swingSpeedMps(w.hands)).toBeCloseTo(n.swingMinSpeedMps / 2, 6);
    expect(bladeShape(w.hands, w.world)).not.toBeNull();
    expect(swingShape(w.hands, w.world)).toBeNull();
    expect(moving().map((s) => s.id)).not.toContain(`${HANDS}.swing`);
    // Moved fast: the swing is the blade's shape, between its two ends, and the system hands it in, neither solid nor a touch.
    step(n.swingMinSpeedMps * w.world.tickSeconds * 2);
    expect(swingSpeedMps(w.hands)).toBeCloseTo(n.swingMinSpeedMps * 2, 6);
    const swing = swingShape(w.hands, w.world) as { centre: Vec3 };
    expect(swing).toEqual(bladeShape(w.hands, w.world));
    const ends = w.hands.blade as { from: Vec3; tip: Vec3 };
    expect(swing.centre).toEqual([(ends.from[0] + ends.tip[0]) / 2, (ends.from[1] + ends.tip[1]) / 2, (ends.from[2] + ends.tip[2]) / 2]);
    expect(moving().filter((s) => s.id === `${HANDS}.swing`)).toEqual([{ id: `${HANDS}.swing`, shape: swing, solid: false, touch: false }]);

    // The lantern low: in the hand, not held up. Raised to near the eyes: held up.
    const eyes = w.state.walker.head.p;
    w.tick({ other: { at: [eyes[0], eyes[1] - n.lanternUpBelowEyesM * 2, eyes[2] - n.reachM] } });
    expect(lanternInHandShape(w.hands, w.world)).not.toBeNull();
    expect(lanternShape(w.hands, w.world)).toBeNull();
    w.tick({ other: { at: [eyes[0], eyes[1] - n.lanternUpBelowEyesM / 2, eyes[2] - n.reachM] } });
    const up = lanternShape(w.hands, w.world) as { centre: Vec3 };
    expect(up).toEqual(lanternInHandShape(w.hands, w.world));
    expect(up.centre).toEqual((w.hands.light as { at: Vec3 }).at);
    expect(moving().filter((s) => s.id === `${HANDS}.light`)).toEqual([{ id: `${HANDS}.light`, shape: up, solid: false, touch: false }]);
    // Put away where it rides, the lantern is in no hand and still lights.
    w.tick({ other: { at: ridePoint(w.world, light, bodyOf(w.state.walker)) as Vec3 } }).tick({ other: { closed: false } });
    expect(holding(w.hands)).toEqual({ main: blade.id, other: null });
    expect(lanternShape(w.hands, w.world)).toBeNull();
    expect(lightAt(w.hands, w.world)).toEqual((w.hands.things[light.id].pose as Pose).p);
  });
});
