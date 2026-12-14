// The roof light, the shafts and the mist of a room while water has risen in it (`inside.risenAirByArea` of the look
// file; src/world/look.ts RisenAir, src/world/inside.ts risenShaftsOf and wearRisen, src/world/air.ts wearRisen):
// the hall of roots in the escape, beside S13. What this file holds: the table's rows are rooms and shafts of the
// layout; a room whose water has not risen, every other room, and a look without the table are lit and misted
// number for number as on the way in; the pass's text is not changed by the table; no place, way or cone of a shaft
// is moved.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { InsideAir, beamGainOf, floorsOf, risenGainOf, risenMistOf, roomMistOf } from '../../src/world/air.ts';
import { areasOf } from '../../src/world/index.ts';
import { InsideLook, risenShaftsOf, shaftsOf } from '../../src/world/inside.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';
import { splitShareAt } from '../../src/world/inside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; views: Record<string, { unit: string }>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit: string }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const groups = config.look.lightGroups;
const [, , openings] = groups;
type Raw = { inside: Record<string, unknown> } & Record<string, unknown>;
const raw = () => read(config.look.file) as Raw;
const look = readLook(raw(), groups, areaIds);
const without = () => { const file = raw(); delete file.inside.risenAirByArea; return file; };
const bare = readLook(without(), groups, areaIds);
const table = look.inside.risenAirByArea ?? {};
const hall = String(layout.areas.find((a) => a.unit === config.views['roots.test'].unit)!.id);
const WORN = ['uMist', 'uAmbient', 'uSplit', 'uGap', 'uSecond', 'uHaze', 'uSpread', 'uLight'] as const;
const noise = () => new THREE.Data3DTexture(new Uint8Array(1), 1, 1, 1);
const ctx = { camera: new THREE.PerspectiveCamera(), sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2 } as unknown as SampleContext;
const airOf = (of: typeof look) => new InsideAir({ look: of, seed: config.seed, shafts: shaftsOf(layout, of.inside), floors: floorsOf(layout as never), noise: noise(), openings, steps: marchStepsOf(of.fog) });
/** The numbers of a room's pass, as plain lists: every number the pass holds but what is set for each sample. */
const numbersOf = (air: InsideAir, id: string) => {
  const room = areasOf(layout as never).find((a) => String(a.id) === id)!;
  const u = air.passOf(room.id, room.bounds, ctx).uniforms;
  const plain = (v: unknown): unknown => (Array.isArray(v) ? v.map(plain) : v instanceof THREE.Vector2 || v instanceof THREE.Vector3 || v instanceof THREE.Vector4 ? v.toArray() : v);
  return Object.fromEntries(['uBoxMin', 'uBoxMax', 'uFrom', 'uAlong', 'uFaceAt', 'uFaceOut', 'uSideA', 'uSideB', 'uHalf', 'uCone', 'uSoftM', ...WORN].map((k) => [k, plain(u[k].value)]));
};
const insideRooms = areasOf(layout as never).filter((a) => !a.outside);

