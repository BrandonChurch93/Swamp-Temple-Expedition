// The escape's torrents, the boil at the feet (the deputy's notes n4432 and n4438 of Dec 12, 2026, point 3: a
// pale boil where each fall meets the risen sheet, following the sheet as it rises). What is held here, by node
// alone, no page and no picture: from the escape's first state on each side wall has one boil, handed after
// every other source of the torrents, which are what they were (`torrentSources` gives no boil); it wears the
// row of the look the falls wear and has the config's numbers (`units.escape.build.torrents.boil`) and the
// bake's seed; it is born over the strip in which that lip's falls come down, from the slowest handed fall's
// foot to the first fall's, along the lip's length, at the config's height over what the falls fall into, at
// every state and every height of the water, and so rises with the sheet and goes down with the room; the
// falls' own particles that are about to meet the water lie in that strip; no particle of it is under the
// water, outside the hall or higher than its fastest speck can rise; the whole list stays under what a list may
// have in the air; it adds no foot (src/world/pool.ts, `feetOf`), so the sheet's own foam is where the sprays
// put it; a lip whose water stands nearer under it than the boil is born over the water has none; and a config
// with no boil hands none. A first pass, unjudged: nothing here judges how the water looks, and nothing here
// says the part is built: its row reads what `npm run parts` writes.
//
// Not held here, and named: that the boil keeps off the walker's way out is held by the standing case of
// src/scenes/escape/torrents.test.ts, which reads every source of the torrents' part.
//
// Run alone: npx vitest run tests/scenes/hero-escape-boil.test.ts
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { faultsOf, PARTICLES_MOST, PARTICLES_MOST_LIST, particlesOf, type DrawList, type Particles } from '../../src/core/draw.ts';
import { countOf, PARTICLE_NUMBERS, particlesAt } from '../../src/core/particles.ts';
import { PARTICLE_CORNER_NUMBERS, PARTICLE_CORNERS, PARTICLE_TRIANGLE_NUMBERS, particleCorners, particleTriangles } from '../../src/core/standins.ts';
import { FOAM, FlyingWater, SOFT, flyingToneOf, softRowOf, softShare01, sourceDrawn } from '../../src/world/flying.ts';
import { readLook } from '../../src/world/look.ts';
import { feetOf } from '../../src/world/pool.ts';
import { boundsOf, slotAt, withSink } from '../../src/scenes/logrun/blockout.ts';
import { drawing } from '../../src/scenes/escape/draw.ts';
import { bake } from '../../src/scenes/escape/made.ts';
import { sinkingOf } from '../../src/scenes/escape/sinking.ts';
import { begun, mechanism, rising, UNIT, type EscapeSlot } from '../../src/scenes/escape/system.ts';
import { boilPiece, boilSources, fallPiece, sprayPiece, torrentSources, torrentsOf } from '../../src/scenes/escape/torrents.ts';
import { ROOT, SEED, sources, world } from './checks.ts';

const config = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8')) as { clock: { tickHz: number }; look: { file: string; lightGroups: string[] }; units: Record<string, unknown> };
const hz = config.clock.tickHz;
const units = Object.keys(config.units);
const look = readLook(JSON.parse(readFileSync(resolve(ROOT, config.look.file), 'utf8')), config.look.lightGroups, sources.layout.areas.map((a) => String(a.id)));
const t = torrentsOf(sources);
const boil = t.boil!;
const sides = Object.keys(t.lips);
const mine = (list: DrawList): Particles[] => particlesOf(list).filter((p) => bake.dressing.some((d) => d.part === p.part));
const isBoil = (p: Particles): boolean => sides.some((side) => p.piece === boilPiece(side));
const sinking = sinkingOf(world);
/** Every state of the escape, as it stands and again with the temple settled. */
const slots = (): EscapeSlot[] => world.table.areas.flatMap((area) => area.states).map((state) => slotAt(mechanism, world, SEED, state.id)).filter((slot) => begun(slot, world))
  .flatMap((slot) => [slot, withSink({ ...slot, fallen: slot.fell.map(() => 1) }, { fromM: sinking.fromM, downM: sinking.settledM })]);
