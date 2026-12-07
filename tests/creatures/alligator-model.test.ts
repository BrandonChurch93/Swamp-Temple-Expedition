// The alligator's built body (kit/06-ASSETS.md, Built assets: "binary glTF (.glb) written by headless Blender, with
// skeletons ... inside for the creatures"; the lead's ruling of Dec 3, 2026: one skin over a skeleton, the spine and
// tail as one chain, the jaw, four legs, driven by the build's code, no action of a file played). The file the bake
// script wrote is the bytes its record names, and it is what the rig and the quality team are promised: one mesh of
// the kit's material with UVs, hung on a skeleton whose bones are the record's by name, the spine a chain on the
// middle line of the solid of world/layout.json and exactly its length. Its sheets lie beside it, in the folder's
// table by the material's name, as the look finds them, and are the bytes their script wrote out of a generated
// picture that stays untouched. The hide wears sheets; the eye and the teeth have none and are drawn from the
// look's rows of their names (the lead's note n3030 of Dec 5, 2026, point 1; look_builder's line of that day,
// 11:48 AM MT: a material with no maps in the unit's table is drawn by its row alone), so the table names none for them. The bones the rig sets at a tick put the
// file's own joints where the rig's chain has them; afloat, little of the body lies over the water, the head's top
// and a row along the back, and no dry head and no dry back; and the drawing hands in one thing an animal, the
// whole file with its bones. Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeWorld } from '../../src/walk/state.ts';
import { systems } from '../../src/creatures/systems.ts';
import { faultsOf, type DrawList } from '../../src/core/draw.ts';
import { ALLIGATOR_PARTS, drawing, modelFile } from '../../src/creatures/alligator/draw.ts';
import { alligatorNumbers, drawnDeepM, restUpOverM, type Animal } from '../../src/creatures/alligator/rig.ts';
import { skinOf, spineLengthM, type BonePose, type SpineRecord } from '../../src/creatures/alligator/skin.ts';
import { dot, quatTimes, turned } from '../../src/creatures/math.ts';
import record from '../../src/creatures/alligator/model.json';
import body from '../../src/creatures/alligator/body.json';
import { ROOT, sources } from './hall.ts';
import sheets from '../../src/creatures/alligator/sheets.json';
import { bent, hideFaults, modelFaults, pack, passesM, sharesOf, sheetFaults, spanOf, standing, unpack, SHEET_KINDS, WHOLE_BYTE, WHOLE_SHORT, type Gltf, type HideRecord, type ModelBar, type ModelRecord, type SheetRow, type SpineRow } from './model.ts';

const world = makeWorld(sources, systems);
const n = alligatorNumbers(world);
const repo = (sources.config as unknown as { repo: { hostedFileMaxMb: number; branch: string } }).repo;
const bar: ModelBar = { unit: n.unit, size: n.size, maxMb: repo.hostedFileMaxMb, mainBranch: repo.branch };
// The file's path is the config's, under the folder its record names.
const kept: ModelRecord & { nose: readonly number[]; spine: readonly SpineRow[] } = { ...body, script: record.script, command: record.command, file: modelFile(world) };
const bytes = new Uint8Array(readFileSync(resolve(ROOT, kept.file)));
const file = unpack(bytes);

/** How far a joint of the file may stand from where the rig's chain has it, in metres: the test's own (the record keeps lengths to a hundredth of a millimetre, the file as floats of 32 bits). */
const JOINT_M = 5e-4;
/** How much of the body may lie over the water afloat, as a share of its points, and how far behind the nose the head ends, as a share of the length: the test's own. */
const DRY_MOST_01 = 0.05;
/** How much of the body may lie over the water at its rest in the escape, as a share of its points: the test's own. */
const ESCAPE_DRY_MOST_01 = 0.15;
const HEAD_01 = 0.3;
/** How far from 1 the ways of two bones may lie that lie along each other, as the product of their two ways: the test's own. */
const ALONG_01 = 1e-6;

/** A copy of the file with its text part changed, and the record of that copy's own bytes: only what was changed is wrong with it. */
function changed(change: (json: Gltf) => void): string[] {
  const { json, bin } = unpack(bytes);
  change(json);
  return modelFaults(pack(json, bin), kept, bar).filter((fault) => !fault.startsWith('the bytes'));
}
const nodeOf = (json: Gltf, name: string) => json.nodes!.find((node) => node.name === name)!;

