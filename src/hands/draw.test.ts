// The drawing of the hands (src/core/draw.ts) and the shapes the other folders meet: the same tick draws the
// same frame, the parts drawn are the rows of ./parts.json, a message is handed in as words only while it shows,
// and the swing of the machete and the lantern held up are shapes of the state. Each test here fails on a
// broken copy of what it guards.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf, type BuiltModel, type DrawThing, type Words } from '../core/draw.ts';
import type { BoxShape, Floor, Pose, System, Vec3 } from '../walk/contract.ts';
import type { ToolRow } from '../walk/types.ts';
import type { WalkSources } from '../walk/sources.ts';
import { drawing, partOf } from './draw.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { bodyOf, gripPoint, kindOf, ridePoint } from './places.ts';
import { bladeShape, handShapes, handsOf, holding, lanternInHandShape, lanternShape, lightAt, swingShape, swingSpeedMps } from './shapes.ts';
import { systems } from './systems.ts';
import { settle } from './slot.ts';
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

// Only the fixtures needing the camp tool supplement the test path, before the world makes its slots.
function cellFloor(from: WalkSources): { id: string; shape: BoxShape } {
  const floor = from.layout.areas.find((a) => a.unit === 'sideroom')!.solids.find((s) => s.name === 'Cell floor')!;
  return { id: floor.name, shape: { kind: 'box', centre: floor.centre as Vec3, size: floor.size as Vec3, turnYDeg: floor.turn_y_deg ?? 0 } };
}

function withFloor(floorOf: (from: WalkSources) => Floor = cellFloor): System[] {
  const ground: System = {
    name: 'test cell floor',
    ground: (from) => ({ floors: [floorOf(from)], solids: [], waters: [], places: [] }),
    make: () => ({}),
    step: (slot) => slot,
  };
  return [ground, ...systems];
}

