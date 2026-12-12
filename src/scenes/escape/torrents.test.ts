// The torrents through the side walls of the hall as water that flies (./torrents.ts; the deputy's note n4127 of
// Dec 11, 2026, 7:08 AM MT: a first pass, unjudged). What is held here, each line with a broken copy that is caught:
// the escape's list has no fault of the contract at any state (src/core/draw.ts, `faultsOf`); from the escape's
// first state on it has four sources under the torrents' part, a fall and a spray at each side wall (and after
// these four each lip's further falls, held by tests/scenes/hero-escape-torrents.test.ts), beside the
// made file, which stays, and before that none; every number of a source is the config's
// (`units.escape.build.torrents`) and its seed the bake's table's; the lips the falls are born in are the made
// file's own, read from the file; the sources go down with the room as the file does; no particle of them leaves
// the hall, stands higher over its floor than the layout's words have the water burst in, sinks under what it
// falls into or comes within half the walker's body of his way out; the spray is born where the fall comes down;
// a side whose lip the water has reached hands nothing; the sources stay under what a source and a list may have
// in the air; the same tick gives the same numbers; and the one name of surface is a name the look answers for
// (src/world/flying.ts). Nothing here judges how the water looks, and nothing here says the part is built: its
// row reads what `npm run parts` writes.
//
// Run alone: npx vitest run src/scenes/escape/torrents.test.ts
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, PARTICLES_MOST, PARTICLES_MOST_LIST, particlesOf, type BuiltModel, type DrawList, type Particles } from '../../core/draw.ts';
import { countOf, PARTICLE_NUMBERS, particlesAt } from '../../core/particles.ts';
import { FOAM, sourceDrawn } from '../../world/flying.ts';
import { readLook } from '../../world/look.ts';
import { areaOf } from '../area.ts';
import { boundsOf, slotAt, withSink } from '../logrun/blockout.ts';
import { ROOT, SEED, sources, world } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { drawing } from './draw.ts';
import { bake, handedIn } from './made.ts';
import { goesDown, sinkingOf } from './sinking.ts';
import { begun, mechanism, rising, UNIT, type EscapeSlot } from './system.ts';
import { fallPiece, fallSeconds, morePiece, sheetOver, sprayPiece, torrentSources, torrentsOf } from './torrents.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ clock: { tickHz: number }; walk: { bodyWidthM: number }; look: { file: string; lightGroups: string[] }; units: Record<string, { build: { stone: { models: string } } }> }>('config', 'showcase.json');
const units = Object.keys(config.units);
const hz = config.clock.tickHz;
const t = torrentsOf(sources);
const sides = Object.keys(t.lips);
const sinking = sinkingOf(world);
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((thing): thing is BuiltModel => thing.is === 'model');
/** The torrents' sources of a list. */
const mine = (list: DrawList): Particles[] => particlesOf(list).filter((p) => bake.dressing.some((d) => d.part === p.part));
const pieceOf = (list: DrawList, part: string, piece: string): Particles[] => mine(list).filter((p) => p.part === part && p.piece === piece);

