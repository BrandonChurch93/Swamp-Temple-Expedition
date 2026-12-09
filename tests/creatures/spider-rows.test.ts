// The rows of the spider's legs and of its fangs (src/creatures/spider/parts.json) read as built. This file holds what those rows
// claim (the lead's ruling of Dec 9, 2026, 2:34 PM MT, given by the deputy's note n3548: "a test that holds the claim of the rows:
// legs and fangs are drawn by the built file"). Held here, each shown once failing on a broken copy of what it guards:
// 1. at every tick of the fight the spider's drawing hands in the one built file and nothing else, no stand-in under any id, and
//    the tick sets every bone of the built legs and of the built fangs;
// 2. that file, and each thinner file drawn in its place, holds the legs and the fangs: every leg bone and both fang bones of the
//    body's record are joints of its skin, and triangles of the skin hang on each of them;
// 3. the rows of the legs and of the fangs name those files and the script of the file's record, as the body's row does;
// 4. the boxes the fight is measured by are no things to draw and carry no flag of a stand-in, and no file of code that the rows
//    name makes a stand-in.
// It holds what is drawn, not that it passes: no picture is drawn or judged here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf, type BuiltModel, type DrawList } from '../../src/core/draw.ts';
import { SPIDER_BOXES, SPIDER_PART, boxes, drawing, lighterFiles, modelFile, type MeasuredBox } from '../../src/creatures/spider/draw.ts';
import { SPIDER } from '../../src/creatures/spider/rig.ts';
import body from '../../src/creatures/spider/body.json';
import record from '../../src/creatures/spider/model.json';
import { measuredFaults } from './checks.ts';
import { ROOT, atCutWebs, fighter, hallWorld, run, sources, type Tick } from './hall.ts';
import { WHOLE_BYTE, WHOLE_SHORT, sharesOf, unpack, type Gltf } from './model.ts';

const world = hallWorld(true);
const units = Object.keys(sources.config.units);
/** The longest run of this file, in ticks: the tests' own, as tests/creatures/spider.test.ts has it. */
const MAX_TICKS = 1500;
/** The boxes a leg is measured by: its upper bone and its lower (src/creatures/spider/draw.ts, `boxes`). */
const BOXES_A_LEG = 2;
/** The fight from the cut webs to the spider's fall, the walker striking and stepping back: every action of the rig from the drop on. */
const fight: Tick[] = run(world, atCutWebs(world, sources.config.seed), MAX_TICKS, fighter(world, { hits: true, stepsBack: true }));

/** The bones of the built legs and of the built fangs, by the names the body's record gives them. */
const LEG_BONES: string[] = body.legs.flatMap((leg) => [leg.upper, leg.lower, leg.foot]);
const FANG_BONES: string[] = [...body.fangs];
/** The file the drawing hands in and each thinner file drawn in its place at a tier, as paths from the root of the repo. */
const FILES: string[] = [modelFile(world), ...new Set(Object.values(lighterFiles(world)))];

/** What is wrong with a list the spider hands in at a tick, if its legs and fangs are to be drawn by the built file alone. */
function drawnFaults(list: DrawList): string[] {
  const out: string[] = [];
  const flagged = standInsOf(list);
  if (flagged.length > 0) out.push(`the list holds ${flagged.length} stand-in(s): ${flagged.map((thing) => `${thing.part}${thing.piece ? ` / ${thing.piece}` : ''}`).join(', ')}`);
  const models = list.filter((thing): thing is BuiltModel => thing.is === 'model');
  if (list.length !== 1 || models.length !== 1) return [...out, `the list holds ${list.length} thing(s), ${models.length} of them a built file: the one built file alone is asked`];
  const [model] = models;
  if ((model.standIn as boolean) !== false) out.push('the built file carries the flag of a stand-in');
  if (model.part !== SPIDER_PART) out.push(`the built file is handed in under "${model.part}", not under "${SPIDER_PART}"`);
  if (model.file !== FILES[0]) out.push(`the file handed in is ${model.file}, not ${FILES[0]}`);
  if (JSON.stringify(model.files ?? {}) !== JSON.stringify(lighterFiles(world))) out.push('the thinner files handed in are not those the body\'s record names');
  for (const name of [...LEG_BONES, ...FANG_BONES]) {
    const q: unknown = model.bones?.[name]?.q;
    if (!Array.isArray(q) || q.length !== 4 || !q.every((v) => typeof v === 'number' && Number.isFinite(v))) out.push(`the tick sets no turn of the bone ${name}`);
  }
  return out;
}