/** The walk of these tests: off the boat, both things taken, a swing, the light held up, one put away, one let down until its words show, and picked up. */
function walked(from?: WalkSources): Kept {
  const w = new Kept({ hands: withFloor(), sources: from ?? sources });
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
    expect([...models].sort()).toEqual([...HAND_NAMES.map((hand) => partOf(hand)), ...things, ...hooks, 'hands.spanner', 'hands.stone', 'hands.stone.flooded.1'].sort());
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
        const record = row.id === 'hands.spanner' ? (whole.tools as unknown as { spanner: { branch: string; commit: string } }).spanner : row.id === 'hands.stone' || row.id === 'hands.stone.flooded.1' ? (whole.tools as unknown as { stone: { branch: string; commit: string } }).stone : hooks.includes(row.id) ? whole.tools.more : things.includes(row.id) ? whole.tools : whole;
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

describe('one loose old tool of the camp', () => {
  // Palm positions from the lead's pre-prop desktop control, Dec 17 (ticks 15137, 15176 and 15247).
  const low: Vec3 = [-6.441059005749087, -0.8921826845200138, -38.211529410770545];
  const up: Vec3 = [-6.439780285106988, -0.6778069051167651, -38.350740797017764];
  const down: Vec3 = [-6.289398736939009, -0.8921826845200138, -38.21013634141364];
  const area = sources.layout.areas.find((a) => a.unit === 'sideroom')!;
  const floor = area.solids.find((s) => s.name === 'Cell floor')!;
  const top = floor.centre[1] + floor.size![1] / 2;
  const cell = (state = 'sideroom.cell') => {
    const w = new Walk({ hands: withFloor() });
    const p: Vec3 = [-6.223752638543908, top, -37.91726940127764];
    w.state.walker.rig = { p, yawDeg: 0 };
    w.state.walker.feet = [...p];
    w.table.at = state;
    return w;
  };
  const acts = (w: Walk) => w.events.flatMap((e) => e.kind === 'table' && e.event.kind === 'free' && e.event.id.endsWith(':old tools') ? [e.event.id] : []);
  const checkDrawing = (w: Walk) => {
    const list = draw(w);
    const drawn = list.filter((s): s is BuiltModel => s.is === 'model' && s.part === partOf('spanner'));
    expect(drawn).toHaveLength(1);
    expect(standInsOf(list).some((s) => s.part === partOf('spanner'))).toBe(false);
    expect(drawn[0].standIn).toBe(false);
    expect(drawn[0].file).toBe('public/models/hands/spanner.glb');
    expect(drawn[0].file).toBe(`public/${buildOf(w.world).toolModels.spanner}`);
    expect(drawn[0].pose).toEqual(w.hands.spanner!.pose);
    // Measure the positions, not the declared accessor bounds. The model has a single untransformed node.
    const bytes = readFileSync(resolve(ROOT, drawn[0].file));
    const end = 20 + bytes.readUInt32LE(12);
    const glb = JSON.parse(bytes.toString('utf8', 20, end));
    expect(glb.nodes).toEqual([{ mesh: 0, name: 'spanner' }]);
    expect(glb.meshes).toHaveLength(1);
    expect(glb.meshes[0].primitives).toHaveLength(1);
    const positions = glb.accessors[glb.meshes[0].primitives[0].attributes.POSITION];
    expect(positions).toMatchObject({ type: 'VEC3', componentType: 5126 });
    const view = glb.bufferViews[positions.bufferView];
    const first = end + 8 + (view.byteOffset ?? 0) + (positions.byteOffset ?? 0);
    buildOf(w.world).oldToolSizeM.forEach((size, axis) => {
      const values = Array.from({ length: positions.count }, (_, i) => bytes.readFloatLE(first + i * (view.byteStride ?? 12) + axis * 4));
      expect(Math.min(...values)).toBe(Math.fround(-size / 2));
      expect(Math.max(...values)).toBe(Math.fround(size / 2));
    });
    expect(drawing.waiting(w.hands, w.state.tick, w.world).includes(partOf('spanner'))).toBe(w.hands.spanner!.hand === null);
  };

  it('takes once, carries, sets down once, takes again with the other hand and leaves it behind', () => {
    const w = cell();
    const initial = w.hands.spanner!;
    const slab = area.solids.find((s) => s.name === 'Raised slab')!;
    const edge = (s: typeof slab) => s.centre[2] - s.size![2] / 2;
    expect(initial.rest).toEqual([floor.centre[0], top + buildOf(w.world).oldToolSizeM[1] / 2, (edge(floor) + edge(slab)) / 2]);
    checkDrawing(w);
    w.tick({ other: { at: low, closed: true } });
    expect(w.hands.spanner!.hand).toBe('other');
    const first = w.hands.spanner!.pose;
    checkDrawing(w);
    w.tick({ other: { at: up }, main: { at: low, closed: true } });
    expect(w.hands.spanner!.hand).toBe('other');
    expect(w.hands.spanner!.pose.p[1] - first.p[1]).toBeCloseTo(up[1] - low[1]);
    checkDrawing(w);
    w.tick({ other: { at: down, closed: false }, main: { closed: false } }).tick();
    const dropped = w.hands.spanner!;
    expect(dropped.hand).toBeNull();
    expect(dropped.rest).toEqual([down[0], initial.rest[1], down[2]]);
    expect(dropped.pose.p).toEqual(dropped.rest);
    expect(acts(w)).toEqual(['free:pick up:old tools', 'free:drop:old tools']);
    expect(w.table.at).toBe('sideroom.cell');
    expect(w.hands.messages.some((m) => m.thing === 'old tools')).toBe(false);
    checkDrawing(w);
    w.tick({ main: { at: down, closed: true } });
    expect(w.hands.spanner!.hand).toBe('main');
    w.scene({ verb: 'walk back' });
    expect(w.table.at.startsWith('flooded.')).toBe(true);
    expect(w.hands.spanner).toEqual(dropped);
    expect(acts(w)).toHaveLength(3);
    expect(initial.hand).toBeNull();
    checkDrawing(w);
  });

  it('requires a fresh reachable grip with no wall between the hand and the tool', () => {
    const w = cell();
    const [x, y, z] = low;
    w.tick({ main: { at: [x, y + buildOf(w.world).reachM, z], closed: true } });
    w.tick({ main: { at: low } });
    expect(w.hands.spanner!.hand).toBeNull();
    w.tick({ main: { closed: false } });
    w.world.ground.solids.push({ id: 'test wall', shape: { kind: 'box', centre: [x, y, z + 0.14], size: [0.5, 2, 0.01], turnYDeg: 0 } });
    w.tick({ main: { at: low, closed: true } });
    expect(acts(w)).toEqual([]);
    expect(w.hands.spanner!.hand).toBeNull();
  });

  it('yields to a stone and to a hand occupied by a table thing', () => {
    const w = cell();
    w.hands.stones = { stones: [{ id: 'boardwalk.1', unit: 'boardwalk', is: 'lies', at: [...low] }] };
    w.table.tools.lantern = 'hand';
    w.hands.things.lantern.lastHand = 'other';
    w.tick({ main: { at: low, closed: true }, other: { at: low, closed: true } });
    expect(w.hands.stones!.stones[0].hand).toBe('main');
    expect(w.hands.hands.other.holds).toBe('lantern');
    expect(w.hands.spanner!.hand).toBeNull();
    expect(acts(w)).toEqual([]);
  });

  it('leaves the journal alone, accepts a later grip and recovers a wet release', () => {
    const w = cell();
    const initial = w.hands.spanner!;
    const journal = area.solids.find((s) => s.name === 'Journal on the raised slab')!;
    w.tick({ main: { at: journal.centre as Vec3, closed: true } });
    expect(acts(w)).toEqual([]);
    w.scene({ verb: 'read', thing: 'journal' });
    expect(w.table.at).toBe('sideroom.read');
    w.tick({ other: { at: low, closed: true } });
    expect(w.hands.spanner!.hand).toBe('other');
    w.world.ground.waters.push({ id: 'test puddle', shape: { kind: 'box', centre: [down[0], top, down[2]], size: [0.1, 0.1, 0.1], turnYDeg: 0 } });
    w.tick({ other: { at: down, closed: false } });
    expect(w.hands.spanner).toEqual(initial);
    expect(acts(w)).toEqual(['free:pick up:old tools', 'free:drop:old tools']);
  });

  it('does not invent a tool in a partial layout without its slab', () => {
    const areas = sources.layout.areas.map((a) => a === area ? { ...a, solids: a.solids.filter((s) => s.name !== 'Raised slab') } : a);
    const w = new Walk({ sources: { ...sources, layout: { ...sources.layout, areas } } });
    expect(w.hands.spanner).toBeUndefined();
    expect(standInsOf(draw(w)).some((s) => s.part === partOf('spanner'))).toBe(false);
    expect(draw(w).some((s) => s.is === 'model' && s.part === partOf('spanner'))).toBe(false);
  });
});

import { walkSeam } from '../capture/walked.ts';
import { Stream } from '../core/random.ts';
import { drawing as roomDrawing } from '../scenes/sideroom/draw.ts';
import { greyOf } from '../scenes/sideroom/made.ts';
import { system as room } from '../scenes/sideroom/system.ts';
import { turnedBy } from '../walk/geometry.ts';
import { stepState } from '../walk/state.ts';
import { allActs } from '../walk/table.ts';
import { handInputs, inRig } from './testing.ts';

describe('the open journal in the side room', () => {
  // Desktop sample supplied Dec 17, with the other palm at the edge of the page.
  const edge: Vec3 = [-5.672113101957652, -0.8093788179992703, -36.77244751603067];
  const feet: Vec3 = [-5.0763128873546925, -0.8450000000000001, -36.98698409769537];
  const away: Vec3 = [feet[0], feet[1] + 1, feet[2]];
  const id = 'sideroom.journal-on-the-raised-slab';
  const books = (list: readonly DrawThing[]) => list.filter((t) => t.is !== 'words' && t.part === id);
  const closes = (w: Walk) => w.events.filter((e) => e.kind === 'table' && e.event.kind === 'free' && e.event.id === 'free:close:journal');
  const reads = (w: Walk) => w.events.filter((e) => e.kind === 'table' && e.event.kind === 'moved' && e.event.to.startsWith('sideroom.read'));
  // This point is under the low passage roof. Give every tick the desktop's lowered head.
  class Crouched extends Walk {
    override tick(ask: Parameters<Walk['tick']>[0] = {}): this {
      const input = handInputs(this.world, this.state, ask);
      input.head.p[1] = 0.6;
      const result = stepState(this.world, this.state, input);
      this.state = result.state;
      this.events.push(...result.events);
      return this;
    }
  }
  const cell = (at = 'sideroom.cell') => {
    const w = new Crouched({ hands: [room, ...systems] });
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = at;
    w.table.tools[buildOf(w.world).lightThing] = 'rides';
    return w;
  };

  it('uses the free palm at the slab, closes on owner release only and re-grips without another read', () => {
    const w = cell();
    w.table.tools[buildOf(w.world).bladeThing] = 'hand';
    w.tick({ main: { at: edge }, other: { at: edge } });
    expect(w.hands.hands.main.holds).not.toBeNull();
    w.tick({ main: { at: edge, closed: true }, other: { at: edge, closed: true } });
    expect(w.table.at).toBe('sideroom.read');
    expect(w.hands.journal?.hand).toBe('other');
    expect(w.hands.hands.other.holds).toBeNull();
    expect(w.hands.messages.some((m) => m.thing === 'journal')).toBe(false);
    w.tick({ main: { closed: false }, other: { at: away } });
    expect(closes(w)).toHaveLength(0);
    expect(w.hands.journal?.hand).toBe('other');
    w.tick({ other: { closed: false } }).tick();
    expect(w.hands.journal).toBeUndefined();
    expect(closes(w)).toHaveLength(1);
    w.tick({ other: { at: edge, closed: true } });
    expect(w.hands.journal?.hand).toBe('other');
    w.tick({ other: { closed: false } }).tick();
    expect(closes(w)).toHaveLength(2);
    expect(reads(w)).toHaveLength(1);
    expect(w.events.some((e) => e.kind === 'refused')).toBe(false);
  });

  it('refuses stale contact, a held grip dragged onto the book and occupied palms', () => {
    const w = cell();
    w.tick({ main: { at: edge } }).tick({ main: { at: away, closed: true } }).tick({ main: { at: edge } });
    expect(w.table.at).toBe('sideroom.cell');
    w.tick({ main: { at: away, closed: false } });
    w.hands.stones = { stones: [{ id: 'boardwalk.1', unit: 'boardwalk', is: 'held', at: [...edge], hand: 'main', trail: [] }] };
    w.hands.spanner = { hand: 'other', rest: [...away], pose: inRig(w.state, edge) };
    w.tick({ main: { at: edge, closed: true }, other: { at: edge, closed: true } });
    expect(w.hands.journal).toBeUndefined();
    expect(reads(w)).toHaveLength(0);
    expect(w.table.at).toBe('sideroom.cell');
  });

  it('reserves one palm on a tie, not a stone or second journal on that palm', () => {
    const w = cell();
    w.hands.stones = { stones: [{ id: 'boardwalk.1', unit: 'boardwalk', is: 'lies', at: [...edge] }] };
    w.tick({ main: { at: edge, closed: true }, other: { at: edge, closed: true } });
    expect(w.hands.journal?.hand).toBe('main');
    expect(w.hands.stones!.stones[0].hand).not.toBe('main');
    expect(reads(w)).toHaveLength(1);
  });

  it('resets the grip at a set-back and leaves a hands-only world alone', () => {
    const w = cell().tick({ other: { at: edge, closed: true } });
    expect(w.hands.journal?.hand).toBe('other');
    const { seed, tick, walker } = w.state;
    const reset = systems.find((s) => s.name === HANDS)!.putBack!(w.hands, {
      world: w.world, before: w.state, seed, tick, walker,
      row: w.world.table.areas.flatMap((a) => a.setBacks)[0], stream: () => new Stream(seed, 'reset'),
    });
    expect(reset).not.toHaveProperty('journal');
    const partial = new Walk();
    partial.table.at = 'sideroom.read';
    partial.tick({ main: { at: edge, closed: true } });
    expect(partial.hands.journal).toBeUndefined();
  });

  it('preserves every way back, including without reading, and silently leaves a held journal', () => {
    const ways = allActs(cell().world.table).filter((a) => a.verb === 'turn aside' && a.to.startsWith('sideroom.cell'));
    expect(ways).toHaveLength(5);
    for (const way of ways) {
      const w = cell(way.to);
      expect(cell(way.to).scene({ verb: 'walk back' }).table.at).toBe(way.from);
      w.tick({ other: { at: edge, closed: true } });
      expect(w.hands.journal?.hand).toBe('other');
      w.scene({ verb: 'walk back' });
      expect(w.table.at).toBe(way.from);
      expect(w.hands.journal).toBeUndefined();
      expect(closes(w)).toHaveLength(0);
    }
  });

  it('moves one existing part with tick and tracked poses, omits it with the hands and restores it exactly', () => {
    const w = cell();
    w.tick({ other: { at: edge } });
    const roomOnly = () => roomDrawing.draw(w.state.slots.sideroom as Parameters<typeof roomDrawing.draw>[0], w.state.tick, w.world);
    const options = { roundSides: 24, handsSlots: [HANDS] };
    const seam = walkSeam(w.world, [roomDrawing, drawing], options);
    const original = books(roomOnly());
    expect(original).toHaveLength(1);
    expect(books(seam.picture(w.state, { hands: true }).things)).toEqual(original);
    w.tick({ other: { closed: true } });
    const grip = w.hands.journal!;
    const centre = (list: readonly DrawThing[]) => {
      const found = books(list);
      expect(found).toHaveLength(1);
      const book = found[0] as BuiltModel;
      expect(book.is).toBe('model');
      const delta = turnedBy(grip.centre, book.pose.q);
      return book.pose.p.map((v, i) => v + delta[i]);
    };
    const lifted = centre(seam.picture(w.state).things);
    expect(lifted[1]).toBeGreaterThanOrEqual(grip.centre[1]);
    w.tick({ other: { at: away } });
    const held = centre(seam.picture(w.state).things);
    held.forEach((v, i) => expect(v - lifted[i]).toBeCloseTo(away[i] - edge[i]));
    const tracked = { other: inRig(w.state, away, 90) };
    const before = JSON.stringify(w.state);
    const rotated = centre(seam.picture(w.state, { tracked }).things);
    const turn = turnedBy(grip.offset, tracked.other.q);
    rotated.forEach((v, i) => expect(v).toBeCloseTo(away[i] + turn[i]));
    const grey = walkSeam(w.world, [{ slot: room.name, draw: () => greyOf(w.world.sources, roomOnly()) }, drawing], options);
    const box = standInsOf(grey.picture(w.state, { tracked }).things).find((t) => t.part === id)!;
    box.pose.p.forEach((v, i) => expect(v).toBeCloseTo(rotated[i]));
    const omitted = seam.picture(w.state, { hands: true });
    expect(books(omitted.things)).toEqual([]);
    expect(omitted.handsLeftOut?.parts).toContain(id);
    expect(JSON.stringify(w.state)).toBe(before);
    expect(books(roomOnly())).toEqual(original);
    w.tick({ other: { closed: false } });
    expect(books(seam.picture(w.state).things)).toEqual(original);
  });
});

import { turnOf } from '../capture/hand-rest.ts';
import { journalInHand } from '../scenes/sideroom/draw.ts';
import { quatTimes } from '../walk/geometry.ts';
import { heldUpSlot } from './held-up.ts';
import { curlOf, skinPose } from './rig.ts';
import { spannerHeld } from './spanner.ts';
import { standingSlot } from './standing.ts';
import { trackedSlot } from './tracked.ts';

describe('support under the open leather cover', () => {
  const edge: Vec3 = [-5.672113101957652, -0.8093788179992703, -36.77244751603067];
  const feet: Vec3 = [-5.0763128873546925, -0.8450000000000001, -36.98698409769537];
  const start = () => {
    const w = new Walk({ hands: [room, ...systems] });
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = 'sideroom.cell';
    w.table.tools[buildOf(w.world).lightThing] = 'rides';
    return w;
  };
  function step(w: Walk, h: HandName, yaw: number, closed: boolean, at = edge) {
    const input = handInputs(w.world, w.state, { [h]: { at, closed } });
    input.head.p[1] = 0.6;
    input.head.q = turnOf(yaw, -27);
    input.hands[h].q = turnOf(-15, 12);
    w.state = stepState(w.world, w.state, input).state;
  }
  function near(a: Vec3, b: Vec3) {
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 8));
  }
  const sum = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const diff = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const model = (w: Walk) => roomDrawing.draw(w.state.slots.sideroom as Parameters<typeof roomDrawing.draw>[0], w.state.tick, w.world)
    .find((item): item is BuiltModel => item.is === 'model' && item.part === 'sideroom.journal-on-the-raised-slab')!;

  it('sets yaw only at grip, switches sides on re-grip and carries hand and cover through arbitrary tracking', () => {
    const w = start();
    for (const h of HAND_NAMES) {
      const yaw = h === 'main' ? 63 : -48;
      step(w, h, yaw, true);
      const grip = w.hands.journal!;
      expect(grip.hand).toBe(h);
      const first = turnOf(yaw, 40);
      near(grip.offset, turnedBy([h === 'main' ? -0.15 : 0.15, 0.048, -0.22], first));
      step(w, h, yaw + 80, true);
      expect(w.hands.journal).toEqual(grip);
      const change: Pose['q'] = [0.5, -0.5, 0.5, 0.5];
      const live: Pose = { p: [0, 1, -0.5], q: quatTimes(change, turnOf(-15, 12)) };
      const tracked = trackedSlot(w.world, w.hands, { [h]: live }, w.state.walker);
      for (const slot of [w.hands, tracked]) {
        const frame = slot === tracked ? quatTimes(change, first) : first;
        const book = (journalInHand(model(w), slot) as BuiltModel).pose;
        const centre = sum(book.p, turnedBy(grip.centre, book.q));
        const inFile = (v: Vec3) => turnedBy(turnedBy(v, turnOf(82, 0)), book.q);
        near(inFile([1, 0, 0]), turnedBy([1, 0, 0], frame));
        near(inFile([0, 0, -1]), turnedBy([0, 0, -1], frame));
        const hand = skinPose(w.world, slot, h);
        expect(curlOf(w.world, slot, h)).toBe(0);
        near(turnedBy([0, -1, 0], hand.q), inFile([0, 1, 0]));
        near(turnedBy([0, 0, -1], hand.q), inFile([0, 0, -1]));
        // The open hand reaches 28 mm inside the leather, its supporting face within 2 mm of the underside.
        const tip = sum(hand.p, turnedBy([0, -0.025, -0.18], hand.q));
        near(diff(tip, centre), inFile([h === 'main' ? 0.15 : -0.15, -0.023, 0.13]));
      }
      step(w, h, yaw, false);
      expect(w.hands.journal).toBeUndefined();
    }
  });

  it('keeps even a low grip clear of the slab without moving the input hand', () => {
    const w = start();
    const low: Vec3 = [edge[0], -0.92, edge[2]];
    step(w, 'other', 25, true, low);
    const grip = w.hands.journal!;
    const palm = w.hands.hands.other.pose;
    near(palm.p, low);
    expect(grip.support[1]).toBeGreaterThan(0);
    const bottom = sum(sum(palm.p, grip.offset), turnedBy([0, -0.025, 0.158], grip.tilt));
    expect(bottom[1]).toBeCloseTo(grip.centre[1] - 0.025, 8);
  });

  it('preserves both optional props on each direct slot call, moving only a held spanner', () => {
    const w = start();
    step(w, 'other', 25, true);
    const slot = w.hands;
    expect(slot.journal?.hand).toBe('other');
    const rest: Vec3 = [...edge];
    const tracked = { main: inRig(w.state, edge, 60), other: inRig(w.state, feet, -90) };
    for (const held of [true, false]) {
      slot.spanner = held ? spannerHeld(w.world, rest, 'main', slot.hands.main.pose) : { hand: null, rest, pose: { p: rest, q: [0, 0, 0, 1] } };
      const before = JSON.stringify(w.state);
      for (const view of [heldUpSlot(w.world, slot), standingSlot(w.world, slot, { x: feet[0], z: feet[2] })!, trackedSlot(w.world, slot, tracked, w.state.walker)]) {
        expect(view.journal).toEqual(slot.journal);
        expect(view.spanner).toEqual(held ? spannerHeld(w.world, rest, 'main', view.hands.main.pose) : slot.spanner);
      }
      expect(JSON.stringify(w.state)).toBe(before);
    }
  });
});

