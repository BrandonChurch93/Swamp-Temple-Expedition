// The log run's dressing (the lead's note n3043 of Dec 5, 2026, 3:31 PM MT, point a): the roots through the hole
// in the roof as a part of the unit's own with a file of its own. Each check here finds a broken copy of what it holds.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { buildOf } from '../area.ts';
import { modelsFolder } from '../boardwalk/models.ts';
import { areaOf, METHOD, thingsOf, withSink } from './blockout.ts';
import { drawing, logged } from './draw.ts';
import { dressed, dressing, dressingFaults, dressingOf, handedIn, type Dressed } from './dressing.ts';
import { bake, dressingParts, handedIn as stone, type StoneBuild } from './stone.ts';
import { mechanism, system, UNIT } from './system.ts';
import { KIND } from './words.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const config = sources.config as unknown as { tools: { parts: { file: string; madeBy: Record<string, string[]>; scriptMade: string } } };
const tablePath = buildOf<StoneBuild>(sources, UNIT).models;
const builtState = Object.keys(config.tools.parts.madeBy).find((state) => config.tools.parts.madeBy[state].includes(config.tools.parts.scriptMade))!;
interface Row { id: string; name: string; method: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }
const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, config.tools.parts.file), 'utf8')) as { parts: Row[] }).parts;