/** The whole number a file may hold the points of its triangles in, beside the two of ./model.ts (the Khronos glTF 2.0 text, Accessor data types): the format's, not the build's. */
const WHOLE_LONG = { type: 5125, bytes: 4 } as const;
const WHOLE_BYTES: Record<number, number> = { [WHOLE_BYTE.type]: WHOLE_BYTE.bytes, [WHOLE_SHORT.type]: WHOLE_SHORT.bytes, [WHOLE_LONG.type]: WHOLE_LONG.bytes };
const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** The numbers of an accessor of whole numbers that are no shares, as rows: the joints a point hangs on, the points of the triangles. Anything else gives none. */
function wholeRows(json: Gltf, bin: Uint8Array, index: number | undefined): number[][] {
  const acc = index === undefined ? undefined : json.accessors?.[index];
  const bv = acc ? json.bufferViews?.[acc.bufferView] : undefined;
  const bytes = acc ? WHOLE_BYTES[acc.componentType] : undefined;
  if (!acc || !bv || !bytes || acc.normalized) return [];
  const width = WIDTH[acc.type] ?? 0;
  const stride = bv.byteStride ?? width * bytes;
  const view = new DataView(bin.buffer, bin.byteOffset + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  const read = (at: number): number => (bytes === WHOLE_BYTE.bytes ? view.getUint8(at) : bytes === WHOLE_SHORT.bytes ? view.getUint16(at, true) : view.getUint32(at, true));
  return Array.from({ length: acc.count }, (_, i) => Array.from({ length: width }, (_, c) => read(i * stride + c * bytes)));
}

/** A skin as far as this file reads it: its joints by name, for every point the joint it hangs on most heavily (a place in `joints`), and its triangles as three points each. */
interface Hung { joints: (string | undefined)[]; heaviest: number[]; triangles: number[][] }

function hungOf(json: Gltf, bin: Uint8Array): Hung {
  const prim = json.meshes?.[0]?.primitives[0] as { attributes: Record<string, number>; indices?: number } | undefined;
  const joints = (json.skins?.[0]?.joints ?? []).map((index) => json.nodes?.[index]?.name);
  const bound = wholeRows(json, bin, prim?.attributes.JOINTS_0);
  const shares = prim?.attributes.WEIGHTS_0 === undefined ? [] : sharesOf(json, bin, prim.attributes.WEIGHTS_0);
  const heaviest = bound.map((row, i) => row[(shares[i] ?? []).reduce((best, share, k, all) => (share > all[best] ? k : best), 0)]);
  const corners = wholeRows(json, bin, prim?.indices).map((row) => row[0]);
  const triangles = Array.from({ length: Math.floor(corners.length / 3) }, (_, t) => corners.slice(t * 3, t * 3 + 3));
  return { joints, heaviest, triangles };
}

/**
 * What is wrong with a skin that is to hold the named bones as drawn things: each is a joint of the skin, and triangles hang on it.
 * A triangle hangs on the joint that two or all three of its points hang on most heavily; one whose points hang on three joints
 * counts for none.
 */
function hangFaults(hung: Hung, names: readonly string[]): string[] {
  const out: string[] = [];
  const count = new Map<number, number>();
  for (const [a, b, c] of hung.triangles) {
    const [x, y, z] = [hung.heaviest[a], hung.heaviest[b], hung.heaviest[c]];
    const on = x === y || x === z ? x : y === z ? y : null;
    if (on !== null && on !== undefined) count.set(on, (count.get(on) ?? 0) + 1);
  }
  for (const name of names) {
    const at = hung.joints.indexOf(name);
    if (at < 0) out.push(`${name} is no joint of the skin`);
    else if ((count.get(at) ?? 0) === 0) out.push(`no triangle of the skin hangs on ${name}`);
  }
  return out;
}

interface Row { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }
const register = (sources.config as unknown as { tools: { parts: { file: string; folders: { creatures: string }; madeBy: Record<string, string[]>; scriptMade: string } } }).tools.parts;
/** The state of the register that a part made by script reads as, and the first other one: the config's names. */
const BUILT_STATE = Object.keys(register.madeBy).find((state) => register.madeBy[state].includes(register.scriptMade))!;
const OTHER_STATE = Object.keys(register.madeBy).find((state) => state !== BUILT_STATE)!;
const list = JSON.parse(readFileSync(resolve(ROOT, register.folders.creatures, SPIDER, register.file), 'utf8')) as { unit: string; parts: Row[] };

/** What is wrong with the rows of the named ids, if each is to say that its part is drawn by the built file. */
function rowFaults(rows: readonly Row[], ids: readonly string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const row = rows.find((r) => r.id === id);
    if (!row) { out.push(`${id} is no row of the list`); continue; }
    if (row.state !== BUILT_STATE) out.push(`${id} reads "${row.state}", not "${BUILT_STATE}"`);
    if (row.madeOf?.by !== register.scriptMade) out.push(`${id} is made by "${String(row.madeOf?.by)}", not by "${register.scriptMade}"`);
    const script = row.madeOf?.script;
    if (!script || script.branch !== record.script.branch || script.commit !== record.script.commit || script.path !== record.script.path) out.push(`${id} does not name the script of the built file's record`);
    for (const file of FILES) if (!row.madeOf?.files?.includes(file)) out.push(`${id} does not name the file ${file}`);
  }
  return out;
}