describe('the alligator\'s built body', () => {
  it('is the file its record names: one skin of the kit\'s material with UVs over one skeleton, the spine a chain on the middle line of its solid and as long', () => {
    expect(modelFaults(bytes, kept, bar)).toEqual([]);
    // The round trip of the test's own tools changes nothing but the bytes.
    expect(changed(() => {})).toEqual([]);
    // The body follows its sheet, not the solid's height: it is exactly as long as the solid, and where it passes it to a side and in height is what its record says.
    const passes = passesM(spanOf(file.json, file.bin), n.size);
    expect(passes.low[2] + passes.high[2]).toBeCloseTo(0, 3);
    const said = passesM(body.restSpanM, n.size);
    for (let i = 0; i < n.size.length; i++) { expect(passes.low[i]).toBeCloseTo(said.low[i], 3); expect(passes.high[i]).toBeCloseTo(said.high[i], 3); }
    expect(passes.low[0]).toBeGreaterThan(0);
  });

  it('fails on a broken copy of each thing it guards', () => {
    // One byte of the file changed: it is no longer what the script wrote.
    const flipped = bytes.slice();
    flipped[flipped.length - 1] ^= 1;
    expect(modelFaults(flipped, kept, bar).join(' ')).toMatch(/sha256/);
    // A record that names the main branch as the script's home, or no command.
    expect(modelFaults(bytes, { ...kept, script: { ...kept.script, branch: repo.branch } }, bar).join(' ')).toMatch(/the recipe/);
    expect(modelFaults(bytes, { ...kept, command: [] }, bar).join(' ')).toMatch(/no command/);
    // A file in another unit's folder, and a file over the size of a shipped one.
    expect(modelFaults(bytes, { ...kept, file: kept.file.replaceAll(n.unit, 'elsewhere') }, bar).join(' ')).toMatch(/the place/);
    expect(modelFaults(bytes, kept, { ...bar, maxMb: 0 }).join(' ')).toMatch(/the size/);
    // No skeleton, and a mesh that hangs on none.
    expect(changed((json) => { json.skins = []; }).join(' ')).toMatch(/the file holds 0/);
    expect(changed((json) => { delete json.nodes!.find((node) => node.mesh !== undefined)!.skin; }).join(' ')).toMatch(/hangs on no skeleton/);
    // A bone under a name the drawer does not keep, a bone the record does not name, and a record with a bone the file lacks.
    const last = kept.bones[kept.bones.length - 1];
    expect(changed((json) => { nodeOf(json, last).name = 'jaw.lower'; }).join(' ')).toMatch(/a name the page's drawer does not keep/);
    expect(changed((json) => { nodeOf(json, last).name = 'other'; }).join(' ')).toMatch(/its bones are not the record's/);
    expect(modelFaults(bytes, { ...kept, bones: [...kept.bones, 'wing'] }, bar).join(' ')).toMatch(/the file lacks \[wing\]/);
    // A material under another name, no normals, no UVs, no weights.
    expect(changed((json) => { json.materials![0].name = 'other'; }).join(' ')).toMatch(/a material is named other/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.NORMAL; }).join(' ')).toMatch(/no normals/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.TEXCOORD_0; }).join(' ')).toMatch(/no UVs/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.WEIGHTS_0; }).join(' ')).toMatch(/not each hung on bones/);
    // UVs that are no pairs: the accessor read as one number a point (its count is the same, so nothing is read past the file's end).
    expect(changed((json) => { json.accessors![json.meshes![0].primitives[0].attributes.TEXCOORD_0!].type = 'SCALAR'; }).join(' ')).toMatch(/no pair of numbers/);
    // A spine that does not begin at the nose, one off the middle line, a bone of another length, one turned at rest, and a bone of the spine that hangs elsewhere.
    const [first, second, third] = kept.spine.map((bone) => bone.name);
    expect(changed((json) => { nodeOf(json, first).translation = [0, 0, 0]; }).join(' ')).toMatch(/from the nose of its record/);
    expect(changed((json) => { const t = nodeOf(json, first).translation!; nodeOf(json, first).translation = [t[0] + n.size[0] / 4, t[1], t[2]]; }).join(' ')).toMatch(/off the middle line/);
    expect(changed((json) => { const t = nodeOf(json, third).translation!; nodeOf(json, third).translation = [t[0], t[1] * 2, t[2]]; }).join(' ')).toMatch(/mm from the end of the bone before it/);
    expect(changed((json) => { nodeOf(json, second).rotation = [0, Math.SQRT1_2, 0, Math.SQRT1_2]; }).join(' ')).toMatch(/rests turned/);
    expect(modelFaults(bytes, { ...kept, spine: [kept.spine[0], ...kept.spine.slice(2)] }, bar).join(' ')).toMatch(/does not hang on the bone before it/);
    // A record of another span, and a solid of another length.
    expect(modelFaults(bytes, { ...kept, restSpanM: { low: kept.restSpanM.low.map((v) => v / 2), high: kept.restSpanM.high } }, bar).join(' ')).toMatch(/the span: on axis 0/);
    expect(modelFaults(bytes, kept, { ...bar, size: [n.size[0], n.size[1], n.size[2] * 2] }).join(' ')).toMatch(/the length: the body runs/);
  });
});

describe('the sheets the built body wears', () => {
  const read = (path: string): Uint8Array | null => { try { return new Uint8Array(readFileSync(resolve(ROOT, path))); } catch { return null; } };
  const text = (path: string): unknown => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'));
  // The table is the one the unit itself names, `units.<unit>.build.models` of the config (the lead's note of Dec 3, 2026, 4:21 PM MT),
  // so that the look asks for it by the unit's name; the folder is the model's own.
  const units = (sources.config as unknown as { units: Record<string, { build?: { models?: string } }> }).units;
  const folder = kept.file.slice(0, kept.file.lastIndexOf('/'));
  const tablePath = units[n.unit].build?.models ?? '';
  /** What is wrong with the path a unit names as the table of its built models: it is a file, and it lies in the folder of the model. */
  const tableFaults = (path: string): string[] => [
    ...(read(path) === null ? [`the unit names "${path}" as its table, and no such file is there`] : []),
    ...(path.slice(0, path.lastIndexOf('/')) === folder ? [] : [`the table "${path}" does not lie beside the model, in "${folder}"`]),
  ];
  const made = sheets.tiles as Record<string, SheetRow>;
  /** The materials of the mesh that wear sheets: those the sheets' script made tiles for. The others wear none. */
  const sheeted = body.material.filter((material) => material in made);
  const bare = body.material.filter((material) => !(material in made));
  const faults = (table: unknown, record = made, reader = read) => sheetFaults(folder, table, record, sheeted, repo.hostedFileMaxMb, reader);
  /** What is wrong with a table that names sheets for a material no sheets were made for: the look would ask for files that are not there. */
  const bareFaults = (table: unknown): string[] => bare.filter((material) => (table as { maps?: Record<string, unknown> }).maps?.[material] !== undefined).map((material) => `${material}: the table names sheets for it, and none were made.`);

  it('lie beside the file, in the table the look reads, a colour, a normal and a height sheet for each material of the mesh that wears sheets, each the bytes its script wrote, and none for a material that wears none', () => {
    expect(body.material.length).toBeGreaterThan(0);
    // Every tile the script made is of a material of the mesh, and the mesh's first material, the hide, wears them.
    expect(sheeted).toEqual(Object.keys(made));
    expect(sheeted).toContain(body.material[0]);
    expect(bareFaults(text(tablePath))).toEqual([]);
    expect(tableFaults(tablePath)).toEqual([]);
    expect(faults(text(tablePath))).toEqual([]);
  });

  it('fails on broken copies: no table entry, a sheet under another name, one that is missing, one changed, one that is no square of a power of two, and a generated picture that was touched', () => {
    const table = text(tablePath) as { maps: Record<string, Record<string, string>> };
    const [material] = sheeted;
    // A table that names sheets for a material that has none (the eye, the teeth), where the body has such a material.
    for (const other of bare.slice(0, 1)) expect(bareFaults({ maps: { ...table.maps, [other]: table.maps[material] } }).join(' ')).toMatch(/none were made/);
    expect(bare.length).toBe(body.material.length - sheeted.length);
    const [kind] = SHEET_KINDS;
    const name = table.maps[material][kind];
    expect(faults({ maps: {} }).join(' ')).toMatch(/names no sheets for it/);
    expect(faults({ maps: { [material]: { ...table.maps[material], [kind]: `other/${name}` } } }).join(' ')).toMatch(/no plain file/);
    expect(faults({ maps: { [material]: { ...table.maps[material], [kind]: `other-${name}` } } }).join(' ')).toMatch(/is not in the folder/);
    const flipped = (path: string): Uint8Array | null => { const bytes = read(path); if (bytes && path.endsWith(name)) bytes[bytes.length - 1] ^= 1; return bytes; };
    expect(faults(table, made, flipped).join(' ')).toMatch(/is not the bytes the script wrote/);
    const wider = (path: string): Uint8Array | null => { const bytes = read(path); if (bytes && path.endsWith(name)) bytes[19] ^= 1; return bytes; };
    expect(faults(table, made, wider).join(' ')).toMatch(/no square with a side that is a power of two/);
    const touched = (path: string): Uint8Array | null => { const bytes = read(path); if (bytes && path === made[material].from) bytes[bytes.length - 1] ^= 1; return bytes; };
    expect(faults(table, made, touched).join(' ')).toMatch(/it was changed/);
    expect(faults(table, {}).join(' ')).toMatch(/does not name it/);
    expect(tableFaults('').join(' ')).toMatch(/no such file is there/);
    expect(tableFaults(`${folder}/other/${tablePath.slice(tablePath.lastIndexOf('/') + 1)}`).join(' ')).toMatch(/no such file is there.*does not lie beside the model/);
    expect(tableFaults(kept.file.replace(n.unit, `${n.unit}-other`)).join(' ')).toMatch(/does not lie beside the model/);
  });
});

