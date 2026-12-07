// The first light of the inside (src/world/inside.ts): the shafts of daylight are read from world/layout.json
// and the look file, each a narrow cone through its opening in the group `openings`, with the light the room
// throws back; and the look lays them into the drawer's scene for a sample of the inside in the place of the
// drawer's own lights, and takes them out again. Nothing here draws.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { InsideLook, cutOf, shaftsOf, splitShareAt } from '../../src/world/inside.ts';
import { LIGHT_VIEW } from '../../src/world/outside.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
type Solid = { kind?: string; centre?: number[]; size?: number[] };
type Fire = { name: string; p: number[]; state: string };
const views = (config as unknown as { views: Record<string, { unit: string }> }).views;
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit?: string; fog_end_m?: number; bounds: { min: number[]; max: number[] }; fires?: Fire[]; solids?: Solid[] }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const openings = config.look.lightGroups[2];
const n = look.inside;
// What the layout holds, counted here apart from the code under test.
const fires = layout.areas.filter((a) => typeof a.fog_end_m !== 'number').flatMap((a) => (a.fires ?? []).filter((f) => f.state === n.shaftState).map((f) => ({ area: String(a.id), fire: f, solids: a.solids ?? [] })));
const length = (v: readonly number[]) => Math.hypot(v[0], v[1], v[2]);
// The opening a fire's place lies in, and the face of it the light leaves by, found here apart from the code under test.
const openingOf = (f: (typeof fires)[number], along: readonly number[]) => {
  const holds = f.solids.find((s) => s.kind === n.openingKind && s.centre && s.size && s.centre.every((c, k) => Math.abs(f.fire.p[k] - c) <= s.size![k] / 2));
  if (!holds) return null;
  const centre = holds.centre!;
  const size = holds.size!;
  const out = size.indexOf(Math.min(...size));
  const sides = [0, 1, 2].filter((k) => k !== out);
  return { centre, size, out, sides, face: centre[out] + (along[out] > 0 ? 1 : -1) * size[out] / 2 };
};
// The widest angle between a cone's axis and the corners of its opening on that face.
const cornersWithin = (from: readonly number[], along: readonly number[], o: NonNullable<ReturnType<typeof openingOf>>) => {
  let widest = 0;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const corner = [0, 0, 0];
    corner[o.out] = o.face;
    corner[o.sides[0]] = o.centre[o.sides[0]] + a * o.size[o.sides[0]] / 2;
    corner[o.sides[1]] = o.centre[o.sides[1]] + b * o.size[o.sides[1]] / 2;
    const to = [corner[0] - from[0], corner[1] - from[1], corner[2] - from[2]];
    widest = Math.max(widest, Math.acos((to[0] * along[0] + to[1] * along[1] + to[2] * along[2]) / length(to)));
  }
  return widest;
};

describe('the shafts of daylight of the inside', () => {
  it('reads one for each entry of an inside area\'s fires in the look file\'s state, at the layout\'s place, and none of the outside', () => {
    const shafts = shaftsOf(layout, n);
    expect(fires.length).toBeGreaterThan(0);
    expect(shafts.map((s) => [s.area, s.name, s.at])).toEqual(fires.map((f) => [f.area, f.fire.name, f.fire.p]));
    const outside = layout.areas.filter((a) => typeof a.fog_end_m === 'number').map((a) => String(a.id));
    expect(shafts.some((s) => outside.includes(s.area))).toBe(false);
  });

  it('gives each the look file\'s direction for its name, a unit long, and the common one where the file names none', () => {
    const shafts = shaftsOf(layout, n);
    const named = Object.keys(n.shaftAlongByFire);
    expect(named.length).toBeGreaterThan(0);
    for (const s of shafts) {
      const from = n.shaftAlongByFire[s.name] ?? n.shaftAlong;
      expect(length(s.along)).toBeCloseTo(1, 9);
      for (const i of [0, 1, 2]) expect(s.along[i]).toBeCloseTo(from[i] / length(from), 9);
    }
    // The two kinds differ in this world, so a reader that forgot the table would be seen.
    expect(shafts.some((s) => named.includes(s.name) && s.along.some((v, i) => Math.abs(v - n.shaftAlong[i] / length(n.shaftAlong)) > 0.01))).toBe(true);
    expect(shafts.some((s) => !named.includes(s.name))).toBe(true);
  });

  it('passes each through the middle of its opening, as wide as the opening\'s face, and through its own place in the look file\'s width where it lies in no opening', () => {
    const shafts = shaftsOf(layout, n);
    let inOne = 0;
    const sides = new Set<number>();
    for (const [i, f] of fires.entries()) {
      const holds = f.solids.find((s) => s.kind === n.openingKind && s.centre && s.size && s.centre.every((c, k) => Math.abs(f.fire.p[k] - c) <= s.size![k] / 2));
      const s = shafts[i];
      if (!holds) {
        expect(s.through).toEqual(f.fire.p);
        // A room that stands open to the sky gives its shaft the width of its own row (tests/world/open-sky.test.ts).
        expect(s.halfWidthM).toBe(n.openSkyByArea[s.area]?.shaftHalfWidthM ?? n.shaftHalfWidthM);
        continue;
      }
      inOne += 1;
      const centre = holds.centre!;
      const size = holds.size!;
      // The shaft's middle passes the middle of the opening, and the light comes in through the wall or the roof
      // the opening is cut through: the box's thinnest side.
      expect(s.through).toEqual(centre);
      const out = size.indexOf(Math.min(...size));
      sides.add(out);
      expect(s.along[out]).not.toBe(0);
      const across = [0, 1, 2].filter((k) => k !== out).map((k) => size[k]);
      expect(s.halfWidthM).toBeCloseTo((across[0] + across[1]) / 4, 9);
    }
    expect(inOne).toBeGreaterThan(0);
    // A gap through a wall and a hole through a roof: both kinds stand in this world.
    expect(sides.has(1)).toBe(true);
    expect(sides.size).toBeGreaterThan(1);
  });

  it('fails loudly on a name in the look file\'s table that the layout does not carry, and on a direction with no length', () => {
    expect(() => shaftsOf(layout, { ...n, shaftAlongByFire: { ...n.shaftAlongByFire, 'a hole nobody cut': [0, -1, 0] } })).toThrow(/a hole nobody cut/);
    expect(() => shaftsOf(layout, { ...n, shaftAlongByFire: {}, shaftAlong: [0, 0, 0] })).toThrow(/no length/);
  });
});

