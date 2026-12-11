// The look's line for what flies (src/world/flying.ts; the lead's ruling of Dec 11, 2026, 4:54 AM MT; the
// helper's note n4106): with a look, the mesh the drawer lays for a source of particles (src/core/draw.ts,
// `Particles`; src/core/standins.ts) wears a material of the look's for the length of a sample and takes back
// what it wore after; the look says, on the source alone and the look file, whether it has a line for it: where
// the look file has a row of the surface the source names, and for foam; and nothing else of the drawer's group
// is touched. Each case also shows a broken copy left alone or answered false.
// A first pass, unjudged: nothing here says a part is done, and no part hands a source yet. No value of the look
// file is added or moved. By node alone: no page, no picture.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { NO_TURN, faultsOf, particlesOf, type DrawThing, type Particles } from '../../src/core/draw.ts';
import type { LookHook } from '../../src/core/look-hook.ts';
import { countOf, particlesAt } from '../../src/core/particles.ts';
import { PARTICLE_TRIANGLE_NUMBERS, StandInWorld, particleTriangles, roomOfSource, type StandInNumbers, type WorldPicture } from '../../src/core/standins.ts';
import { FOAM, FlyingWater, flyingSurfaceOf, flyingToneOf, isSourceMesh, sourceDrawn, sourcesDrawnOf } from '../../src/world/flying.ts';
import { makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; units: Record<string, unknown>; clock: { tickHz: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file) as { standIn: { roughness01: number }; surfaces: { wetRoughness01: number; byName: Record<string, { colour: number[]; secondTint: number[]; roughness01: number; metal01: number }> } };
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const unit = Object.keys(config.units)[0];
/** The look's row of the torrents (tests/world/surfaces.test.ts): the name a source of the escape's torrents asks for. No file of the build under src/ names it. */
const TORRENT = 'torrent-water';
/** The names this file's sources ask for and the look has a line for: a row of the look file, and foam, which has none. */
const DRAWN = [TORRENT, FOAM];

/** A source of particles as the contract has one: a torrent out of a wall, a number of this file alone in every field the look does not read. */
const torrent = (over: Partial<Particles> = {}): Particles => ({
  is: 'particles', part: `${unit}.a-torrent`, unit, standIn: false, pose: { p: [0, 3, -40], q: [0, 0, 0, 1] }, box: { min: [-0.2, -0.1, -0.2], max: [0.2, 0.1, 0.2] },
  speed: [1.5, 0, 0], scatter: 0.3, pull: 9.8, perSecond: 40, lifeS: 1.5, sizeM: 0.12, surface: TORRENT, seed: 7, bornTick: 0, ...over,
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

describe('the look\'s line for what flies', () => {
  it('stands on a source the contract finds no fault in, with particles in the air; the look file has a row for the torrents and none for foam', () => {
    for (const surface of DRAWN) {
      const source = torrent({ surface });
      expect(faultsOf([source], [unit]), surface).toEqual([]);
      expect(particlesOf([source])).toEqual([source]);
      expect(countOf(particlesAt(source, 60, config.clock.tickHz)), surface).toBeGreaterThan(0);
    }
    expect(Object.keys(lookFile.surfaces.byName)).toContain(TORRENT);
    expect(Object.keys(lookFile.surfaces.byName)).not.toContain(FOAM);
    expect(FOAM).toBe('foam');
  });

  it('says, on the source alone and the look file, that it draws a source whose surface the look has a line for; and the hook of the look says the same', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile });
    for (const surface of [...DRAWN, ...Object.keys(lookFile.surfaces.byName).filter((name) => name !== 'note')]) {
      expect(sourceDrawn(torrent({ surface }), look), surface).toBe(true);
      expect(hook.sourceDrawn(torrent({ surface })), surface).toBe(true);
      // The same answer for the same source wherever it stands, whenever it began and whichever piece it is.
      expect(sourceDrawn(torrent({ surface, piece: 'left', bornTick: 900, pose: { p: [50, 1, 60], q: [0, 0, 0, 1] } }), look), surface).toBe(true);
    }
    // Broken copies: a surface the look has no line for, no surface, a word every object has, a thing that is no source, nothing.
    const sheet = { is: 'water', part: `${unit}.a-sheet`, unit, standIn: false, surface: TORRENT };
    for (const [name, thing] of [['another surface', torrent({ surface: 'mist' })], ['no name', torrent({ surface: '' })], ['a word of every object', torrent({ surface: 'constructor' })], ['a name that is no word', { ...torrent(), surface: 3 }], ['a sheet of water', sheet], ['a stand-in', { ...torrent(), is: 'standin' }], ['nothing', null]] as [string, unknown][]) {
      expect(sourceDrawn(thing, look), name).toBe(false);
      expect(hook.sourceDrawn(thing), name).toBe(false);
    }
    // A look without the torrents' row has no line for the torrents, and still one for foam.
    const { [TORRENT]: _gone, ...rest } = look.surfaces.byName;
    const without = { ...look, surfaces: { ...look.surfaces, byName: rest } };
    expect(sourceDrawn(torrent(), without)).toBe(false);
    expect(sourceDrawn(torrent({ surface: FOAM }), without)).toBe(true);
  });

  it('draws a row\'s particles in the row\'s colour as a marked point has it, at the row\'s gloss; foam white and wet; each a plain lit tone', () => {
    const row = lookFile.surfaces.byName[TORRENT];
    const tone = flyingToneOf(TORRENT, look)!;
    expect(tone.colour).toEqual([0, 1, 2].map((i) => Math.min(1, row.colour[i] * row.secondTint[i])));
    expect(tone.roughness01).toBe(row.roughness01);
    expect(tone.metal01).toBe(row.metal01);
    // The torrents' flying water is paler than the running water of its row, and no part of a tone stands over 1.
    for (let i = 0; i < 3; i += 1) expect(tone.colour[i]).toBeGreaterThan(row.colour[i]);
    for (const name of Object.keys(lookFile.surfaces.byName).filter((n) => n !== 'note')) expect(Math.max(...flyingToneOf(name, look)!.colour), name).toBeLessThanOrEqual(1);
    expect(flyingToneOf(FOAM, look)).toEqual({ colour: [1, 1, 1], roughness01: lookFile.surfaces.wetRoughness01, metal01: 0 });
    expect(flyingToneOf('mist', look)).toBeNull();
    expect(flyingToneOf('toString', look)).toBeNull();
    const flying = new FlyingWater(look);
    for (const surface of DRAWN) {
      const material = flying.materialOf(surface)!;
      const want = flyingToneOf(surface, look)!;
      expect(material).toBeInstanceOf(THREE.MeshStandardMaterial);
      for (const [i, part] of [material.color.r, material.color.g, material.color.b].entries()) expect(part, surface).toBeCloseTo(want.colour[i], 6);
      expect(material.roughness).toBe(want.roughness01);
      expect(material.metalness).toBe(want.metal01);
      // Each square is lit as the flat face it is, from both sides; it gives no light by itself.
      expect(material.flatShading).toBe(true);
      expect(material.side).toBe(THREE.DoubleSide);
      expect(material.emissive.getHex()).toBe(0);
      // One material a name.
      expect(flying.materialOf(surface)).toBe(material);
    }
    expect(flying.materialOf(TORRENT)).not.toBe(flying.materialOf(FOAM));
    expect(flying.materialOf('mist')).toBeNull();
    // The view that shows the light alone: white, at the stand-in's gloss.
    expect([flying.white.color.r, flying.white.color.g, flying.white.color.b]).toEqual([1, 1, 1]);
    expect(flying.white.roughness).toBe(lookFile.standIn.roughness01);
    expect(flying.white.flatShading).toBe(true);
  });

  it('puts the look\'s material on the mesh of each source it draws for the length of a sample, and what the mesh wore back after; the triangles are not touched', () => {
    const flying = new FlyingWater(look);
    const left = torrent({ piece: 'left' });
    const right = torrent({ piece: 'right', surface: FOAM, pose: { p: [4, 3, -40], q: [0, 0, 0, 1] } });
    const alone = torrent({ part: `${unit}.spray-at-the-foot` });
    const things: DrawThing[] = [left, right, alone];
    const meshes = things.map((t) => meshOfSource(t as Particles, 90));
    const group = new THREE.Group();
    for (const m of meshes) group.add(m.mesh);
    expect(meshes.every((m) => m.mesh.geometry.drawRange.count > 0)).toBe(true);
    const back = flying.wear(group, things);
    for (const [i, m] of meshes.entries()) {
      expect(m.mesh.material).toBe(flying.materialOf((things[i] as Particles).surface));
      expect([...(m.mesh.geometry.getAttribute('position').array as Float32Array)]).toEqual(m.triangles);
    }
    back();
    for (const m of meshes) {
      expect(m.mesh.material).toBe(m.own);
      expect([...(m.mesh.geometry.getAttribute('position').array as Float32Array)]).toEqual(m.triangles);
    }
    // In the view that shows the light alone every one of them is white; and what each wore is back after.
    const light = flying.wear(group, things, true);
    for (const m of meshes) expect(m.mesh.material).toBe(flying.white);
    light();
    for (const m of meshes) expect(m.mesh.material).toBe(m.own);
    // However the drawer counts a source's mesh (a stand-in or not), the look's line is on it, and what it wore comes back.
    for (const m of meshes) m.mesh.userData.standIn = true;
    const counted = flying.wear(group, things);
    for (const [i, m] of meshes.entries()) expect(m.mesh.material).toBe(flying.materialOf((things[i] as Particles).surface));
    counted();
    for (const m of meshes) expect(m.mesh.material).toBe(m.own);
  });

  it('leaves alone, in the same group: a source of a surface it has no line for, a source the picture does not name, and every thing that is no source', () => {
    const flying = new FlyingWater(look);
    const drawn = torrent({ piece: 'left' });
    const unknown = torrent({ piece: 'right', surface: 'mist' });
    const gone = torrent({ part: `${unit}.a-source-of-another-picture` });
    const a = meshOfSource(drawn, 90);
    const b = meshOfSource(unknown, 90);
    const c = meshOfSource(gone, 90);
    // Things of the same part as the source the look draws, which are no source: a stand-in, a model, a sheet; a source's mesh of no piece and one of no part.
    const marks = { part: drawn.part, unit, piece: 'left' };
    const others = [other({ ...marks, standIn: true }), other({ ...marks, standIn: false }), other({ ...marks, standIn: false, water: true }), other({ ...marks, piece: null, standIn: false, particles: true }), other({ unit, standIn: false, particles: true })];
    const lamp = new THREE.PointLight();
    const group = new THREE.Group();
    for (const m of [a, b, c, ...others]) group.add(m.mesh);
    group.add(lamp);
    expect([...sourcesDrawnOf([drawn, unknown], look)]).toEqual([[`${drawn.part}\u0000left`, TORRENT]]);
    const back = flying.wear(group, [drawn, unknown]);
    expect(a.mesh.material).toBe(flying.materialOf(TORRENT));
    for (const m of [b, c, ...others]) expect(m.mesh.material, JSON.stringify(m.mesh.userData)).toBe(m.own);
    back();
    for (const m of [a, b, c, ...others]) expect(m.mesh.material).toBe(m.own);
    // The word on a mesh, by its marks alone.
    const keys = sourcesDrawnOf([drawn], look);
    expect(flyingSurfaceOf(a.mesh.userData, keys)).toBe(TORRENT);
    expect(flyingSurfaceOf(a.mesh.userData, new Map())).toBeNull();
    expect(flyingSurfaceOf(null, keys)).toBeNull();
    for (const m of [b, c, ...others]) expect(flyingSurfaceOf(m.mesh.userData, keys), JSON.stringify(m.mesh.userData)).toBeNull();
    // What a source's mesh is known by: the drawer's mark and a part; a stand-in, a model and a sheet are none.
    expect([a, b, c].every((m) => isSourceMesh(m.mesh.userData))).toBe(true);
    expect(isSourceMesh({ ...marks, standIn: true, particles: true })).toBe(true);
    expect(others.slice(0, 3).some((m) => isSourceMesh(m.mesh.userData))).toBe(false);
    expect(isSourceMesh({ unit, particles: true })).toBe(false);
    expect(isSourceMesh(undefined)).toBe(false);
    // A picture that names no source the look draws wears nothing and puts nothing back.
    const none = flying.wear(group, [unknown, { is: 'standin', part: drawn.part, piece: 'left' }]);
    for (const m of [a, b, c, ...others]) expect(m.mesh.material).toBe(m.own);
    none();
    for (const m of [a, b, c, ...others]) expect(m.mesh.material).toBe(m.own);
  });

  it('is the word the drawer counts by (engine\'s agent/core-particles-standin): a part whose sources the look draws reads as no stand-in, and one with a source the look has no line for reads a stand-in\'s by that source alone', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile });
    // The look's word is the hook's member, in the hook's own type.
    const word: NonNullable<LookHook['sourceDrawn']> = (source) => hook.sourceDrawn(source);
    const e = (config as unknown as { engine: Record<string, number> }).engine;
    const formats = (config as unknown as { formats: { captureFovDegrees: number } }).formats;
    const numbers: StandInNumbers = {
      fovWidthDegrees: formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
      greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
      greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
    };
    const shown = (things: DrawThing[]): StandInWorld => {
      const world = new StandInWorld({ ...numbers, tickHz: config.clock.tickHz }, null, { sourceDrawn: word } as LookHook);
      world.show({ things, eyes: { p: [0, 1.6, 0], q: NO_TURN }, tick: 400 } as unknown as WorldPicture);
      return world;
    };
    const fall = torrent();
    const foam = torrent({ piece: 'foam', surface: FOAM });
    const mist = torrent({ piece: 'mist', surface: 'mist' });
    // Both drawn by the look: the row says nothing of an undrawn source, the part is in no list of stand-ins, and no mesh of a source is marked one.
    const drawn = shown([fall, foam]);
    expect(drawn.countsOfList().find((row) => row.part === fall.part)).toEqual({ part: fall.part, unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 2 });
    expect(drawn.standInParts().map((row) => row.part)).not.toContain(fall.part);
    expect(drawn.describe().sourcesWithout).toEqual([]);
    expect(drawn.describe().standIn).toBe(false);
    // With one the look has no line for: the part reads a stand-in's, by that one source alone.
    const mixed = shown([fall, foam, mist]);
    expect(mixed.countsOfList().find((row) => row.part === fall.part)).toEqual({ part: fall.part, unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 3, undrawnSources: 1 });
    expect(mixed.standInParts().find((row) => row.part === fall.part)).toEqual({ part: fall.part, unit, pieces: 1 });
    expect(mixed.describe().sourcesWithout).toEqual([{ part: fall.part, piece: 'mist' }]);
    expect(mixed.describe().standIn).toBe(true);
    // A drawer whose look says nothing of sources reads every one as undrawn: the word is what makes the difference.
    const silent = new StandInWorld({ ...numbers, tickHz: config.clock.tickHz }, null, {} as LookHook);
    silent.show({ things: [fall, foam], eyes: { p: [0, 1.6, 0], q: NO_TURN }, tick: 400 } as unknown as WorldPicture);
    expect(silent.countsOfList().find((row) => row.part === fall.part)?.undrawnSources).toBe(2);
  });
});
