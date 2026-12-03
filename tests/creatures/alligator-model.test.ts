// The alligator's built body (kit/03-METHOD.md, The creatures: "built by Blender script as a body in parts on
// pivots"): the file the bake script wrote is the bytes its record names, and it is what the rig and the quality
// team are promised: one node for each piece of creatures.alligator.build.widths01, by name, each on its pivot on
// the spine, the lower jaw and the parts of the legs on the pivots its record keeps, one material by the kit's name, UVs for a skin, the whole inside the solid of world/layout.json.
// The page does not draw it yet; the rows of parts.json stay stand-ins until it does.
// Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeWorld } from '../../src/walk/state.ts';
import { systems } from '../../src/creatures/systems.ts';
import { faultsOf } from '../../src/core/draw.ts';
import type { Vec3 } from '../../src/walk/contract.ts';
import { add, distFlat, facing, turnBetween, turned } from '../../src/creatures/math.ts';
import { ALLIGATOR_PARTS, builtThings, modelFile } from '../../src/creatures/alligator/draw.ts';
import { alligatorNumbers, builtNodesOf, builtPiecesOf, noseOf, onLine, piecesOf, type AlligatorNumbers, type Animal, type BuiltPose } from '../../src/creatures/alligator/rig.ts';
import record from '../../src/creatures/alligator/model.json';
import body from '../../src/creatures/alligator/body.json';
import { ROOT, sources } from './hall.ts';
import { modelFaults, pack, unpack, type ModelBar, type ModelRecord } from './model.ts';

const world = makeWorld(sources, systems);
const n = alligatorNumbers(world);
const repo = (sources.config as unknown as { repo: { hostedFileMaxMb: number; branch: string } }).repo;
const bar: ModelBar = { unit: n.unit, count: n.widths01.length, size: n.size, maxMb: repo.hostedFileMaxMb, mainBranch: repo.branch };
// The file's path is the config's, under the folder its record names.
const kept: ModelRecord = { ...record, nodes: body.nodes, file: modelFile(world) };
const bytes = new Uint8Array(readFileSync(resolve(ROOT, kept.file)));

/** A copy of the file with its text part changed, and the record of that copy's own bytes: only what was changed is wrong with it. */
function changed(change: (json: ReturnType<typeof unpack>['json']) => void): string[] {
  const { json, bin } = unpack(bytes);
  change(json);
  return modelFaults(pack(json, bin), kept, bar).filter((fault) => !fault.startsWith('the bytes'));
}