describe('the lights of the inside', () => {
  it('stands one cone for each shaft far behind its opening, aimed along it, as wide as the opening where it passes it, in the openings\' strength and colour, and it does not fall off', () => {
    const inside = new InsideLook({ look, layout, openings });
    const light = look.lightGroups[openings];
    expect(inside.cones.length).toBe(fires.length);
    for (const [i, cone] of inside.cones.entries()) {
      const s = inside.shafts[i];
      const from = cone.position.toArray();
      const to = cone.target.position.toArray();
      // The opening's place lies on the cone's axis, the shaft's own length from where the cone starts.
      expect(s.fromM).toBe(n.shaftFromMByFire[s.name] ?? n.shaftFromM);
      expect(length([s.through[0] - from[0], s.through[1] - from[1], s.through[2] - from[2]])).toBeCloseTo(s.fromM, 6);
      const axis = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
      for (const k of [0, 1, 2]) expect(axis[k] / length(axis)).toBeCloseTo(s.along[k], 6);
      const opening = openingOf(fires[i], s.along);
      if (opening) {
        // Cut by its opening: the whole opening lies inside the cone's full middle, the round soft rim outside it.
        expect(cornersWithin(from, s.along, opening)).toBeLessThan(cone.angle * (1 - cone.penumbra));
        expect(cone.angle).toBeLessThan(Math.PI / 2);
        expect(cone.map).not.toBeNull();
      } else {
        expect(Math.tan(cone.angle) * s.fromM).toBeCloseTo(s.halfWidthM, 6);
        // A light through no opening is a plain round cone, save where a row of gaps cuts it into rays (a room under the open sky).
        expect(cone.map === null).toBe(!s.split);
      }
      expect(cone.penumbra).toBe(n.shaftSoft01);
      expect(cone.decay).toBe(0);
      expect(cone.distance).toBe(0);
      expect(cone.castShadow).toBe(false);
      expect(cone.intensity).toBe(light.strength);
      // The openings' colour, times the look file's own share for this shaft where it names one.
      expect(cone.color.toArray().map((v) => Number(v.toFixed(6)))).toEqual(light.colour.map((v, k) => Number((v * (n.shaftTintByFire[s.name] ?? [1, 1, 1])[k]).toFixed(6))));
      expect(cone.parent).toBe(inside.rig);
      expect(cone.target.parent).toBe(inside.rig);
    }
  });

  it('spreads the daylight of a hole the look file names below it: its light starts near behind the opening, so its sides part, where the sun\'s own beam starts far behind and keeps its width (the far end\'s soft glow, the lead\'s note n2290, point 3)', () => {
    const named = Object.keys(n.shaftFromMByFire);
    expect(named.length).toBeGreaterThan(0);
    // Each name is a shaft the layout carries, and its light starts nearer than the common length: it spreads.
    for (const name of named) {
      expect(fires.map((f) => f.fire.name)).toContain(name);
      expect(n.shaftFromMByFire[name]).toBeGreaterThan(0);
      expect(n.shaftFromMByFire[name]).toBeLessThan(n.shaftFromM);
    }
    const inside = new InsideLook({ look, layout, openings });
    for (const [i, s] of inside.shafts.entries()) {
      // The light starts its own length behind the middle of the opening, whatever the length; what passes the
      // opening then parts by the length's own slope: the opening's half width over the length.
      const from = inside.cones[i].position.toArray();
      expect(length([s.through[0] - from[0], s.through[1] - from[1], s.through[2] - from[2]])).toBeCloseTo(n.shaftFromMByFire[s.name] ?? n.shaftFromM, 6);
      if (!openingOf(fires[i], s.along)) expect(Math.tan(inside.cones[i].angle)).toBeCloseTo(s.halfWidthM / s.fromM, 9);
    }
    // The same hole with the common length in the place of its own is the narrow beam again; with its own, wider.
    const plain = new InsideLook({ look: { ...look, inside: { ...n, shaftFromMByFire: {} } }, layout, openings });
    for (const name of named) {
      const i = inside.shafts.findIndex((s) => s.name === name);
      expect(plain.shafts[i].fromM).toBe(n.shaftFromM);
      expect(inside.shafts[i].fromM).toBe(n.shaftFromMByFire[name]);
      expect(inside.cones[i].angle).toBeGreaterThan(plain.cones[i].angle);
      // Both pass the middle of the opening.
      for (const rig of [inside, plain]) {
        const from = rig.cones[i].position.toArray();
        const s = rig.shafts[i];
        for (const k of [0, 1, 2]) expect(from[k] + s.along[k] * s.fromM).toBeCloseTo(s.through[k], 6);
      }
    }
    // A name the layout does not carry, and a light that starts in or before its opening, are loud failures.
    expect(() => shaftsOf(layout, { ...n, shaftFromMByFire: { ...n.shaftFromMByFire, 'a hole nobody cut': 2 } })).toThrow(/a hole nobody cut/);
    expect(() => shaftsOf(layout, { ...n, shaftFromMByFire: { [named[0]]: 0 } })).toThrow(/starts 0 m behind/);
  });

  it('cuts a shaft by the edges of its own opening, on the face the light leaves by: inside the opening the light passes whole, outside it none, with a soft edge between, and a shaft in no opening stays a round cone (kit/addenda/014, rule 1; the lead\'s note n2350, point 4)', () => {
    const inside = new InsideLook({ look, layout, openings });
    let cutOnes = 0;
    const shapes = new Set<string>();
    for (const [i, s] of inside.shafts.entries()) {
      const cone = inside.cones[i];
      const opening = openingOf(fires[i], s.along);
      const cut = cutOf(s, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells);
      if (!opening) {
        // No opening and no row of gaps: a round cone; with a row (a room under the open sky) the gaps' own sheet.
        expect(cut === null).toBe(!s.split);
        continue;
      }
      cutOnes += 1;
      expect(cut).not.toBeNull();
      expect(cut!.cells).toBe(n.shaftCutCells);
      expect(cut!.share.length).toBe(n.shaftCutCells * n.shaftCutCells);
      expect(cone.angle).toBe(cut!.angle);
      // The cone's sheet is that cut: grey, plain numbers, smooth between its cells.
      const sheet = cone.map as THREE.DataTexture;
      expect(sheet.image.width).toBe(cut!.cells);
      expect(sheet.image.height).toBe(cut!.cells);
      expect(sheet.colorSpace).toBe(THREE.NoColorSpace);
      expect(sheet.magFilter).toBe(THREE.LinearFilter);
      expect(sheet.minFilter).toBe(THREE.LinearFilter);
      const bytes = sheet.image.data as Uint8Array;
      for (const at of [0, cut!.share.length >> 1, cut!.share.length - 1, (cut!.cells >> 1) * cut!.cells + (cut!.cells >> 1)]) {
        expect([bytes[at * 4], bytes[at * 4 + 1], bytes[at * 4 + 2], bytes[at * 4 + 3]]).toEqual([cut!.share[at], cut!.share[at], cut!.share[at], 255]);
      }
      // The drawer lays a spot light's sheet through the light's own camera: at the light, looking at its target,
      // twice the cone's angle high and as wide. Each cell's ray, found with such a camera here, meets the face's plane.
      const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * cone.angle), 1, 0.5, 500);
      camera.position.copy(cone.position);
      camera.lookAt(cone.target.position);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
      const from = cone.position.toArray();
      let whole = 0;
      let none = 0;
      let between = 0;
      const wholeAcross = [new Set<number>(), new Set<number>()];
      for (let j = 0; j < cut!.cells; j += 1) {
        for (let k = 0; k < cut!.cells; k += 1) {
          const point = new THREE.Vector3((k + 0.5) / cut!.cells * 2 - 1, (j + 0.5) / cut!.cells * 2 - 1, 0).unproject(camera).toArray();
          const ray = [point[0] - from[0], point[1] - from[1], point[2] - from[2]];
          const reach = (opening.face - from[opening.out]) / ray[opening.out];
          const inA = opening.size[opening.sides[0]] / 2 - Math.abs(from[opening.sides[0]] + ray[opening.sides[0]] * reach - opening.centre[opening.sides[0]]);
          const inB = opening.size[opening.sides[1]] / 2 - Math.abs(from[opening.sides[1]] + ray[opening.sides[1]] * reach - opening.centre[opening.sides[1]]);
          const deep = reach > 0 ? Math.min(inA, inB) : -Infinity;
          const share = cut!.share[j * cut!.cells + k];
          const slack = 1e-6;
          // Where the look file lays gaps across this opening (`inside.shaftSplitByFire`), what passes inside its
          // edges is the gap's share at that place of the face, counted from where the middle of the light meets the
          // face and worked out here; with no row it is the whole light.
          const toFace = (opening.face - from[opening.out]) / s.along[opening.out];
          const gaps = s.split ? splitShareAt(s.split, [0, 1, 2].reduce((sum, c) => sum + (ray[c] * reach - s.along[c] * toFace) * s.split!.across[c], 0)) : 1;
          if (deep > n.shaftEdgeSoftM / 2 + slack) {
            expect(share).toBe(Math.round(255 * gaps));
            if (share === 255) {
              whole += 1;
              wholeAcross[0].add(k);
              wholeAcross[1].add(j);
            }
          } else if (deep < -n.shaftEdgeSoftM / 2 - slack) {
            expect(share).toBe(0);
            none += 1;
          } else if (Math.abs(deep) > slack) {
            between += 1;
            // Across the edge the light fades: more than half inside the opening's edge, less than half outside it.
            if (deep > 0.05 * n.shaftEdgeSoftM && gaps === 1) expect(share).toBeGreaterThan(127);
            if (deep < -0.05 * n.shaftEdgeSoftM) expect(share).toBeLessThan(128);
          }
        }
      }
      expect(whole).toBeGreaterThan(0);
      expect(none).toBeGreaterThan(whole);
      expect(between).toBeGreaterThan(0);
      shapes.add(`${wholeAcross[0].size} by ${wholeAcross[1].size}`);
      // The light that passes the middle of that face passes whole. Where gaps lie across the opening
      // (`inside.shaftSplitByFire`) one gap holds the middle of the light, and it is that place of the face which
      // passes whole: where the light's own middle line meets the face.
      const middle = [0, 0, 0];
      middle[opening.out] = opening.face;
      middle[opening.sides[0]] = opening.centre[opening.sides[0]];
      middle[opening.sides[1]] = opening.centre[opening.sides[1]];
      if (s.split) {
        const toFace = (opening.face - from[opening.out]) / s.along[opening.out];
        for (const c of opening.sides) middle[c] = from[c] + s.along[c] * toFace;
        expect(Math.abs(middle[opening.sides[0]] - opening.centre[opening.sides[0]])).toBeLessThan(opening.size[opening.sides[0]] / 2);
        expect(Math.abs(middle[opening.sides[1]] - opening.centre[opening.sides[1]])).toBeLessThan(opening.size[opening.sides[1]] / 2);
      }
      const seen = new THREE.Vector3(middle[0], middle[1], middle[2]).project(camera);
      const cell = (v: number) => Math.min(cut!.cells - 1, Math.max(0, Math.floor((v + 1) / 2 * cut!.cells)));
      // A gap is narrower than a few cells of the sheet and its edge is soft: the cell that holds the gap's middle
      // passes more than half; an opening with no gaps passes whole there.
      if (s.split) expect(cut!.share[cell(seen.y) * cut!.cells + cell(seen.x)]).toBeGreaterThan(127);
      else expect(cut!.share[cell(seen.y) * cut!.cells + cell(seen.x)]).toBe(255);
    }
    expect(cutOnes).toBeGreaterThan(0);
    // The openings of this world are not all of one shape seen from their lights, and the sheets are not either.
    expect(shapes.size).toBeGreaterThan(1);
    // An edge with no softness and a sheet with no whole count of cells are loud failures.
    const first = inside.shafts.find((s) => s.opening)!;
    expect(() => cutOf(first, 0, n.shaftSoft01, n.shaftCutCells)).toThrow(/0 m soft/);
    expect(() => cutOf(first, n.shaftEdgeSoftM, n.shaftSoft01, 1.5)).toThrow(/1\.5 cells/);
  });

  it('gives a shaft the look file names its own share of the group\'s light, red, green and blue, and every other shaft and the light the room throws back the group\'s own (the gold of the sun\'s beam through the gap beside S07)', () => {
    const named = Object.keys(n.shaftTintByFire);
    const group = look.lightGroups[openings];
    for (const name of named) {
      expect(fires.map((f) => f.fire.name)).toContain(name);
      expect(n.shaftTintByFire[name]).toHaveLength(3);
      for (const t of n.shaftTintByFire[name]) expect(t).toBeGreaterThanOrEqual(0);
    }
    // A table with one name given a share of this test's own, so that the test stands whatever the look file names
    // today: a shaft the file does not name where there is one, and the file's last name where it names every shaft
    // (since Dec 5, 2026, with the log run's row, it names all seven).
    const other = fires.map((f) => f.fire.name).find((name) => !named.includes(name)) ?? named[named.length - 1];
    expect(other).toBeDefined();
    expect(fires.map((f) => f.fire.name)).toContain(other);
    const tints: Record<string, readonly [number, number, number]> = { ...n.shaftTintByFire, [other]: [2, 1.5, 0.25] };
    const inside = new InsideLook({ look: { ...look, inside: { ...n, shaftTintByFire: tints } }, layout, openings });
    const plain = new InsideLook({ look: { ...look, inside: { ...n, shaftTintByFire: {} } }, layout, openings });
    expect(inside.cones.length).toBe(fires.length);
    for (const [i, s] of inside.shafts.entries()) {
      const tint = tints[s.name] ?? [1, 1, 1];
      expect(s.tint).toEqual(tint);
      expect(plain.shafts[i].tint).toEqual([1, 1, 1]);
      const c = inside.cones[i].color;
      const p = plain.cones[i].color;
      for (const [k, v] of [c.r, c.g, c.b].entries()) expect(v).toBeCloseTo(group.colour[k] * tint[k], 6);
      for (const [k, v] of [p.r, p.g, p.b].entries()) expect(v).toBeCloseTo(group.colour[k], 6);
      // The tint is in the colour alone: the strength stays the group's, so the view of one light group still switches it.
      expect(inside.cones[i].intensity).toBe(group.strength);
    }
    // A table of one name alone: that shaft has its share, and every shaft the table does not name the group's own.
    for (const s of shaftsOf(layout, { ...n, shaftTintByFire: { [other]: [2, 1.5, 0.25] } })) expect(s.tint, s.name).toEqual(s.name === other ? [2, 1.5, 0.25] : [1, 1, 1]);
    // The cones do not share one colour: a tint on one shaft leaves its neighbour alone.
    const j = inside.shafts.findIndex((s) => s.name === other);
    inside.cones[j].color.setRGB(0, 0, 0);
    for (const [i, cone] of inside.cones.entries()) if (i !== j) expect(cone.color.r + cone.color.g + cone.color.b).toBeGreaterThan(0);
    // The room throws back the group's light, whatever one shaft's tint.
    for (const [k, v] of [inside.soft.color.r, inside.soft.color.g, inside.soft.color.b].entries()) expect(v).toBeCloseTo(group.colour[k], 6);
    // A name the layout does not carry, a share under 0 and a light of nothing are loud failures.
    expect(() => shaftsOf(layout, { ...n, shaftTintByFire: { 'a hole nobody cut': [1, 1, 1] } })).toThrow(/a hole nobody cut/);
    expect(() => shaftsOf(layout, { ...n, shaftTintByFire: { [other]: [1, -0.1, 1] } })).toThrow(/has the tint/);
    expect(() => shaftsOf(layout, { ...n, shaftTintByFire: { [other]: [0, 0, 0] } })).toThrow(/has the tint/);
  });

  it('holds the daylight of the hall\'s roof holes under the sun\'s own beam, cool and dim, the far one the dimmest (the lead\'s note n2720, point 2, beside S07), and gives the cell one warm soft beam that falls steeply from its roof (the deputy\'s note n3050, line 3, beside S11)', () => {
    const shaftsIn = (view: string) => {
      const area = layout.areas.find((a) => a.unit === views[view].unit)!;
      return fires.filter((f) => f.area === String(area.id)).map((f) => f.fire.name);
    };
    const sum = (name: string) => n.shaftTintByFire[name].reduce((a, b) => a + b, 0);
    // The hall of roots: the sun's own beam is the one shaft that starts far behind its opening; the others are
    // holes in the roof, and their mist stood as a pale flat column over the far end where S07 has a grey veil.
    const hall = shaftsOf(layout, n).filter((s) => shaftsIn('roots.test').includes(s.name));
    const beam = hall.filter((s) => s.fromM === n.shaftFromM);
    const holes = hall.filter((s) => s.fromM < n.shaftFromM);
    expect(beam).toHaveLength(1);
    expect(holes.length).toBeGreaterThanOrEqual(2);
    const gold = n.shaftTintByFire[beam[0].name];
    expect(gold[0]).toBeGreaterThan(gold[2]);
    // The beam's light on the paving and its light in the air are two numbers (the lead's note n2940 of Dec 5, 2026,
    // points 4 and 6, beside S07's narrow gold streak): gold on the stone (red over green over blue) and not so
    // strong that the patch burns out (at 12.8 the patch stood white, 1047 px of the frame's lower third at 235 of
    // 255 and over; at 6, one), and in the air a share of its own over 1, so that the beam holds.
    expect(gold[0]).toBeGreaterThan(gold[1]);
    expect(gold[1]).toBeGreaterThan(gold[2]);
    expect(Math.max(...gold)).toBeLessThan(8);
    expect(n.shaftMistTimesByFire[beam[0].name]).toBeGreaterThan(1);
    // A shaft's light in the air: its tint times its own share of `shaftMistTimes`, where it has a row.
    // (In the shaft's air tint where its row names one: `airTint`, the newest key, which the air's own cases hold.)
    const add = (t: readonly number[]) => t[0] + t[1] + t[2];
    const inAir = (name: string) => add(n.shaftAirTintByFire[name] ?? n.shaftTintByFire[name] ?? [1, 1, 1]) * (n.shaftMistTimesByFire[name] ?? 1);
    // The hole whose light starts nearest behind it stands over the webs at the far end. The lead's note n3047 of
    // Dec 6, 2026, point 2 (the newest; beside S07: dark near roots against a lit far end, where ours was a grey
    // haze): that hole lights the far end by its air alone, in a warm white of the air's own, over half of the
    // beam's and under the beam's own, so that the beam stays the hall's strongest light; on the stone it stays cool
    // and the dimmest, as n2720 has it (below). Restated at the row's change of Dec 6 (it read: under half).
    // Restated again on Dec 7, 2026 (it read: over half): the deputy's note n3049 names 'the white curtain at the
    // far end': at over half the lit air stood as a blown white wall from the floor up (5,949 blown points of the
    // rough frame); at over a third, with gaps between its rays, none is blown and the wall behind shows through.
    // Restated a third time on Dec 7, 2026 (it read: over a third and under half): the deputy's note n3060 ('the
    // white glowing curtain still fills the hall's far end') and the film still at a little over a third (take 9
    // beside S07): still a white veil from roof to floor that hides the far arch. A thin haze now: over a
    // twentieth of the beam's light in the air, so that the far end is no black hole, and under a fifth, so that
    // the arch behind is seen through it; the hall's own soft light carries the far end (its case below).
    const overWebs = holes.reduce((a, b) => (a.fromM <= b.fromM ? a : b));
    for (const hole of holes) {
      const tint = n.shaftTintByFire[hole.name];
      expect(tint, hole.name).toBeDefined();
      // Cool: more blue than red. Dim: in the air under an eighth of the beam's light (their mist stood as a pale
      // flat column), and on the stone under a third of it.
      expect(tint[2]).toBeGreaterThan(tint[0]);
      expect(inAir(hole.name)).toBeLessThan(inAir(beam[0].name) / (hole === overWebs ? 1 : 8));
      if (hole === overWebs) {
        const air = n.shaftAirTintByFire[hole.name];
        expect(air, hole.name).toBeDefined();
        expect(air[0]).toBeGreaterThan(air[1]);
        expect(air[1]).toBeGreaterThan(air[2]);
        expect(inAir(hole.name)).toBeGreaterThan(inAir(beam[0].name) / 20);
        expect(inAir(hole.name)).toBeLessThan(inAir(beam[0].name) / 5);
      }
      expect(sum(hole.name)).toBeLessThan(sum(beam[0].name) / 3);
    }
    // The hole whose light starts nearest behind it spreads widest, over the webs: a soft glow, under the group's own light.
    const far = holes.reduce((a, b) => (a.fromM <= b.fromM ? a : b));
    for (const t of n.shaftTintByFire[far.name]) expect(t).toBeLessThan(0.5);
    for (const hole of holes) if (hole !== far) expect(sum(hole.name)).toBeGreaterThan(sum(far.name));
    // The webs' sheet before that glow covers under half of its file's own cover: the dark behind shows through.
    const web = look.surfaces.byName['spider-web'];
    expect(web.clear01).toBeGreaterThanOrEqual(0.5);
    expect(web.clear01).toBeLessThan(1);
    // The cell: one opening, and its beam is warm (red over green over blue, the red over the group's own light),
    // falls steeply, and starts near behind the opening. Restated Dec 7, 2026: the deputy's note n3050, line 3
    // ('S11 has a soft warm shaft from the upper left'), which is newer than the lead's note n2700, point 4 (one cold
    // beam): the case read blue over green over red. And it is soft on the back wall by a row of its own: one part of
    // light passes, narrower than the opening across the row's way, so that the opening's own hard edge cuts neither
    // of its sides, and its edge fades over most of its own width.
    const cell = shaftsOf(layout, n).filter((s) => shaftsIn('sideroom.test').includes(s.name));
    expect(cell).toHaveLength(1);
    const warm = n.shaftTintByFire[cell[0].name];
    expect(warm, cell[0].name).toBeDefined();
    expect(warm[0]).toBeGreaterThan(warm[1]);
    expect(warm[1]).toBeGreaterThan(warm[2]);
    expect(warm[0]).toBeGreaterThan(1);
    const soft = cell[0].split;
    expect(soft, cell[0].name).toBeDefined();
    const wide = Math.abs(soft!.across[0] * cell[0].opening!.size[0]) + Math.abs(soft!.across[1] * cell[0].opening!.size[1]) + Math.abs(soft!.across[2] * cell[0].opening!.size[2]);
    expect(soft!.everyM).toBeGreaterThan(2 * wide);
    expect(soft!.passM).toBeLessThan(wide);
    expect(soft!.softM).toBeGreaterThanOrEqual(0.6 * soft!.passM);
    expect(n.shaftMistTimesByFire[cell[0].name], cell[0].name).toBeDefined();
    expect(n.shaftAlongByFire[cell[0].name], cell[0].name).toBeDefined();
    expect(cell[0].along[1]).toBeLessThan(-0.8);
    expect(Math.hypot(cell[0].along[0], cell[0].along[2])).toBeGreaterThan(0.1);
    expect(cell[0].fromM).toBeLessThan(n.shaftFromM / 4);
  });

  it('gives the flooded room one warm beam from the hole in its roof, slanting down across the room onto the water (beside S09)', () => {
    const area = layout.areas.find((a) => a.unit === views['flooded.test'].unit)!;
    const names = fires.filter((f) => f.area === String(area.id)).map((f) => f.fire.name);
    const beams = shaftsOf(layout, n).filter((s) => names.includes(s.name));
    expect(beams).toHaveLength(1);
    const beam = beams[0];
    const warm = n.shaftTintByFire[beam.name];
    expect(warm, beam.name).toBeDefined();
    expect(warm[0]).toBeGreaterThan(warm[1]);
    expect(warm[1]).toBeGreaterThan(warm[2]);
    expect(warm[0]).toBeGreaterThan(1);
    expect(n.shaftAlongByFire[beam.name], beam.name).toBeDefined();
    // It falls, and slants: more than a quarter of its way goes sideways.
    expect(beam.along[1]).toBeLessThan(-0.5);
    expect(Math.hypot(beam.along[0], beam.along[2])).toBeGreaterThan(0.25);
    // Followed from the hole down to the water's line it lands on the water, inside the room's walls.
    const fire = fires.find((f) => f.fire.name === beam.name)!.fire;
    const way = ((area as { water_level_y?: number }).water_level_y! - fire.p[1]) / beam.along[1];
    expect(way).toBeGreaterThan(0);
    for (const k of [0, 2]) {
      const at = fire.p[k] + beam.along[k] * way;
      expect(at).toBeGreaterThan(area.bounds.min[k]);
      expect(at).toBeLessThan(area.bounds.max[k]);
    }
  });

  it('lets that beam into the flooded room as one narrow soft beam, not a slab, not a band of rays and not hard bars, thins the mist in it so that the far wall stands clear behind it, and lifts the room\'s own soft light well over the common share (the lead\'s note n3040, point 3: the flooded room stood near black beside S09)', () => {
    const area = layout.areas.find((a) => a.unit === views['flooded.test'].unit)!;
    const beam = shaftsOf(layout, n).find((s) => s.area === String(area.id))!;
    expect(beam.split, beam.name).toBeDefined();
    const split = beam.split!;
    const o = openingOf(fires.find((f) => f.fire.name === beam.name)!, beam.along)!;
    // The gaps follow one another across the room, in the face of the hole.
    expect(length(split.across)).toBeCloseTo(1, 12);
    expect(split.across[o.out]).toBe(0);
    const axis = split.across.map(Math.abs).indexOf(Math.max(...split.across.map(Math.abs)));
    expect(axis).toBe(0);
    const steps = 4000;
    let passed = 0;
    let gaps = 0;
    let open = false;
    for (let k = 0; k <= steps; k += 1) {
      const share = splitShareAt(split, (k / steps - 0.5) * o.size[axis]);
      passed += share / (steps + 1);
      if (share >= 0.5 && !open) gaps += 1;
      open = share >= 0.5;
    }
    // One narrow soft ray, two at the most (the lead's note n3047, line 3: S09's beam is soft and narrow; three
    // rays at the least stood here before and gave a broad band): over a fifth of the light let in, under three
    // quarters, and each edge fades over most of its gap's width (hard-rimmed bars stood here with a narrow gap
    // and a short edge).
    expect(gaps).toBeGreaterThanOrEqual(1);
    expect(gaps).toBeLessThanOrEqual(2);
    expect(passed).toBeGreaterThan(0.2);
    expect(passed).toBeLessThan(0.75);
    expect(split.softM).toBeGreaterThan(split.passM * 0.6);
    expect(split.softM).toBeLessThan(split.passM);
    expect(split.wanderM).toBeLessThan(split.everyM / 2);
    // The mist in the beam: over half the room's own and under it, and under half of what a shaft with no row
    // gets, so the beam is no wall of light before the far wall. Restated on Dec 7, 2026 (it read: more than the
    // room's own): the deputy's note n3060 beside S09: 'a flat, opaque tan band with hard edges that lies across
    // the back wall like paint; S09's is a thin soft shaft from the roof hole that lights the water where it
    // lands': so the shaft is thin in the air and strong on what it lands on: its tint on the surfaces stands
    // over twice that of every other shaft of the inside.
    const mist = n.shaftMistTimesByFire[beam.name];
    expect(mist, beam.name).toBeDefined();
    expect(mist).toBeGreaterThan(0.5);
    expect(mist).toBeLessThan(1);
    const onStone = n.shaftTintByFire[beam.name];
    for (const [name, other] of Object.entries(n.shaftTintByFire)) {
      if (name !== beam.name) expect(onStone[0] + onStone[1] + onStone[2], name).toBeGreaterThan(2 * (other[0] + other[1] + other[2]));
    }
    expect(mist).toBeLessThan(n.shaftMistTimes / 2);
    // The room's own soft light: over twice the common share and over the hall's, a small wet room whose walls
    // throw the hole's light about; and its edge eases in.
    const hall = layout.areas.find((a) => a.unit === views['roots.test'].unit)!;
    const own = n.bounceTimesByArea[String(area.id)];
    expect(own, 'the flooded room').toBeDefined();
    expect(own.times).toBeGreaterThan(2);
    expect(own.times).toBeGreaterThan(n.bounceTimesByArea[String(hall.id)].times);
    expect(own.times).toBeLessThan(3.5);
    expect(own.easeM).toBeGreaterThan(0);
  });

  it('lays the light of the hall\'s gap and of its far hole through in gaps, the beam as rays seen edge on from the door and the far hole as thin rays before the way on, lifts the hall\'s own soft light between the log run\'s and the flooded room\'s, and thins the webs\' sheet (the lead\'s note n3044: "Spider\'s hall at the rear: too bright; no webs", beside S08 and S07)', () => {
    const shafts = shaftsOf(layout, n);
    const hall = layout.areas.find((a) => a.unit === views['roots.test'].unit)!;
    const inHall = shafts.filter((s) => s.area === String(hall.id));
    const beam = inHall.filter((s) => s.fromM === n.shaftFromM);
    const holes = inHall.filter((s) => s.fromM < n.shaftFromM);
    expect(beam).toHaveLength(1);
    const far = holes.reduce((a, b) => (a.fromM <= b.fromM ? a : b));
    const openingAt = (s: (typeof shafts)[number]) => openingOf(fires.find((f) => f.fire.name === s.name)!, s.along)!;
    const walked = (s: (typeof shafts)[number]) => {
      const split = s.split!;
      const o = openingAt(s);
      const axis = split.across.map(Math.abs).indexOf(Math.max(...split.across.map(Math.abs)));
      const width = o.size[axis];
      const steps = 4000;
      let passed = 0;
      let gaps = 0;
      let open = false;
      for (let k = 0; k <= steps; k += 1) {
        const share = splitShareAt(split, (k / steps - 0.5) * width);
        passed += share / (steps + 1);
        if (share >= 0.5 && !open) gaps += 1;
        open = share >= 0.5;
      }
      return { split, o, axis, passed, gaps };
    };
    // The beam: gaps one over the other up the gap in the wall, so that each ray is a sheet along the hall and is
    // seen edge on by an eye that looks down the hall (the cameras of S07 and S08, and the walker at the door).
    expect(beam[0].split, beam[0].name).toBeDefined();
    const b = walked(beam[0]);
    expect(length(b.split.across)).toBeCloseTo(1, 12);
    expect(b.split.across[b.o.out]).toBe(0);
    expect(b.axis).toBe(1);
    const downTheHall = [0, 1, 2].filter((k) => k !== 1 && k !== b.o.out)[0];
    expect(b.split.across[downTheHall]).toBe(0);
    // Restated at 5:26 PM MT, Dec 6, 2026 (the lead's note n3047 of Dec 6, 2026, line 2: "the light is one flat pale-gold
    // slab ... S07 has ... one narrow shaft"): three to six thin rays one over the other read as a slab from the
    // cameras of S07 and S08 and laid a large striped patch on the paving. The gap lets one ray through, two at
    // most (it read: three to six).
    expect(b.gaps).toBeGreaterThanOrEqual(1);
    expect(b.gaps).toBeLessThanOrEqual(2);
    // One soft shaft, not a hard wire and not the whole slab: between a third and three quarters of its light
    // comes in, and the edges are soft over most of a ray's width.
    expect(b.passed).toBeGreaterThan(0.33);
    expect(b.passed).toBeLessThan(0.75);
    expect(b.split.softM).toBeGreaterThan(b.split.passM / 2);
    expect(b.split.softM).toBeLessThan(b.split.passM);
    expect(b.split.wanderM).toBeLessThan(b.split.everyM / 2);
    // The far hole, over the webs: thin rays side by side across the hall, under half of its dim light let in, so
    // that no pale flat column stands at the rear.
    expect(far.split, far.name).toBeDefined();
    const f = walked(far);
    expect(length(f.split.across)).toBeCloseTo(1, 12);
    expect(f.split.across[f.o.out]).toBe(0);
    expect(f.axis).toBe(0);
    expect(f.gaps).toBeGreaterThanOrEqual(4);
    expect(f.gaps).toBeLessThanOrEqual(8);
    expect(f.passed).toBeGreaterThan(0.1);
    expect(f.passed).toBeLessThan(0.5);
    expect(f.split.softM).toBeLessThan(f.split.passM);
    for (const t of n.shaftTintByFire[far.name]) expect(t).toBeLessThan(0.5);
    // The room's own soft light: more than the common share and no less than the log run's, a tall room with
    // three openings whose roof and walls read grey beside S07 (restated Dec 7, 2026: the bound under the log
    // run's left the hall's top third at 50 of 255 where S07 has 79), and under the flooded room's, the small
    // wet room whose walls throw its one beam about.
    const logRun = layout.areas.find((a) => a.unit === views['logrun.test'].unit)!;
    const wetRoom = layout.areas.find((a) => a.unit === views['flooded.test'].unit)!;
    const own = n.bounceTimesByArea[String(hall.id)];
    expect(own, 'the hall of roots').toBeDefined();
    expect(own.times).toBeGreaterThanOrEqual(n.bounceTimesByArea[String(logRun.id)].times);
    expect(own.times).toBeLessThan(n.bounceTimesByArea[String(wetRoom.id)].times);
    expect(own.easeM).toBeGreaterThan(0);
    // The webs' sheet covers a fifth of its file's own cover at the most, and is not gone.
    const web = look.surfaces.byName['spider-web'];
    expect(web.clear01).toBeGreaterThanOrEqual(0.75);
    expect(web.clear01).toBeLessThan(0.95);
  });

  it('lets the light of the log run\'s hole through in gaps, as rays side by side and not as one slab, and leaves every shaft with no row whole (the lead\'s note n3043: the log run\'s shaft beside S06)', () => {
    const shafts = shaftsOf(layout, n);
    const table = lookFile.inside.shaftSplitByFire as Record<string, Record<string, unknown> | string>;
    const rows = Object.keys(table).filter((k) => k !== 'note');
    expect(Object.keys(n.shaftSplitByFire).sort()).toEqual([...rows].sort());
    const logRun = layout.areas.find((a) => a.unit === views['logrun.test'].unit)!;
    const beam = shafts.find((s) => s.area === String(logRun.id))!;
    expect(rows).toContain(beam.name);
    for (const s of shafts) expect(s.split !== undefined, s.name).toBe(rows.includes(s.name));
    const split = beam.split!;
    const row = table[beam.name] as { across: number[]; everyM: number; passM: number; softM: number; wanderM: number; wanderEveryM: number };
    expect([split.everyM, split.passM, split.softM, split.wanderM, split.wanderEveryM]).toEqual([row.everyM, row.passM, row.softM, row.wanderM, row.wanderEveryM]);
    // The gaps follow one another across the passage, in the face of the hole: a unit way, none of it through the roof.
    const o = openingOf(fires.find((f) => f.fire.name === beam.name)!, beam.along)!;
    expect(length(split.across)).toBeCloseTo(1, 12);
    expect(split.across[o.out]).toBe(0);
    expect(Math.abs(split.across[0])).toBeGreaterThan(Math.abs(split.across[2]));
    // One gap lies at the hole's middle, where the middle of the light passes; half a gap's width from a gap's middle
    // half the light passes; the edge fades over its own length and is no knife's edge and no blur wider than the gap.
    const even = { ...split, wanderM: 0 };
    expect(splitShareAt(even, 0)).toBe(1);
    expect(splitShareAt(even, split.everyM)).toBeCloseTo(1, 9);
    expect(splitShareAt(even, split.everyM / 2)).toBe(0);
    expect(splitShareAt(even, split.passM / 2)).toBeCloseTo(0.5, 9);
    expect(splitShareAt(even, -split.passM / 2)).toBeCloseTo(0.5, 9);
    expect(splitShareAt(even, split.passM / 2 - split.softM / 4)).toBeCloseTo(0.75 * 0.75 * (3 - 1.5), 9);
    expect(split.softM).toBeGreaterThan(0.01);
    expect(split.softM).toBeLessThan(split.passM);
    // Walked across the hole's whole width: several rays, four at the least and no comb of a dozen; most of the
    // width is closed, yet more than a tenth of the light comes in; and no two gaps lie alike (the wander).
    const width = o.size[split.across.indexOf(Math.max(...split.across.map(Math.abs)))];
    const steps = 4000;
    let passed = 0;
    const middles: number[] = [];
    let entered: number | null = null;
    for (let k = 0; k <= steps; k += 1) {
      const a = (k / steps - 0.5) * width;
      const share = splitShareAt(split, a);
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(1);
      passed += share / (steps + 1);
      if (share >= 0.5 && entered === null) entered = a;
      if (share < 0.5 && entered !== null) {
        middles.push((entered + a) / 2);
        entered = null;
      }
    }
    expect(middles.length).toBeGreaterThanOrEqual(4);
    expect(middles.length).toBeLessThanOrEqual(10);
    expect(passed).toBeGreaterThan(0.1);
    expect(passed).toBeLessThan(0.45);
    const ways = middles.slice(1).map((m, k) => m - middles[k]);
    expect(Math.max(...ways) - Math.min(...ways)).toBeGreaterThan(0.05 * split.everyM);
    expect(split.wanderM).toBeLessThan(split.everyM / 2);
    // The sheet the lamp is laid through holds the gaps: along the middle row of the hole it is whole in a gap and
    // closed between two, where the same shaft with an empty table is whole all the way.
    const count = (s: (typeof shafts)[number]) => {
      const cut = cutOf(s, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells)!;
      let open = 0;
      let shut = 0;
      for (const b of cut.share) {
        if (b === 255) open += 1;
        if (b === 0) shut += 1;
      }
      return { open, shut, cut };
    };
    const whole = shaftsOf(layout, { ...n, shaftSplitByFire: {} }).find((s) => s.name === beam.name)!;
    expect(whole.split).toBeUndefined();
    const split0 = count(beam);
    const whole0 = count(whole);
    expect(split0.cut.angle).toBe(whole0.cut.angle);
    expect(split0.open).toBeGreaterThan(0);
    expect(split0.open).toBeLessThan(whole0.open * 0.5);
    expect(split0.shut).toBeGreaterThan(whole0.shut);
    for (let k = 0; k < whole0.cut.share.length; k += 1) expect(split0.cut.share[k]).toBeLessThanOrEqual(whole0.cut.share[k]);
    // An empty table changes nothing: every other shaft's sheet is the same with it, byte for byte.
    const bare = shaftsOf(layout, { ...n, shaftSplitByFire: {} });
    for (const [k, s] of shafts.entries()) {
      if (rows.includes(s.name)) continue;
      expect(bare[k]).toEqual(s);
      const a = cutOf(s, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells);
      const b = cutOf(bare[k], n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells);
      expect(a === null ? null : Array.from(a.share)).toEqual(b === null ? null : Array.from(b.share));
    }
    // Loud failures: a name the layout lacks, a shaft in no opening of a room that is not open to the sky (a room
    // under the open sky takes gaps across its light's own way: tests/world/open-sky.test.ts), a way through the roof,
    // and rows that are no gaps.
    const noOpening = shafts.find((s) => !s.opening);
    expect(() => shaftsOf(layout, { ...n, shaftSplitByFire: { 'no such hole': split } })).toThrow(/no such hole/);
    if (noOpening) expect(() => shaftsOf(layout, { ...n, openSkyByArea: {}, shaftSplitByFire: { [noOpening.name]: split } })).toThrow(/lies in no opening/);
    const shut = shafts.find((s) => !s.opening && n.openSkyByArea[s.area] === undefined);
    if (shut) expect(() => shaftsOf(layout, { ...n, shaftSplitByFire: { [shut.name]: split } })).toThrow(/lies in no opening/);
    const through: [number, number, number] = [0, 0, 0];
    through[o.out] = 1;
    expect(() => shaftsOf(layout, { ...n, shaftSplitByFire: { [beam.name]: { ...split, across: through } } })).toThrow(/leaves the face/);
    const withRow = (change: Record<string, unknown>) => ({ ...lookFile, inside: { ...lookFile.inside, shaftSplitByFire: { ...table, [beam.name]: { ...(table[beam.name] as object), ...change } } } });
    const areaIds = layout.areas.map((a) => String(a.id));
    expect(() => readLook(withRow({ passM: row.everyM * 1.5 }), config.look.lightGroups, areaIds)).toThrow(/a gap/);
    expect(() => readLook(withRow({ passM: 0 }), config.look.lightGroups, areaIds)).toThrow(/a gap/);
    expect(() => readLook(withRow({ everyM: 0 }), config.look.lightGroups, areaIds)).toThrow(/a gap/);
    expect(() => readLook(withRow({ softM: 0 }), config.look.lightGroups, areaIds)).toThrow(/soft/);
    expect(() => readLook(withRow({ wanderM: -0.1 }), config.look.lightGroups, areaIds)).toThrow(/wander/);
    expect(() => readLook(withRow({ wanderEveryM: 0 }), config.look.lightGroups, areaIds)).toThrow(/wander/);
    expect(() => readLook(withRow({ across: [0, 0, 0] }), config.look.lightGroups, areaIds)).toThrow(/no length/);
  });

  it('gives the log run one pale gold shaft from the hole in its roof, slanting down to the walker\'s right onto the paving, spread below the hole and seen in the passage\'s haze (the lead\'s note n2990, point 3, beside S06)', () => {
    const area = layout.areas.find((a) => a.unit === views['logrun.test'].unit)!;
    const names = fires.filter((f) => f.area === String(area.id)).map((f) => f.fire.name);
    const beams = shaftsOf(layout, n).filter((s) => names.includes(s.name));
    expect(beams).toHaveLength(1);
    const beam = beams[0];
    // Pale gold: red over green over blue, every share over the group's own, and paler than the hall's gold beam.
    const gold = n.shaftTintByFire[beam.name];
    expect(gold, beam.name).toBeDefined();
    expect(gold[0]).toBeGreaterThan(gold[1]);
    expect(gold[1]).toBeGreaterThan(gold[2]);
    for (let i = 0; i < 3; i += 1) expect(gold[i]).toBeGreaterThan(1);
    expect(gold[0] / gold[2]).toBeLessThan(2.5);
    // It falls, and slants to the right as the walker comes in (the layout's +x; he walks toward -z) and toward him.
    expect(n.shaftAlongByFire[beam.name], beam.name).toBeDefined();
    expect(beam.along[1]).toBeLessThan(-0.5);
    expect(beam.along[0]).toBeGreaterThan(0.25);
    expect(beam.along[2]).toBeGreaterThan(0);
    // Followed from the hole down to the paving it lands on the floor, inside the passage's walls, right of its middle.
    const fire = fires.find((f) => f.fire.name === beam.name)!.fire;
    const floor = (area as { floor_y?: number }).floor_y!;
    const way = (floor - fire.p[1]) / beam.along[1];
    expect(way).toBeGreaterThan(0);
    for (const k of [0, 2]) {
      const at = fire.p[k] + beam.along[k] * way;
      expect(at).toBeGreaterThan(area.bounds.min[k]);
      expect(at).toBeLessThan(area.bounds.max[k]);
    }
    expect(fire.p[0] + beam.along[0] * way).toBeGreaterThan((area.bounds.min[0] + area.bounds.max[0]) / 2);
    // Its sides part below the hole: the light starts nearer behind it than the common length, and not in it.
    expect(n.shaftFromMByFire[beam.name], beam.name).toBeDefined();
    expect(beam.fromM).toBeLessThan(n.shaftFromM / 2);
    expect(beam.fromM).toBeGreaterThan(1);
    // More of it is seen in the air than of a shaft with no row, and less than of the hall's beam: a shaft in haze, no wall of light.
    const air = n.shaftMistTimesByFire[beam.name];
    expect(air, beam.name).toBeDefined();
    expect(air).toBeGreaterThan(1);
    expect(air).toBeLessThan(Math.max(...Object.values(n.shaftMistTimesByFire)));
  });

  it('throws back a small share of the daylight from all round, from below by its own number, and nothing else lights', () => {
    const inside = new InsideLook({ look, layout, openings });
    const light = look.lightGroups[openings];
    expect(inside.soft.intensity).toBeCloseTo(light.strength * n.bounce01, 9);
    expect(n.bounce01).toBeGreaterThan(0);
    // Less than a half of the openings' strength: at 0.5 the walls measured as bright as the pools of the shafts on the
    // first stills of the hall beside S07, and the hall was flat (the note of bounce01 in the look file). The first
    // bound, 0.2, was set before any frame of the inside was drawn, and with it the hall was black beside S07.
    expect(n.bounce01).toBeLessThan(0.5);
    // From below against from above: over 0, and under 3. The first bound, under 1 (less from below), was set before a
    // frame of the hall's roof was measured: with 0.6 the roof at spider.test read 24 of 255 beside S08's 67, since the
    // daylight comes down as shafts onto the floor and the vault has only what the floor throws back (the lead's note
    // n2422 of Dec 4, 2026; the measures stand in the note of bounceBelowTimes in the look file). At 3 and over the
    // undersides would outshine the lit floor's own soft light threefold: no picture of the inside shows that.
    expect(n.bounceBelowTimes).toBeGreaterThan(0);
    expect(n.bounceBelowTimes).toBeLessThan(3);
    expect(inside.soft.groundColor.r).toBeCloseTo(inside.soft.color.r * n.bounceBelowTimes, 6);
    const lights: THREE.Object3D[] = [];
    inside.rig.traverse((o) => { if ((o as THREE.Light).isLight) lights.push(o); });
    expect(lights.length).toBe(fires.length + 1);
  });

  it('draws its group alone or not at all in the view of one light group', () => {
    const inside = new InsideLook({ look, layout, openings });
    const light = look.lightGroups[openings];
    const lit = () => [...inside.cones.map((c) => c.intensity), inside.soft.intensity];
    for (const other of config.look.lightGroups.filter((g) => g !== openings)) {
      inside.showAlone(other);
      expect(lit().every((v) => v === 0)).toBe(true);
    }
    inside.showAlone(openings);
    expect(lit()).toEqual([...inside.cones.map(() => light.strength), light.strength * n.bounce01]);
    inside.showAlone(null);
    expect(lit()).toEqual([...inside.cones.map(() => light.strength), light.strength * n.bounce01]);
  });
});