/** The slots the sources are tried at: every state of the table as it stands, and with the temple settled down (as ./made.test.ts tries the made files). */
const slots = (): EscapeSlot[] => world.table.areas.flatMap((area) => area.states).flatMap((state) => {
  const slot = slotAt(mechanism, world, SEED, state.id);
  return [slot, withSink({ ...slot, fallen: slot.fell.map(() => 1) }, { fromM: sinking.fromM, downM: sinking.settledM })];
});
const drawOf = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world);
/** By how many metres a part of the dressing is down at a slot: what the temple is down, where the part's middle stands in a room that goes down whole. */
const downOf = (slot: EscapeSlot, d: { min: number[]; max: number[] }): number => (goesDown(world)(d.min.map((v, i) => (v + d.max[i]) / 2)) ? slot.sink?.downM ?? 0 : 0);
/** The hall a part of the dressing stands in: its floor, its bounds and the two heights of the layout's words. */
function hallOf(areaId: string): { floorY: number; room: { min: readonly number[]; max: readonly number[] }; fromM: number; topM: number } {
  const area = sources.layout.areas.find((a) => a.id === areaId) as unknown as { note: string; floor_y: number };
  const words = /through both side walls about ([\d.]+) to ([\d.]+) m up/.exec(area.note);
  if (!words) throw new Error(`The layout's words on where the water bursts into area ${areaId} are not found.`);
  return { floorY: area.floor_y, room: boundsOf(sources.layout.areas.find((a) => a.id === areaId)!), fromM: Number(words[1]), topM: Number(words[2]) };
}
/** The ticks the particles are read at: the first ticks, a source in full flow, two ticks side by side, and a long take's. */
const TICKS = [0, 1, 7, 30, 59, 60, 600, 601, 36000];
/** The particles of a source at a tick, a place each. */
const placesAt = (source: Particles, tick: number): number[][] => {
  const numbers = particlesAt(source, tick, hz);
  return Array.from({ length: countOf(numbers) }, (_, k) => [numbers[k * PARTICLE_NUMBERS], numbers[k * PARTICLE_NUMBERS + 1], numbers[k * PARTICLE_NUMBERS + 2]]);
};
/** What a float of 32 bits may round a height or a place of this scene by, in metres. */
const ROUND_M = 1e-4;

/**
 * What is wrong with the torrents' sources of a drawing: at every slot no fault of the contract; before the
 * escape no source; from its first state on, for each part of the dressing and each side, one fall and one spray
 * and no other, each with the config's numbers, the bake's seed, born at tick 0, not turned, not a stand-in's,
 * and the made file of the part still there once.
 */
function handedFaults(draw: (slot: EscapeSlot) => DrawList): string[] {
  const faults: string[] = [];
  let [shown, held] = [0, 0];
  for (const slot of slots()) {
    const list = draw(slot);
    faults.push(...faultsOf(list, units).map((fault) => `${slot.at}: ${fault}`));
    const all = mine(list);
    if (!begun(slot, world)) {
      held += 1;
      if (all.length > 0) faults.push(`${slot.at}: ${all.length} sources of the torrents before the escape`);
      continue;
    }
    shown += 1;
    if (all.length !== bake.dressing.length * sides.length * (2 + t.more.length)) faults.push(`${slot.at}: ${all.length} sources of the torrents where ${bake.dressing.length * sides.length * (2 + t.more.length)} are owed`);
    for (const d of bake.dressing) {
      if (modelsOf(list).filter((m) => m.part === d.part).length !== 1) faults.push(`${slot.at}: the made file of ${d.part} is not drawn once beside its sources`);
      for (const side of sides) {
        for (const [piece, n] of [[fallPiece(side), t.fall], [sprayPiece(side), t.spray]] as const) {
          const found = pieceOf(list, d.part, piece);
          if (found.length !== 1) { faults.push(`${slot.at}: ${found.length} sources ${piece} of ${d.part}`); continue; }
          const s = found[0];
          if (s.unit !== UNIT || s.standIn !== false) faults.push(`${slot.at}: ${piece} is not the escape's own built thing`);
          if (s.seed !== bake.seed || s.bornTick !== 0) faults.push(`${slot.at}: ${piece} has seed ${s.seed} and tick ${s.bornTick}, not the bake's seed ${bake.seed} and tick 0`);
          if (s.pose.q.some((v, k) => v !== [0, 0, 0, 1][k])) faults.push(`${slot.at}: ${piece} is turned`);
          if (s.surface !== n.surface || s.perSecond !== n.perSecond || s.lifeS !== n.lifeS || s.sizeM !== n.sizeM || s.scatter !== n.scatterMps || s.pull !== t.pullMps2) faults.push(`${slot.at}: ${piece} has not the config's numbers`);
        }
      }
    }
  }
  if (shown === 0) faults.push('no state has the sources in the scene: the handing is not tried');
  if (held === 0) faults.push('no state has the sources out of the scene: the holding back is not tried');
  return faults;
}