/** What is wrong with a file of code, if nothing in it is to make a stand-in: the kind and the flag of the drawing contract (src/core/draw.ts, `StandIn`). */
function flagFaults(path: string, text: string): string[] {
  const out: string[] = [];
  text.split('\n').forEach((line, i) => {
    if (/standIn\s*:\s*true/.test(line)) out.push(`${path}, line ${i + 1}: it sets the flag of a stand-in`);
    if (/is\s*:\s*['"`]standin['"`]/.test(line)) out.push(`${path}, line ${i + 1}: it makes a thing of the kind of a stand-in`);
  });
  return out;
}

describe('the spider\'s legs and fangs: drawn by the built file (the claim of their rows)', () => {
  it('at every tick of the fight the one built file alone is handed in, with every bone of its legs and fangs set, and no stand-in', () => {
    expect(fight.length).toBeGreaterThan(0);
    for (const t of fight) expect(drawnFaults(drawing.draw(t.spider, t.state.tick, world)), `tick ${t.state.tick}`).toEqual([]);
    // Broken: the list of a tick with a box of the legs handed in beside the file as a stand-in; with the file twice; with a fang's bone left unset; with the file of another path.
    const [model] = drawing.draw(fight[0].spider, fight[0].state.tick, world) as unknown as BuiltModel[];
    const box = boxes(fight[0].spider, fight[0].state.tick, world).find((b) => b.part === SPIDER_BOXES.legs)!;
    expect(drawnFaults([model, { ...box, is: 'standin' as const, standIn: true as const }]).join('\n')).toMatch(new RegExp(`the list holds 1 stand-in\\(s\\): ${SPIDER_BOXES.legs}`));
    expect(drawnFaults([model, { ...model, piece: 'again' }]).join('\n')).toMatch(/the list holds 2 thing\(s\), 2 of them a built file/);
    const { [FANG_BONES[0]]: gone, ...rest } = model.bones!;
    void gone;
    expect(drawnFaults([{ ...model, bones: rest }])).toEqual([`the tick sets no turn of the bone ${FANG_BONES[0]}`]);
    expect(drawnFaults([{ ...model, file: `${model.file}.other` }]).join('\n')).toMatch(/the file handed in is /);
  });

  it('the built file and each thinner file hold the legs and the fangs: every such bone is a joint of the skin and triangles hang on it', () => {
    expect(LEG_BONES.length).toBeGreaterThanOrEqual(body.legs.length);
    expect(FANG_BONES.length).toBeGreaterThan(0);
    expect(new Set([...LEG_BONES, ...FANG_BONES]).size).toBe(LEG_BONES.length + FANG_BONES.length);
    for (const path of FILES) {
      const file = unpack(new Uint8Array(readFileSync(resolve(ROOT, path))));
      const hung = hungOf(file.json, file.bin);
      expect(hung.triangles.length, path).toBeGreaterThan(0);
      expect(hung.heaviest.length, path).toBeGreaterThan(0);
      expect(hangFaults(hung, [...LEG_BONES, ...FANG_BONES]), path).toEqual([]);
      // Broken: a skin that does not hold a fang's bone; one whose points on a fang hang on the body instead; the same for a bone of a leg.
      expect(hangFaults({ ...hung, joints: hung.joints.map((name) => (name === FANG_BONES[0] ? undefined : name)) }, FANG_BONES), path).toEqual([`${FANG_BONES[0]} is no joint of the skin`]);
      const onBody = hung.joints.indexOf(body.body);
      for (const name of [FANG_BONES[FANG_BONES.length - 1], LEG_BONES[0], LEG_BONES[LEG_BONES.length - 1]]) {
        const at = hung.joints.indexOf(name);
        expect(hangFaults({ ...hung, heaviest: hung.heaviest.map((joint) => (joint === at ? onBody : joint)) }, [...LEG_BONES, ...FANG_BONES]), path).toEqual([`no triangle of the skin hangs on ${name}`]);
      }
    }
  });

  it('the rows of the legs and of the fangs name the built file, each thinner file and the script of its record, as the body\'s row does', () => {
    const ids = [SPIDER_BOXES.legs, SPIDER_BOXES.fangs];
    expect(rowFaults(list.parts, [SPIDER_PART, ...ids])).toEqual([]);
    const ofBody = list.parts.find((row) => row.id === SPIDER_PART)!;
    for (const id of ids) expect(list.parts.find((row) => row.id === id)!.madeOf, id).toEqual(ofBody.madeOf);
    // Broken: a row of the legs that reads another state; one made another way; one of another script; one that does not name the file; no row at all.
    const changed = (change: (row: Row) => Row): string => rowFaults(list.parts.map((row) => (row.id === SPIDER_BOXES.legs ? change(row) : row)), ids).join('\n');
    expect(changed((row) => ({ ...row, state: OTHER_STATE }))).toMatch(new RegExp(`${SPIDER_BOXES.legs} reads "${OTHER_STATE}", not "${BUILT_STATE}"`));
    expect(changed((row) => ({ ...row, madeOf: { ...row.madeOf, by: register.madeBy[OTHER_STATE][0] } }))).toMatch(/is made by /);
    expect(changed((row) => ({ ...row, madeOf: { ...row.madeOf, script: { ...row.madeOf.script!, commit: `${row.madeOf.script!.commit}0` } } }))).toMatch(/does not name the script of the built file's record/);
    expect(changed((row) => ({ ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((file) => file !== FILES[0]) } }))).toMatch(new RegExp(`does not name the file ${FILES[0]}`));
    expect(rowFaults(list.parts.filter((row) => row.id !== SPIDER_BOXES.fangs), ids)).toEqual([`${SPIDER_BOXES.fangs} is no row of the list`]);
  });

  it('the boxes the fight is measured by are no things to draw and carry no flag, and no file of code the rows name makes a stand-in', () => {
    for (const t of fight) {
      const grey = boxes(t.spider, t.state.tick, world);
      expect(measuredFaults(grey, units), `tick ${t.state.tick}`).toEqual([]);
      expect(standInsOf(grey as unknown as DrawList), `tick ${t.state.tick}`).toEqual([]);
    }
    const grey = boxes(fight[0].spider, fight[0].state.tick, world);
    expect([...new Set(grey.map((box) => box.part))].sort()).toEqual(Object.values(SPIDER_BOXES).sort());
    // The rig measures as many legs and fangs as the built file's record has.
    expect(grey.filter((box) => box.part === SPIDER_BOXES.legs).length).toBe(BOXES_A_LEG * body.legs.length);
    expect(grey.filter((box) => box.part === SPIDER_BOXES.fangs).length).toBe(body.fangs.length);
    // Handed to the drawing contract all the same, every box is turned away: it is no kind of thing the contract draws.
    const turnedAway = faultsOf(grey as unknown as DrawList, units);
    expect(turnedAway.length).toBe(grey.length);
    for (const fault of turnedAway) expect(fault).toMatch(/"measure" is not a kind of thing of the contract/);
    // Broken: a box with the flag put back; one called a stand-in; one of a unit of nowhere; the same box twice; one with a size of nought; one whose turn is no unit.
    const one = (change: Partial<Record<keyof MeasuredBox | 'standIn', unknown>>): string => measuredFaults([{ ...grey[0], ...change } as unknown as MeasuredBox], units).join('\n');
    expect(one({ standIn: true })).toMatch(/it carries the flag of a stand-in/);
    expect(one({ is: 'standin' })).toMatch(/it is called "standin", not a measure/);
    expect(one({ unit: `${grey[0].unit} of nowhere` })).toMatch(/is not a unit of the config/);
    expect(measuredFaults([grey[0], grey[0]], units).join('\n')).toMatch(/its part and piece stand twice among the boxes/);
    expect(one({ shape: { kind: 'box', size: [grey[0].shape.size[0], 0, grey[0].shape.size[2]] } })).toMatch(/the sizes of its box are not three numbers above zero/);
    expect(one({ pose: { p: grey[0].pose.p, q: grey[0].pose.q.map((v) => v * 2) } })).toMatch(/its turn is not a unit quaternion/);
    // Broken: a list in which two of the boxes are no objects, before a whole one: each is named, and the check goes on to the next.
    expect(measuredFaults([null, grey.length, grey[0]] as unknown as MeasuredBox[], units)).toEqual(['box 0: it is not a box to measure by', 'box 1: it is not a box to measure by']);
    expect(measuredFaults([undefined, { ...grey[0], standIn: true }] as unknown as MeasuredBox[], units)).toEqual(['box 0: it is not a box to measure by', `box 1 (${grey[0].part} / ${grey[0].piece}): it carries the flag of a stand-in`]);
    // The code: every file of TypeScript that the three rows name, read as text.
    const code = [...new Set(list.parts.flatMap((row) => row.madeOf.files))].filter((path) => path.endsWith('.ts'));
    expect(code.length).toBeGreaterThan(0);
    for (const path of code) expect(flagFaults(path, readFileSync(resolve(ROOT, path), 'utf8'))).toEqual([]);
    // Broken: the line the boxes were made by before, with the kind and the flag of a stand-in.
    expect(flagFaults('a broken copy', 'out.push({ is: \'standin\', part, unit: n.unit, standIn: true, piece });')).toEqual(['a broken copy, line 1: it sets the flag of a stand-in', 'a broken copy, line 1: it makes a thing of the kind of a stand-in']);
  });
});