describe('the camp tool is made only on the cell floor', () => {
  const direct = (w: Walk) => settle(w.world, null, w.state.walker, w.table, true);
  const { id, shape } = cellFloor(sources);
  const [x, y, z] = shape.centre;
  const [length, height, depth] = shape.size;

  it('lays it at make and direct settle with either the exact floor or the full room', () => {
    for (const hands of [withFloor(), [room, ...systems]]) {
      const w = new Walk({ hands });
      expect(w.hands.spanner?.hand).toBeNull();
      expect(direct(w).spanner).toEqual(w.hands.spanner);
    }
  });

  it('omits the field at make and direct settle on a path alone or with a substitute surface', () => {
    const cases: Record<string, Floor | undefined> = {
      missing: undefined,
      path: { id: 'nearby path', shape: { ...shape, size: [length, height, depth / 3] } },
      misnamed: { id: 'another room', shape },
      round: { id, shape: { kind: 'round', centre: shape.centre, radiusM: length, heightM: height } },
      malformed: { id, shape: { ...shape, size: [length, height, Number.NaN] } },
      small: { id, shape: { ...shape, size: [length / 2, height, depth] } },
      elsewhere: { id, shape: { ...shape, centre: [x + 0.1, y, z] } },
      top: { id, shape: { ...shape, centre: [x, y + 0.1, z] } },
      turned: { id, shape: { ...shape, turnYDeg: 90 } },
    };
    for (const [label, floor] of Object.entries(cases)) {
      const w = new Walk({ hands: floor ? withFloor(() => floor) : systems });
      expect(w.hands, label).not.toHaveProperty('spanner');
      expect(direct(w), label).not.toHaveProperty('spanner');
    }
  });

  it('rejects even the matching floor if the rest would project beyond its edge', () => {
    const areas = sources.layout.areas.map((area) => area.unit !== 'sideroom' ? area : {
      ...area, solids: area.solids.map((s) => s.name !== 'Raised slab' ? s : {
        // The strip midpoint is 10 mm inside the edge, less than half the tool's width.
        ...s, centre: [s.centre[0], s.centre[1], z + depth * 1.5 - 0.02 + s.size![2] / 2],
      }),
    });
    const w = new Walk({ hands: withFloor(), sources: { ...sources, layout: { ...sources.layout, areas } } });
    expect(w.hands).not.toHaveProperty('spanner');
    expect(direct(w)).not.toHaveProperty('spanner');
  });
});