describe('the alligator\'s built body', () => {
  it('is the file its record names, a body in parts on pivots inside its solid, with one material and UVs', () => {
    expect(modelFaults(bytes, kept, bar)).toEqual([]);
    // The round trip of the test's own tools changes nothing but the bytes.
    expect(changed(() => {})).toEqual([]);
  });

  it('fails on a broken copy of each thing it guards', () => {
    // One byte of the file changed: it is no longer what the script wrote.
    const flipped = bytes.slice();
    flipped[flipped.length - 1] ^= 1;
    expect(modelFaults(flipped, kept, bar).join(' ')).toMatch(/sha256/);
    // A record that names the main branch as the script's home, or no command.
    expect(modelFaults(bytes, { ...kept, script: { ...kept.script, branch: repo.branch } }, bar).join(' ')).toMatch(/the recipe/);
    expect(modelFaults(bytes, { ...kept, command: [] }, bar).join(' ')).toMatch(/no command/);
    // A file in another unit's folder.
    expect(modelFaults(bytes, { ...kept, file: kept.file.replaceAll(n.unit, 'elsewhere') }, bar).join(' ')).toMatch(/the place/);
    // A body of one piece more than the file holds.
    expect(modelFaults(bytes, kept, { ...bar, count: bar.count + 1 }).join(' ')).toMatch(new RegExp(`piece ${bar.count}: 0 nodes`));
    // A piece under another name.
    expect(changed((json) => { json.nodes![0].name = 'other'; }).join(' ')).toMatch(/0 nodes are named/);
    // A piece off its pivot, and a piece turned in the file.
    expect(changed((json) => { const node = json.nodes!.find((x) => x.name === `${kept.piece}0`)!; node.translation = [0, 0, 0]; }).join(' ')).toMatch(/its pivot is at/);
    expect(changed((json) => { json.nodes![0].rotation = [0, Math.SQRT1_2, 0, Math.SQRT1_2]; }).join(' ')).toMatch(/turned or scaled/);
    // A skeleton, and a piece hung under another.
    expect(changed((json) => { json.skins = [{}]; }).join(' ')).toMatch(/a skeleton/);
    expect(changed((json) => { json.nodes![0].children = [1]; }).join(' ')).toMatch(/children/);
    // The material under another name; no UVs; no normals.
    expect(changed((json) => { json.materials![0].name = 'grey'; }).join(' ')).toMatch(/its material is named grey/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.TEXCOORD_0; }).join(' ')).toMatch(/no UVs/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.NORMAL; }).join(' ')).toMatch(/no normals/);
    // A solid smaller than the body.
    expect(modelFaults(bytes, kept, { ...bar, size: [n.size[0] / 2, n.size[1], n.size[2]] }).join(' ')).toMatch(/the solid: the body runs/);
    expect(modelFaults(bytes, kept, { ...bar, size: [n.size[0], n.size[1], n.size[2] * 2] }).join(' ')).toMatch(/the length/);
    // A part of a leg gone from the file, and one off the pivot its record keeps.
    const leg = kept.nodes.find((row) => row.name.startsWith(kept.limb))!;
    expect(changed((json) => { json.nodes = json.nodes!.filter((x) => x.name !== leg.name); }).join(' ')).toMatch(new RegExp(`0 nodes are named ${leg.name}`));
    expect(changed((json) => { json.nodes!.find((x) => x.name === leg.name)!.translation = [0, 0, 0]; }).join(' ')).toMatch(new RegExp(`node ${leg.name}: its pivot is at`));
    // Legs that count against the width of the solid: they stand out beyond it, and only they may.
    expect(kept.nodes.filter((row) => row.name.startsWith(kept.limb)).length).toBeGreaterThan(0);
    expect(modelFaults(bytes, { ...kept, limb: `not-${kept.limb}` }, bar).join(' ')).toMatch(/the solid: the body runs .* on axis 0/);
    // A record whose jaw rides a node that is no piece of the spine, and one that lacks a node of the file.
    const rider = kept.nodes.find((row) => row.rides !== null)!;
    expect(modelFaults(bytes, { ...kept, nodes: kept.nodes.map((row) => (row === rider ? { ...row, rides: 'nothing' } : row)) }, bar).join(' ')).toMatch(/which is no piece of the spine/);
    expect(modelFaults(bytes, { ...kept, nodes: kept.nodes.filter((row) => row !== rider) }, bar).join(' ')).toMatch(/the nodes: /);
    // A file that is no binary glTF.
    expect(modelFaults(new Uint8Array([1, 2, 3]), kept, bar).join(' ')).toMatch(/not a binary glTF/);
  });
});

/** How far two ends of neighbouring pieces may stand apart at a joint, in metres; the least turn that counts as one, in degrees; the step of the sweep along a line, in metres: the tests' own. */
const JOINT_GAP_M = 0.03;
const TURN_DEG = 1;
const SWEEP_STEP_M = 0.05;
/** How far a node that rides a piece may move on it, in metres: the tests' own. */
const NEAR_RIDE_M = 1e-6;

/**
 * What is wrong with the poses of the built body over a sweep of a line: the nose piece ends at the nose, the
 * pieces meet at their joints, and the wave runs down the body: the tail turns against the line, the nose piece hardly.
 */