const drawOf = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world);
/** The particles of a source at a tick, a place each. */
const placesAt = (source: Particles, tick: number): number[][] => {
  const numbers = particlesAt(source, tick, hz);
  return Array.from({ length: countOf(numbers) }, (_, k) => [numbers[k * PARTICLE_NUMBERS], numbers[k * PARTICLE_NUMBERS + 1], numbers[k * PARTICLE_NUMBERS + 2]]);
};
/** Ticks with every source in full flow. */
const TICKS = [600, 601, 613, 660, 1200];
/** A particle's place is told in single precision: what that may round by, in metres. */
const ROUND_M = 1e-4;
const hallOf = (areaId: string) => {
  const area = sources.layout.areas.find((a) => a.id === areaId)!;
  return { bounds: boundsOf(area), floorY: (area as unknown as { floor_y: number }).floor_y };
};
/** The rising water's sheet at a height over a whole hall, as the escape's list would have it drawn. */
const sheetAt = (bounds: { min: readonly number[]; max: readonly number[] }, waterY: number): DrawList[number] =>
  ({ is: 'standin', standIn: true, unit: UNIT, part: rising.part, pose: { p: [0, waterY, 0], q: [0, 0, 0, 1] }, shape: { kind: 'water', outline: [[bounds.min[0], bounds.min[2]], [bounds.max[0], bounds.min[2]], [bounds.max[0], bounds.max[2]], [bounds.min[0], bounds.max[2]]] } }) as unknown as DrawList[number];

/** What is wrong with the boils of a list: one missing or twice, not after every other source, not the config's, not the escape's own built thing, of a row the look does not answer for. */
function boilFaults(list: DrawList): string[] {
  const faults: string[] = [];
  const all = mine(list);
  const others = all.filter((p) => !isBoil(p));
  if (all.slice(0, others.length).some(isBoil)) faults.push('a boil stands before another source of the torrents');
  for (const d of bake.dressing) {
    for (const side of sides) {
      const found = all.filter((p) => p.part === d.part && p.piece === boilPiece(side));
      const fall = all.find((p) => p.part === d.part && p.piece === fallPiece(side));
      if (!fall) { if (found.length > 0) faults.push(`${side}: a boil and no fall`); continue; }
      // Owed while the water stands further under the lip's foot than the boil is born over the water.
      const owed = t.lips[side].min[1] + fall.pose.p[1] - fall.floorYM! > boil.overM ? 1 : 0;
      if (found.length !== owed) { faults.push(`${found.length} sources ${boilPiece(side)} where ${owed} is owed`); continue; }
      if (owed === 0) continue;
      const s = found[0];
      if (s.surface !== boil.surface || s.perSecond !== boil.perSecond || s.lifeS !== boil.lifeS || s.sizeM !== boil.sizeM || s.scatter !== boil.scatterMps || s.pull !== fall.pull) faults.push(`${s.piece} has not the config's numbers`);
      if (s.speed[0] !== 0 || s.speed[1] !== boil.upMps || s.speed[2] !== 0) faults.push(`${s.piece} is not thrown straight up at the config's speed`);
      if (s.seed !== fall.seed || s.bornTick !== fall.bornTick || s.standIn !== false || s.unit !== fall.unit) faults.push(`${s.piece} is not the escape's own built thing beside the fall`);
      if (softRowOf(s.surface, look) !== fall.surface || !sourceDrawn(s, look)) faults.push(`${s.piece} wears ${s.surface}, not the row the fall wears in the look's soft round pieces`);
    }
  }
  return faults;
}