import { bonesAt, bonesOf, sideOfHand } from './rig.ts';

describe('the four supporting fingers under the journal', () => {
  const bases = ['index_1', 'middle_1', 'ring_1', 'little_1'];
  const tuned = (w: Walk, degrees: number) => {
    const config = structuredClone(w.world.sources.config);
    (config.hands as unknown as { build: ReturnType<typeof buildOf> }).build.journal.supportTurnDeg = degrees;
    return { ...w.world, sources: { ...w.world.sources, config } };
  };

  for (const hand of HAND_NAMES) it(`turns only the four bases about parent X on ${hand} until release`, () => {
    const w = new Walk({ hands: [room, ...systems] });
    const feet: Vec3 = [-5.0763128873546925, -0.8450000000000001, -36.98698409769537];
    const edge: Vec3 = [-5.672113101957652, -0.8093788179992703, -36.77244751603067];
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = 'sideroom.cell';
    w.table.tools[buildOf(w.world).lightThing] = 'rides';
    const gripAtEdge = (closed: boolean) => {
      const input = handInputs(w.world, w.state, { [hand]: { at: edge, closed } });
      input.head.p[1] = 0.6;
      w.state = stepState(w.world, w.state, input).state;
    };
    gripAtEdge(true);
    expect(w.hands.journal?.hand).toBe(hand);
    const far = hand === 'main' ? 'other' : 'main';
    const open = bonesOf(sideOfHand(hand), 0);
    const held = bonesAt(w.world, w.hands, hand);
    const without = { ...w.hands };
    delete without.journal;
    expect(bonesAt(w.world, w.hands, far)).toEqual(bonesAt(w.world, without, far));
    const changed = tuned(w, 16);
    for (const [world, degrees] of [[w.world, 9], [changed, 16]] as const) {
      expect(buildOf(world).journal.supportTurnDeg).toBe(degrees);
      const bones = bonesAt(world, w.hands, hand);
      expect(curlOf(world, w.hands, hand)).toBe(0);
      expect(skinPose(world, w.hands, hand)).toEqual(skinPose(w.world, w.hands, hand));
      expect(bonesAt(world, w.hands, far)).toEqual(bonesAt(w.world, w.hands, far));
      for (const name of bases) {
        const expected = quatTimes(turnOf(0, degrees), open[name].q);
        const norm = Math.hypot(...expected);
        bones[name].q.forEach((v, i) => expect(v).toBeCloseTo(expected[i] / norm, 10));
      }
      for (const name of Object.keys(bones)) {
        if (!bases.includes(name)) expect(bones[name]).toEqual(held[name]);
        if (/^thumb_|^(index|middle|ring|little)_[23]$/.test(name)) expect(bones[name]).toEqual(open[name]);
      }
    }
    gripAtEdge(false);
    expect(w.hands.journal).toBeUndefined();
    const released = bonesAt(w.world, w.hands, hand);
    expect(bonesAt(changed, w.hands, hand)).toEqual(released);
    for (const name of bases) expect(released[name]).toEqual(open[name]);
  });

  it('rejects a non-finite support turn', () => {
    expect(() => buildOf(tuned(new Walk(), Number.NaN))).toThrow(/journal/);
  });
});