function waveFaults(posesOf: (animal: Animal, numbers: AlligatorNumbers) => BuiltPose[], numbers: AlligatorNumbers): string[] {
  const faults: string[] = [];
  const count = numbers.widths01.length;
  const each = numbers.size[2] / count;
  const end = (pose: BuiltPose, front: boolean): Vec3 => add(pose.p, turned(pose.q, [0, 0, ((front ? -1 : 1) * each) / 2]));
  const yawOf = (pose: BuiltPose): number => { const way = turned(pose.q, [0, 0, -1]); return (Math.atan2(-way[0], -way[2]) * 180) / Math.PI; };
  let tailTurn = 0;
  let noseTurn = 0;
  const line = numbers.lines[0];
  for (let alongM = numbers.size[2]; alongM <= line.at[1]; alongM += SWEEP_STEP_M) {
    const animal: Animal = { line: 0, alongM, deepM: 0 };
    const poses = posesOf(animal, numbers);
    if (poses.length !== count) return [`${poses.length} pieces at ${alongM.toFixed(2)} m, the body has ${count}.`];
    if (distFlat(end(poses[0], true), noseOf(animal, numbers)) > JOINT_GAP_M) faults.push(`at ${alongM.toFixed(2)} m the nose piece does not end at the nose.`);
    for (let k = 0; k + 1 < count; k++) {
      const gap = distFlat(end(poses[k], false), end(poses[k + 1], true));
      if (gap > JOINT_GAP_M) { faults.push(`at ${alongM.toFixed(2)} m the pieces ${k} and ${k + 1} stand ${(gap * 1000).toFixed(0)} mm apart at their joint.`); break; }
    }
    const heading = onLine(line, alongM).yawDeg;
    tailTurn = Math.max(tailTurn, Math.abs(turnBetween(heading, yawOf(poses[count - 1]))));
    noseTurn = Math.max(noseTurn, Math.abs(turnBetween(heading, yawOf(poses[0]))));
    if (faults.length > 3) break;
  }
  if (!(tailTurn > TURN_DEG)) faults.push(`the wave: the last piece turns ${tailTurn.toFixed(2)} degrees against the line at the most; no wave runs down the tail.`);
  if (!(noseTurn < tailTurn / 2)) faults.push(`the wave: the nose piece turns ${noseTurn.toFixed(2)} degrees, the last ${tailTurn.toFixed(2)}; the tail swings the most, the nose the least.`);
  return faults;
}