/** How far a point is, seen from above, from the walker's way out. */
function offTheWay(p: readonly number[], way: number[][]): number {
  return Math.min(...way.slice(1).map((b, i) => {
    const a = way[i];
    const l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    const u = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / l2));
    return Math.hypot(p[0] - (a[0] + u * (b[0] - a[0])), p[2] - (a[2] + u * (b[2] - a[2])));
  }));
}
/**
 * What is wrong with where a source's particles fly, at the ticks of this file: one outside the hall seen from
 * above; one higher over the hall's floor (lower by what the room is down) than the layout's words have the
 * water burst in; one under what the source falls into; one nearer the walker's way out than half his body is
 * wide; more in the air than the source may have; none in the air once the source is in full flow.
 */
function flightFaults(source: Particles, hall: { floorY: number; room: { min: readonly number[]; max: readonly number[] }; topM: number }, downM: number, way: number[][], bodyWidthM: number): string[] {
  const faults: string[] = [];
  for (const tick of TICKS) {
    const places = placesAt(source, tick);
    if (places.length > PARTICLES_MOST || places.length > Math.ceil(source.perSecond * source.lifeS)) faults.push(`tick ${tick}: ${places.length} particles in the air`);
    if (tick >= source.lifeS * hz && places.length === 0) faults.push(`tick ${tick}: no particle in the air`);
    const out = places.find((p) => [0, 2].some((i) => p[i] < hall.room.min[i] || p[i] > hall.room.max[i]));
    if (out) faults.push(`tick ${tick}: a particle at ${out.join(', ')} is outside the hall`);
    const high = places.find((p) => p[1] > hall.floorY - downM + hall.topM + ROUND_M);
    if (high) faults.push(`tick ${tick}: a particle at ${high.join(', ')} stands over ${hall.topM} m over the hall's floor`);
    const low = places.find((p) => p[1] < (source.floorYM ?? -Infinity) - ROUND_M);
    if (low) faults.push(`tick ${tick}: a particle at ${low.join(', ')} is under what it falls into`);
    const near = places.find((p) => offTheWay(p, way) < bodyWidthM / 2);
    if (near) faults.push(`tick ${tick}: a particle at ${near.join(', ')} lies ${offTheWay(near, way)} m from the walker's way out, inside his body's width`);
  }
  return faults;
}

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};
/** The lip of one side of a file: the box of the points of that side that lie in the wall's face (the side's outermost, to a millimetre). */
function lipOf(points: number[][], midX: number, side: -1 | 1): { min: number[]; max: number[] } {
  const here = points.filter((p) => (p[0] - midX) * side > 0);
  const face = Math.max(...here.map((p) => (p[0] - midX) * side));
  const inFace = here.filter((p) => (p[0] - midX) * side >= face - 1e-3);
  return { min: [0, 1, 2].map((i) => Math.min(...inFace.map((p) => p[i]))), max: [0, 1, 2].map((i) => Math.max(...inFace.map((p) => p[i]))) };
}
/** What is wrong with a lip of the config against the file's: a corner more than a millimetre from it. */
const lipFaults = (lip: { min: number[]; max: number[] }, file: { min: number[]; max: number[] }): string[] =>
  [0, 1, 2].flatMap((i) => [[lip.min[i], file.min[i], 'least'], [lip.max[i], file.max[i], 'greatest']] as const)
    .flatMap(([mine, theirs, which]) => (Math.abs(mine - theirs) <= 1e-3 ? [] : [`the ${which} corner has ${mine} where the file has ${theirs}`]));

