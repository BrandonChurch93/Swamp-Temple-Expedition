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
import { InsideLook, shaftsOf } from '../../src/world/inside.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
type Solid = { kind?: string; centre?: number[]; size?: number[] };
type Fire = { name: string; p: number[]; state: string };
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; bounds: { min: number[]; max: number[] }; fires?: Fire[]; solids?: Solid[] }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const openings = config.look.lightGroups[2];
const n = look.inside;
// What the layout holds, counted here apart from the code under test.
const fires = layout.areas.filter((a) => typeof a.fog_end_m !== 'number').flatMap((a) => (a.fires ?? []).filter((f) => f.state === n.shaftState).map((f) => ({ area: String(a.id), fire: f, solids: a.solids ?? [] })));
const length = (v: readonly number[]) => Math.hypot(v[0], v[1], v[2]);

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
        expect(s.halfWidthM).toBe(n.shaftHalfWidthM);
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
      expect(Math.tan(cone.angle) * s.fromM).toBeCloseTo(s.halfWidthM, 6);
      expect(cone.penumbra).toBe(n.shaftSoft01);
      expect(cone.decay).toBe(0);
      expect(cone.distance).toBe(0);
      expect(cone.castShadow).toBe(false);
      expect(cone.intensity).toBe(light.strength);
      expect(cone.color.toArray().map((v) => Number(v.toFixed(6)))).toEqual(light.colour.map((v) => Number(v.toFixed(6))));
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
    const wide = (name: string) => Math.tan(inside.cones[inside.shafts.findIndex((s) => s.name === name)].angle);
    for (const s of inside.shafts) {
      // As wide as the opening where it passes it, whatever the length; a length's width below that grows by the length's own slope.
      expect(wide(s.name)).toBeCloseTo(s.halfWidthM / (n.shaftFromMByFire[s.name] ?? n.shaftFromM), 9);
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

  it('throws back a small share of the daylight from all round, less from below, and nothing else lights', () => {
    const inside = new InsideLook({ look, layout, openings });
    const light = look.lightGroups[openings];
    expect(inside.soft.intensity).toBeCloseTo(light.strength * n.bounce01, 9);
    expect(n.bounce01).toBeGreaterThan(0);
    // Less than a half of the openings' strength: at 0.5 the walls measured as bright as the pools of the shafts on the
    // first stills of the hall beside S07, and the hall was flat (the note of bounce01 in the look file). The first
    // bound, 0.2, was set before any frame of the inside was drawn, and with it the hall was black beside S07.
    expect(n.bounce01).toBeLessThan(0.5);
    expect(n.bounceBelow01).toBeGreaterThan(0);
    expect(n.bounceBelow01).toBeLessThan(1);
    expect(inside.soft.groundColor.r).toBeCloseTo(inside.soft.color.r * n.bounceBelow01, 6);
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
    const ctx = { frame: { renderer }, camera, sceneTarget: null, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(insideArea)) });
    expect(seen).toEqual([{ own: false, standIn: true, cones: fires.length, soft: 1 }]);
    expect(own.visible).toBe(true);
    expect(off.visible).toBe(false);
    expect(group.children).toEqual(before);
  });

  it('puts the drawer\'s lights back and takes its own out where the draw throws', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    hook.setPicture(eyesAt(middle(insideArea)));
    const group = new THREE.Scene();
    const own = new THREE.DirectionalLight(0xffffff, 3);
    group.add(own);
    const camera = new THREE.PerspectiveCamera();
    const renderer = { setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => { throw new Error('the draw broke'); } };
    const ctx = { frame: { renderer }, camera, sceneTarget: null, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    expect(() => hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(insideArea)) })).toThrow(/the draw broke/);
    expect(own.visible).toBe(true);
    expect(group.children).toEqual([own]);
  });
});
