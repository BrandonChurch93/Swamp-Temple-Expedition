// The look's line for water that flies (src/world/flying.ts; the lead's ruling of Dec 11, 2026, 4:54 AM MT; the
// helper's note n4106): with a look, the mesh the drawer lays for a source of particles (src/core/draw.ts,
// `Particles`; src/core/standins.ts) wears the look's own material for the length of a sample and takes the
// drawer's back after; the look says, on the source alone, whether it has a line for it; and nothing else of the
// drawer's group is touched. Each case also shows a broken copy left alone or answered false.
// A first pass, unjudged: nothing here says a part is done, and no part hands a source yet. No value of the look
// file is added or moved. By node alone: no page, no picture.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { faultsOf, particlesOf, type DrawThing, type Particles } from '../../src/core/draw.ts';
import { countOf, particlesAt } from '../../src/core/particles.ts';
import { PARTICLE_TRIANGLE_NUMBERS, particleTriangles, roomOfSource } from '../../src/core/standins.ts';
import { FLYING_SURFACES, FlyingWater, sourceDrawn, sourcesDrawnOf, wearsFlying } from '../../src/world/flying.ts';
import { makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; units: Record<string, unknown>; clock: { tickHz: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file) as { surfaces: { wetRoughness01: number } };
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const unit = Object.keys(config.units)[0];

/** A source of particles as the contract has one: a torrent out of a wall, a number of this file alone in every field the look does not read. */
const torrent = (over: Partial<Particles> = {}): Particles => ({
  is: 'particles', part: `${unit}.a-torrent`, unit, standIn: false, pose: { p: [0, 3, -40], q: [0, 0, 0, 1] }, box: { min: [-0.2, -0.1, -0.2], max: [0.2, 0.1, 0.2] },
  speed: [1.5, 0, 0], scatter: 0.3, pull: 9.8, perSecond: 40, lifeS: 1.5, sizeM: 0.12, surface: FLYING_SURFACES[0], seed: 7, bornTick: 0, ...over,
});

/** The mesh the drawer lays for a source, filled as it fills it, and marked as src/core/standins.ts marks it; in a material of its own. */
const meshOfSource = (source: Particles, tick: number): { mesh: THREE.Mesh; own: THREE.Material; triangles: number[] } => {
  const position = new Float32Array(roomOfSource(source) * PARTICLE_TRIANGLE_NUMBERS);
  const drawn = particleTriangles(particlesAt(source, tick, config.clock.tickHz), source.sizeM, [0, 0, 0, 1], position);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setDrawRange(0, drawn * 6);
  const own = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(geometry, own);
  mesh.userData = { part: source.part, unit: source.unit, piece: source.piece ?? null, standIn: false, particles: true };
  return { mesh, own, triangles: [...position] };
};

/** A mesh of the drawer's that is no source's: a stand-in, a built model's or a built sheet's, marked as the drawer marks each. */
const other = (marks: Record<string, unknown>): { mesh: THREE.Mesh; own: THREE.Material } => {
  const own = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), own);
  mesh.userData = marks;
  return { mesh, own };
};

