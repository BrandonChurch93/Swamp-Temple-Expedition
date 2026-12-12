// Water that has risen in a room (the flood of the escape) and the look file's block for it (`water.risen`): which
// water of the world wears the block and which does not, what the pool hands its sheets either way, and where the
// foam gathers round falling water. Added Dec 11, 2026 (the deputy's note n4237, items 4 to 7 of the escape round's
// water list). No picture is drawn here.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { drawAll, gatherDrawings } from '../../src/capture/world.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { mechanism, rising, UNIT } from '../../src/scenes/escape/system.ts';
import { slotAt, statesOf } from '../../src/scenes/logrun/blockout.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { areasOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { FEET_MOST, RoomWater, feetOf, risenOf, wetRoomOf, type Foot, type WetRoom } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number }; views: Record<string, { state?: { preset?: string; tick?: number } }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file) as { water: Record<string, unknown> & { risen: Record<string, unknown> } };
const lookOf = (file: unknown) => readLook(file, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const look = lookOf(lookFile);
const withRisen = (risen: Record<string, unknown>) => ({ ...lookFile, water: { ...lookFile.water, risen } });
const { risen: _left, ...waterWithout } = lookFile.water;
const lookWithout = lookOf({ ...lookFile, water: waterWithout });
const areas = areasOf(layout);
const sides = config.engine.standInRoundSidesCount;
const nearM = look.water.mirrorKeepUnderM;
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
const drawings = gatherDrawings();
const NO_TURN = [0, 0, 0, 1];
const pictureOf = (things: readonly unknown[]): WorldPicture => ({ things, eyes: { p: [0, 0, 0], q: NO_TURN } }) as unknown as WorldPicture;
const areaOf = (id: string) => areas.find((a) => a.id === id)!;
const hall = areaOf('6');
const flooded = areaOf('7');
const heart = areaOf('8');

/** The world's whole picture at a preset, `tick` ticks on with no inputs. */
function worldAt(preset: string, tick: number): WorldPicture {
  let state = makeState(world, sources.config.seed, preset);
  for (let i = 0; i < tick; i += 1) state = stepState(world, state, stillInputs(world)).state;
  return pictureOf(drawAll(drawings, state.slots, state.tick, world));
}

/** The areas whose water is risen water in a picture, by their ids, and the areas whose water is not. */
function watersOf(picture: WorldPicture): { risen: string[]; own: string[] } {
  const out = { risen: [] as string[], own: [] as string[] };
  for (const area of areas) {
    const pool = wetRoomOf(picture, sides, area, nearM);
    if (pool) (risenOf(picture, sides, pool, area, areas, nearM) ? out.risen : out.own).push(area.id);
  }
  return out;
}

/** A flat sheet of water, a rectangle in plan, as a scene hands it. */
const sheet = (part: string, x0: number, x1: number, z0: number, z1: number, y: number) => ({ is: 'standin', part, unit: 'a unit', standIn: true, shape: { kind: 'water', outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [x - (x0 + x1) / 2, z - (z0 + z1) / 2]), depthM: 1 }, pose: { p: [(x0 + x1) / 2, y, (z0 + z1) / 2], q: NO_TURN } });
const over = (a: { bounds: { min: readonly number[]; max: readonly number[] } }, y: number, by = 1) => sheet('a.flood', a.bounds.min[0] - by, a.bounds.max[0] + by, a.bounds.min[2] - by, a.bounds.max[2] + by, y);
const within = (a: { bounds: { min: readonly number[]; max: readonly number[] } }, y: number) => sheet('a.puddle', a.bounds.min[0] + 1, a.bounds.max[0] - 1, a.bounds.min[2] + 1, a.bounds.max[2] - 1, y);

/** Every number a sheet of the pool is handed, by its uniform's name: textures and the picture's own facts left out. */
function numbersOf(water: RoomWater): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [name, u] of Object.entries(water.over.uniforms)) {
    const v = (u as { value: unknown }).value;
    const flat = (x: unknown): unknown => (typeof x === 'number' ? x : x instanceof THREE.Vector2 || x instanceof THREE.Vector3 || x instanceof THREE.Vector4 ? x.toArray() : Array.isArray(x) ? x.map(flat) : undefined);
    const got = flat(v);
    if (got !== undefined && !(Array.isArray(got) && got.some((g) => g === undefined))) out[name] = got;
  }
  return out;
}