describe('the escape\'s torrents: a boil where each lip\'s falls meet what they fall into', () => {
  it('each side has one boil after every other source of the torrents, with the config\'s numbers, the falls\' row of the look and the bake\'s seed, and the list has no fault of the contract; the other sources are what they are without it; one left out, one twice, one handed first, one of another row and one of other numbers are caught; a config with no boil hands none', () => {
    expect(slots().length).toBeGreaterThan(0);
    for (const slot of slots()) {
      const list = drawOf(slot);
      expect(boilFaults(list), slot.at).toEqual([]);
      expect(faultsOf(list, units), slot.at).toEqual([]);
    }
    expect(mine(drawOf(slots()[0])).filter(isBoil).length, 'the boils of the escape\'s first state').toBe(bake.dressing.length * sides.length);
    // `torrentSources` gives no boil, and `boilSources` nothing else.
    const full = drawOf(slots()[0]);
    const bare = full.filter((thing) => thing.is !== 'particles');
    expect(torrentSources(sources, bare, () => 0).some(isBoil)).toBe(false);
    expect(boilSources(sources, bare, () => 0).map((p) => p.piece)).toEqual(sides.map(boilPiece));
    expect(mine(full).filter((p) => !isBoil(p))).toEqual(torrentSources(sources, bare, () => 0));
    // Red on broken copies.
    const one = mine(full).find(isBoil)!;
    expect(boilFaults(full.filter((thing) => thing !== one)), 'one left out').not.toEqual([]);
    expect(boilFaults([...full, one]), 'one twice').not.toEqual([]);
    expect(boilFaults([one, ...full.filter((thing) => thing !== one)]), 'one handed first').not.toEqual([]);
    expect(boilFaults(full.map((thing) => (thing === one ? { ...one, surface: 'foam' } : thing))), 'another row').not.toEqual([]);
    expect(boilFaults(full.map((thing) => (thing === one ? { ...one, surface: t.fall.surface } : thing))), 'the row\'s plain squares').not.toEqual([]);
    expect(boilFaults(full.map((thing) => (thing === one ? { ...one, surface: `${FOAM}${SOFT}` } : thing))), 'the look\'s white with the mark').not.toEqual([]);
    expect(boilFaults(full.map((thing) => (thing === one ? { ...one, perSecond: one.perSecond + 1 } : thing))), 'other numbers').not.toEqual([]);
    // The fallback: with no boil in the config none is handed.
    const build = (sources.config.units as unknown as Record<string, { build: { torrents: Record<string, unknown> } }>)[UNIT].build;
    const without = { ...sources, config: { ...sources.config, units: { ...sources.config.units, [UNIT]: { ...(sources.config.units as Record<string, object>)[UNIT], build: { ...build, torrents: { ...build.torrents, boil: undefined } } } } } } as unknown as typeof sources;
    expect(boilSources(without, bare, () => 0)).toEqual([]);
    expect(torrentSources(without, bare, () => 0)).toEqual(torrentSources(sources, bare, () => 0));
  });

  it('is born where its lip\'s falls come down, over the water and with it: at every state its strip runs from the slowest handed fall\'s foot to the first fall\'s, wider by the config\'s half width, along the lip\'s length, at the config\'s height over what the falls fall into; the falls\' particles about to meet the water lie in it', () => {
    let [tried, lower] = [0, 0];
    for (const slot of slots()) {
      const list = drawOf(slot);
      for (const d of bake.dressing) {
        for (const [side, lip] of Object.entries(t.lips)) {
          const of = (piece: string) => mine(list).find((p) => p.part === d.part && p.piece === piece);
          const [fall, spray, s] = [of(fallPiece(side))!, of(sprayPiece(side))!, of(boilPiece(side))!];
          const water = fall.floorYM!;
          const downM = 0 - fall.pose.p[1];
          if (!(lip.min[1] - downM - water > boil.overM)) { expect(s, `${slot.at}, ${side}`).toBeUndefined(); continue; }
          expect(s, `${slot.at}, ${side}`).toBeDefined();
          if (downM > 0) lower += 1;
          const mid = lip.min.map((v, i) => (v + lip.max[i]) / 2);
          const into = Math.sign(fall.speed[0]);
          expect(s.floorYM, `${slot.at}, ${side}`).toBe(water);
          expect(s.pose.p[1], `${slot.at}, ${side}`).toBe(water + boil.overM);
          expect(s.pose.p[2], `${slot.at}, ${side}`).toBe(spray.pose.p[2]);
          expect([s.box.min[1], s.box.max[1], s.box.min[2], s.box.max[2]], `${slot.at}, ${side}`).toEqual([0, 0, spray.box.min[2], spray.box.max[2]]);
          // Where each handed fall comes down, by the root (this file may take one; the build takes none).
          const falls = mine(list).filter((p) => p.part === d.part && (p.piece ?? '').startsWith(fallPiece(side)));
          const reaches = falls.map((f) => Math.abs(f.speed[0]) * Math.min(f.lifeS, Math.sqrt((2 * (mid[1] - downM - water)) / t.pullMps2)));
          const [nearEnd, farEnd] = [mid[0] + into * (Math.min(...reaches) - boil.halfWidthM), mid[0] + into * (Math.max(...reaches) + boil.halfWidthM)];
          const ends = [s.pose.p[0] + s.box.min[0], s.pose.p[0] + s.box.max[0]];
          expect(Math.abs(Math.min(...ends) - Math.min(nearEnd, farEnd)), `${slot.at}, ${side}`).toBeLessThan(1e-9);
          expect(Math.abs(Math.max(...ends) - Math.max(nearEnd, farEnd)), `${slot.at}, ${side}`).toBeLessThan(1e-9);
          // The first fall's foot, the spray's place, is in the strip.
          expect(spray.pose.p[0], `${slot.at}, ${side}`).toBeGreaterThan(Math.min(...ends));
          expect(spray.pose.p[0], `${slot.at}, ${side}`).toBeLessThan(Math.max(...ends));
          // Every handed fall's particles that are about to meet the water lie, in the mean, in the strip.
          for (const f of falls) {
            const last = placesAt(f, 600).filter((p) => p[1] < water + 0.1);
            expect(last.length, `${slot.at}, ${f.piece}`).toBeGreaterThan(0);
            const meanX = last.reduce((sum, p) => sum + p[0], 0) / last.length;
            expect(meanX, `${slot.at}, ${f.piece}`).toBeGreaterThan(Math.min(...ends));
            expect(meanX, `${slot.at}, ${f.piece}`).toBeLessThan(Math.max(...ends));
          }
          tried += 1;
        }
      }
    }
    expect(tried).toBeGreaterThan(0);
    expect(lower, 'states with the room down').toBeGreaterThan(0);
  });

  it('flies low over the water inside the hall and stays under what a source and a list may have: no particle under what the falls fall into, none outside the hall, none higher than its fastest speck rises, some in the air at every tick, the same numbers at the same tick; a boil of ten times as many is caught by the contract', () => {
    const riseM = boil.overM + ((boil.upMps + boil.scatterMps) * (boil.upMps + boil.scatterMps)) / (2 * t.pullMps2);
    expect(boil.perSecond * boil.lifeS).toBeLessThanOrEqual(PARTICLES_MOST);
    let tried = 0;
    for (const slot of slots()) {
      const list = drawOf(slot);
      const inTheAir = particlesOf(list).reduce((sum, source) => sum + source.perSecond * source.lifeS, 0);
      expect(inTheAir, slot.at).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
      for (const d of bake.dressing) {
        const hall = hallOf(d.area);
        for (const s of mine(list).filter((p) => p.part === d.part && isBoil(p))) {
          for (const tick of TICKS) {
            const places = placesAt(s, tick);
            expect(places.length, `${slot.at}, ${s.piece}, tick ${tick}`).toBeGreaterThan(0);
            expect(places.length, `${slot.at}, ${s.piece}, tick ${tick}`).toBeLessThanOrEqual(Math.ceil(s.perSecond * s.lifeS));
            expect(places.every((p) => p[1] >= s.floorYM! - ROUND_M && p[1] <= s.floorYM! + riseM + ROUND_M), `${slot.at}, ${s.piece}, tick ${tick}: between the water and ${riseM} m over it`).toBe(true);
            expect(places.every((p) => [0, 2].every((i) => p[i] >= hall.bounds.min[i] && p[i] <= hall.bounds.max[i])), `${slot.at}, ${s.piece}, tick ${tick}: inside the hall`).toBe(true);
          }
          expect(Array.from(particlesAt(s, 600, hz)), s.piece).toEqual(Array.from(particlesAt(mine(drawOf(slot)).find((p) => p.part === s.part && p.piece === s.piece)!, 600, hz)));
          expect(Array.from(particlesAt(s, 600, hz)), s.piece).not.toEqual(Array.from(particlesAt(s, 601, hz)));
          tried += 1;
        }
      }
    }
    expect(tried).toBeGreaterThan(0);
    const full = drawOf(slots()[0]);
    const one = mine(full).find(isBoil)!;
    console.log(`The escape's list, RECKONED from the config: ${mine(full).map((s) => `${s.piece} ${s.perSecond * s.lifeS}`).join(', ')}; ${mine(full).reduce((sum, s) => sum + s.perSecond * s.lifeS, 0)} in the air at once of the ${PARTICLES_MOST_LIST} a list may have.`);
    // Red on a broken copy: a boil of ten times as many is over what a source may have.
    expect(faultsOf(full.map((thing) => (thing === one ? { ...one, perSecond: one.perSecond * 10 } : thing)), units)).not.toEqual([]);
  });

  it('adds no foot and follows the water: at whatever height the hall\'s water stands under the lips, the places where flying water comes down on it are the ones the other sources give alone, the boil stands the config\'s height over that water, and a lip whose water stands nearer under it than that has none; a boil born at the water\'s line is caught', () => {
    const nearM = look.water.mirrorKeepUnderM;
    expect(boil.overM, 'the boil\'s height over the water, over the look\'s reach of a foot as it is read here').toBeGreaterThan(nearM * 1.5);
    let [tried, with1, none, caught] = [0, 0, 0, false];
    for (const d of bake.dressing) {
      const { bounds, floorY } = hallOf(d.area);
      const top = Math.max(...sides.map((side) => t.lips[side].max[1]));
      for (let mm = 0; floorY + mm / 1000 <= top + 0.02; mm += mm > 2000 ? 1 : 10) {
        const waterY = floorY + mm / 1000;
        const sheet = sheetAt(bounds, waterY);
        const alone = torrentSources(sources, [sheet], () => 0).filter((p) => p.part === d.part);
        const boils = boilSources(sources, [sheet], () => 0).filter((p) => p.part === d.part);
        const feetAt = (list: Particles[], y: number) => JSON.stringify(feetOf({ things: list } as never, { bounds, waterY: y, bedY: null }, nearM));
        for (const y of [waterY, waterY - nearM / 2, waterY + nearM / 2]) expect(feetAt([...alone, ...boils], y), `water at ${waterY}, read at ${y}`).toBe(feetAt(alone, y));
        for (const side of sides) {
          const found = boils.filter((p) => p.piece === boilPiece(side));
          const underLipM = t.lips[side].min[1] - waterY;
          expect(found.length, `${side}, water at ${waterY}`).toBe(underLipM > boil.overM ? 1 : 0);
          if (found.length === 0) { none += 1; continue; }
          with1 += 1;
          expect(found[0].pose.p[1], `${side}, water at ${waterY}`).toBe(waterY + boil.overM);
          expect(found[0].floorYM, `${side}, water at ${waterY}`).toBe(waterY);
          // Never born over its lip's foot.
          expect(found[0].pose.p[1], `${side}, water at ${waterY}`).toBeLessThanOrEqual(t.lips[side].min[1] + 1e-9);
          // Red on a broken copy: born at the water's line it is a foot.
          const atLine = { ...found[0], pose: { ...found[0].pose, p: [found[0].pose.p[0], waterY, found[0].pose.p[2]] } } as Particles;
          if (feetAt([...alone, atLine], waterY) !== feetAt(alone, waterY)) caught = true;
        }
        tried += 1;
      }
    }
    expect(tried).toBeGreaterThan(0);
    expect(with1, 'heights at which a lip has its boil').toBeGreaterThan(0);
    expect(none, 'heights at which a lip has none').toBeGreaterThan(0);
    expect(caught, 'a boil born at the water\'s line is a foot at some height').toBe(true);
  });
});

