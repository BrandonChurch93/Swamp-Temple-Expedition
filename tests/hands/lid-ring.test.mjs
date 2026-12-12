// The wire ring that lies on the lid of the lantern the walker holds.
//
// The picture of the thing has, on top of the dark lid over the chimney, one loop of round wire lying down
// flat on the lid's crown, held at one end by a short tab of the lid's metal folded over it: the loop a finger
// lifts the lid by. It is not the eye at the top of the tall bail, which the lantern hangs by (the record's
// `ring`). The built lantern had a bare lid (the deputy's notes n4445 of Dec 12, 2026, point 4, and n4484 of
// that day, point 2: a part of its own, a case here, red first).
//
// The script that makes the file writes down what it made (src/hands/model.json, the lantern's row of the
// tools' record, `lidRing`). This test holds the built file to that record, point by point of the file itself:
// the loop is there, on the crown, as wide as the record says, a loop and not a disc, smaller than the lid
// and of thinner wire than the bail.
import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';

const record = JSON.parse(readFileSync(rootPath('src', 'hands', 'model.json'), 'utf8'));
const folder = dirname(rootPath(...record.tools.table.file.split('/')));
const lantern = record.tools.record.lantern;
const file = resolve(folder, basename(readConfig().hands.build.toolModels.light));

/** The points of one material of a built file, each [x, up, z] in the file's own frame, in metres. */
function pointsOf(path, material) {
  const bytes = readFileSync(path);
  const jsonBytes = bytes.readUInt32LE(12);
  const head = JSON.parse(bytes.subarray(20, 20 + jsonBytes).toString('utf8'));
  const bin = bytes.subarray(20 + jsonBytes + 8);
  const wanted = head.materials.findIndex((m) => m.name === material);
  expect(wanted, `${path} has no material ${material}`).toBeGreaterThanOrEqual(0);
  const points = [];
  for (const mesh of head.meshes) {
    for (const part of mesh.primitives) {
      if (part.material !== wanted) continue;
      const accessor = head.accessors[part.attributes.POSITION];
      const view = head.bufferViews[accessor.bufferView];
      const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
      const stride = view.byteStride ?? 12;
      for (let i = 0; i < accessor.count; i += 1) {
        const at = start + i * stride;
        points.push([bin.readFloatLE(at), bin.readFloatLE(at + 4), bin.readFloatLE(at + 8)]);
      }
    }
  }
  expect(head.nodes.every((node) => !node.translation && !node.rotation && !node.scale && !node.matrix), 'the file\'s nodes stand unmoved').toBe(true);
  return points;
}

describe('the wire ring on the lid of the lantern the hands hold', () => {
  it('is written down by the script that made the file: its wire, its width, where it lies and the lid it lies on', () => {
    const ring = lantern.lidRing;
    expect(ring, 'the lantern\'s row of the record names the lid\'s ring').toBeDefined();
    for (const key of ['wireM', 'outerM', 'leftM', 'lidM', 'crownM', 'highM']) {
      expect(typeof ring[key], `lidRing.${key}`).toBe('number');
      expect(ring[key], `lidRing.${key}`).toBeGreaterThan(0);
    }
    expect(lantern.materials, 'the lid\'s ring is of a material of the lantern').toContain(ring.material);
    // Its middle, off the lantern's axis in the file's own frame, lies as far off it as the record says.
    expect(ring.middleM).toHaveLength(2);
    expect(Math.abs(Math.hypot(...ring.middleM) - ring.leftM)).toBeLessThan(ring.wireM / 100);
  });

  it('is in the built file where the record says: a loop of wire on the crown of the lid, and nothing else over the lid', () => {
    const ring = lantern.lidRing;
    expect(ring, 'the lantern\'s row of the record names the lid\'s ring').toBeDefined();
    const points = pointsOf(file, ring.material);
    const wire = ring.wireM;
    // The lid is the widest thing of its metal, and the record's width of it is the file's.
    const half = Math.max(...points.map(([x]) => Math.abs(x)));
    expect(Math.abs(2 * half - ring.lidM)).toBeLessThan(wire);
    // What stands over the crown's top (the origin is where the lantern hangs; the crown lies crownM under it).
    const over = points.filter(([, up]) => up > -ring.crownM + wire / 2);
    expect(over.length, 'points of the lid\'s metal over the crown of the lid').toBeGreaterThan(0);
    const [midX, midZ] = ring.middleM;
    const out = over.map(([x, , z]) => Math.hypot(x - midX, z - midZ));
    // Round its middle, where the record says its middle is: as wide as the record says. The tab that holds it
    // stands at its end towards the lantern's axis and reaches past the wire there, so the width is read on the
    // half of it that lies away from the axis.
    const away = over.filter(([x, , z]) => (x - midX) * midX + (z - midZ) * midZ >= 0).map(([x, , z]) => Math.hypot(x - midX, z - midZ));
    expect(away.length, 'points of the loop on its half away from the lantern\'s axis').toBeGreaterThan(0);
    expect(Math.abs(2 * Math.max(...away) - ring.outerM)).toBeLessThan(wire);
    expect(Math.max(...out) - ring.outerM / 2, 'the tab reaches no further past the loop than twice the wire').toBeLessThan(2 * wire);
    // ... and a loop, not a disc: nothing over the crown near its middle.
    expect(out.filter((far) => far < ring.outerM / 4).length, 'points over the crown inside the loop').toBe(0);
    // No higher over the crown than the record says, and that high (the wire is drawn with a few flat sides,
    // so its top may lie a little under the round wire's that the record gives).
    expect(Math.abs(Math.max(...over.map(([, up]) => up)) - (-ring.crownM + ring.highM))).toBeLessThan(wire / 4);
  });

  it('is smaller than the lid it lies on, wholly over it, and of thinner wire than the bail the lantern hangs by', () => {
    const ring = lantern.lidRing;
    expect(ring, 'the lantern\'s row of the record names the lid\'s ring').toBeDefined();
    expect(ring.outerM).toBeLessThan(ring.lidM / 2);
    expect(ring.leftM + ring.outerM / 2).toBeLessThan(ring.lidM / 2);
    expect(ring.wireM).toBeLessThan(lantern.ring.wireM);
    expect(ring.highM).toBeLessThan(lantern.ring.riseM);
  });
});