describe('water that has risen in a room', () => {
  it('has a block of its own in the look file (`water.risen`), each number with its note; the way it runs is made one long; left out, the look reads none', () => {
    const r = look.water.risen!;
    expect(r).not.toBeNull();
    const raw = lookFile.water.risen;
    for (const key of ['siltColour', 'siltSun01', 'siltSoft01', 'sightOverM', 'seeIntoM', 'rippleSlope', 'runMps', 'foamColour', 'foamCover01', 'foamPatchM', 'foamStretch', 'foamSoft01', 'foamSideM', 'foamSide01', 'foamFootM', 'foamFoot01', 'foamDeepM'] as const) {
      expect(r[key], key).toEqual(raw[key]);
      expect(typeof raw[`${key}Note`], `${key}Note`).toBe('string');
    }
    expect(Math.hypot(r.runTo[0], r.runTo[1])).toBeCloseTo(1, 12);
    expect(lookOf(withRisen({ ...raw, runTo: [3, 4] })).water.risen!.runTo).toEqual([0.6, 0.8]);
    expect(lookWithout.water.risen).toBeNull();
    // Every other number of the water reads the same with the block and without it.
    const { risen: _a, ...withIt } = look.water;
    const { risen: _b, ...withoutIt } = lookWithout.water;
    expect(withoutIt).toEqual(withIt);
  });

  it('is refused by the reader where a number of the block cannot be drawn: no way to run, a patch shorter along the run than across it, no length to see over or to a patch, a share over the whole', () => {
    const raw = lookFile.water.risen;
    for (const bad of [{ runTo: [0, 0] }, { foamStretch: 0.5 }, { sightOverM: 0 }, { seeIntoM: 0 }, { foamPatchM: 0 }, { foamSideM: 0 }, { foamFootM: 0 }, { foamDeepM: 0 }, { foamSoft01: 0 }, { foamCover01: 1.5 }, { siltSoft01: -0.1 }, { runMps: -1 }]) {
      expect(() => lookOf(withRisen({ ...raw, ...bad })), JSON.stringify(bad)).toThrow();
    }
    const { siltColourNote: _note, ...noNote } = raw;
    expect(() => lookOf(withRisen(noNote))).toThrow();
  });

  it('is one sheet over many rooms that stands off the room\'s own line: a sheet at the room\'s line is the room\'s own, and so is a sheet that lies whole in a room at any height', () => {
    const room = (y: number): Pick<WetRoom, 'waterY'> => ({ waterY: y });
    // Over the whole hall and past it, in a room with no line of its own: risen.
    expect(risenOf(pictureOf([over(hall, 0.2)]), sides, room(0.2), hall, areas, nearM)).toBe(true);
    // Over the whole flooded room and past it, off the room's line: risen; at the room's line: the room's own.
    expect(risenOf(pictureOf([over(flooded, 0.2)]), sides, room(0.2), flooded, areas, nearM)).toBe(true);
    expect(risenOf(pictureOf([over(flooded, flooded.waterY!)]), sides, room(flooded.waterY!), flooded, areas, nearM)).toBe(false);
    expect(risenOf(pictureOf([over(flooded, flooded.waterY! + nearM / 2)]), sides, room(flooded.waterY!), flooded, areas, nearM)).toBe(false);
    // Whole in the room's plan, in a room with no line (the heart's two waters lie so): the room's own, at any height.
    for (const y of [-1.2, -0.99, 0.2]) expect(risenOf(pictureOf([within(heart, y)]), sides, room(y), heart, areas, nearM), `${y}`).toBe(false);
    // A sheet at another height than the room's water says nothing of it.
    expect(risenOf(pictureOf([over(hall, 1.5), within(hall, 0.2)]), sides, room(0.2), hall, areas, nearM)).toBe(false);
    // In a doorway between two rooms the eye stands in the escape's own wide box, which the flood lies whole in: it is risen there by the rooms it lies over.
    const wide = areaOf('9');
    const flood = sheet('a.flood', hall.bounds.min[0] - 1, hall.bounds.max[0] + 1, flooded.bounds.min[2] - 1, hall.bounds.max[2] + 1, 0.2);
    expect(risenOf(pictureOf([flood]), sides, room(0.2), wide, areas, nearM)).toBe(true);
    expect(risenOf(pictureOf([flood]), sides, room(0.2), wide, [], nearM)).toBe(false);
    expect(risenOf(pictureOf([]), sides, room(0.2), hall, areas, nearM)).toBe(false);
  });

  it('in the world as it is built is the rising water of the escape and no other water: at every view\'s state but the escape\'s no area\'s water is risen (the heart\'s two waters, the flooded room\'s, the swamp\'s); at the escape\'s the flood is, in every room it has come over the floor of', () => {
    const states = new Map<string, { preset: string; tick: number }>();
    for (const view of Object.values(config.views)) {
      const preset = view.state?.preset;
      if (typeof preset === 'string') states.set(`${preset}@${view.state?.tick ?? 0}`, { preset, tick: view.state?.tick ?? 0 });
    }
    expect([...states.values()].map((s) => s.preset)).toEqual(expect.arrayContaining(['heart', 'flooded', 'sideroom', 'roots', 'logrun', 'escape']));
    const escape = config.views['escape.walker'].state!;
    expect(config.views['escape.test'].state).toEqual(expect.objectContaining({ preset: escape.preset, tick: escape.tick }));
    for (const { preset, tick } of states.values()) {
      const picture = worldAt(preset, tick);
      const got = watersOf(picture);
      if (preset !== escape.preset) {
        expect(got.risen, `${preset} at tick ${tick}`).toEqual([]);
        // The heart is wet by its own water (the puddle before the altar stands highest), the flooded room by its own, in every such state.
        expect(got.own, `${preset} at tick ${tick}`).toEqual(expect.arrayContaining(['7', '8']));
        expect(wetRoomOf(picture, sides, heart, nearM)!.waterY).toBeLessThan(-0.5);
        continue;
      }
      // The judged state of the escape: the flood stands over the hall's floor, and is risen water in the hall, the log run, the flooded room, the side room, the heart and the doorways.
      expect(got.risen, `${preset} at tick ${tick}`).toEqual(['5', '6', '7', '7a', '8', '9']);
      expect(got.own.every((id) => areaOf(id).outside), got.own.join()).toBe(true);
      const top = wetRoomOf(picture, sides, hall, nearM)!.waterY;
      const flood = picture.things.filter((t) => t.is === 'water' && t.part === rising.part) as unknown as { pose: { p: number[] } }[];
      expect(flood.length).toBe(1);
      expect(flood[0].pose.p[1]).toBeCloseTo(top, 5);
      expect(top).toBeGreaterThan(0);
    }
  });

  it('is risen water in each state of the escape where the flood is the highest water of a room off the room\'s own line, and in no state the water of an outside area', () => {
    const base = makeState(world, sources.config.seed, 'escape');
    const key = Object.keys(base.slots).find((name) => name.includes(UNIT))!;
    let risen = 0;
    for (const state of statesOf(world.table, sources, UNIT)) {
      for (const up of [0, 0.05, 0.4, 1.1, 2.5]) {
        const slot = slotAt(mechanism, world, sources.config.seed, state.id);
        const picture = pictureOf(drawAll(drawings, { ...base.slots, [key]: { ...slot, surfaceYM: slot.surfaceYM + up } }, 0, world));
        const flood = picture.things.filter((t) => t.is === 'water' && t.part === rising.part) as unknown as { pose: { p: number[] } }[];
        for (const area of areas) {
          const pool = wetRoomOf(picture, sides, area, nearM);
          if (!pool) continue;
          const name = `${state.id}, the water ${up} m up, area ${area.id}`;
          const is = risenOf(picture, sides, pool, area, areas, nearM);
          const floodHere = flood.length === 1 && Math.abs(flood[0].pose.p[1] - pool.waterY) < nearM && (area.waterY === null || Math.abs(pool.waterY - area.waterY) >= nearM);
          expect(is, name).toBe(floodHere);
          if (is) { risen += 1; expect(area.outside, name).toBe(false); }
        }
      }
    }
    expect(risen).toBeGreaterThan(50);
  });
});