describe('the boil\'s pieces: the fall\'s own tan, round, soft from the middle out, clear at the corners (the deputy\'s note n4456)', () => {
  const row = t.fall.surface;
  const soft = `${row}${SOFT}`;

  it('the look answers for a row\'s name with its soft mark in the row\'s own tone, and for no other name with it; its material is the row\'s but for the soft round share, and the row\'s own is as it was', () => {
    expect(boil.surface).toBe(soft);
    expect(softRowOf(soft, look)).toBe(row);
    expect(flyingToneOf(soft, look)).toEqual(flyingToneOf(row, look));
    expect(flyingToneOf(soft, look)).not.toBeNull();
    expect(sourceDrawn({ is: 'particles', part: 'a.part', surface: soft }, look)).toBe(true);
    // No white by the mark, no name of no row, no mark alone, and a plain name is not soft.
    for (const name of [`${FOAM}${SOFT}`, `${row}-of-no-row${SOFT}`, SOFT, `${soft}${SOFT}`]) {
      expect(softRowOf(name, look), name).toBeNull();
      expect(flyingToneOf(name, look), name).toBeNull();
    }
    expect(softRowOf(row, look)).toBeNull();
    expect(softRowOf(FOAM, look)).toBeNull();
    // The share of the tone across a square: whole in the middle, half at half the way, none from the middle of a side on, none at a corner; never rising outward.
    expect(softShare01(0, 0)).toBe(1);
    expect(softShare01(0.5, 0)).toBeCloseTo(0.5, 12);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], ...PARTICLE_CORNERS]) expect(softShare01(x, y), `${x} ${y}`).toBe(0);
    for (let i = 0; i < 100; i += 1) expect(softShare01((i + 1) / 100, 0)).toBeLessThanOrEqual(softShare01(i / 100, 0));
    expect(softShare01(0.3, 0.4)).toBeCloseTo(softShare01(0.5, 0), 12);
    // The materials: one of its own for the soft name, the row's tone and gloss, lying over what is behind it by its share and writing no depth (a rim that wrote depth drew a dark ring in the air).
    const flying = new FlyingWater(look);
    const plain = flying.materialOf(row)!;
    const round = flying.materialOf(soft)!;
    expect(round).not.toBe(plain);
    expect(flying.materialOf(soft)).toBe(round);
    expect(round.color.toArray()).toEqual(plain.color.toArray());
    expect([round.roughness, round.metalness, round.flatShading, round.side]).toEqual([plain.roughness, plain.metalness, true, THREE.DoubleSide]);
    expect([round.transparent, round.alphaTest, round.depthWrite, round.depthTest, round.blending]).toEqual([true, 0, false, true, THREE.NormalBlending]);
    expect([plain.transparent, plain.alphaTest, plain.depthWrite]).toEqual([false, 0, true]);
    expect(round.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
    // Its shader reads the drawer's corner marks and lays the share on the tone before the cut: on the lit material's own lines as the library has them.
    const lib = THREE.ShaderLib.standard;
    const shader = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
    round.onBeforeCompile(shader as unknown as Parameters<typeof round.onBeforeCompile>[0], null as unknown as THREE.WebGLRenderer);
    expect(shader.vertexShader).toContain('attribute vec2 corner;');
    expect(shader.vertexShader).toContain('vFlyingCorner = corner;');
    expect(shader.fragmentShader).toContain('diffuseColor.a *= ( 1.0 - smoothstep( 0.0, 1.0, length( vFlyingCorner ) ) );');
    expect(shader.fragmentShader.indexOf('diffuseColor.a *=')).toBeGreaterThan(shader.fragmentShader.indexOf('#include <color_fragment>'));
    const untouched = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
    plain.onBeforeCompile(untouched as unknown as Parameters<typeof plain.onBeforeCompile>[0], null as unknown as THREE.WebGLRenderer);
    expect(untouched).toEqual({ vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader });
  });

  it('the drawer\'s corner marks say where each corner of a particle\'s square stands in it, in the order its triangles are written, and the triangles are what they were', () => {
    expect(PARTICLE_CORNER_NUMBERS).toBe(12);
    expect(PARTICLE_CORNERS).toEqual([[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]);
    expect([...particleCorners(0)]).toEqual([]);
    const marks = particleCorners(3);
    expect(marks.length).toBe(3 * PARTICLE_CORNER_NUMBERS);
    expect([...marks]).toEqual([0, 1, 2].flatMap(() => PARTICLE_CORNERS.flatMap((c) => [...c])));
    // Against the triangles of a boil at a tick: every corner stands half a side from its particle's place, across and up as its mark says (eyes not turned: across is x, up is y).
    const one = mine(drawOf(slots()[0])).find(isBoil)!;
    const numbers = particlesAt(one, 900, hz);
    const count = countOf(numbers);
    expect(count).toBeGreaterThan(0);
    const out = new Float32Array(count * PARTICLE_TRIANGLE_NUMBERS);
    expect(particleTriangles(numbers, one.sizeM, [0, 0, 0, 1], out)).toBe(count);
    const all = particleCorners(count);
    for (let i = 0; i < count; i += 1) {
      for (let c = 0; c < 6; c += 1) {
        const at = i * PARTICLE_TRIANGLE_NUMBERS + c * 3;
        const mark = [all[(i * 6 + c) * 2], all[(i * 6 + c) * 2 + 1]];
        expect(out[at] - numbers[i * PARTICLE_NUMBERS]).toBeCloseTo((mark[0] * one.sizeM) / 2, 5);
        expect(out[at + 1] - numbers[i * PARTICLE_NUMBERS + 1]).toBeCloseTo((mark[1] * one.sizeM) / 2, 5);
        expect(out[at + 2]).toBe(numbers[i * PARTICLE_NUMBERS + 2]);
      }
    }
  });
});