/** Animals of this test: on each line, from a body's length in to the line's end by a quarter of a body's length. */
function animals(): Animal[] {
  const out: Animal[] = [];
  n.lines.forEach((line, i) => { for (let alongM = n.size[2]; alongM <= line.lengthM; alongM += n.size[2] / 4) out.push({ line: i, alongM, deepM: 0 }); });
  return out;
}

/** What is wrong with the bones of a tick, read on the file itself as a binary glTF holds nodes; empty where nothing is. */
function boneFaults(bonesOf: (animal: Animal) => { bones: Record<string, BonePose>; joints: readonly (readonly number[])[] }): string[] {
  const faults: string[] = [];
  const names = (file.json.skins?.[0]?.joints ?? []).map((index) => file.json.nodes?.[index]?.name);
  for (const animal of animals()) {
    const at = `line ${animal.line}, ${animal.alongM.toFixed(2)} m along`;
    const skin = bonesOf(animal);
    for (const name of Object.keys(skin.bones)) if (!names.includes(name)) faults.push(`${at}: the rig sets a bone "${name}" the file's skeleton does not hold`);
    const stand = standing(file.json, skin.bones);
    body.spine.forEach((bone, k) => {
      const here = stand.get(bone.name);
      if (!here) return;
      const off = Math.hypot(here.p[0] - skin.joints[k][0], here.p[1] - skin.joints[k][1], here.p[2] - skin.joints[k][2]);
      if (off > JOINT_M) faults.push(`${at}: in the file the bone "${bone.name}" begins ${(off * 1000).toFixed(1)} mm from where the rig's chain has its joint`);
    });
  }
  return faults;
}

