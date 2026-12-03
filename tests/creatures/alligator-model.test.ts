// The alligator's built body (kit/03-METHOD.md, The creatures: "built by Blender script as a body in parts on
// pivots"): the file the bake script wrote is the bytes its record names, and it is what the rig and the quality
// team are promised: one node for each piece of creatures.alligator.build.widths01, by name, each on its pivot on
// the spine, one material by the kit's name, UVs for a skin, the whole inside the solid of world/layout.json.
// The page does not draw it yet; the rows of parts.json stay stand-ins until it does.
// Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeWorld } from '../../src/walk/state.ts';
import { systems } from '../../src/creatures/systems.ts';
import { alligatorNumbers } from '../../src/creatures/alligator/rig.ts';
import record from '../../src/creatures/alligator/model.json';
import { ROOT, sources } from './hall.ts';
import { modelFaults, pack, unpack, type ModelBar, type ModelRecord } from './model.ts';

const n = alligatorNumbers(makeWorld(sources, systems));
const repo = (sources.config as unknown as { repo: { hostedFileMaxMb: number; branch: string } }).repo;
const bar: ModelBar = { unit: n.unit, count: n.widths01.length, size: n.size, maxMb: repo.hostedFileMaxMb, mainBranch: repo.branch };
const bytes = new Uint8Array(readFileSync(resolve(ROOT, record.file)));
const kept: ModelRecord = record;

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
    // A file that is no binary glTF.
    expect(modelFaults(new Uint8Array([1, 2, 3]), kept, bar).join(' ')).toMatch(/not a binary glTF/);
  });
});