describe('the page belongs to this hold alone', () => {
  for (const hand of HAND_NAMES) it(`samples the same book forwards and backwards on ${hand}, even after a prior reading`, () => {
    const w = new Walk({ hands: [room, ...systems] });
    const feet: Vec3 = [-5.0763128873546925, -0.8450000000000001, -36.98698409769537];
    const edge: Vec3 = [-5.672113101957652, -0.8093788179992703, -36.77244751603067];
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = 'sideroom.cell';
    w.table.tools[buildOf(w.world).lightThing] = 'rides';
    const step = (closed: boolean) => {
      const input = handInputs(w.world, w.state, { [hand]: { at: edge, closed } });
      input.head.p[1] = 0.6;
      w.state = stepState(w.world, w.state, input).state;
    };
    const seam = walkSeam(w.world, [roomDrawing, drawing], { roundSides: 24, handsSlots: [HANDS] });
    const sample = (tick: number) => {
      const list = seam.picture({ ...w.state, tick }).things.filter((v): v is BuiltModel => v.is === 'model' && v.part === 'sideroom.journal-on-the-raised-slab');
      expect(list).toHaveLength(1);
      return list[0];
    };
    step(false);
    const idle = sample(w.state.tick);
    expect(idle).not.toHaveProperty('folio');
    const { readSeconds, turnSeconds } = buildOf(w.world).journal;
    for (let hold = 0; hold < 2; hold++) {
      step(true);
      const first = w.state.tick, grip = w.hands.journal!;
      expect(grip.startTick).toBe(first);
      expect(grip.hand).toBe(hand);
      const at = (share: number) => first + Math.round((readSeconds + turnSeconds * share) / w.world.tickSeconds);
      const start = sample(first), end = sample(at(2));
      expect(start.folio?.turn01).toBe(0);
      expect(end.folio?.turn01).toBe(1);
      expect(sample(at(100))).toEqual(end);
      expect(sample(at(0.5)).folio?.turn01).toBeCloseTo(0.5, 1);
      expect(sample(at(0.25)).folio?.turn01).toBeLessThan(0.25);
      expect(sample(first)).toEqual(start);
      expect(start.pose).toEqual(end.pose);
      expect(start.standIn).toBe(idle.standIn);
      expect(start.file).toBe(idle.file);
      step(true);
      expect(w.hands.journal).toEqual(grip);
      step(false);
      expect(w.hands.journal).toBeUndefined();
      expect(sample(w.state.tick)).toEqual(idle);
      step(false);
    }
  });

  it('rejects bad timing, bends or ink before a hand can take the book', () => {
    const w = new Walk();
    for (const bad of [{ readSeconds: -1 }, { turnSeconds: 0 }, { turnSeconds: NaN }, { bowRad: 1 }, { inkColour: [0, 0] },
      { inkColour: [1, 0, -1] }, { doorScale: 1 }, { leafGapM: 0 }, { inkLiftM: 1 }]) {
      const config = structuredClone(w.world.sources.config);
      Object.assign((config.hands as unknown as { build: ReturnType<typeof buildOf> }).build.journal, bad);
      expect(() => buildOf({ sources: { ...w.world.sources, config } })).toThrow(/journal/);
    }
  });
});