describe('the rig on the file\'s skeleton', () => {
  it('sets only bones the file holds, each by its name, and they put the file\'s joints where the rig\'s chain has them', () => {
    expect(animals().length).toBeGreaterThan(n.lines.length);
    expect(boneFaults((animal) => skinOf(animal, n, body))).toEqual([]);
    expect(spineLengthM(body)).toBeCloseTo(n.size[2], 3);
  });

  it('fails on broken copies: a first bone left at the file\'s rest place, turns told in the body\'s frame, and a bone the file lacks', () => {
    const [first, second] = body.spine.map((bone) => bone.name);
    const noPlace = (animal: Animal) => { const skin = skinOf(animal, n, body); return { ...skin, bones: { ...skin.bones, [first]: { q: skin.bones[first].q } } }; };
    expect(boneFaults(noPlace).join('\n')).toMatch(new RegExp(`"${first}" begins \\d+\\.\\d mm from`));
    const inBody = (animal: Animal) => { const skin = skinOf(animal, n, body); return { ...skin, bones: { ...skin.bones, [second]: skin.bones[first] } }; };
    expect(boneFaults(inBody).join('\n')).toMatch(/mm from where the rig's chain has its joint/);
    const renamed = (animal: Animal) => { const skin = skinOf(animal, n, body); return { ...skin, bones: { ...skin.bones, wing: skin.bones[second] } }; };
    expect(boneFaults(renamed).join('\n')).toMatch(/a bone "wing" the file's skeleton does not hold/);
  });

  it('afloat, little of the skin lies over the water: some of the head and some of the back behind it, no more than an eye bump high', () => {
    const dry = (record: typeof body): { count: number; all: number; high: number; head: number; back: number } => {
      const run = n.lines.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
      const animal: Animal = { line: n.lines.indexOf(run), alongM: n.size[2], deepM: 0 };
      const points = bent(file.json, file.bin, skinOf(animal, { ...n, waveReachM: 0 }, record).bones);
      const over = points.filter((p) => p[1] > body.waterOverMiddleM);
      const headEnd = body.nose[2] + HEAD_01 * n.size[2];
      return { count: over.length, all: points.length, high: Math.max(0, ...over.map((p) => p[1] - body.waterOverMiddleM)), head: over.filter((p) => p[2] < headEnd).length, back: over.filter((p) => p[2] >= headEnd).length };
    };
    const afloat = dry(body);
    expect(afloat.head).toBeGreaterThan(0);
    expect(afloat.back).toBeGreaterThan(0);
    expect(afloat.count / afloat.all).toBeLessThan(DRY_MOST_01);
    expect(afloat.high).toBeLessThan(n.eyeM);
    // Broken: the file's plain rest for the rest pose afloat: the back lies dry.
    const flat = dry({ ...body, jointsUpM: body.jointsUpM.map(() => 0) });
    expect(flat.count / flat.all > DRY_MOST_01 || flat.high >= n.eyeM || flat.head === 0).toBe(true);
  });

  it('at its rest in the escape it floats higher by the config\'s number, its back and tail flat behind its neck: the top of the head, the ridge of the back and the crest of the tail\'s root over the water, and no more', () => {
    const spine = body.spine.map((bone) => bone.lengthM);
    const headEnd = body.nose[2] + HEAD_01 * n.size[2];
    const tailFrom = body.nose[2] + spine.slice(0, spine.length / 2).reduce((sum, m) => sum + m, 0);
    // How the body lies at its rest in the escape: floating `upM` higher, with the numbers of `m`; the float itself, as the state has it (what the drawing takes off it again stands in the test after this one).
    const rest = (upM: number, m: typeof n): { count: number; all: number; high: number; head: number; back: number; tail: number; wide: number } => {
      const animal: Animal = { line: n.scatterLines[0], alongM: 0, deepM: 0 - upM };
      const points = bent(file.json, file.bin, skinOf(animal, { ...m, waveReachM: 0, escapeDrawnDownM: 0 }, body).bones);
      const waterM = body.waterOverMiddleM - upM;
      const over = points.filter((p) => p[1] > waterM);
      return {
        count: over.length, all: points.length, high: Math.max(0, ...over.map((p) => p[1] - waterM)), wide: Math.max(0, ...over.map((p) => Math.abs(p[0]))),
        head: over.filter((p) => p[2] < headEnd).length, back: over.filter((p) => p[2] >= headEnd && p[2] < tailFrom).length, tail: over.filter((p) => p[2] >= tailFrom).length,
      };
    };
    expect(n.escapeRestUpM).toBeGreaterThan(0);
    const high = rest(n.escapeRestUpM, n);
    console.log(`ESCAPE REST floating ${n.escapeRestUpM} m higher: ${high.count} of ${high.all} points over the water (head ${high.head}, back ${high.back}, tail ${high.tail}), the highest ${(high.high * 1000).toFixed(0)} mm, the widest ${(high.wide * 1000).toFixed(0)} mm from the middle line`);
    expect(high.head).toBeGreaterThan(0);
    expect(high.back).toBeGreaterThan(0);
    expect(high.tail).toBeGreaterThan(0);
    // No more than that: a small share of the skin, no higher than the body's own height over its middle, and nothing of the legs or the flanks' feet (all within the solid's width).
    expect(high.count / high.all).toBeLessThan(ESCAPE_DRY_MOST_01);
    expect(high.high).toBeLessThan(n.size[1] / 2);
    expect(high.wide).toBeLessThan(n.size[0] / 2);
    // As the one at the landing lies (the number at 0): the specks alone, nothing of the tail.
    const low = rest(0, { ...n, escapeRestUpM: 0 });
    console.log(`ESCAPE REST at 0: ${low.count} of ${low.all} points over the water (head ${low.head}, back ${low.back}, tail ${low.tail})`);
    expect(low.tail).toBe(0);
    expect(low.count / low.all).toBeLessThan(DRY_MOST_01);
    // Broken: lifted as far, the back and tail left to hang as the rest pose afloat has them: the tail stays under.
    const hung = rest(n.escapeRestUpM, { ...n, escapeRestUpM: 0 });
    expect(hung.tail).toBe(0);
    // Broken: lifted four times as far: more of it dry than the picture has.
    const far = rest(4 * n.escapeRestUpM, { ...n, escapeRestUpM: 4 * n.escapeRestUpM });
    expect(far.count / far.all >= ESCAPE_DRY_MOST_01 || far.high >= n.size[1] / 2 || far.wide >= n.size[0] / 2).toBe(true);
  });

  it('each of the two of the escape is drawn lower than it floats by the config\'s number: less of it over the water than at the float itself, some of the head and some of the back still; no state holds the number, and from its gliding height down it is drawn exactly as before', () => {
    const headEnd = body.nose[2] + HEAD_01 * n.size[2];
    const still = { ...n, waveReachM: 0 };
    const none = { ...still, escapeDrawnDownM: 0 };
    // How the body is drawn with the numbers of `m`: what of it stands over the water, the water being where the state's own depth has it.
    const drawn = (animal: Animal, m: typeof n): { count: number; all: number; high: number; head: number; back: number } => {
      const points = bent(file.json, file.bin, skinOf(animal, m, body).bones);
      const waterM = body.waterOverMiddleM + drawnDeepM(animal, m);
      const over = points.filter((p) => p[1] > waterM);
      return { count: over.length, all: points.length, high: Math.max(0, ...over.map((p) => p[1] - waterM)), head: over.filter((p) => p[2] < headEnd).length, back: over.filter((p) => p[2] >= headEnd).length };
    };
    expect(n.escapeDrawnDownM).toBeGreaterThan(0);
    expect(n.escapeDrawnDownM).toBeLessThanOrEqual(n.escapeRestUpM);
    for (const line of n.scatterLines) {
      const rest: Animal = { line, alongM: 0, deepM: 0 - n.escapeRestUpM };
      // At its rest: the whole of the number, in the pose alone; the state's depth stays.
      expect(drawnDeepM(rest, n)).toBeCloseTo(n.escapeDrawnDownM - n.escapeRestUpM, 12);
      expect(skinOf(rest, none, body).pose.p[1] - skinOf(rest, still, body).pose.p[1]).toBeCloseTo(n.escapeDrawnDownM, 12);
      const low = drawn(rest, still);
      const full = drawn(rest, none);
      console.log(`ESCAPE REST drawn ${n.escapeDrawnDownM} m lower than it floats (line ${line}): ${low.count} of ${low.all} points over the water (head ${low.head}, behind it ${low.back}), the highest ${(low.high * 1000).toFixed(0)} mm; at the float itself ${full.count} (head ${full.head}, behind it ${full.back}), the highest ${(full.high * 1000).toFixed(0)} mm`);
      expect(low.count).toBeLessThan(full.count);
      expect(low.high).toBeLessThan(full.high);
      expect(low.head).toBeGreaterThan(0);
      expect(low.back).toBeGreaterThan(0);
      // By the share of its float it has lost it loses the number; from its gliding height down it is drawn exactly as its state has it.
      expect(drawnDeepM({ ...rest, deepM: 0 - n.escapeRestUpM / 2 }, n)).toBeCloseTo((n.escapeDrawnDownM - n.escapeRestUpM) / 2, 12);
      for (const deepM of [0, n.underDepthM / 2, n.underDepthM]) {
        expect(drawnDeepM({ ...rest, deepM }, n)).toBe(deepM);
        expect(JSON.stringify(skinOf({ ...rest, deepM }, still, body))).toBe(JSON.stringify(skinOf({ ...rest, deepM }, none, body)));
      }
    }
    // The one at the landing does not read it.
    const landing: Animal = { line: 0, alongM: n.restM, deepM: 0 };
    expect(drawnDeepM(landing, n)).toBe(drawnDeepM(landing, { ...n, escapeDrawnDownM: 0 }));
  });

  it('at its rest at the landing it is drawn higher by the config\'s number, and while it swims in to it: the top of the head, the ridge of the back and the crest of the tail\'s root over the water, and no more; it keeps the number as it glides off and passes the broken end, and loses it as it slides under; no state holds the number, and in the crossing and under it is drawn exactly as before', () => {
    const spine = body.spine.map((bone) => bone.lengthM);
    const headEnd = body.nose[2] + HEAD_01 * n.size[2];
    const tailFrom = body.nose[2] + spine.slice(0, spine.length / 2).reduce((sum, m) => sum + m, 0);
    const still = { ...n, waveReachM: 0 };
    // How the body is drawn with the numbers of `m`: what of it stands over the water, the water being where the state's own depth has it.
    const drawn = (animal: Animal, m: typeof n): { count: number; all: number; high: number; head: number; back: number; tail: number; wide: number } => {
      const points = bent(file.json, file.bin, skinOf(animal, m, body).bones);
      const waterM = body.waterOverMiddleM + drawnDeepM(animal, m);
      const over = points.filter((p) => p[1] > waterM);
      return {
        count: over.length, all: points.length, high: Math.max(0, ...over.map((p) => p[1] - waterM)), wide: Math.max(0, ...over.map((p) => Math.abs(p[0]))),
        head: over.filter((p) => p[2] < headEnd).length, back: over.filter((p) => p[2] >= headEnd && p[2] < tailFrom).length, tail: over.filter((p) => p[2] >= tailFrom).length,
      };
    };
    const rest: Animal = { line: 0, alongM: n.restM, deepM: 0 };
    const none = { ...still, restUpM: 0 };
    expect(n.restUpM).toBeGreaterThan(0);
    // At its rest and short of it, afloat: the whole of the number, in the pose alone; the state's depth stays 0.
    const swims: Animal = { line: 0, alongM: n.restM - n.swimInM, deepM: 0 };
    for (const animal of [rest, swims]) {
      expect(drawnDeepM(animal, n)).toBe(0 - n.restUpM);
      expect(skinOf(animal, still, body).pose.p[1] - skinOf(animal, none, body).pose.p[1]).toBeCloseTo(n.restUpM, 12);
    }
    const high = drawn(rest, still);
    console.log(`LANDING REST drawn ${n.restUpM} m higher: ${high.count} of ${high.all} points over the water (head ${high.head}, back ${high.back}, tail ${high.tail}), the highest ${(high.high * 1000).toFixed(0)} mm, the widest ${(high.wide * 1000).toFixed(0)} mm from the middle line`);
    expect(high.head).toBeGreaterThan(0);
    expect(high.back).toBeGreaterThan(0);
    expect(high.tail).toBeGreaterThan(0);
    // No more than that: a small share of the skin, no higher than the body's own height over its middle, nothing of the legs or the flanks.
    expect(high.count / high.all).toBeLessThan(ESCAPE_DRY_MOST_01);
    expect(high.high).toBeLessThan(n.size[1] / 2);
    expect(high.wide).toBeLessThan(n.size[0] / 2);
    expect(drawn(swims, still).count).toBe(high.count);
    // As it comes up from under it gains the number by the share it has come up; wholly under it has none of it.
    expect(drawnDeepM({ ...swims, deepM: n.underDepthM / 2 }, n)).toBeCloseTo(n.underDepthM / 2 - n.restUpM / 2, 12);
    expect(drawnDeepM({ ...swims, deepM: n.underDepthM }, n)).toBe(n.underDepthM);
    expect(JSON.stringify(skinOf({ ...swims, deepM: n.underDepthM }, still, body))).toBe(JSON.stringify(skinOf({ ...swims, deepM: n.underDepthM }, none, body)));
    // As it glides off, at the first corner of its line and as it passes the broken end, afloat, it keeps the whole of the number. Its back and tail hang again once it has glided its own length (./rig.ts, `hangs01`), as the rest pose afloat has them: from there on the top of the head and the ridge of the back over the water, less of it than at its rest, and nothing of the tail. On the first tick of its glide it still shows the tail's crest, and no more of itself than at its rest.
    const pass: Animal = { line: 0, alongM: n.passAtM, deepM: 0 };
    const leaves: Animal = { line: 0, alongM: n.restM + n.glideTickM, deepM: 0 };
    expect(drawnDeepM(leaves, n)).toBe(0 - n.restUpM);
    expect(drawn(leaves, still).tail).toBeGreaterThan(0);
    expect(drawn(leaves, still).count).toBeLessThanOrEqual(high.count);
    for (const animal of [{ line: 0, alongM: n.restM + n.size[2] + n.glideTickM, deepM: 0 }, { line: 0, alongM: n.toM.wake, deepM: 0 }, pass, { line: 0, alongM: n.toM.pass, deepM: 0 }] as Animal[]) {
      expect(drawnDeepM(animal, n)).toBe(0 - n.restUpM);
      expect(skinOf(animal, still, body).pose.p[1] - skinOf(animal, none, body).pose.p[1]).toBeCloseTo(n.restUpM, 12);
      const dry = drawn(animal, still);
      expect(dry.head).toBeGreaterThan(0);
      expect(dry.back).toBeGreaterThan(0);
      expect(dry.tail).toBe(0);
      expect(dry.count).toBeLessThan(high.count);
      expect(dry.count / dry.all).toBeLessThan(ESCAPE_DRY_MOST_01);
      expect(dry.high).toBeLessThan(n.size[1] / 2);
    }
    const passes = drawn(pass, still);
    console.log(`THE PASS drawn ${n.restUpM} m higher: ${passes.count} of ${passes.all} points over the water (head ${passes.head}, back ${passes.back}, tail ${passes.tail}), the highest ${(passes.high * 1000).toFixed(0)} mm`);
    // As it slides under past its rest it loses the number over the depth at which only its eyes show: it never rises as it sinks, is never drawn deeper than its state has it, and from that depth down it has none of the number.
    const overM = restUpOverM(pass, n);
    expect(overM).toBe(n.eyesDepthM);
    expect(restUpOverM(rest, n)).toBe(n.underDepthM);
    expect(restUpOverM(swims, n)).toBe(n.underDepthM);
    expect(drawnDeepM({ ...pass, deepM: overM / 2 }, n)).toBeCloseTo(overM / 2 - n.restUpM / 2, 12);
    let was = drawnDeepM(pass, n);
    for (let deepM = n.sinkTickM; deepM <= n.underDepthM; deepM += n.sinkTickM) {
      const now = drawnDeepM({ ...pass, deepM }, n);
      expect(now).toBeGreaterThan(was);
      expect(now).toBeLessThanOrEqual(deepM);
      if (deepM >= overM) expect(now).toBe(deepM);
      was = now;
    }
    // Under after the pass, in the crossing, on the line of the arrival's crossing, and for the two of the escape, the body is drawn exactly as with the number at 0.
    const same: Animal[] = [
      { line: 0, alongM: n.toM.pass, deepM: n.underDepthM }, { line: 0, alongM: n.toM.pass, deepM: n.eyesDepthM }, { line: 0, alongM: n.lines[0].lengthM, deepM: n.eyesDepthM },
      { line: n.crossLine, alongM: n.size[2], deepM: 0 }, ...n.scatterLines.map((line): Animal => ({ line, alongM: 0, deepM: 0 - n.escapeRestUpM })),
    ];
    for (const animal of same) expect(JSON.stringify(skinOf(animal, n, body))).toBe(JSON.stringify(skinOf(animal, { ...n, restUpM: 0 }, body)));
    // Broken: its back and tail carried up to the neck's height at the pass as at its rest: the crest of the tail over the water, which at the judged tick of the broken end has not passed the deck's end (tests/creatures/alligator-judged.test.ts).
    expect(high.tail).toBeGreaterThan(passes.tail);
    // Broken: the pass drawn as its state has it (the number lost on the glide, as it was until Dec 7, 2026): nothing of the tail over the water, and the specks alone.
    const lost = drawn(pass, none);
    console.log(`THE PASS at 0: ${lost.count} of ${lost.all} points over the water (head ${lost.head}, back ${lost.back}, tail ${lost.tail}), the highest ${(lost.high * 1000).toFixed(0)} mm`);
    expect(lost.tail).toBe(0);
    expect(lost.count).toBeLessThan(passes.count);
    expect(lost.count / lost.all).toBeLessThan(DRY_MOST_01);
    // Broken: the number kept in the crossing too (lost over the whole way under, as short of the rest): more than the eyes and the tips of its back would show there.
    const crossing: Animal = { line: 0, alongM: n.lines[0].lengthM, deepM: n.eyesDepthM };
    expect(n.eyesDepthM - n.restUpM * (1 - n.eyesDepthM / n.underDepthM)).toBeLessThan(drawnDeepM(crossing, n));
    // As it lay (the number at 0): the specks alone, nothing of the tail.
    const low = drawn(rest, none);
    console.log(`LANDING REST at 0: ${low.count} of ${low.all} points over the water (head ${low.head}, back ${low.back}, tail ${low.tail})`);
    expect(low.tail).toBe(0);
    expect(low.count / low.all).toBeLessThan(DRY_MOST_01);
    // Broken: drawn four times as far up: more of it dry than the picture has.
    const far = drawn(rest, { ...still, restUpM: 4 * n.restUpM });
    expect(far.count / far.all >= ESCAPE_DRY_MOST_01 || far.high >= n.size[1] / 2 || far.wide >= n.size[0] / 2).toBe(true);
    // Broken: a number under 0.
    const build = (sources.config as unknown as { creatures: { alligator: { build: Record<string, unknown> } } }).creatures.alligator.build;
    const withUp = (restUpM: number): unknown => ({ ...sources, config: { ...sources.config, creatures: { ...(sources.config as unknown as { creatures: Record<string, unknown> }).creatures, alligator: { ...(sources.config as unknown as { creatures: { alligator: Record<string, unknown> } }).creatures.alligator, build: { ...build, restUpM } } } } });
    expect(() => alligatorNumbers(makeWorld(withUp(-0.01) as typeof sources, systems))).toThrow(/restUpM is under 0/);
  });

  it('gliding, the legs lie back along the flanks: each bone of a leg along the bone it hangs on in the file, and so laid the skin passes its solid to a side by less than half the walker\'s body', () => {
    const run = n.lines.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
    const animal: Animal = { line: n.lines.indexOf(run), alongM: n.size[2], deepM: 0 };
    const halfWalkerM = sources.config.walk.bodyWidthM / 2;
    /** With the bones a record gives: the leg bones that do not lie along the bone they hang on, and how far the skin passes the solid to a side. */
    const lying = (set: Record<string, BonePose>): { askew: string[]; passM: number } => {
      const stand = standing(file.json, set);
      const way = (name: string) => { const q = stand.get(name)!.q; return turned([q[0], q[1], q[2], q[3]], [0, 1, 0]); };
      const askew: string[] = [];
      for (const leg of body.legs) leg.bones.forEach((bone, k) => {
        const on = k === 0 ? leg.on : leg.bones[k - 1].name;
        if (dot(way(bone.name), way(on)) < 1 - ALONG_01) askew.push(`"${bone.name}" does not lie along "${on}"`);
      });
      return { askew, passM: Math.max(...bent(file.json, file.bin, set).map((p) => Math.abs(p[0]))) - n.size[0] / 2 };
    };
    const of = (record: SpineRecord) => skinOf(animal, { ...n, waveReachM: 0 }, record).bones;
    expect(body.legs.length).toBeGreaterThan(0);
    const laid = lying(of(body));
    expect(laid.askew).toEqual([]);
    expect(laid.passM).toBeLessThan(halfWalkerM);
    // Broken: the legs left at the file's rest stand out to the sides, farther past the solid than half the walker's body.
    const rest = lying(of({ ...body, legs: [] }));
    expect(rest.askew.length).toBe(body.legs.reduce((sum, leg) => sum + leg.bones.length, 0));
    expect(rest.passM).toBeGreaterThan(halfWalkerM);
    // Broken: only the way from rest handed in, without the bone's turn at rest: no bone of a leg lies along the one it hangs on.
    const bare = of(body);
    for (const leg of body.legs) for (const bone of leg.bones) bare[bone.name] = { q: quatTimes(bare[bone.name].q, [-bone.q[0], -bone.q[1], -bone.q[2], bone.q[3]]) };
    expect(lying(bare).askew.length).toBeGreaterThan(0);
  });
});

/** What is wrong with what the drawing hands in for a slot; empty where nothing is. */
function handFaults(things: DrawList, shown: number): string[] {
  const faults: string[] = [];
  const names = (file.json.skins?.[0]?.joints ?? []).map((index) => file.json.nodes?.[index]?.name);
  if (things.length !== shown) faults.push(`${things.length} things are handed in for ${shown} animals that show`);
  things.forEach((thing, i) => {
    if (thing.is !== 'model') { faults.push(`thing ${i} is no built model`); return; }
    if (thing.file !== kept.file) faults.push(`thing ${i} names the file ${thing.file}, not ${kept.file}`);
    if (thing.standIn !== false) faults.push(`thing ${i} says it is a stand-in`);
    if (thing.node !== undefined) faults.push(`thing ${i} names a node: the body is one skin, drawn whole`);
    const set = Object.keys(thing.bones ?? {});
    if (set.length === 0) faults.push(`thing ${i} sets no bone: the body would lie at the file's rest`);
    for (const name of set) if (!names.includes(name)) faults.push(`thing ${i} sets a bone "${name}" the file's skeleton does not hold`);
  });
  return faults;
}

describe('the drawing of the built body', () => {
  const units = Object.keys(sources.config.units);
  const slot = { beat: 0, animals: [{ line: 0, alongM: n.size[2] * 2, deepM: 0 }, { line: 1, alongM: n.size[2] * 2, deepM: 0 }] };

  it('hands in one thing an animal that shows: the whole file, its place and the bones of the tick, under the animal\'s own part', () => {
    const things = drawing.draw(slot, 0, world);
    expect(faultsOf(things, units)).toEqual([]);
    expect(handFaults(things, slot.animals.length)).toEqual([]);
    expect(things.map((thing) => ('part' in thing ? thing.part : ''))).toEqual([...ALLIGATOR_PARTS]);
    // What is handed in is the rig's skeleton of the tick.
    const skin = skinOf(slot.animals[0], n, body);
    expect(things[0]).toMatchObject({ pose: skin.pose, bones: skin.bones });
    // An animal that has slid wholly under hands nothing in.
    expect(drawing.draw({ beat: 0, animals: [{ line: 0, alongM: n.size[2] * 2, deepM: n.underDepthM }] }, 0, world)).toEqual([]);
  });

  it('fails on broken copies: a thing with a node beside its bones, one with no bones, one with a bone the file lacks, two animals under one part', () => {
    const things = drawing.draw(slot, 0, world);
    const one = things[0] as Extract<DrawList[number], { is: 'model' }>;
    expect(faultsOf([{ ...one, node: body.skin }], units).join(' ')).toMatch(/a node and bones/);
    expect(handFaults([{ ...one, node: body.skin }], 1).join(' ')).toMatch(/names a node/);
    expect(handFaults([{ ...one, bones: {} }], 1).join(' ')).toMatch(/sets no bone/);
    expect(handFaults([{ ...one, bones: { wing: { q: [0, 0, 0, 1] } } }], 1).join(' ')).toMatch(/a bone "wing"/);
    expect(handFaults(things, 1).join(' ')).toMatch(/2 things are handed in for 1/);
    expect(faultsOf([...things, { ...one }], units).join(' ')).toMatch(/stand twice/);
  });
});

describe('the hide the built body carries in its own points', () => {
  // The lead's ruling of Dec 3, 2026, 4:52 PM MT: the hide's tone is one number a point in an attribute of its own beside the
  // look's masks, made by the bake's script, and the look multiplies it onto the sheet; the wet is the masks' green. The names
  // are the record's, which the bake wrote from the file itself.
  const hide: HideRecord = body.hide;
  const skinOfHide = hide.by.find((row) => row.material === kept.material[0])!;
  /** A copy of the file with its text part changed: what the hide's check says of it. */
  const hideOf = (change: (json: Gltf) => void): string => { const { json, bin } = unpack(bytes); change(json); return hideFaults(pack(json, bin), hide).join(' '); };
  /** A copy of the file with one number of one attribute of its first primitive changed: a float as it is, a share held as a whole number as that share of its most. */
  const numberOf = (attribute: string, at: number, value: number): string => {
    const { json, bin } = unpack(bytes);
    const acc = json.accessors![json.meshes![0].primitives[0].attributes[attribute]];
    const view = json.bufferViews![acc.bufferView];
    const numbers = bin.slice();
    const data = new DataView(numbers.buffer, numbers.byteOffset);
    const start = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    if (acc.componentType === WHOLE_SHORT.type) data.setUint16(start + at * WHOLE_SHORT.bytes, Math.round(value * WHOLE_SHORT.most), true);
    else if (acc.componentType === WHOLE_BYTE.type) data.setUint8(start + at * WHOLE_BYTE.bytes, Math.round(value * WHOLE_BYTE.most));
    else data.setFloat32(start + at * Float32Array.BYTES_PER_ELEMENT, value, true);
    return hideFaults(pack(json, numbers), hide).join(' ');
  };
  /** A copy of the file with one number of the look's masks changed on every point of its first primitive (the masks are shares held as whole numbers). */
  const everyMaskOf = (at: number, value: number): string => {
    const { json, bin } = unpack(bytes);
    const acc = json.accessors![json.meshes![0].primitives[0].attributes[hide.masks]];
    const view = json.bufferViews![acc.bufferView];
    const whole = acc.componentType === WHOLE_SHORT.type ? WHOLE_SHORT : WHOLE_BYTE;
    expect([WHOLE_SHORT.type, WHOLE_BYTE.type]).toContain(acc.componentType);
    const width = acc.type === 'VEC4' ? 4 : 3;
    const stride = view.byteStride ?? width * whole.bytes;
    const numbers = bin.slice();
    const data = new DataView(numbers.buffer, numbers.byteOffset);
    const start = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    for (let i = 0; i < acc.count; i++) {
      if (whole === WHOLE_SHORT) data.setUint16(start + i * stride + at * whole.bytes, Math.round(value * whole.most), true);
      else data.setUint8(start + i * stride + at * whole.bytes, Math.round(value * whole.most));
    }
    return hideFaults(pack(json, numbers), hide).join(' ');
  };
  /** Where the masks of the first point stand in their row: red, the wet, the sky, and where the file holds a fourth number, that. */
  const [RED, WET, OPEN, FOURTH] = [0, 1, 2, 3];

  it('holds, on every point of every material, the tone as one float and the look\'s masks with the wet in their green, as its record says', () => {
    expect(hideFaults(bytes, hide)).toEqual([]);
    // The hide is no one tone: darker than its sheet on the back and paler than it low on the flank and under the jaw; and wet in places only.
    expect(skinOfHide.toneFrom).toBeLessThan(1);
    expect(skinOfHide.toneTo).toBeGreaterThan(1);
    expect(skinOfHide.wetMost).toBeGreaterThan(0);
    // Moss in flecks alone: on some points, never on all of them.
    expect(skinOfHide.mossShare).toBeGreaterThan(0);
    expect(skinOfHide.mossShare).toBeLessThan(1);
    const first = file.json.meshes![0].primitives[0];
    const wet = sharesOf(file.json, file.bin, first.attributes[hide.masks]).map((row) => row[1]);
    expect(wet.some((share) => share === 0)).toBe(true);
    expect(wet.some((share) => share > 0)).toBe(true);
  });

  it('fails on broken copies: no tone, a tone under another name, a tone held as shares of a whole number, a tone of nought, no masks, moss, a hide that is not open, a wet its record does not say, a hide that shows through, and a record of another tone', () => {
    const first = (json: Gltf) => json.meshes![0].primitives[0].attributes;
    expect(hideOf((json) => { delete first(json)[hide.tone]; })).toMatch(/carry no /);
    expect(hideOf((json) => { const at = first(json)[hide.tone]; delete first(json)[hide.tone]; first(json)[`${hide.tone}_2`] = at; })).toMatch(/carry no /);
    expect(hideOf((json) => { json.accessors![first(json)[hide.tone]].normalized = true; })).toMatch(/is not one float/);
    expect(hideOf((json) => { json.accessors![first(json)[hide.tone]].type = 'VEC2'; })).toMatch(/is not one float/);
    expect(numberOf(hide.tone, 0, 0)).toMatch(/not over nought/);
    expect(hideOf((json) => { delete first(json)[hide.masks]; })).toMatch(/the masks: the points of .* carry no /);
    // Moss in flecks alone: red 1 on every point is a coat of it, and more points than the record's share; and a record that says no moss fails on the file's own flecks.
    expect(everyMaskOf(RED, 1)).toMatch(/holds moss .* more than the share its record says/);
    expect(hideFaults(bytes, { ...hide, by: hide.by.map((row) => ({ ...row, mossShare: 0 })) }).join(' ')).toMatch(/holds moss/);
    expect(numberOf(hide.masks, OPEN, 0)).toMatch(/is not open everywhere/);
    expect(numberOf(hide.masks, WET, 1)).toMatch(/the wet of .* reaches/);
    if (file.json.accessors![first(file.json)[hide.masks]].type === 'VEC4') expect(numberOf(hide.masks, FOURTH, 0)).toMatch(/a fourth number that is not one/);
    expect(hideFaults(bytes, { ...hide, by: hide.by.map((row) => ({ ...row, toneFrom: row.toneFrom / 2 })) }).join(' ')).toMatch(/its record says/);
    expect(hideFaults(bytes, { ...hide, by: hide.by.slice(1) }).join(' ')).toMatch(/says nothing of the hide/);
    expect(hideFaults(bytes, { ...hide, by: [...hide.by, { ...hide.by[0], material: 'other' }] }).join(' ')).toMatch(/which the file lacks/);
  });
});