describe('the roof light, the shafts and the mist of a room while water has risen in it', () => {
  it('is a table of the look file with its note; each row is a room of the inside, and each shaft it names is a shaft of that room', () => {
    const file = raw().inside.risenAirByArea as Record<string, unknown>;
    expect(typeof file.note).toBe('string');
    expect(Object.keys(table).sort()).toEqual(Object.keys(file).filter((k) => k !== 'note').sort());
    expect(Object.keys(table)).toEqual([hall]);
    const shafts = shaftsOf(layout, look.inside);
    for (const [id, row] of Object.entries(table)) {
      expect(insideRooms.map((a) => String(a.id)), id).toContain(id);
      expect(row.mistTimes).toBeGreaterThanOrEqual(0);
      expect(row.lowMistTimes).toBeGreaterThanOrEqual(0);
      expect(row.backTimes).toBeGreaterThanOrEqual(0);
      for (const name of Object.keys(row.shafts)) expect(shafts.some((s) => s.area === id && s.name === name), name).toBe(true);
    }
  });

  it('moves no number of the look that the way in reads: the look with the table and the look without it differ by the table alone', () => {
    const { risenAirByArea: _table, ...insideWith } = look.inside;
    expect(insideWith).toEqual(bare.inside);
    expect({ ...look, inside: null }).toEqual({ ...bare, inside: null });
    expect(bare.inside.risenAirByArea).toBeUndefined();
  });

  it('leaves every room whose water has not risen misted number for number as a look without the table mists it, in a pass of the same text', () => {
    const withTable = airOf(look);
    const plain = airOf(bare);
    for (const room of insideRooms) {
      const id = String(room.id);
      withTable.wearRisen(room.id, room.bounds, false);
      plain.wearRisen(room.id, room.bounds, false);
      expect(numbersOf(withTable, id), id).toEqual(numbersOf(plain, id));
      expect(withTable.passOf(room.id, room.bounds, ctx).fragmentShader, id).toBe(plain.passOf(room.id, room.bounds, ctx).fragmentShader);
    }
  });

  it('never moves a room with no row, whatever its water does; a look without the table moves no room at all', () => {
    const withTable = airOf(look);
    const plain = airOf(bare);
    for (const room of insideRooms) {
      const id = String(room.id);
      const before = numbersOf(plain, id);
      plain.wearRisen(room.id, room.bounds, true);
      expect(numbersOf(plain, id), id).toEqual(before);
      if (id in table) continue;
      withTable.wearRisen(room.id, room.bounds, true);
      expect(numbersOf(withTable, id), id).toEqual(before);
    }
  });

  it('lays the row on the hall while its water has risen: its mist, the thrown-back light in it, every shaft dimmer, the far one thinning below its hole; and takes it off again', () => {
    const row = table[hall];
    const air = airOf(look);
    const room = insideRooms.find((a) => String(a.id) === hall)!;
    const wayIn = numbersOf(air, hall);
    air.wearRisen(room.id, room.bounds, true);
    const risen = numbersOf(air, hall);
    // No place, way, face or cone of a shaft is moved, and the room's box is the same.
    for (const k of ['uBoxMin', 'uBoxMax', 'uFrom', 'uAlong', 'uFaceAt', 'uFaceOut', 'uSideA', 'uSideB', 'uHalf', 'uCone', 'uSoftM']) expect(risen[k], k).toEqual(wayIn[k]);
    const mist = risenMistOf(look, hall);
    const [thin, , heightM] = roomMistOf(look, hall);
    expect(mist[0]).toBeCloseTo(thin * row.mistTimes, 12);
    expect(mist[1]).toBeCloseTo(look.inside.lowMistPerM * row.lowMistTimes, 12);
    expect(mist[2]).toBe(heightM);
    expect((risen.uMist as number[]).slice(0, 3).map((n) => +n.toFixed(6))).toEqual(mist.map((n) => +n.toFixed(6)));
    expect((risen.uMist as number[])[0]).toBeGreaterThanOrEqual((wayIn.uMist as number[])[0]);
    const amb = risen.uAmbient as number[];
    const was = wayIn.uAmbient as number[];
    for (let i = 0; i < 3; i += 1) expect(amb[i]).toBeCloseTo(was[i] * row.backTimes * row.backTint[i], 6);
    const shafts = shaftsOf(layout, look.inside).filter((s) => s.area === hall);
    const at = (name: string) => shafts.findIndex((s) => s.name === name);
    const near = at('Near hole in the roof of the hall');
    const far = at('Hole in the roof above the webs');
    expect(near).toBeGreaterThanOrEqual(0);
    expect(far).toBeGreaterThanOrEqual(0);
    const sum = (list: unknown, i: number) => ((list as number[][])[i]).reduce((a, b) => a + b, 0);
    expect(sum(risen.uLight, near)).toBeLessThan(sum(wayIn.uLight, near));
    expect(sum(risen.uLight, far)).toBeLessThan(sum(wayIn.uLight, far));
    // The far shaft's glow thins below its hole (on the way in it does not), and it stands in no rays: one gap, wider than its opening.
    for (const k of ['uSpread', 'uSplit', 'uGap', 'uHaze']) expect((risen[k] as unknown[])[far], k).toEqual((wayIn[k] as unknown[])[far]);
    expect((wayIn.uSpread as number[][])[far][1]).toBe(0);
    const farSplit = row.shafts['Hole in the roof above the webs'].split!;
    const farShaft = shafts[far];
    expect(farSplit).toEqual(look.inside.shaftSplitByFire[farShaft.name]);
    expect([farSplit.across, farSplit.everyM, farSplit.passM, farSplit.softM, farSplit.wanderM, farSplit.wanderEveryM, farSplit.haze01, farSplit.spread01]).toEqual([[1, 0, 0], 0.28, 0.13, 0.1, 0.08, 1.3, 0.3, undefined]);
    // A shaft's gain is the row's number in place of the way in's, and the way in's where the row names none.
    expect(risenGainOf(look, hall, 'Hole in the roof above the webs')).toBeCloseTo(look.inside.shaftMistTimes * row.shafts['Hole in the roof above the webs'].mistTimes! / (4 * Math.PI), 12);
    expect(risenGainOf(look, hall, 'Near hole in the roof of the hall')).toBe(beamGainOf(look, 'Near hole in the roof of the hall'));
    expect(risenGainOf(bare, hall, 'Near hole in the roof of the hall')).toBe(beamGainOf(bare, 'Near hole in the roof of the hall'));
    air.wearRisen(room.id, room.bounds, false);
    expect(numbersOf(air, hall)).toEqual(wayIn);
  });

  it('lays the row\'s roof light on the cones of that room alone, moves no cone\'s place, way or angle, and puts every cone back as it was', () => {
    const inside = new InsideLook({ look, layout, openings });
    const plain = new InsideLook({ look: bare, layout, openings });
    const facts = (of: InsideLook) => of.cones.map((c) => ({ name: c.name, colour: c.color.toArray(), at: c.position.toArray(), to: c.target.position.toArray(), angle: c.angle, penumbra: c.penumbra, intensity: c.intensity, sheet: c.map ? Array.from((c.map.image as { data: Uint8Array }).data) : null }));
    const wayIn = facts(plain);
    expect(facts(inside)).toEqual(wayIn);
    inside.wearRisen(null);
    expect(facts(inside)).toEqual(wayIn);
    // Another room's water has risen: the hall's cones stand as on the way in.
    for (const other of insideRooms.map((a) => String(a.id)).filter((id) => !(id in table))) {
      inside.wearRisen(other);
      expect(facts(inside), other).toEqual(wayIn);
    }
    plain.wearRisen(hall);
    expect(facts(plain)).toEqual(wayIn);
    inside.wearRisen(hall);
    const risen = facts(inside);
    const named = Object.keys(table[hall].shafts).filter((name) => table[hall].shafts[name].tint || table[hall].shafts[name].split);
    expect(named.length).toBeGreaterThan(0);
    risen.forEach((cone, i) => {
      const moved = inside.shafts[i].area === hall && named.includes(cone.name);
      if (!moved) expect(cone, cone.name).toEqual(wayIn[i]);
      expect({ ...cone, colour: null, sheet: null }, cone.name).toEqual({ ...wayIn[i], colour: null, sheet: null });
    });
    const near = risen.findIndex((c) => c.name === 'Near hole in the roof of the hall');
    expect(risen[near].colour).not.toEqual(wayIn[near].colour);
    inside.wearRisen(null);
    expect(facts(inside)).toEqual(wayIn);
  });

  it('refuses a row for an area the layout does not carry, a number under 0, a shaft that is none of the room\'s and gaps that leave the opening\'s face', () => {
    const withRow = (change: (row: Record<string, unknown>, tableOf: Record<string, unknown>) => void) => {
      const file = raw();
      const t = file.inside.risenAirByArea as Record<string, Record<string, unknown>>;
      change(t[hall], t);
      return file;
    };
    expect(() => readLook(withRow((row, t) => { t['no such area'] = row; }), groups, areaIds)).toThrow(/risenAirByArea/);
    expect(() => readLook(withRow((row) => { row.mistTimes = -1; }), groups, areaIds)).toThrow(/risenAirByArea/);
    expect(() => readLook(withRow((row) => { delete row.backTimes; }), groups, areaIds)).toThrow();
    const shafts = shaftsOf(layout, look.inside);
    const row = table[hall];
    expect(() => risenShaftsOf(shafts, hall, { ...row, shafts: { 'no such shaft': {} } })).toThrow(/risenAirByArea/);
    const far = 'Hole in the roof above the webs';
    expect(() => risenShaftsOf(shafts, hall, { ...row, shafts: { [far]: { split: { ...row.shafts[far].split!, across: [0, 1, 0] } } } })).toThrow(/leaves the face/);
    // Every shaft the row does not name, and every shaft of another room, is the same shaft as on the way in.
    const worn = risenShaftsOf(shafts, hall, row);
    shafts.forEach((s, i) => { if (s.area !== hall || !(s.name in row.shafts)) expect(worn[i]).toBe(s); });
  });

  it('lays the row\'s mist on an air that was handed none of the room\'s shafts, and fails on no name of the row', () => {
    // An air made with no shafts (tests/world/low-mist.test.ts makes one) has no shaft to wear the row's names on:
    // its pass is made, on the way in it holds the room's own mist, and with risen water the row's.
    const air = new InsideAir({ look, seed: config.seed, shafts: [], floors: floorsOf(layout as never), noise: noise(), openings, steps: marchStepsOf(look.fog) });
    const room = areasOf(layout as never).find((a) => String(a.id) === hall)!;
    const mistOf = () => (air.passOf(room.id, room.bounds, ctx).uniforms.uMist.value as THREE.Vector4).toArray().slice(0, 3);
    const close = (got: number[], want: readonly number[]) => got.forEach((v, i) => expect(v).toBeCloseTo(want[i], 6));
    close(mistOf(), roomMistOf(look, hall));
    air.wearRisen(room.id, room.bounds, true);
    close(mistOf(), risenMistOf(look, hall));
    air.wearRisen(room.id, room.bounds, false);
    close(mistOf(), roomMistOf(look, hall));
  });

  // The lead's term of Dec 12, 2026 (kit/04-LOOK.md, line 46: "inside, the last daylight, paler than on the way in"):
  // the roof daylight of the escape is weaker than in the same hall on the way in, not only whiter.
  it('holds the hall\'s roof daylight weaker and paler than on the way in: every shaft of the hall, on the stone and in the air, and the daylight the room throws back', () => {
    const row = table[hall];
    const shafts = shaftsOf(layout, look.inside);
    const worn = risenShaftsOf(shafts, hall, row);
    const ofHall = shafts.map((s, i) => ({ wayIn: s, risen: worn[i] })).filter((s) => s.wayIn.area === hall);
    expect(ofHall.length).toBe(3);
    // How far a light is from white: the share its weakest colour lacks of its strongest. Paler is less.
    const fromWhite = (t: readonly number[]) => (Math.max(...t) - Math.min(...t)) / Math.max(...t);
    const total = (t: readonly number[]) => t[0] + t[1] + t[2];
    // Every shaft of the hall has a row: none stands as strong as on the way in.
    expect(Object.keys(row.shafts).sort()).toEqual(ofHall.map((s) => s.wayIn.name).sort());
    for (const { wayIn, risen } of ofHall) {
      // On the stone: each of the three colours at or under the way in's, the three together under it, and nearer white.
      risen.tint.forEach((c, i) => expect(c, `${wayIn.name}, on the stone, colour ${i}`).toBeLessThanOrEqual(wayIn.tint[i]));
      expect(total(risen.tint), wayIn.name).toBeLessThan(total(wayIn.tint));
      expect(fromWhite(risen.tint), wayIn.name).toBeLessThan(fromWhite(wayIn.tint));
    }
    // The cone that lights the stone wears that colour: weaker in each of the three, its strength and place as they were.
    const inside = new InsideLook({ look, layout, openings });
    const before = inside.cones.map((c) => c.color.toArray());
    const softBefore = inside.soft.intensity;
    inside.wearRisen(hall);
    inside.cones.forEach((cone, i) => {
      if (inside.shafts[i].area !== hall) return;
      cone.color.toArray().forEach((c, k) => expect(c, `${cone.name}, cone, colour ${k}`).toBeLessThanOrEqual(before[i][k]));
      expect(total(cone.color.toArray()), cone.name).toBeLessThan(total(before[i]));
      expect(cone.intensity, cone.name).toBe(look.lightGroups[openings].strength);
    });
    // The daylight the room throws back on what the eye sees: the row's share of it, under the whole; back to the whole after.
    expect(row.softTimes).toBeDefined();
    expect(row.softTimes!).toBeLessThan(1);
    expect(inside.soft.intensity).toBeCloseTo(softBefore * row.softTimes!, 12);
    inside.showAlone(null);
    expect(inside.soft.intensity).toBeCloseTo(softBefore * row.softTimes!, 12);
    inside.wearRisen(null);
    expect(inside.soft.intensity).toBe(softBefore);
    for (const other of insideRooms.map((a) => String(a.id)).filter((id) => !(id in table))) {
      inside.wearRisen(other);
      expect(inside.soft.intensity, other).toBe(softBefore);
    }
    // In the air: what each shaft sends toward the eye from the mist (its light in the air times its gain), colour by colour.
    const air = airOf(look);
    const room = insideRooms.find((a) => String(a.id) === hall)!;
    const wayIn = numbersOf(air, hall).uLight as number[][];
    air.wearRisen(room.id, room.bounds, true);
    const risen = numbersOf(air, hall).uLight as number[][];
    const names = shafts.filter((s) => s.area === hall).map((s) => s.name);
    names.forEach((name, i) => {
      const was = wayIn[i];
      const now = risen[i];
      now.forEach((c, k) => expect(c, `${name}, in the air, colour ${k}`).toBeLessThanOrEqual(was[k]));
      expect(total(now), name).toBeLessThan(total(was));
      expect(fromWhite(now), name).toBeLessThan(fromWhite(was));
    });
    // The room's mist is no thicker low over the water than on the way in, and its thrown-back light in the mist is under the way in's.
    expect(risenMistOf(look, hall)[1]).toBeLessThanOrEqual(roomMistOf(look, hall)[1]);
    expect(row.backTimes * Math.max(...row.backTint)).toBeLessThan(1);
  });

  it('refuses a share of the thrown-back daylight over 1 or under 0, and takes a row without one as the whole', () => {
    const withSoft = (v: unknown) => {
      const file = raw();
      const t = file.inside.risenAirByArea as Record<string, Record<string, unknown>>;
      if (v === undefined) { delete t[hall].softTimes; delete t[hall].softTimesNote; } else t[hall].softTimes = v;
      return file;
    };
    expect(() => readLook(withSoft(1.01), groups, areaIds)).toThrow(/never more than on the way in/);
    expect(() => readLook(withSoft(-0.1), groups, areaIds)).toThrow(/risenAirByArea/);
    const whole = readLook(withSoft(undefined), groups, areaIds);
    expect(whole.inside.risenAirByArea![hall].softTimes).toBeUndefined();
    const inside = new InsideLook({ look: whole, layout, openings });
    const before = inside.soft.intensity;
    inside.wearRisen(hall);
    expect(inside.soft.intensity).toBe(before);
  });

  // The guard of the hall's far end with the water risen (the lead's ruling of Dec 12, 2026, by the deputy's note
  // n4749 of 5:46 PM MT), modelled on tests/world/inside.test.ts, 'lays the light of the hall's gap and of its far
  // hole through in gaps ...', which holds the same on the way in. Main 8f77a8ff6 has no table
  // (`inside.risenAirByArea`) and draws the risen hall with the way in's numbers: there the far shaft's light in the
  // air, the three colours of its `uLight` together (the light, times its tint in the air, times its gain), is 8.056.
  // The floor is 0.99 of that, written as a number: at least 7.9755. The case above holds it under the way in's.
  it('guards the hall\'s far end with the water risen: the far hole\'s thin rays side by side across the hall, and its light in the air at 0.99 of main\'s or over', () => {
    const name = 'Hole in the roof above the webs';
    const row = table[hall];
    const shafts = shaftsOf(layout, look.inside);
    const at = shafts.findIndex((s) => s.area === hall && s.name === name);
    expect(at).toBeGreaterThanOrEqual(0);
    const far = risenShaftsOf(shafts, hall, row)[at];
    // Its shape: the risen shaft's own gaps, walked across its opening as that case walks the way in's.
    expect(far.split, name).toBeDefined();
    expect(far.opening, name).toBeDefined();
    const split = far.split!;
    const o = far.opening!;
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
    expect(Math.hypot(...split.across)).toBeCloseTo(1, 12);
    expect(split.across[o.out]).toBe(0);
    expect(axis).toBe(0);
    expect(gaps).toBeGreaterThanOrEqual(4);
    expect(gaps).toBeLessThanOrEqual(8);
    expect(passed).toBeGreaterThan(0.1);
    expect(passed).toBeLessThan(0.5);
    expect(split.softM).toBeLessThan(split.passM);
    // Its light in the air, as the room's pass holds it while the water has risen.
    const air = airOf(look);
    const room = insideRooms.find((a) => String(a.id) === hall)!;
    const inHall = shafts.filter((s) => s.area === hall).findIndex((s) => s.name === name);
    air.wearRisen(room.id, room.bounds, true);
    const light = (numbersOf(air, hall).uLight as number[][])[inHall];
    expect(light[0] + light[1] + light[2]).toBeGreaterThanOrEqual(7.9755);
  });

  it('holds the gap\'s light on the stone, the water and the foam under 0.57 of its light in the air while the water has risen, and no warmer (round 6: the white patch on the water and the blown spot at lower right)', () => {
    // The lead's ruling ZZ1 by the deputy's note n4872 of Dec 13, 2026, 6:49 PM MT: "The light builder alone mends
    // both by the gap's stone tint (its trial 5.2 to 2.9), inside the existing look keys." Found by code (the
    // builder's mail of 6:45 PM MT): both are this cone on the risen water and its foam. The shaft in the air
    // keeps its own colour by `airTint`, so that the slanting shaft from the upper right is not lost with them.
    const name = 'Gap high in the right wall';
    const row = table[hall];
    const shafts = shaftsOf(layout, look.inside);
    const at = shafts.findIndex((s) => s.area === hall && s.name === name);
    expect(at).toBeGreaterThanOrEqual(0);
    const gap = risenShaftsOf(shafts, hall, row)[at];
    expect(gap.airTint, name).toBeDefined();
    const air = gap.airTint!;
    gap.tint.forEach((c, i) => expect(c, `${name}, on the stone, colour ${i}`).toBeLessThanOrEqual(air[i] * 0.57));
    const fromWhite = (t: readonly number[]) => (Math.max(...t) - Math.min(...t)) / Math.max(...t);
    expect(fromWhite(gap.tint)).toBeLessThanOrEqual(fromWhite(air));
    // The cone itself wears the stone's colour while the water has risen, and the way in's again after.
    const inside = new InsideLook({ look, layout, openings });
    const cone = inside.cones[at];
    const before = cone.color.toArray();
    inside.wearRisen(hall);
    const light = look.lightGroups[openings].colour;
    cone.color.toArray().forEach((c, k) => expect(c, `${name}, cone, colour ${k}`).toBeLessThanOrEqual(light[k] * air[k] * 0.57 + 1e-9));
    inside.wearRisen(null);
    expect(cone.color.toArray()).toEqual(before);
  });
});