describe('the wrist and fingers on the camp spanner', () => {
  for (const hand of HAND_NAMES) it(`fits only the ${hand} skin to the turning iron until release`, () => {
    const w = new Walk();
    const slot = structuredClone(w.hands);
    delete slot.spanner;
    const sample = (h: HandName) => ({
      pose: skinPose(w.world, slot, h), curl: curlOf(w.world, slot, h), bones: bonesAt(w.world, slot, h),
    });
    const far = hand === 'main' ? 'other' : 'main';
    const free = sample(hand), off = sample(far);
    const n = buildOf(w.world);
    const wrist = n.spannerGrip[hand];
    expect(Math.sign(wrist.p[0])).toBe(hand === 'main' ? 1 : -1);
    const fingers = bonesOf(sideOfHand(hand), 0.74, false, n.fingerPartDeg);
    const poses: Pose[] = [
      { p: [-0.33, 1.28, -0.41], q: turnOf(37, -26) },
      { p: [0.19, 0.95, -0.26], q: turnOf(-71, 18) },
    ];
    for (const pose of poses) {
      slot.spanner = { hand, rest: [-1, 0, 2], pose };
      const before = structuredClone(slot);
      const held = sample(hand);
      const [x, y, z, s] = pose.q;
      const offset: Vec3 = [held.pose.p[0] - pose.p[0], held.pose.p[1] - pose.p[1], held.pose.p[2] - pose.p[2]];
      turnedBy(offset, [-x, -y, -z, s]).forEach((v, i) => expect(v).toBeCloseTo(wrist.p[i], 12));
      quatTimes([-x, -y, -z, s], held.pose.q).forEach((v, i) => expect(v).toBeCloseTo(wrist.q[i], 12));
      expect(held.curl).toBe(0.74);
      for (const name of Object.keys(fingers)) {
        if (/^(thumb|index|middle|ring|little)_/.test(name)) expect(held.bones[name]).toEqual(fingers[name]);
      }
      expect(sample(far)).toEqual(off);
      expect(sample(hand)).toEqual(held);
      expect(slot).toEqual(before);
      slot.spanner.hand = null;
      expect(sample(hand)).toEqual(free);
      expect(sample(far)).toEqual(off);
    }
  });

  it('rejects invalid curl, positions and non-unit wrist turns', () => {
    const w = new Walk();
    for (const bad of [{ curl01: 1.01 }, { curl01: -0.01 }, { other: { p: [0, NaN, 0], q: [0, 0, 0, 1] } },
      { main: { p: [0, 0, 0], q: [0, 0, 1, 1] } }]) {
      const config = structuredClone(w.world.sources.config);
      Object.assign((config.hands as unknown as { build: ReturnType<typeof buildOf> }).build.spannerGrip, bad);
      expect(() => buildOf({ sources: { ...w.world.sources, config } })).toThrow(/spannerGrip/);
    }
  });
});

import { drawEach } from '../capture/world.ts';
import { folioAt, tuckJournal } from './slot.ts';

describe('the extended journal through the side passage', () => {
  const first: Pose = {
    p: [-5.672113101957652, -0.8093788179992703, -36.77244751603067],
    q: [-0.14768939841159862, 0.688471023996671, 0.14633903367017168, 0.6948239906179663],
  };
  const jamb: Pose = { p: [-5.074244378929122, 0.15, -36.3007656767295], q: [0, 0.9869594859181139, 0, 0.16096885772177255] };
  const passage: Pose = { p: [-4.087415495335323, 0.15, -36.49292634887605], q: [0, 0.8988945314416485, 0, -0.438165061756753] };
  const take = (hand: HandName) => {
    const w = new Walk({ hands: [room, ...systems] });
    const feet: Vec3 = [-5.0763128873546925, -0.8450000000000001, -36.98698409769537];
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = 'sideroom.cell';
    w.table.tools[buildOf(w.world).lightThing] = 'rides';
    const input = handInputs(w.world, w.state, { [hand]: { at: first.p, closed: true } });
    input.head.p[1] = 0.6;
    input.head.q = [...first.q];
    input.hands[hand].q = [...first.q];
    w.state = stepState(w.world, w.state, input).state;
    expect(w.hands.journal?.hand).toBe(hand);
    return w;
  };
  for (const hand of HAND_NAMES) it(`moves the ${hand} skin and its book together, clear of stone, without moving the walk`, () => {
    const w = take(hand), n = buildOf(w.world).journal;
    const far = hand === 'main' ? 'other' : 'main';
    const id = 'sideroom.journal-on-the-raised-slab';
    const walls = sources.layout.areas.find((a) => a.unit === 'sideroom')!.solids
      .filter((s) => /^(Jamb,|Side passage wall,|Side passage roof$)/.test(s.name));
    expect(walls).toHaveLength(5);
    const poses: Pose[] = hand === 'other' ? [jamb, passage] : [{ p: [-4.1, 0.48, -37.18], q: first.q }];
    for (const pose of poses) for (const share of [1, 0.5]) {
      const slot = structuredClone(w.hands);
      slot.hands[hand].pose = structuredClone(pose);
      const before = structuredClone(slot), grip = slot.journal!;
      const tick = grip.startTick + Math.ceil((n.readSeconds + share * n.turnSeconds) / w.world.tickSeconds);
      const leaf = folioAt(grip, tick, w.world);
      const view = tuckJournal(w.world, slot, leaf.turn01);
      expect(view).not.toBe(slot);
      expect(view.hands[far]).toBe(slot.hands[far]);
      expect(view.journal).toBe(grip);
      expect(view.hands[hand].pose.q).toEqual(pose.q);
      expect(view.hands[hand].pose.p[0]).toBe(pose.p[0]);
      if (hand === 'main') expect(view.hands[hand].pose.p[1]).toBeLessThan(pose.p[1]);
      if (hand === 'other') expect(view.hands[hand].pose.p[2]).toBeLessThan(pose.p[2]);
      const sample = () => drawEach([roomDrawing, drawing], { ...w.state.slots, hands: slot }, tick, w.world);
      const drawn = sample();
      expect(sample()).toEqual(drawn);
      expect(drawn[0].list.some((t) => t.is !== 'words' && t.part === id)).toBe(false);
      const models = drawn[1].list.filter((t): t is BuiltModel => t.is === 'model');
      const book = models.find((t) => t.part === id)!;
      expect(book.folio).toEqual(leaf);
      expect(models.find((t) => t.part === partOf(hand))!.pose).toEqual(skinPose(w.world, view, hand));
      expect(models.find((t) => t.part === partOf(far))!.pose).toEqual(skinPose(w.world, slot, far));
      const centre = turnedBy(grip.centre, book.pose.q).map((v, i) => book.pose.p[i] + v);
      const offset = turnedBy(grip.offset, quatTimes(pose.q, grip.back));
      centre.forEach((v, i) => expect(v - view.hands[hand].pose.p[i]).toBeCloseTo(offset[i], 10));

      // Reconstruct the corners from the transferred model, not from the corrected palm.
      const spread = quatTimes(book.pose.q, turnOf(n.yawDeg, 0));
      const top = 0.073 + n.leafGapM + n.inkLiftM + (share === 1 ? 0 : n.widthM / 2);
      for (const x of [-n.widthM / 2, n.widthM / 2]) for (const y of [-n.belowM, top]) for (const z of [-n.depthM / 2, n.depthM / 2]) {
        const at = turnedBy([x, y, z], spread).map((v, i) => centre[i] + v);
        for (const wall of walls) {
          const outside = at.map((v, i) => Math.abs(v - wall.centre[i]) - wall.size![i] / 2);
          expect(Math.max(...outside)).toBeGreaterThanOrEqual(n.leafGapM - 1e-9);
        }
      }
      expect(slot).toEqual(before);
    }
  });

  it('leaves reading and close manipulation alone, then ramps to the full carry over one radius', () => {
    const w = take('other'), slot = structuredClone(w.hands);
    expect(tuckJournal(w.world, slot, 0)).toBe(slot);
    slot.hands.other.pose = structuredClone(jamb);
    const width = w.world.sources.config.walk.bodyWidthM;
    const at = (distance: number) => {
      slot.body.feet = [jamb.p[0] - distance, slot.body.feet[1], jamb.p[2]];
      return tuckJournal(w.world, slot, 1);
    };
    expect(at(0)).toBe(slot);
    expect(at(width / 4)).toBe(slot);
    const full = at(width * 2).hands.other.pose.p;
    expect(full[2]).toBeLessThan(jamb.p[2]);
    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      const p = at(width * (1 + share) / 2).hands.other.pose.p;
      p.forEach((v, i) => expect(v).toBeCloseTo(jamb.p[i] + share * (full[i] - jamb.p[i]), 10));
    }
    delete slot.journal;
    expect(tuckJournal(w.world, slot, 1)).toBe(slot);
  });
});