describe('the look\'s line for water that flies', () => {
  it('stands on a source the contract finds no fault in, with particles in the air', () => {
    for (const surface of FLYING_SURFACES) {
      const source = torrent({ surface });
      expect(faultsOf([source], [unit]), surface).toEqual([]);
      expect(particlesOf([source])).toEqual([source]);
      expect(countOf(particlesAt(source, 60, config.clock.tickHz)), surface).toBeGreaterThan(0);
    }
    expect(FLYING_SURFACES).toEqual(['torrent-water', 'foam']);
  });

  it('says, on the source alone, that it draws a source of a surface it has a line for; and the hook of the look says the same', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile });
    for (const surface of FLYING_SURFACES) {
      expect(sourceDrawn(torrent({ surface })), surface).toBe(true);
      expect(hook.sourceDrawn(torrent({ surface })), surface).toBe(true);
      // The same answer for the same source wherever it stands, whenever it began and whichever piece it is.
      expect(sourceDrawn(torrent({ surface, piece: 'left', bornTick: 900, pose: { p: [50, 1, 60], q: [0, 0, 0, 1] } })), surface).toBe(true);
    }
    // Broken copies: a surface the look has no line for, no surface, a thing that is no source, nothing.
    const sheet = { is: 'water', part: `${unit}.a-sheet`, unit, standIn: false, surface: FLYING_SURFACES[0] };
    for (const [name, thing] of [['another surface', torrent({ surface: 'mist' })], ['no name', torrent({ surface: '' })], ['a name that is no word', { ...torrent(), surface: 3 }], ['a sheet of water', sheet], ['a stand-in', { ...torrent(), is: 'standin' }], ['nothing', null]] as [string, unknown][]) {
      expect(sourceDrawn(thing), name).toBe(false);
      expect(hook.sourceDrawn(thing), name).toBe(false);
    }
  });

  it('puts the look\'s own material on the mesh of each source it draws for the length of a sample, and the drawer\'s back after; the triangles are not touched', () => {
    const flying = new FlyingWater(look);
    const left = torrent({ piece: 'left' });
    const right = torrent({ piece: 'right', surface: FLYING_SURFACES[1], pose: { p: [4, 3, -40], q: [0, 0, 0, 1] } });
    const alone = torrent({ part: `${unit}.spray-at-the-foot` });
    const things: DrawThing[] = [left, right, alone];
    const meshes = things.map((t) => meshOfSource(t as Particles, 90));
    const group = new THREE.Group();
    for (const m of meshes) group.add(m.mesh);
    expect(meshes.every((m) => m.mesh.geometry.drawRange.count > 0)).toBe(true);
    const back = flying.wear(group, things);
    for (const m of meshes) {
      expect(m.mesh.material).toBe(flying.material);
      expect([...(m.mesh.geometry.getAttribute('position').array as Float32Array)]).toEqual(m.triangles);
    }
    back();
    for (const m of meshes) {
      expect(m.mesh.material).toBe(m.own);
      expect([...(m.mesh.geometry.getAttribute('position').array as Float32Array)]).toEqual(m.triangles);
    }
    // Worn twice, it is put back twice: the drawer's material every time, never the look's.
    const again = flying.wear(group, things);
    again();
    for (const m of meshes) expect(m.mesh.material).toBe(m.own);
  });

  it('is one plain tone, lit: white, as wet as the look file\'s wet surfaces, each square lit as the flat face it is, seen from both sides', () => {
    const material = new FlyingWater(look).material;
    expect(material).toBeInstanceOf(THREE.MeshStandardMaterial);
    expect([material.color.r, material.color.g, material.color.b]).toEqual([1, 1, 1]);
    expect(material.roughness).toBe(lookFile.surfaces.wetRoughness01);
    expect(material.metalness).toBe(0);
    expect(material.flatShading).toBe(true);
    expect(material.side).toBe(THREE.DoubleSide);
    // It is a material that takes light: the drawer's flat tint is none of it.
    expect((material as unknown as { isMeshBasicMaterial?: boolean }).isMeshBasicMaterial).not.toBe(true);
    expect(material.emissive.getHex()).toBe(0);
  });

  it('leaves alone, in the same group: a source of a surface it has no line for, a source the picture does not name, and every thing that is no source', () => {
    const flying = new FlyingWater(look);
    const drawn = torrent({ piece: 'left' });
    const unknown = torrent({ piece: 'right', surface: 'mist' });
    const gone = torrent({ part: `${unit}.a-source-of-another-picture` });
    const a = meshOfSource(drawn, 90);
    const b = meshOfSource(unknown, 90);
    const c = meshOfSource(gone, 90);
    // Things of the same part as the source the look draws, which are no source: a stand-in, a model, a sheet; and a mesh that says it is both.
    const marks = { part: drawn.part, unit, piece: 'left' };
    const others = [other({ ...marks, standIn: true }), other({ ...marks, standIn: false }), other({ ...marks, standIn: false, water: true }), other({ ...marks, standIn: true, particles: true }), other({ ...marks, piece: null, standIn: false, particles: true }), other({ unit, standIn: false, particles: true })];
    const light = new THREE.PointLight();
    const group = new THREE.Group();
    for (const m of [a, b, c, ...others]) group.add(m.mesh);
    group.add(light);
    expect([...sourcesDrawnOf([drawn, unknown])]).toEqual([`${drawn.part}\u0000left`]);
    const back = flying.wear(group, [drawn, unknown]);
    expect(a.mesh.material).toBe(flying.material);
    for (const m of [b, c, ...others]) expect(m.mesh.material, JSON.stringify(m.mesh.userData)).toBe(m.own);
    back();
    for (const m of [a, b, c, ...others]) expect(m.mesh.material).toBe(m.own);
    // The word on a mesh, by its marks alone.
    const keys = sourcesDrawnOf([drawn]);
    expect(wearsFlying(a.mesh.userData, keys)).toBe(true);
    expect(wearsFlying(a.mesh.userData, new Set())).toBe(false);
    expect(wearsFlying(null, keys)).toBe(false);
    for (const m of [b, c, ...others]) expect(wearsFlying(m.mesh.userData, keys), JSON.stringify(m.mesh.userData)).toBe(false);
    // A picture that names no source the look draws wears nothing and puts nothing back.
    const none = flying.wear(group, [unknown, { is: 'standin', part: drawn.part, piece: 'left' }]);
    for (const m of [a, b, c, ...others]) expect(m.mesh.material).toBe(m.own);
    none();
    for (const m of [a, b, c, ...others]) expect(m.mesh.material).toBe(m.own);
  });
});
