// The colour sheets of the built things the hands hold, read the way the look reads a sheet.
//
// The look lays a maker's sheet on a surface by its material's name (src/world/maps.ts): row 0 of the file is
// v = 1 of the mesh's TEXCOORD_0. A sheet of the hands does not tile: each face has its own place on it, and
// what lies between the places, and all round the rim, is the sheet's empty ground, one flat colour. A sheet handed in the other way up
// has the same size, the same bytes' worth of colour and every corner inside the tile, so no test of a size or
// of a box finds it: the corners then lie on the ground. This test reads the pixels under the corners.
// Found on Dec 3, 2026, 4:18 PM MT, in a still from the walker's eye under the look of batch 13: the tin of
// the lantern was drawn in black blots.
import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { decodePng } from '../../tools/lib/png.mjs';

const record = JSON.parse(readFileSync(rootPath('src', 'hands', 'model.json'), 'utf8'));
const folder = dirname(rootPath(...record.tools.table.file.split('/')));
const table = JSON.parse(readFileSync(rootPath(...record.tools.table.file.split('/')), 'utf8'));
// The hands' own files, the full and the lighter, lie in the folder of that table (src/hands/rig.test.ts holds
// that): the sheet of their skin is a row of the same table and is read here the same way.
const build = readConfig().hands.build;
const handFiles = [build.models, ...Object.values(build.lighterModels)].flatMap((files) => Object.values(files)).map((path) => basename(path));

/** The corners of a .glb's faces by the name of the material they wear: each [u, v] of TEXCOORD_0. */
function cornersByMaterial(path) {
  const bytes = readFileSync(path);
  const jsonLength = bytes.readUInt32LE(12);
  const head = 20;
  const doc = JSON.parse(bytes.toString('utf8', head, head + jsonLength));
  const blob = bytes.subarray(head + jsonLength + 8, head + jsonLength + 8 + bytes.readUInt32LE(head + jsonLength));
  const FLOAT = 5126;
  const out = {};
  for (const mesh of doc.meshes) {
    for (const primitive of mesh.primitives) {
      const name = doc.materials[primitive.material].name;
      const index = primitive.attributes.TEXCOORD_0;
      if (index === undefined) continue;
      const accessor = doc.accessors[index];
      expect(accessor.componentType, `${path}: ${name}`).toBe(FLOAT);
      expect(accessor.type, `${path}: ${name}`).toBe('VEC2');
      const view = doc.bufferViews[accessor.bufferView];
      const width = 2 * Float32Array.BYTES_PER_ELEMENT;
      const stride = view.byteStride ?? width;
      const from = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
      const list = (out[name] ??= []);
      for (let i = 0; i < accessor.count; i += 1) list.push([blob.readFloatLE(from + i * stride), blob.readFloatLE(from + i * stride + Float32Array.BYTES_PER_ELEMENT)]);
    }
  }
  return out;
}

/**
 * The empty ground of a sheet: the colour most of its rim has. The bake draws the places in from the rim, so the
 * rim is ground nearly all the way round, one flat colour, and it is the same rim with the sheet either way up.
 */
function groundOf(picture) {
  const at = (x, y) => { const i = (y * picture.width + x) * picture.channels; return (picture.data[i] << 16) | (picture.data[i + 1] << 8) | picture.data[i + 2]; };
  const count = new Map();
  const add = (colour) => count.set(colour, (count.get(colour) ?? 0) + 1);
  for (let x = 0; x < picture.width; x += 1) { add(at(x, 0)); add(at(x, picture.height - 1)); }
  for (let y = 0; y < picture.height; y += 1) { add(at(0, y)); add(at(picture.width - 1, y)); }
  const [colour, most] = [...count].sort((a, b) => b[1] - a[1])[0];
  // More than half of the rim is that one colour: a sheet with no ground to tell by would not be read here.
  expect(most).toBeGreaterThan((picture.width + picture.height));
  return colour;
}

/** The share of corners that lie on the ground of a sheet, with row 0 of the file at v = `top`. */
function onGround(picture, ground, corners, top) {
  let on = 0;
  for (const [u, v] of corners) {
    const x = Math.min(picture.width - 1, Math.max(0, Math.floor(u * picture.width)));
    const down = top === 1 ? 1 - v : v;
    const y = Math.min(picture.height - 1, Math.max(0, Math.floor(down * picture.height)));
    const i = (y * picture.width + x) * picture.channels;
    if (((picture.data[i] << 16) | (picture.data[i + 1] << 8) | picture.data[i + 2]) === ground) on += 1;
  }
  return on / corners.length;
}

describe('the colour sheets of the built things the hands hold', () => {
  it('lie the way up the look reads a sheet, row 0 of the file at v = 1: the corners of every face lie on its drawn places, and fewer of them on the sheet\'s empty ground than with the sheet turned over', () => {
    const sheets = Object.entries(table.maps);
    expect(sheets.length).toBeGreaterThan(0);
    const read = Object.fromEntries(sheets.map(([material, row]) => {
      const picture = decodePng(readFileSync(resolve(folder, row.colour)));
      return [material, { picture, ground: groundOf(picture) }];
    }));
    const worn = new Set();
    for (const part of [...table.parts, ...handFiles.map((file) => ({ file }))]) {
      const corners = cornersByMaterial(resolve(folder, part.file));
      for (const [material, list] of Object.entries(corners)) {
        let sheet = read[material];
        if (!sheet) continue;
        // A file that has a row of its own for the material (`mapsByFile`) and names no colour sheet in it wears none:
        // the look draws its own surface there, and the places of its faces are no places of another thing's sheet
        // (the two hooks; ../../src/hands/built.test.ts holds that their rows name none).
        const own = table.mapsByFile?.[part.file]?.[material];
        if (own && !own.colour) continue;
        // A file's own sheet under its file's name alone (the post hook's dark iron) is read in the place of the one
        // another thing wears under the material's name.
        if (own && own.colour !== table.maps[material].colour) {
          const picture = decodePng(readFileSync(resolve(folder, own.colour)));
          sheet = { picture, ground: groundOf(picture) };
        }
        worn.add(material);
        expect(list.length, `${part.file}: ${material}`).toBeGreaterThan(0);
        const asTheLookReads = onGround(sheet.picture, sheet.ground, list, 1);
        const turnedOver = onGround(sheet.picture, sheet.ground, list, 0);
        expect(asTheLookReads, `${part.file}: ${material}: ${asTheLookReads} of its corners on the ground as the look reads the sheet, ${turnedOver} with it turned over`).toBeLessThan(turnedOver);
        // The corners on the ground are the few at the rim of a place; most of a surface lies on what is drawn.
        expect(asTheLookReads, `${part.file}: ${material}`).toBeLessThan(1 - asTheLookReads);
      }
    }
    // Every sheet of the table is worn by a file of the table or by a hand's file, so none goes unread here.
    expect([...worn].sort()).toEqual(sheets.map(([material]) => material).sort());
  });
});
