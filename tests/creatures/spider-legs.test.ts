// The spider's two files hold one skin (the deputy's note n4342 of Dec 11, 2026, 11:14 PM MT, point 3: fewer rings on
// the thinner file's legs stand only "if the outline of the thinner file's leg holds against the whole file's by a
// measured figure in your test"). The thinner file takes fewer hairs and nothing else: every place of its skin, the
// points whose coat is over nought (./body.json, coat), is a place of the whole file's skin to the last bit, and the
// whole file's skin has no place the thinner file lacks. The measured figure is so the count of places in one file
// alone, and it is nought: the legs' outline of the tiers that draw fewer is the outline the film tier draws.
// Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lighterFiles, modelFile } from '../../src/creatures/spider/draw.ts';
import body from '../../src/creatures/spider/body.json';
import { ROOT, hallWorld } from './hall.ts';
import { rowsOf, unpack, type Gltf } from './model.ts';

const world = hallWorld(true);
const open = (path: string) => unpack(new Uint8Array(readFileSync(resolve(ROOT, path))));
const whole = open(modelFile(world));
/** The thinner file: the one the drawing hands to every tier the body's record names under thin. */
const thinPaths = [...new Set(Object.values(lighterFiles(world)))];
const thin = open(thinPaths[0]);

const placeOf = (row: readonly number[]): string => row.join(' ');
/** The numbers of the points of a file, by the name of an attribute of its one mesh. */
function numbers(json: Gltf, bin: Uint8Array, name: string): number[][] {
  const index = json.meshes?.[0]?.primitives[0]?.attributes[name];
  return index === undefined ? [] : rowsOf(json, bin, index);
}
/** The places of a file's skin: where its points whose coat is over nought stand, each place once. */
function skinOf(json: Gltf, bin: Uint8Array, coat: string): Set<string> {
  const at = numbers(json, bin, 'POSITION');
  const long = numbers(json, bin, coat);
  return new Set(at.filter((_, i) => long[i]?.[0] > 0).map(placeOf));
}
/** What is wrong with a thinner file's skin beside the whole file's: a skin in each, and no place in one alone. */
function skinFaults(wholeSkin: ReadonlySet<string>, thinSkin: ReadonlySet<string>): string[] {
  const faults: string[] = [];
  if (wholeSkin.size === 0 || thinSkin.size === 0) faults.push(`the skin: the whole file has ${wholeSkin.size} places of skin, the thinner file ${thinSkin.size}.`);
  const lost = [...wholeSkin].filter((place) => !thinSkin.has(place)).length;
  const strange = [...thinSkin].filter((place) => !wholeSkin.has(place)).length;
  if (lost > 0) faults.push(`the skin: ${lost} places of the whole file's skin are not in the thinner file.`);
  if (strange > 0) faults.push(`the skin: ${strange} places of the thinner file's skin are not in the whole file.`);
  return faults;
}
/** A copy of a file's numbers with those of one attribute of some points written anew: for the broken copies. */
function rewritten(json: Gltf, bin: Uint8Array, name: string, points: readonly number[], to: readonly number[]): Uint8Array {
  const acc = json.accessors![json.meshes![0].primitives[0].attributes[name]];
  const bv = json.bufferViews![acc.bufferView];
  const each = Float32Array.BYTES_PER_ELEMENT;
  const stride = bv.byteStride ?? to.length * each;
  const copy = new Uint8Array(bin);
  const view = new DataView(copy.buffer, (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  for (const point of points) to.forEach((value, c) => view.setFloat32(point * stride + c * each, value, true));
  return copy;
}

const wholeSkin = skinOf(whole.json, whole.bin, body.coat.attribute);
const thinSkin = skinOf(thin.json, thin.bin, body.thin.coat.attribute);

describe('the spider\'s two files hold one skin', () => {
  it('has one thinner file, and its record counts as many points of skin as the whole file\'s', () => {
    const countFaults = (wholeOver: number, thinOver: number): string[] => (wholeOver === thinOver && wholeOver > 0 ? [] : [`the records: ${wholeOver} points of skin in the whole file, ${thinOver} in the thinner file.`]);
    expect(thinPaths.length).toBe([thinPaths[0]].length);
    expect(countFaults(body.coat.over0, body.thin.coat.over0)).toEqual([]);
    // Broken: a record of the thinner file with one point of skin fewer, and records of no skin.
    expect(countFaults(body.coat.over0, body.thin.coat.over0 - [body.thin].length).join(' ')).toMatch(/points of skin/);
    expect(countFaults(0, 0).join(' ')).toMatch(/points of skin/);
  });

  it('keeps every place of the whole file\'s skin in the thinner file, and none of its own', () => {
    expect(skinFaults(wholeSkin, thinSkin)).toEqual([]);
    const at = numbers(thin.json, thin.bin, 'POSITION');
    const long = numbers(thin.json, thin.bin, body.thin.coat.attribute);
    // Broken: one point of the thinner file's skin moved to where a hair's point stands, off the skin.
    const hair = at.findIndex((row, i) => !(long[i][0] > 0) && !wholeSkin.has(placeOf(row)));
    const first = long.findIndex((row) => row[0] > 0);
    expect(hair).toBeGreaterThanOrEqual(0);
    const moved = rewritten(thin.json, thin.bin, 'POSITION', [first], at[hair]);
    expect(skinFaults(wholeSkin, skinOf(thin.json, moved, body.thin.coat.attribute)).join(' ')).toMatch(/places of the thinner file's skin are not in the whole file/);
    // Broken: the points at one place of the thinner file's skin with no coat, so that the place is skin no more.
    const there = at.flatMap((row, i) => (placeOf(row) === placeOf(at[first]) ? [i] : []));
    const bared = rewritten(thin.json, thin.bin, body.thin.coat.attribute, there, [0]);
    expect(skinFaults(wholeSkin, skinOf(thin.json, bared, body.thin.coat.attribute)).join(' ')).toMatch(/places of the whole file's skin are not in the thinner file/);
    // Broken: a file with no skin at all.
    expect(skinFaults(wholeSkin, new Set()).join(' ')).toMatch(/places of skin/);
  });
});