describe('the torrents through the side walls of the hall, their water that flies', () => {
  const first = slots().find((slot) => begun(slot, world))!;
  const early = slots().find((slot) => !begun(slot, world))!;

  it('is handed from the escape\'s first state on as four sources under the torrents\' part, a fall and a spray at each side wall, and after these four each lip\'s further falls, beside the made file, with the config\'s numbers and the bake\'s seed, and before the escape not at all; the list has no fault of the contract at any state; a source left out, one handed before the escape, one of another seed, one turned stand-in and a list without the made file are caught', () => {
    expect(bake.dressing.length).toBeGreaterThan(0);
    expect(sides).toEqual(['left', 'right']);
    expect(first, 'a state of the escape').toBeDefined();
    expect(early, 'a state before the escape').toBeDefined();
    expect(handedFaults(drawOf)).toEqual([]);
    // Since the deputy's note n4352 of Dec 11, 2026, 11:28 PM MT (point a) the further falls of each lip stand after the four (tests/scenes/hero-escape-torrents.test.ts holds them).
    expect(mine(drawOf(first)).map((p) => p.piece)).toEqual(['left.fall', 'left.spray', 'right.fall', 'right.spray', ...sides.flatMap((side) => t.more.map((m) => morePiece(side, m.name)))]);
    expect(mine(drawOf(first)).map((p) => p.surface)).toEqual(mine(drawOf(first)).map(() => 'torrent-water'));
    // Red on broken copies.
    const one = mine(drawOf(first))[0];
    expect(handedFaults((slot) => drawOf(slot).filter((thing) => thing !== mine(drawOf(slot))[0] && !(thing.is === 'particles' && thing.piece === one.piece))), 'a source left out').not.toEqual([]);
    expect(handedFaults((slot) => (begun(slot, world) ? drawOf(slot) : [...drawOf(slot), ...mine(drawOf(first))])), 'handed before the escape').not.toEqual([]);
    expect(handedFaults((slot) => drawOf(slot).map((thing) => (thing.is === 'particles' ? { ...thing, seed: thing.seed + 1 } : thing))), 'another seed').not.toEqual([]);
    expect(handedFaults((slot) => drawOf(slot).map((thing) => (thing.is === 'particles' ? { ...thing, standIn: true } as unknown as Particles : thing))), 'a stand-in\'s').not.toEqual([]);
    expect(handedFaults((slot) => drawOf(slot).filter((thing) => !(thing.is === 'model' && bake.dressing.some((d) => d.part === thing.part)))), 'without the made file').not.toEqual([]);
    // A second source of one piece stands twice (the contract's own fault).
    expect(faultsOf([...drawOf(first), one], units)).not.toEqual([]);
  });

  it('is born in the lips the made file leaves each wall by: the config\'s lips are the file\'s, read from the file, within a millimetre, and lie between the two heights of the layout\'s words; a lip a centimetre off is caught', () => {
    for (const d of bake.dressing) {
      const hall = hallOf(d.area);
      const midX = (hall.room.min[0] + hall.room.max[0]) / 2;
      const row = handedIn.find((r) => r.part === d.part);
      expect(row, d.part).toBeDefined();
      const points = allPoints(readGlb(resolve(ROOT, dirname(config.units[UNIT].build.stone.models), row!.file)));
      expect(points.length).toBeGreaterThan(0);
      for (const [side, sign] of [['left', -1], ['right', 1]] as const) {
        const [lip, file] = [t.lips[side], lipOf(points, midX, sign)];
        console.log(`${row!.file}, MEASURED from the file: the ${side} lip from ${file.min.map((v) => v.toFixed(4)).join(', ')} to ${file.max.map((v) => v.toFixed(4)).join(', ')}; the config has ${lip.min.join(', ')} to ${lip.max.join(', ')}.`);
        expect(lipFaults(lip, file), side).toEqual([]);
        expect(lip.min[0], side).toBe(lip.max[0]);
        expect((lip.min[0] - midX) * sign, side).toBeGreaterThan(0);
        expect(lip.min[1] - hall.floorY, side).toBeGreaterThanOrEqual(hall.fromM - 0.05);
        expect(lip.max[1] - hall.floorY, side).toBeLessThanOrEqual(hall.topM);
        // The fall of that side is born in that lip, as the room stands.
        const fall = pieceOf(drawOf(first), d.part, fallPiece(side))[0];
        expect(fall.box).toEqual({ min: lip.min, max: lip.max });
        expect(fall.pose.p).toEqual([0, 0 - downOf(first, d), 0]);
        expect(fall.speed).toEqual([-sign * t.fall.speedMps, 0, 0]);
        // Red on broken copies: a lip a centimetre lower; the other side's lip.
        expect(lipFaults({ min: lip.min.map((v, i) => (i === 1 ? v - 0.01 : v)), max: lip.max }, file), side).not.toEqual([]);
        expect(lipFaults(t.lips[side === 'left' ? 'right' : 'left'], file), side).not.toEqual([]);
      }
    }
  });

  it('goes down with the room as the made file does: with the temple settled every source stands lower by what the file is lower, and so does every particle; a source left up is caught', () => {
    let sunk = 0;
    for (const state of world.table.areas.flatMap((area) => area.states)) {
      const slot = slotAt(mechanism, world, SEED, state.id);
      if (!begun(slot, world)) continue;
      const down = withSink({ ...slot, fallen: slot.fell.map(() => 1) }, { fromM: sinking.fromM, downM: sinking.settledM });
      const [up, low] = [drawOf(slot), drawOf(down)];
      for (const d of bake.dressing) {
        const m = downOf(down, d) - downOf(slot, d);
        expect(modelsOf(up).find((f) => f.part === d.part)!.pose.p[1] - modelsOf(low).find((f) => f.part === d.part)!.pose.p[1], state.id).toBe(m);
        if (m > 0) sunk += 1;
        /** What is wrong with a source of the room down against the same source of the room up. */
        const leftUp = (a: Particles, b: Particles): string[] => [
          ...(Math.abs(a.pose.p[1] - b.pose.p[1] - m) > 1e-9 ? [`${b.piece} stands ${a.pose.p[1] - b.pose.p[1]} m lower where the file stands ${m} m lower`] : []),
          ...(Math.abs(a.floorYM! - b.floorYM! - m) > 1e-9 ? [`${b.piece} falls into ${a.floorYM! - b.floorYM!} m lower`] : []),
          ...(a.pose.p[0] !== b.pose.p[0] || a.pose.p[2] !== b.pose.p[2] ? [`${b.piece} is moved sideways`] : []),
          ...([600, 601].some((tick) => { const [x, y] = [placesAt(a, tick), placesAt(b, tick)]; return x.length !== y.length || x.some((p, k) => Math.abs(p[1] - y[k][1] - m) > ROUND_M || p[0] !== y[k][0] || p[2] !== y[k][2]); }) ? [`the particles of ${b.piece} are not the same ones ${m} m lower`] : []),
        ];
        for (const piece of sides.flatMap((side) => [fallPiece(side), sprayPiece(side)])) {
          const [a, b] = [pieceOf(up, d.part, piece)[0], pieceOf(low, d.part, piece)[0]];
          expect(leftUp(a, b), `${state.id}, ${piece}`).toEqual([]);
          // Red on a broken copy: the source of the room down left where the room up has it.
          if (m > 0) expect(leftUp(a, a), `${state.id}, ${piece}`).not.toEqual([]);
        }
      }
    }
    expect(sunk, 'states with the dressing down with its room').toBeGreaterThan(0);
  });

  it('flies inside the hall at every state: no particle outside it, none higher over its floor than the layout\'s words have the water burst in, none under what it falls into, none within half the walker\'s body of his way out, and the falls leave their walls toward the middle; a fall thrown out through its wall, one thrown up, one thrown across the way and one with no floor under it are caught', () => {
    const way = (areaOf(sources, UNIT).path as { p: number[] }[]).map((q) => q.p);
    let tried = 0;
    for (const slot of slots().filter((s) => begun(s, world))) {
      const list = drawOf(slot);
      for (const d of bake.dressing) {
        const hall = hallOf(d.area);
        const m = downOf(slot, d);
        for (const source of mine(list).filter((p) => p.part === d.part)) {
          expect(flightFaults(source, hall, m, way, config.walk.bodyWidthM), `${slot.at}, ${source.piece}, ${m} m down`).toEqual([]);
          tried += 1;
        }
        for (const side of sides) {
          const fall = pieceOf(list, d.part, fallPiece(side))[0];
          const wall = t.lips[side].min[0];
          // Every particle of a fall is on the hall's side of its wall, and the older ones further in.
          const places = placesAt(fall, 600);
          expect(places.length).toBeGreaterThan(0);
          expect(places.every((p) => Math.abs(p[0]) <= Math.abs(wall) + ROUND_M), `${slot.at}, ${fall.piece}`).toBe(true);
          expect(Math.min(...places.map((p) => Math.abs(p[0]))), `${slot.at}, ${fall.piece}`).toBeLessThan(Math.abs(wall) - t.fall.speedMps * t.fall.lifeS * 0.5);
        }
      }
    }
    expect(tried).toBeGreaterThan(0);
    // Red on broken copies of one fall.
    const d = bake.dressing[0];
    const [hall, fall] = [hallOf(d.area), pieceOf(drawOf(first), d.part, fallPiece('left'))[0]];
    const m = downOf(first, d);
    expect(flightFaults(fall, hall, m, way, config.walk.bodyWidthM)).toEqual([]);
    expect(flightFaults({ ...fall, speed: [fall.speed[0] * -1, 0, 0] }, hall, m, way, config.walk.bodyWidthM).some((f) => f.includes('outside the hall')), 'thrown out through its wall').toBe(true);
    expect(flightFaults({ ...fall, speed: [fall.speed[0], 3, 0] }, hall, m, way, config.walk.bodyWidthM).some((f) => f.includes('over the hall\'s floor')), 'thrown up').toBe(true);
    expect(flightFaults({ ...fall, speed: [fall.speed[0] * 3, 0, 0] }, hall, m, way, config.walk.bodyWidthM).some((f) => f.includes('the walker\'s way out')), 'thrown across the way').toBe(true);
    expect(flightFaults({ ...fall, floorYM: fall.floorYM! + 1 }, hall, m, way, config.walk.bodyWidthM)).toEqual([]);
    expect(flightFaults({ ...fall, lifeS: 0 }, hall, m, way, config.walk.bodyWidthM).some((f) => f.includes('no particle in the air')), 'no particle').toBe(true);
    // A fall with no floor under it goes on through the floor: the contract leaves that to the folder, and here it is asked.
    const through = placesAt({ ...fall, floorYM: undefined }, 600);
    expect(through.some((p) => p[1] < hall.floorY - m - ROUND_M), 'no floor under it').toBe(true);
    expect(placesAt(fall, 600).some((p) => p[1] < hall.floorY - m - ROUND_M)).toBe(false);
  });

  it('falls into the rising water where its sheet stands over the hall\'s floor and onto the floor where it does not, and the spray is born there, under where the middle of the lip\'s water comes down; a side whose lip the water has reached hands nothing', () => {
    let [onWater, onFloor] = [0, 0];
    for (const slot of slots().filter((s) => begun(s, world))) {
      const list = drawOf(slot);
      for (const d of bake.dressing) {
        const hall = hallOf(d.area);
        const m = downOf(slot, d);
        for (const [side, sign] of [['left', -1], ['right', 1]] as const) {
          const lip = t.lips[side];
          const mid = lip.min.map((v, i) => (v + lip.max[i]) / 2);
          const sheet = sheetOver(list.filter((thing) => thing.is !== 'particles'), mid[0], mid[2]);
          const water = Math.max(hall.floorY - m, sheet ?? -Infinity);
          if (sheet !== null && sheet > hall.floorY - m) onWater += 1; else onFloor += 1;
          const [fall, spray] = [pieceOf(list, d.part, fallPiece(side))[0], pieceOf(list, d.part, sprayPiece(side))[0]];
          expect(fall.floorYM, `${slot.at}, ${side}`).toBe(water);
          expect(spray.floorYM, `${slot.at}, ${side}`).toBe(water);
          expect(spray.pose.p[1], `${slot.at}, ${side}`).toBe(water);
          expect(spray.pose.p[2], `${slot.at}, ${side}`).toBe(mid[2]);
          // Where the middle of the lip's water comes down, by the root (this file may take one; the build takes none).
          const reach = t.fall.speedMps * Math.min(t.fall.lifeS, Math.sqrt((2 * (mid[1] - m - water)) / t.pullMps2));
          expect(Math.abs(spray.pose.p[0] - (mid[0] - sign * reach)), `${slot.at}, ${side}`).toBeLessThan(1e-9);
          expect(spray.box).toEqual({ min: [0 - t.spray.halfWidthM, 0, lip.min[2] - mid[2]], max: [t.spray.halfWidthM, 0, lip.max[2] - mid[2]] });
          expect(spray.speed).toEqual([0, t.spray.upMps, 0]);
          // The fall's own particles that are about to meet the water lie, in the mean, inside the spray's strip.
          const last = placesAt(fall, 600).filter((p) => p[1] < water + 0.1);
          expect(last.length, `${slot.at}, ${side}`).toBeGreaterThan(0);
          expect(Math.abs(last.reduce((sum, p) => sum + p[0], 0) / last.length - spray.pose.p[0]), `${slot.at}, ${side}`).toBeLessThan(t.spray.halfWidthM);
        }
      }
    }
    expect(onWater, 'states with the sheet over the hall\'s floor').toBeGreaterThan(0);
    expect(onFloor, 'states with the hall\'s floor bare under the lips').toBeGreaterThan(0);
    // The water at a lip: a copy of a list whose sheet stands as high as the left lip's low edge. The left side hands nothing; the right, whose lip is higher, falls into that water.
    const wet = slots().find((slot) => begun(slot, world) && !slot.sink && sheetOver(drawOf(slot), t.lips.left.min[0], t.lips.left.min[2]) !== null)!;
    expect(wet, 'a state with the sheet over the hall').toBeDefined();
    const things = drawOf(wet).filter((thing) => thing.is !== 'particles');
    const raised = (toY: number): DrawList => things.map((thing) => ((thing.is === 'standin' || thing.is === 'water') && thing.part === rising.part ? { ...thing, pose: { ...thing.pose, p: [thing.pose.p[0], toY, thing.pose.p[2]] } } : thing)) as DrawList;
    expect(t.lips.right.min[1]).toBeGreaterThan(t.lips.left.min[1]);
    expect(torrentSources(sources, things, () => 0).map((p) => p.piece)).toEqual(['left.fall', 'left.spray', 'right.fall', 'right.spray', ...sides.flatMap((side) => t.more.map((m) => morePiece(side, m.name)))]);
    const atLip = torrentSources(sources, raised(t.lips.left.min[1]), () => 0);
    expect(atLip.map((p) => p.piece)).toEqual(['right.fall', 'right.spray']);
    expect(atLip.map((p) => p.floorYM)).toEqual([t.lips.left.min[1], t.lips.left.min[1]]);
    expect(torrentSources(sources, raised(t.lips.left.min[1] - 0.001), () => 0).map((p) => p.piece)).toEqual(['left.fall', 'left.spray', 'right.fall', 'right.spray']);
    expect(torrentSources(sources, raised(t.lips.right.max[1] + 1), () => 0)).toEqual([]);
    // Every list of them is one the contract takes.
    expect(faultsOf([...raised(t.lips.left.min[1]), ...atLip], units)).toEqual([]);
  });

  it('stays under what a source and a list may have in the air, and gives the same numbers at the same tick, alone or after any other tick; a source of twice as many is caught by the contract', () => {
    const list = drawOf(first);
    const all = mine(list);
    for (const source of all) expect(source.perSecond * source.lifeS, source.piece).toBeLessThanOrEqual(PARTICLES_MOST);
    const inTheAir = all.reduce((sum, source) => sum + source.perSecond * source.lifeS, 0);
    console.log(`The torrents' sources, RECKONED from the config: ${all.map((s) => `${s.piece} ${s.perSecond * s.lifeS}`).join(', ')}; ${inTheAir} in the air at once of the ${PARTICLES_MOST_LIST} a list may have.`);
    expect(inTheAir).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
    // Every source of the escape's list, whosever, under the list's most (the contract's own line).
    expect(particlesOf(list).reduce((sum, source) => sum + source.perSecond * source.lifeS, 0)).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
    for (const source of all) {
      const at = TICKS.map((tick) => Array.from(particlesAt(source, tick, hz)));
      // Again, in the other order, and from a list drawn afresh.
      const again = [...TICKS].reverse().map((tick) => Array.from(particlesAt(pieceOf(drawOf(first), source.part, source.piece!)[0], tick, hz))).reverse();
      expect(again, source.piece).toEqual(at);
      expect(at[TICKS.indexOf(600)], source.piece).not.toEqual(at[TICKS.indexOf(601)]);
      expect(countOf(particlesAt(source, 600, hz)), source.piece).toBeGreaterThan(0);
    }
    // The two sides do not fly alike, nor a fall and its spray: each piece has its own seed of the bake's.
    expect(Array.from(particlesAt({ ...all[0], piece: all[2].piece }, 600, hz))).not.toEqual(Array.from(particlesAt(all[0], 600, hz)));
    // Red on a broken copy: a fall of twice as many is over what a source may have.
    expect(faultsOf(list.map((thing) => (thing === all[0] ? { ...all[0], perSecond: all[0].perSecond * 2 } : thing)), units)).not.toEqual([]);
  });

  it('reckons the seconds of a fall by halving, with no root, and comes to the root\'s number: within a millionth of a millionth of a second, never over the most, 0 where there is no drop or no pull', () => {
    for (const dropM of [0.001, 0.5, 1, 2.2365, 2.7365, 2.993, 12.7365]) {
      for (const pull of [1.62, t.pullMps2, 20]) {
        const root = Math.sqrt((2 * dropM) / pull);
        expect(Math.abs(fallSeconds(dropM, pull, 10) - root), `${dropM} m under ${pull}`).toBeLessThan(1e-12);
        expect(fallSeconds(dropM, pull, root / 2), `${dropM} m under ${pull}, half the time`).toBe(root / 2);
        // The same twice.
        expect(fallSeconds(dropM, pull, 10)).toBe(fallSeconds(dropM, pull, 10));
      }
    }
    expect(fallSeconds(0, t.pullMps2, 1)).toBe(0);
    expect(fallSeconds(-1, t.pullMps2, 1)).toBe(0);
    expect(fallSeconds(1, 0, 1)).toBe(0);
    expect(fallSeconds(1, t.pullMps2, 0)).toBe(0);
    expect(fallSeconds(Number.NaN, t.pullMps2, 1)).toBe(0);
    // Red: a time a thousandth off is not the root's.
    expect(Math.abs(fallSeconds(1, t.pullMps2, 10) + 0.001 - Math.sqrt(2 / t.pullMps2))).toBeGreaterThan(1e-12);
  });

  it('wears one name of surface the look answers for, the fall and the spray alike: the look\'s row of the torrents, and no source the look\'s white of foam (S13: the foam at the foot of a fall is the fall\'s own tan); a source of a name the look has no line for is not answered for', () => {
    const lookFile = json<Parameters<typeof readLook>[0]>(config.look.file);
    const look = readLook(lookFile, config.look.lightGroups, sources.layout.areas.map((a) => String(a.id)));
    const all = mine(drawOf(first));
    expect(all.length).toBeGreaterThan(0);
    for (const source of all) expect(sourceDrawn(source, look), `${source.piece}, ${source.surface}`).toBe(true);
    expect(t.fall.surface in (lookFile as unknown as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName).toBe(true);
    expect(t.spray.surface).toBe('torrent-water');
    expect(t.spray.surface).toBe(t.fall.surface);
    expect(all.some((source) => source.surface === FOAM), 'a source in the look\'s white').toBe(false);
    // Red on broken copies: a name of no row; a thing that is no source (the made file of the part).
    expect(sourceDrawn({ ...all[0], surface: `${all[0].surface}-of-no-row` }, look)).toBe(false);
    expect(sourceDrawn(modelsOf(drawOf(first)).find((m) => m.part === all[0].part), look)).toBe(false);
  });
});