describe('the rig of the built body', () => {
  it('keeps the pieces joined, the nose at the nose, and runs the wave down spine and tail', () => {
    expect(facing(0)).toEqual([-0, 0, -1]);
    expect(waveFaults(builtPiecesOf, n)).toEqual([]);
    // The same animal gives the same poses: nothing but the way travelled moves the wave.
    const animal: Animal = { line: 0, alongM: n.size[2] * 2, deepM: 0 };
    expect(builtPiecesOf(animal, n)).toEqual(builtPiecesOf({ ...animal }, n));
  });

  it('fails on broken copies: pieces that only shift to a side, and a body with no wave', () => {
    // The way of the grey boxes: each piece shifted to a side and none turned. The body breaks at its joints.
    expect(waveFaults((animal, numbers) => piecesOf(animal, numbers), n).join(' ')).toMatch(/mm apart at their joint/);
    // No reach of the wave: nothing turns.
    expect(waveFaults(builtPiecesOf, { ...n, waveReachM: 0 }).join(' ')).toMatch(/no wave runs down the tail/);
    // The wave the wrong way round: the nose swings and the tail does not.
    const reversed = (animal: Animal, numbers: AlligatorNumbers): BuiltPose[] => {
      const poses = builtPiecesOf(animal, numbers);
      return poses.map((pose, k) => ({ p: pose.p, q: poses[poses.length - 1 - k].q }));
    };
    expect(waveFaults(reversed, n).join(' ')).toMatch(/apart at their joint|the nose the least/);
  });

  it('carries the jaw and the legs on their pieces: each keeps its place on the piece it rides and turns with it', () => {
    const by = new Map(kept.nodes.map((row, i) => [row.name, i]));
    const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const riders = kept.nodes.filter((row) => row.rides !== null);
    expect(riders.length).toBeGreaterThan(0);
    /** What is wrong with the riders over a sweep of the line. */
    const rideFaults = (posesOf: (animal: Animal) => BuiltPose[]): string[] => {
      const faults: string[] = [];
      for (let alongM = n.size[2]; alongM <= n.lines[0].at[1] && faults.length === 0; alongM += SWEEP_STEP_M) {
        const poses = posesOf({ line: 0, alongM, deepM: 0 });
        for (const row of riders) {
          const carrier = by.get(row.rides!)!;
          const gap = Math.abs(far(poses[by.get(row.name)!].p, poses[carrier].p) - far(row.pivot, kept.nodes[carrier].pivot));
          if (gap > NEAR_RIDE_M) { faults.push(`at ${alongM.toFixed(2)} m ${row.name} has moved ${(gap * 1000).toFixed(0)} mm on ${row.rides}.`); break; }
          if (poses[by.get(row.name)!].q.some((v, i) => v !== poses[carrier].q[i])) { faults.push(`at ${alongM.toFixed(2)} m ${row.name} is not turned with ${row.rides}.`); break; }
        }
      }
      return faults;
    };
    expect(rideFaults((animal) => builtNodesOf(animal, n, kept.nodes))).toEqual([]);
    // Broken: every rider hung on the nose piece instead of its own: the legs slide on the trunk as the body bends.
    const onNose = kept.nodes.map((row) => (row.rides === null ? row : { ...row, rides: kept.nodes[0].name }));
    expect(rideFaults((animal) => builtNodesOf(animal, n, onNose)).join(' ')).toMatch(/has moved \d+ mm on/);
    // Broken: a record with a piece of the spine too few, and a rider of nothing.
    expect(() => builtNodesOf({ line: 0, alongM: n.size[2], deepM: 0 }, n, kept.nodes.slice(1))).toThrow(/pieces of the spine/);
    expect(() => builtNodesOf({ line: 0, alongM: n.size[2], deepM: 0 }, n, kept.nodes.map((row) => (row.rides === null ? row : { ...row, rides: 'nothing' })))).toThrow(/rides nothing/);
  });

  it('hands the built body in as one thing for each node of the file, named as the nodes of the file', () => {
    const units = Object.keys(sources.config.units);
    const slot = { beat: 0, animals: [{ line: 0, alongM: n.size[2] * 2, deepM: 0 }, { line: 1, alongM: n.size[2] * 2, deepM: 0 }] };
    const things = builtThings(slot, world);
    expect(faultsOf(things, units)).toEqual([]);
    expect(things.length).toBe(ALLIGATOR_PARTS.length * kept.nodes.length);
    expect(kept.nodes.length).toBeGreaterThan(bar.count);
    const nodes = new Set((unpack(bytes).json.nodes ?? []).map((node) => node.name));
    expect(things.filter((thing) => thing.file !== kept.file || !nodes.has(thing.piece) || thing.standIn !== false)).toEqual([]);
    expect(new Set(things.map((thing) => thing.piece)).size).toBe(nodes.size);
    // An animal that has slid wholly under hands nothing in.
    expect(builtThings({ beat: 0, animals: [{ line: 0, alongM: n.size[2] * 2, deepM: n.underDepthM }] }, world)).toEqual([]);
    // Broken copies: a piece the file does not hold, and two animals under one part.
    expect(nodes.has(`${kept.piece}${bar.count}`)).toBe(false);
    expect(faultsOf([...things, { ...things[0] }], units).join(' ')).toMatch(/stand twice/);
  });
});