import { armEnd, handModel } from './rig.ts';
import journalSkin from './skin.json';

describe('bracing the journal arm', () => {
  // Read the far cap back through the displayed joints, including the elbow.
  function drawnCap(model: BuiltModel, hand: HandName): Vec3 {
    const arm = journalSkin.hands[sideOfHand(hand)].arm;
    const rest: Record<string, number[]> = arm.rest;
    const rotation = (chain: string[]) => {
      const product = (at: (name: string) => Pose['q']) =>
        chain.reduce<Pose['q']>((q, name) => quatTimes(q, at(name)), [0, 0, 0, 1]);
      const [x, y, z, w] = product((name) => rest[name] as Pose['q']);
      return quatTimes(product((name) => model.bones![name].q), [-x, -y, -z, w]);
    };
    const fore = turnedBy(arm.elbow as Vec3, rotation(arm.bones));
    const last = arm.end[arm.end.length - 1];
    const upper = turnedBy(last.map((v, i) => v - arm.elbow[i]) as Vec3, rotation([...arm.bones, arm.upper]));
    const delta = turnedBy(fore.map((v, i) => v + upper[i]) as Vec3, model.pose.q);
    return model.pose.p.map((v, i) => v + delta[i]) as Vec3;
  }

  for (const hand of HAND_NAMES) it(`supports the ${hand} wrist over the slab and keeps the arm inside the passage`, () => {
    const w = new Walk({ hands: [room, ...systems] });
    const feet: Vec3 = [-5.0763128873546925, -0.845, -36.98698409769537];
    const read: Pose = {
      p: [-5.672113101957652, -0.8093788179992703, -36.77244751603067],
      q: [-0.14768939841159862, 0.688471023996671, 0.14633903367017168, 0.6948239906179663],
    };
    const exit: Pose = {
      p: [-4.428764449499665, 0.15, -36.75986954371101],
      q: [0, 0.8988945314416485, 0, -0.438165061756753],
    };
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = 'sideroom.cell';
    w.table.tools[buildOf(w.world).lightThing] = 'rides';
    const input = handInputs(w.world, w.state, { [hand]: { at: read.p, closed: true } });
    input.head.p = [0, 0.6, 0];
    input.head.q = [...read.q];
    input.hands[hand].q = [...read.q];
    w.state = stepState(w.world, w.state, input).state;
    expect(w.hands.journal?.hand).toBe(hand);
    const solids = sources.layout.areas.find((a) => a.unit === 'sideroom')!.solids;
    const slab = solids.find((s) => s.name === 'Raised slab')!;
    const south = solids.find((s) => s.name === 'Side passage wall, south')!;
    const top = slab.centre[1] + slab.size![1] / 2;
    const limit = south.centre[2] + south.size![2] / 2;
    const plain = (slot: typeof w.hands, h: HandName) => {
      const model = handModel(w.world, slot, h, partOf(h));
      expect(model.pose).toEqual(skinPose(w.world, slot, h));
      expect(model.bones).toEqual(bonesAt(w.world, slot, h));
    };
    for (const palm of [read, exit]) {
      const slot = structuredClone(w.hands);
      const y = palm === read ? feet[1] + 0.6 : 0.45;
      slot.body = bodyOf({ feet, head: { p: [feet[0], y, feet[2]], q: palm.q } });
      slot.hands[hand].pose = structuredClone(palm);
      const view = tuckJournal(w.world, slot, palm === read ? 0 : 1);
      const before = structuredClone(view);
      const raw = skinPose(w.world, view, hand);
      const model = handModel(w.world, view, hand, partOf(hand));
      const cap = drawnCap(model, hand), points = armEnd(w.world, view, hand);
      cap.forEach((v, i) => expect(v).toBeCloseTo(points[points.length - 1][i], 10));
      if (palm === read) {
        expect(model.pose.p[1]).toBeGreaterThan(raw.p[1]);
        expect(model.pose.p[1]).toBeGreaterThan(top);
        expect(cap[1]).toBeGreaterThan(top);
      } else {
        expect(model.pose).toEqual(raw);
        expect(cap[2]).toBeGreaterThan(limit);
        expect(model.pose.p[2]).toBeGreaterThan(limit);
      }
      plain(view, hand === 'main' ? 'other' : 'main');
      expect(view).toEqual(before);
      const close = structuredClone(view);
      close.body.feet = [palm.p[0], feet[1], view.hands[hand].pose.p[2]];
      plain(close, hand);
      const remote = structuredClone(view);
      remote.body.feet[0] += 10;
      remote.hands[hand].pose.p[0] += 10;
      plain(remote, hand);
    }
  });
});

import { lightModel } from './built.ts';
import { flameInFile, lightOf, lightOn } from './light.ts';
import { heldPose } from './places.ts';