describe('the log run\'s dressing', () => {
  it('is named by the bake\'s table, each part no thing of the layout and no stone, with a row of its own that reads built by script and names its file', () => {
    expect(dressed.length).toBeGreaterThan(0);
    expect(dressed.map((d) => d.part)).toEqual(dressingParts);
    expect(dressing.map((d) => d.part).sort()).toEqual(dressed.map((d) => d.part).sort());
    const laid = thingsOf(sources, UNIT).map((thing) => thing.part);
    for (const d of dressed) {
      expect(laid, d.part).not.toContain(d.part);
      expect(stone.some((row) => row.part === d.part), d.part).toBe(false);
      const made = handedIn.filter((row) => row.part === d.part);
      expect(made.length, d.part).toBe(1);
      const row = rows.find((r) => r.id === d.part)!;
      expect(row, d.part).toBeDefined();
      expect([row.name, row.method, row.state, row.madeOf.by], d.part).toEqual([d.name, METHOD.place, builtState, config.tools.parts.scriptMade]);
      const file = `${modelsFolder(tablePath)}/${made[0].file}`;
      expect(row.madeOf.files, d.part).toEqual(expect.arrayContaining([file, tablePath, `src/scenes/${UNIT}/draw.ts`, `src/scenes/${UNIT}/dressing.ts`]));
      for (const f of row.madeOf.files) expect(existsSync(resolve(ROOT, f)), f).toBe(true);
      expect(row.madeOf.script?.branch && row.madeOf.script?.commit && row.madeOf.script?.path, d.part).toBeTruthy();
      expect(row.madeOf.script!.commit!.length, d.part).toBe(40);
    }
  });

  it('lies in its file in the box the table names, in the layout\'s frame (./stone.test.ts holds every file of the table to its row and to the look\'s surfaces)', () => {
    for (const d of dressed) {
      const row = handedIn.find((r) => r.part === d.part)!;
      const points = trianglesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), row.file)));
      expect(points.length / 9, d.part).toBe(row.triangles);
      const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < points.length; i += 3) for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], points[i + k]); hi[k] = Math.max(hi[k], points[i + k]); }
      for (let k = 0; k < 3; k += 1) { expect(lo[k], `${d.part}, axis ${k}`).toBeCloseTo(d.min[k], 3); expect(hi[k], `${d.part}, axis ${k}`).toBeCloseTo(d.max[k], 3); }
    }
  });

  it('is drawn once after everything else, never turned, lower with the temple, and stops nobody: it hangs from the entry the table names and stays over the walker\'s eyes, or keeps to its wall within half his body\'s width, or lies on its floor lower than a step; the broken copies are found', () => {
    const rest = mechanism.rest(world);
    const downM = sources.config.walk.eyeHeightM;
    const down = withSink(rest, { fromM: 0, downM });
    for (const [slot, m] of [[undefined, 0], [down, downM]] as const) {
      for (const tick of [0, 37]) expect(dressingFaults(logged.draw(slot, tick, world), drawing.draw(slot, tick, world), sources, m), `down ${m}, tick ${tick}`).toEqual([]);
    }
    const before = logged.draw(undefined, 0, world);
    const list = drawing.draw(undefined, 0, world);
    const first = dressingOf(sources)[0];
    const change = (to: (model: BuiltModel) => BuiltModel): DrawList => list.map((t) => (t.is === 'model' && t.part === first.part ? to(t) : t));
    // The broken copies: the dressing left standing while the temple is down; drawn twice; left out; turned; moved;
    // drawn where no file is handed in; a thing of the list before it left out.
    expect(dressingFaults(logged.draw(down, 0, world), [...logged.draw(down, 0, world), ...dressingOf(sources)], sources, downM)).not.toEqual([]);
    expect(dressingFaults(before, [...list, first], sources)).not.toEqual([]);
    expect(dressingFaults(before, before, sources)).not.toEqual([]);
    expect(dressingFaults(before, change((m) => ({ ...m, pose: { p: [...m.pose.p], q: [0, 1, 0, 0] } })), sources)).not.toEqual([]);
    expect(dressingFaults(before, change((m) => ({ ...m, pose: { p: [m.pose.p[0] + 1, m.pose.p[1], m.pose.p[2]], q: [...m.pose.q] } })), sources)).not.toEqual([]);
    expect(dressingFaults(before, list, sources, 0, [])).not.toEqual([]);
    expect(dressingFaults(before, list.slice(1), sources)).not.toEqual([]);
    // The broken tables: a part twice; an id that is not its name's; an entry the area does not hold; a box that
    // does not meet its entry; a box that hangs lower than the walker's eyes over the floor under it; and the two
    // that may stand lower, each beyond its bound.
    const solids = areaOf(sources, UNIT).solids;
    const kindOf = (name: string): string | undefined => solids.find((s) => s.name === name)?.kind;
    const floorTop = Math.max(...solids.filter((s) => s.kind === KIND.floor && s.size !== undefined).map((s) => s.centre[1] + s.size![1] / 2));
    // A part that hangs from neither a wall nor a floor; one on a wall and lower than his eyes; one on a floor.
    const d = dressed.find((x) => kindOf(x.at) !== KIND.wall && kindOf(x.at) !== KIND.floor)!;
    const onWall = dressed.find((x) => kindOf(x.at) === KIND.wall && x.min[1] < floorTop + downM)!;
    const onFloor = dressed.find((x) => kindOf(x.at) === KIND.floor)!;
    expect([d, onWall, onFloor].every((x) => x !== undefined)).toBe(true);
    const bodyM = sources.config.walk.bodyWidthM;
    const stepM = sources.config.walk.build.stepRiseM;
    const broken: Dressed[][] = [
      [...dressed, d],
      [{ ...d, name: `${d.name}, another` }],
      [{ ...d, at: 'no entry of the layout' }],
      [{ ...d, min: [d.min[0], d.min[1], d.min[2] + 1000], max: [d.max[0], d.max[1], d.max[2] + 1000] }],
      [{ ...d, min: [d.min[0], floorTop + downM / 2, d.min[2]] }],
      // On a wall and lower than his eyes, but out of the wall by more than half his body's width; on a floor, but higher than a step.
      [{ ...onWall, min: [onWall.min[0] - bodyM, onWall.min[1], onWall.min[2]], max: [onWall.max[0] + bodyM, onWall.max[1], onWall.max[2]] }],
      [{ ...onFloor, max: [onFloor.max[0], floorTop + stepM + 0.01, onFloor.max[2]] }],
    ];
    for (const [i, of] of broken.entries()) expect(dressingFaults(before, list, sources, 0, handedIn, of), `broken table ${i}`).not.toEqual([]);
    expect(bake.unit).toBe(UNIT);
  });
});