// The cap itself (the deputy's notes n4541 and n4543 of Dec 12, 2026): in the picture of the thing the lid is a
// low iron cap with a sharp rim; the built one was a tall dome (its height 0.204 of its width against the
// picture's 0.144, both measured by code: records/n4541 on the report's branch). The script that makes the
// file is given the aim (the lantern's `lidCap` of its numbers) and writes down what it made and the aim
// (the record's `lid`); this holds the record inside the aim and the built file to the record.
describe('the cap of the lantern the hands hold', () => {
  it('is a low cap with its rim where the record says: its height over its width inside the aim, and the built file as the record', () => {
    const lid = lantern.lid;
    expect(lid, 'the lantern\'s row of the record names the lid').toBeDefined();
    const [least, most] = lid.aimHighOfWide;
    expect(least).toBeLessThan(most);
    expect(lid.highM / lid.wideM).toBeGreaterThanOrEqual(least);
    expect(lid.highM / lid.wideM).toBeLessThanOrEqual(most);
    expect(lantern.materials).toContain(lid.material);
    // The ring lies on this crown: the two rows of the record name one crown and one width.
    expect(lid.crownM).toBe(lantern.lidRing.crownM);
    expect(lid.wideM).toBe(lantern.lidRing.lidM);
    const points = pointsOf(file, lid.material);
    const far = (point) => Math.hypot(point[0], point[2]);
    const half = Math.max(...points.map(far));
    const fine = lid.wideM / 1000;
    expect(Math.abs(2 * half - lid.wideM)).toBeLessThan(fine);
    // The rim: the points of the lid's metal that lie out at its edge (from the record's share of its radius), no further under the crown than twice
    // the cap's height (other parts of that metal, lower on the lantern, are as wide). Its under edge lies the
    // cap's height under the crown, and its outermost point above that edge and under the crown: a rim, then
    // a cap over it.
    const edge = points.filter((point) => far(point) >= lid.rimFrom01 * half - fine && point[1] > -lid.crownM - 2 * lid.highM && point[1] <= -lid.crownM + fine);
    expect(edge.length, 'points at the lid\'s edge').toBeGreaterThan(0);
    const under = Math.min(...edge.map((point) => point[1]));
    expect(Math.abs(-lid.crownM - under - lid.highM)).toBeLessThan(fine);
    const upper = Math.max(...edge.map((point) => point[1]));
    expect(Math.abs(upper - under - lid.rimM)).toBeLessThan(fine);
    expect(lid.rimM).toBeLessThan(lid.highM / 2);
    // Nothing of the cap's metal stands over the crown but the ring and its tab, no higher than the ring's row says.
    const over = points.filter((point) => point[1] > -lid.crownM + fine);
    expect(Math.max(...over.map((point) => point[1]))).toBeLessThan(-lid.crownM + lantern.lidRing.highM + fine);
  });
});