describe('a journal and a lit lantern over the reading slab', () => {
  const scene = () => {
    const w = new Walk({ hands: [room, ...systems] });
    const n = buildOf(w.world), id = n.lightThing;
    const feet: Vec3 = [-5.0763128873546925, -0.845, -36.98698409769537];
    const q: Pose['q'] = [-0.14768939841159862, 0.688471023996671, 0.14633903367017168, 0.6948239906179663];
    w.state.walker.rig = { p: [...feet], yawDeg: 0 };
    w.state.walker.feet = [...feet];
    w.table.at = 'sideroom.cell';
    w.table.tools[id] = 'rides';
    // Take the right-hand grip on the page, then supply both effective palms.
    const input = handInputs(w.world, w.state, { main: { at: [-5.672113, -0.809379, -36.772448], closed: true } });
    input.head.p = [0, 0.6, 0];
    input.head.q = [...q];
    input.hands.main.q = [...q];
    w.state = stepState(w.world, w.state, input).state;
    const slot = structuredClone(w.hands);
    expect(slot.journal?.hand).toBe('main');
    slot.body = bodyOf({ feet, head: { p: [feet[0], feet[1] + 0.6, feet[2]], q } });
    slot.hands.main.pose = { p: [-5.759422, -0.850052, -37.189767], q: [...q] };
    slot.hands.other = { holds: id, closed: true, pose: { p: [-5.672113, -0.809379, -36.772448], q: [...q] } };
    const pose = heldPose(w.world, toolOf(w, id), [slot.hands.other.pose]);
    slot.things[id] = { ...slot.things[id], place: 'hand', pose };
    slot.light = { hand: 'other', at: [...pose.p], up: false };
    return { w, slot, n, id, tick: slot.journal!.startTick };
  };

  it('clears the stone, drawing both grips and the flame from one translation of each hand', () => {
    const { w, slot, n, id, tick } = scene();
    const before = structuredClone(slot);
    const view = tuckJournal(w.world, slot, 0);
    const solids = sources.layout.areas.find((a) => a.unit === 'sideroom')!.solids;
    const slab = solids.find((s) => s.name === 'Raised slab')!;
    const jamb = solids.find((s) => s.name === 'Jamb, right of the camera')!;
    const top = slab.centre[1] + slab.size![1] / 2;
    const right = view.hands.main.pose, left = view.hands.other.pose;
    expect(right.p[1] - top).toBeCloseTo(n.journal.armRadiusM - n.handSizeM[1] / 2, 10);
    expect(right.p[2] - jamb.centre[2] - jamb.size![2] / 2).toBeCloseTo(n.journal.armRadiusM + n.journal.marginM, 10);
    const lamp = view.things[id].pose!;
    expect(lamp.p[1] - n.lanternBodyM[1] / 2 - top).toBeCloseTo(n.journal.marginM, 10);
    expect(view.light!.at).toEqual(lamp.p);
    expect(lamp.q).toEqual(slot.things[id].pose!.q);
    const list = drawEach([roomDrawing, drawing], { ...w.state.slots, hands: slot }, tick, w.world)[1].list;
    const model = (part: string) => list.find((t): t is BuiltModel => t.is === 'model' && t.part === part)!;
    for (const h of HAND_NAMES) {
      expect(model(partOf(h))).toEqual(handModel(w.world, view, h, partOf(h)));
      expect(model(partOf(h)).pose.p[1]).toBeGreaterThan(top);
      expect(view.hands[h].pose.q).toEqual(slot.hands[h].pose.q);
    }
    const book = model('sideroom.journal-on-the-raised-slab');
    const centreZ = book.pose.p[2] + turnedBy(slot.journal!.centre, book.pose.q)[2];
    expect(left.p[2] - centreZ).toBeCloseTo(n.journal.widthM / 2 + n.lanternBodyM[2] / 2 +
      n.journal.armRadiusM / 2 + n.journal.marginM, 9);
    const file = model(partOf(id));
    expect(file).toEqual(lightModel(w.world, partOf(id), lamp));
    const flame = drawing.light(slot, tick, w.world)!;
    expect(flame).toEqual(lightOf(w.world, view));
    expect(flame).not.toEqual(lightOf(w.world, slot));
    turnedBy(flameInFile(), file.pose.q).forEach((v, i) => expect(file.pose.p[i] + v).toBeCloseTo(flame[i], 10));
    expect(slot).toEqual(before);
  });

  it('preserves tracked offsets and the independent close hand, standing and uncarried cases', () => {
    const { w, slot, id, tick } = scene();
    const stand = { x: slot.body.feet[0], z: slot.body.feet[2] };
    expect(drawing.light(slot, tick, w.world, stand)).toEqual(lightOn(w.world, stand));
    slot.things[id].pose!.p[2] += 0.01;
    slot.light!.at[1] -= 0.01;
    const view = tuckJournal(w.world, slot, 0);
    view.hands.other.pose.p.forEach((v, i) => {
      const shift = v - slot.hands.other.pose.p[i];
      expect(view.things[id].pose!.p[i] - slot.things[id].pose!.p[i]).toBeCloseTo(shift, 10);
      expect(view.light!.at[i] - slot.light!.at[i]).toBeCloseTo(shift, 10);
    });
    for (const place of ['rides', 'found', 'down'] as const) {
      const free = structuredClone(slot);
      free.hands.other.holds = null;
      free.things[id].place = place;
      free.light = null;
      expect(tuckJournal(w.world, free, 0)).toBe(free);
      expect(drawing.light(free, tick, w.world)).toEqual(lightOf(w.world, free));
    }
    const close = structuredClone(slot);
    close.body.feet = [...close.hands.main.pose.p];
    expect(tuckJournal(w.world, close, 0)).toBe(close);
    const nearby = structuredClone(slot);
    nearby.hands.other.pose.p = [...nearby.body.feet];
    const near = tuckJournal(w.world, nearby, 0);
    expect(near.hands.other).toBe(nearby.hands.other);
    expect(near.things).toBe(nearby.things);
    const radius = w.world.sources.config.walk.bodyWidthM / 2;
    const [x, , z] = slot.body.feet;
    const y = slot.hands.other.pose.p[1];
    for (const share of [0.25, 0.5, 0.75, 1]) {
      nearby.hands.other.pose.p = [x - radius * (1 + share), y, z];
      const eased = tuckJournal(w.world, nearby, 0);
      expect(eased.hands.other.pose.p[1] - y).toBeCloseTo(share * (view.hands.other.pose.p[1] - y), 10);
    }
    nearby.hands.other.pose.p = [x - 10, y, z];
    expect(tuckJournal(w.world, nearby, 0).hands.other).toBe(nearby.hands.other);
    const away = structuredClone(slot);
    away.body.feet[0] -= 10;
    for (const h of HAND_NAMES) away.hands[h].pose.p[0] -= 10;
    expect(tuckJournal(w.world, away, 0)).toBe(away);
    const passage = structuredClone(slot);
    passage.hands.main.pose = { p: [-4.1, 0.48, -37.18], q: [...slot.hands.main.pose.q] };
    const carry = tuckJournal(w.world, passage, 1);
    expect(carry.hands.main.pose.p[1]).toBeLessThan(passage.hands.main.pose.p[1]);
    expect(carry.hands.other).toBe(passage.hands.other);
    expect(carry.things).toBe(passage.things);
    delete slot.journal;
    expect(tuckJournal(w.world, slot, 0)).toBe(slot);
  });
});