describe('the pool\'s sheets, by the water they lie on', () => {
  const room: WetRoom = { bounds: hall.bounds, waterY: 0.2, bedY: 0 };
  const feet: Foot[] = [{ x: -1.5, z: -18.3, halfM: 0.75 }, { x: 1.5, z: -18, halfM: 0.5 }];
  const fresh = numbersOf(new RoomWater(look, sides, 2));

  it('hand every water that is not risen the numbers it had: a pool that was never told, one told the water is not risen, one that wore the block and took it off, and one whose look file has no block', () => {
    expect(Object.keys(fresh).length).toBeGreaterThan(20);
    const w = look.water;
    expect(fresh.uDeep).toEqual([...w.roomSiltColour]);
    expect((fresh.uSee as number[]).slice(0, 2)).toEqual([1 / w.roomSeeIntoM, 1 / w.roomSightOverM]);
    expect([fresh.uDeepSun, fresh.uDeepSoft, (fresh.uTop as number[])[0]]).toEqual([w.roomSiltSun01, w.roomSiltSoft01, w.roomRippleSlope]);
    expect((fresh.uRun as number[])[3]).toBe(0);
    const told = new RoomWater(look, sides, 2);
    expect(told.wear(false, room, feet)).toBe(false);
    expect(numbersOf(told)).toEqual(fresh);
    const worn = new RoomWater(look, sides, 2);
    expect(worn.wear(true, room, feet)).toBe(true);
    expect(numbersOf(worn)).not.toEqual(fresh);
    expect(worn.wear(false)).toBe(false);
    const after = numbersOf(worn);
    // What the block set and no branch of the sheets reads while the water is not risen (its fourth number of uRun is 0) is left out of the count.
    for (const name of ['uFoam', 'uFoamTone', 'uFoamAt', 'uFoamFoot', 'uSides']) { delete after[name]; }
    expect(after).toEqual(Object.fromEntries(Object.entries(fresh).filter(([name]) => !['uFoam', 'uFoamTone', 'uFoamAt', 'uFoamFoot', 'uSides'].includes(name))));
    const without = new RoomWater(lookWithout, sides, 2);
    expect(numbersOf(without)).toEqual(fresh);
    expect(without.wear(true, room, feet)).toBe(false);
    expect(numbersOf(without)).toEqual(fresh);
    expect(new RoomWater(look, sides, 2).wear(true, null)).toBe(false);
  });

  it('hand risen water the block: its silt and sight in place of the room\'s, its run, its foam, the room\'s sides and the feet of falling water; all three sheets read the same numbers', () => {
    const r = look.water.risen!;
    const water = new RoomWater(look, sides, 2);
    expect(water.wear(true, room, feet)).toBe(true);
    const n = numbersOf(water);
    expect(n.uDeep).toEqual([...r.siltColour]);
    expect((n.uSee as number[]).slice(0, 2)).toEqual([1 / r.seeIntoM, 1 / r.sightOverM]);
    expect([n.uDeepSun, n.uDeepSoft, (n.uTop as number[])[0]]).toEqual([r.siltSun01, r.siltSoft01, r.rippleSlope]);
    expect((n.uTop as number[])[1]).toBe((fresh.uTop as number[])[1]);
    expect(n.uRun).toEqual([r.runTo[0], r.runTo[1], r.runMps, 1]);
    expect(n.uFoam).toEqual([r.foamCover01, 1 / r.foamPatchM, r.foamStretch, r.foamSoft01]);
    expect(n.uFoamTone).toEqual([...r.foamColour]);
    expect(n.uFoamAt).toEqual([1 / r.foamSideM, r.foamSide01, 1 / r.foamDeepM, 0]);
    expect(n.uFoamFoot).toEqual([1 / r.foamFootM, r.foamFoot01]);
    expect(n.uSides).toEqual([room.bounds.min[0], room.bounds.max[0], room.bounds.min[2], room.bounds.max[2]]);
    expect(n.uFeet).toEqual([[-1.5, -18.3, 0.75, 1], [1.5, -18, 0.5, 1], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect((n.uFeet as unknown[]).length).toBe(FEET_MOST);
    // Every number the block does not name stands as it stood.
    const named = ['uDeep', 'uSee', 'uDeepSun', 'uDeepSoft', 'uTop', 'uRun', 'uFoam', 'uFoamTone', 'uFoamAt', 'uFoamFoot', 'uSides', 'uFeet'];
    for (const [name, value] of Object.entries(fresh)) if (!named.includes(name)) expect(n[name], name).toEqual(value);
    for (const name of named) {
      expect(water.under.uniforms[name], name).toBe(water.over.uniforms[name]);
      expect(water.below.uniforms[name], name).toBe(water.over.uniforms[name]);
    }
    // Fewer feet at the next picture: the places of the last are gone.
    water.wear(true, room, feet.slice(1));
    expect(numbersOf(water).uFeet).toEqual([[1.5, -18, 0.5, 1], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
  });

  it('read the block in no line that water which is not risen reaches: every line of the sheets that names a number of the block stands under the test of risen water', () => {
    const lines = new RoomWater(look, sides, 2).over.fragmentShader.split('\n');
    const main = lines.findIndex((line) => line.startsWith('void main'));
    expect(main).toBeGreaterThan(0);
    let depth = 0;
    const gates: number[] = [];
    const bare: string[] = [];
    for (const line of lines.slice(main)) {
      const code = line.split('//')[0];
      const gated = gates.length > 0 || /uRun\.w > 0\.5/.test(code);
      if (/\b(uRun|uFoam|uFoamTone|uFoamAt|uFoamFoot|uSides|uFeet)\b/.test(code) && !gated) bare.push(line.trim());
      const opens = (code.match(/\{/g) ?? []).length;
      const closes = (code.match(/\}/g) ?? []).length;
      if (/if \(uRun\.w > 0\.5\) \{/.test(code)) gates.push(depth);
      depth += opens - closes;
      if (gates.length > 0 && depth <= gates[gates.length - 1]) gates.pop();
    }
    expect(bare).toEqual([]);
    expect(depth).toBe(0);
    // And the lines water had before stand: what comes through, and the top's own colour, with the foam laid over them last.
    const shader = lines.join('\n');
    expect(shader).toContain('vec3 through = pow(uHue, vec3(way * uSee.x)) * exp(-way * uSee.y);');
    expect(shader).toContain('vec3 shown = refl * fres + uDeep * light * (0.3183098862 * (1.0 - fres) * (1.0 - kept));');
    expect(shader).toContain('if (uRun.w > 0.5) shown = mix(shown, uFoamTone * onTop * 0.3183098862, foam);');
    expect(shader).toContain('if (uRun.w > 0.5) through *= 1.0 - foam;');
  });
});

describe('the feet of falling water on a room\'s water', () => {
  const room: WetRoom = { bounds: hall.bounds, waterY: 0.2, bedY: 0 };
  const mid = [(hall.bounds.min[0] + hall.bounds.max[0]) / 2, (hall.bounds.min[2] + hall.bounds.max[2]) / 2];
  const source = (x: number, y: number, z: number, half: [number, number, number] = [0.25, 0, 0.75]) => ({ is: 'particles', part: 'a.fall', unit: 'a unit', standIn: false, pose: { p: [x, y, z], q: NO_TURN }, box: { min: [-half[0], -half[1], -half[2]], max: [half[0], half[1], half[2]] } });

  it('are the sources of particles born at the water\'s line in the room\'s plan: the middle of each one\'s box and half its width; none of a source born over the water, under it or outside the room, nor of a thing that is no source; the first few alone', () => {
    expect(feetOf(pictureOf([source(mid[0] + 1, 0.2, mid[1] - 2)]), room, nearM)).toEqual([{ x: mid[0] + 1, z: mid[1] - 2, halfM: 0.75 }]);
    expect(feetOf(pictureOf([source(mid[0], 0.2 + nearM / 2, mid[1])]), room, nearM).length).toBe(1);
    expect(feetOf(pictureOf([source(mid[0], 2.5, mid[1], [0, 0.25, 0.75])]), room, nearM)).toEqual([]);
    expect(feetOf(pictureOf([source(mid[0], 1.4, mid[1], [0.2, 1.3, 0.2])]), room, nearM).length).toBe(1);
    expect(feetOf(pictureOf([source(mid[0], -1, mid[1])]), room, nearM)).toEqual([]);
    expect(feetOf(pictureOf([source(hall.bounds.max[0] + 1, 0.2, mid[1])]), room, nearM)).toEqual([]);
    expect(feetOf(pictureOf([source(mid[0], 0.2, hall.bounds.min[2] - 1)]), room, nearM)).toEqual([]);
    expect(feetOf(pictureOf([{ ...source(mid[0], 0.2, mid[1]), is: 'standin' }, { is: 'particles' }]), room, nearM)).toEqual([]);
    const many = Array.from({ length: FEET_MOST + 3 }, (_, i) => source(mid[0], 0.2, mid[1] + i));
    expect(feetOf(pictureOf(many), room, nearM).map((f) => f.z)).toEqual(many.slice(0, FEET_MOST).map((s) => s.pose.p[2]));
  });

  it('at the judged state of the escape are two in the hall, one at the foot of each torrent, and none in any other room', () => {
    const state = config.views['escape.walker'].state!;
    const picture = worldAt(state.preset!, state.tick!);
    const pool = wetRoomOf(picture, sides, hall, nearM)!;
    const feet = feetOf(picture, pool, nearM);
    expect(feet.length).toBe(2);
    expect(Math.sign(feet[0].x)).toBe(-Math.sign(feet[1].x));
    for (const foot of feet) {
      expect(Math.abs(foot.x)).toBeLessThan(hall.bounds.max[0]);
      expect(foot.halfM).toBeGreaterThan(0.3);
      expect(foot.halfM).toBeLessThan(1.5);
    }
    for (const id of ['5', '7', '7a', '8']) expect(feetOf(picture, wetRoomOf(picture, sides, areaOf(id), nearM)!, nearM), id).toEqual([]);
  });
});