describe('a sample of the inside', () => {
  const areas = areasOf(layout);
  const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
  const insideArea = areas.find((a) => !a.outside && areaAt(areas, middle(a))?.id === a.id)!;
  const eyesAt = (p: number[]) => ({ things: [], eyes: { p: p as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] } });

  it('is drawn with the inside\'s lights in the group and the drawer\'s own lights dark, and afterwards the group is as it was', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    hook.setPicture(eyesAt(middle(insideArea)));
    const group = new THREE.Scene();
    const own = new THREE.DirectionalLight(0xffffff, 3);
    const off = new THREE.PointLight(0xffffff, 1);
    off.visible = false;
    const standIn = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    standIn.userData.standIn = true;
    group.add(own, off, standIn);
    const before = [...group.children];
    const seen: { own: boolean; standIn: boolean; cones: number; soft: number }[] = [];
    const camera = new THREE.PerspectiveCamera();
    const renderer = {
      setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined,
      render: (s: THREE.Object3D) => {
        const cones: THREE.SpotLight[] = [];
        const soft: THREE.HemisphereLight[] = [];
        s.traverse((o) => {
          if ((o as THREE.SpotLight).isSpotLight) cones.push(o as THREE.SpotLight);
          if ((o as THREE.HemisphereLight).isHemisphereLight) soft.push(o as THREE.HemisphereLight);
        });
        seen.push({ own: own.visible, standIn: standIn.visible, cones: cones.filter((c) => c.visible && c.intensity > 0).length, soft: soft.filter((l) => l.visible && l.intensity > 0).length });
      },
    };
    const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 1, height: 1, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(insideArea)) });
    expect(seen).toEqual([{ own: false, standIn: true, cones: fires.length, soft: 1 }]);
    expect(own.visible).toBe(true);
    expect(off.visible).toBe(false);
    expect(group.children).toEqual(before);
  });

  it('lights the grey stand-ins with the inside\'s own light on the look file\'s one plain grey, where the drawer\'s fixed pale greys stood unlit in the dark of a room; a built thing keeps its surface, and afterwards each wears its own again, also where the draw throws (the lead\'s note n2482 of Dec 4, 1:35 PM MT)', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    hook.setPicture(eyesAt(middle(insideArea)));
    const group = new THREE.Scene();
    const own = new THREE.MeshBasicMaterial();
    const standIn = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own);
    standIn.userData.standIn = true;
    const builtOwn = new THREE.MeshBasicMaterial();
    const built = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), builtOwn);
    group.add(standIn, built);
    const camera = new THREE.PerspectiveCamera();
    const worn: { lit: boolean; grey: number[]; rough: number; built: boolean }[] = [];
    const draw = (diagnostic: string | null, fail = false) => {
      const renderer = {
        setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined,
        render: () => {
          const m = standIn.material as unknown as THREE.MeshStandardMaterial;
          worn.push({ lit: m.isMeshStandardMaterial === true, grey: m.color.toArray(), rough: m.roughness, built: built.material === builtOwn });
          if (fail) throw new Error('the draw broke');
        },
      };
      const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 1, height: 1, diagnostic, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
      hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(insideArea)) });
    };
    draw(null);
    const a = look.standIn.albedo01;
    expect(worn).toEqual([{ lit: true, grey: [a, a, a], rough: look.standIn.roughness01, built: true }]);
    expect(standIn.material).toBe(own);
    // In the view that shows the light alone a stand-in is white, as every surface is there.
    draw(LIGHT_VIEW);
    expect(worn[1].grey).toEqual([1, 1, 1]);
    expect(standIn.material).toBe(own);
    expect(() => draw(null, true)).toThrow(/the draw broke/);
    expect(standIn.material).toBe(own);
    expect(built.material).toBe(builtOwn);
  });

  it('puts the drawer\'s lights back and takes its own out where the draw throws', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    hook.setPicture(eyesAt(middle(insideArea)));
    const group = new THREE.Scene();
    const own = new THREE.DirectionalLight(0xffffff, 3);
    group.add(own);
    const camera = new THREE.PerspectiveCamera();
    const renderer = { setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => { throw new Error('the draw broke'); } };
    const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 1, height: 1, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    expect(() => hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(insideArea)) })).toThrow(/the draw broke/);
    expect(own.visible).toBe(true);
    expect(group.children).toEqual([own]);
  });
});
