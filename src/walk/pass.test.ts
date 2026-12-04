// The lists of free walkers at the pass and in the crossing (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md,
// rule 4), made by ./free.ts on the site as the systems of the folders give it, and the Third test of that rule:
// "of the lists that go down the middle of the way at the pass, those of one gait each take as many ticks from the
// first step down to the water as every other" (its rule 2: the way down is open at every tick of the pass).
//
// When the pass runs is the alligator's folder's to say (src/creatures/alligator/pass.ts), and its line is the one
// its rig reads from world/layout.json: both are handed to the lists here, as its own tests hand them.
// The Third's broken copy stands in this file: a world with one system more, which shuts the way down while the
// pass runs. With it the Third's faults are many. A second broken copy was run by hand on Dec 3, 2026: lists whose
// starts come twice as far apart fail "come not more than the gap apart".
// No number of the layout or the config is written down here.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { passNow } from '../creatures/alligator/pass.ts';
import { alligatorNumbers } from '../creatures/alligator/rig.ts';
import type { Shape, System, World } from './contract.ts';
import { awayFrom, REACHED_M } from './drive.ts';
import { crossingLists, crossingOf, freeFigures, middleList, nearestOn, passLists, passOf, playFree, waysDown, wetOf, type Animal, type FreeGait, type FreeList } from './free.ts';
import { bottomOf, inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allStates } from './table.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());
const of: Animal = { passNow, line: alligatorNumbers(world).lines[0].points };
const line = of.line.map((p) => [p[0], p[2]] as const);
const figures = freeFigures(world);
const pass = passOf(world, of);
const GAITS: readonly FreeGait[] = ['walk', 'run'];
/** Every list that goes down the middle of the way, up to the water. */
const middles = pass.starts.map((start) => middleList(world, of, start, 'water'));

const played = new Map<FreeList, { down: number | null; wet: number | null }>();

/** The ticks of a list played in a world at which his feet first stand on the way down and are first under the surface. */
function downAndWet(w: World, list: FreeList): { down: number | null; wet: number | null } {
  // The site as it stands is played once for each list: two tests read it.
  const kept = w === world ? played.get(list) : undefined;
  if (kept) return kept;
  let down: number | null = null;
  let wet: number | null = null;
  playFree(w, list, (s) => {
    const now = wetOf(w, s.walker);
    if (now.onWayDown && down === null) down = s.tick;
    if (now.inWater && wet === null) wet = s.tick;
  });
  if (w === world) played.set(list, { down, wet });
  return { down, wet };
}

/** The Third test of rule 4, of lists played in a world: its faults in words, none where it holds. */
function third(w: World, lists: readonly FreeList[]): string[] {
  const faults: string[] = [];
  for (const gait of GAITS) {
    const took = lists.filter((l) => l.gait === gait).map((l) => { const { down, wet } = downAndWet(w, l); return { name: l.name, ticks: down === null || wet === null ? null : wet - down }; });
    const first = took.find((t) => t.ticks !== null);
    for (const t of took) {
      if (t.ticks === null) faults.push(`${t.name}: never came from a first step down to the water`);
      else if (t.ticks !== first!.ticks) faults.push(`${t.name}: ${t.ticks} ticks from the first step down to the water, where ${first!.name} takes ${first!.ticks}`);
    }
  }
  return faults;
}

/** The broken copy of the Third: the same site with a wall across the way's first step under the surface while the pass runs. */
function shutWorld(): World {
  const way = waysDown(world)[0];
  const under = way.steps.find((s) => world.ground.waters.some((w) => inside(w.shape, s.shape.centre[0], s.shape.centre[2]) && topOf(s.shape) < topOf(w.shape)))!.shape;
  if (under.kind !== 'box') throw new Error('The test\'s wall is made from a step that is a box.');
  const low = bottomOf(way.steps[way.steps.length - 1].shape);
  const high = makeState(world, pass.seed, pass.preset).walker.feet[1] + cfg.walk.eyeHeightM;
  const wall: Shape = { ...under, centre: [under.centre[0], (low + high) / 2, under.centre[2]], size: [under.size[0], high - low, under.size[2]] };
  const shut: System<{ shut: boolean }> = {
    name: 'test: the way down shut during the pass',
    make: () => ({ shut: false }),
    step: (_slot, tick) => ({ shut: passNow(tick.world, tick.before) === 'running' }),
    moving: (slot) => ({ shapes: slot.shut ? [{ id: 'test: a wall across the way down', shape: wall, solid: true, touch: false }] : [], waters: [], floors: [] }),
  };
  return makeWorld(sources, [...gatherSystems(), shut as System]);
}

describe('the lists of free walkers at the pass', () => {
  it('start from one walker who stands at the set-back\'s point above the way through the whole pass', () => {
    expect(pass.passEndTick).toBeGreaterThan(pass.passStartTick);
    expect(of.passNow(world, makeState(world, pass.seed, pass.preset))).toBe(pass.passStartTick === 0 ? 'running' : 'ahead');
    for (const list of middles) expect([list.preset, list.seed], list.name).toEqual([pass.preset, pass.seed]);
  });

  it('of each gait have first steps down that come not more than the gap apart, from the earliest to the pass\'s end', () => {
    for (const gait of GAITS) {
      const downs = middles.filter((l) => l.gait === gait).map((l) => l.firstDownTick!);
      expect(downs.every((t) => typeof t === 'number'), gait).toBe(true);
      expect(downs, gait).toEqual([...downs].sort((a, b) => a - b));
      for (let i = 1; i < downs.length; i++) expect(downs[i] - downs[i - 1], `${gait} ${i}`).toBeLessThanOrEqual(figures.startsApartTicks);
      expect(downs[0], gait).toBeGreaterThan(pass.passStartTick);
      expect(downs[downs.length - 1], gait).toBe(pass.passEndTick);
      // The earliest is that of a walker who comes along the deck at his gait from where the pass's state begins: no start comes sooner.
      const perTick = (gait === 'run' ? cfg.walk.runSpeedMps : cfg.walk.walkSpeedMps) * world.tickSeconds;
      const start = makeState(world, pass.seed, pass.preset).walker;
      const top = waysDown(world)[0].steps[0].shape.centre;
      expect(downs[0] - pass.passStartTick, gait).toBeGreaterThan(Math.hypot(top[0] - start.feet[0], top[2] - start.feet[2]) / perTick);
    }
    // The running walker's earliest comes before the walking one's.
    expect(middles.find((l) => l.gait === 'run')!.firstDownTick!).toBeLessThan(middles.find((l) => l.gait === 'walk')!.firstDownTick!);
  });

  it('are their inputs: played again from the preset and the seed, each takes its first step down and comes to the water at the ticks it was made with', () => {
    for (const list of middles) expect(downAndWet(world, list), list.name).toEqual({ down: list.firstDownTick, wet: list.firstWetTick });
  });

  it('Third: those of one gait that go down the middle each take as many ticks from the first step down to the water as every other', () => {
    expect(third(world, middles)).toEqual([]);
  });

  it('the Third fails on its broken copy: a way down shut during the pass', () => {
    // The first and the last start of each gait serve: with the way shut none of them comes to the water as it does on the site.
    const some = GAITS.flatMap((gait) => { const all = middles.filter((l) => l.gait === gait); return [all[0], all[all.length - 1]]; });
    expect(third(world, some)).toEqual([]);
    const faults = third(shutWorld(), some);
    for (const gait of GAITS) expect(faults.filter((f) => f.includes(`/${gait}/`)).length, gait).toBeGreaterThan(0);
  });

  it('go down the middle until their feet are dry, down each edge and straight at the nearest point of its line, and stand where the path crosses its line', () => {
    // The whole lists of the first and the last start of each gait: every start's are made the same way.
    const some = GAITS.flatMap((gait) => { const all = pass.starts.filter((s) => s.gait === gait); return [all[0], all[all.length - 1]]; });
    const lists = passLists(world, of, some);
    expect(lists.filter((l) => l.kind === 'middle').length).toBe(some.length);
    expect(lists.filter((l) => l.kind === 'edge').length).toBe(2 * some.length);
    for (const gait of GAITS) expect(lists.filter((l) => l.kind === 'stand' && l.gait === gait).length, gait).toBe(Math.min(figures.atLeast, some.filter((s) => s.gait === gait).length));
    const unit = waysDown(world)[0].id.split('.')[0];
    const path = sources.layout.areas.find((a) => a.unit === unit)!.path.map((p) => [p.p[0], p.p[2]] as const);
    const crossing = crossingOf(path, line)!;
    expect(crossing).not.toBeNull();
    const still = (list: FreeList, ticks: number): boolean => list.inputs.slice(-ticks).every((i) => i.move.forward === 0 && i.move.right === 0);
    for (const list of lists) {
      expect(list.group, list.name).toBe('pass');
      expect(list.firstDownTick, list.name).not.toBeNull();
      expect(list.firstWetTick, list.name).not.toBeNull();
      const end = playFree(world, list, () => {});
      const wet = wetOf(world, end.walker);
      if (list.kind === 'middle') {
        // Dry again, and off the way down: beyond the water.
        expect(wet, list.name).toEqual({ inWater: false, onWayDown: false });
        expect(allStates(world.table).find((s) => s.id === end.walker.table.at)!.unit, list.name).not.toBe(unit);
      } else if (list.kind === 'edge') {
        expect(wet.inWater, list.name).toBe(true);
        expect(awayFrom(end, nearestOn(line, [end.walker.feet[0], end.walker.feet[2]])), list.name).toBeLessThanOrEqual(REACHED_M);
      } else {
        expect(wet.inWater, list.name).toBe(true);
        expect(awayFrom(end, crossing), list.name).toBeLessThanOrEqual(REACHED_M);
        expect(still(list, figures.standTicks), list.name).toBe(true);
        expect(still(list, figures.standTicks + 1), list.name).toBe(false);
      }
    }
    // The two edges of one start go down to the two sides of the middle.
    const sides = lists.filter((l) => l.kind === 'edge' && l.gait === some[0].gait).slice(0, 2).map((l) => l.name.split('/')[2]);
    expect(sides.sort()).toEqual(['left', 'right']);
  });
});

describe('the lists of free walkers in the crossing', () => {
  it('leave the wading path after the pass: three or more onto its line from the nearest ground of the state that starts its glide, three or more onto the end of its line and back', () => {
    const lists = crossingLists(world, of);
    const end = line[line.length - 1];
    for (const kind of ['ahead', 'end'] as const) expect(lists.filter((l) => l.kind === kind).length, kind).toBeGreaterThanOrEqual(figures.atLeast);
    const unit = waysDown(world)[0].id.split('.')[0];
    const last = allStates(world.table).filter((s) => s.unit === unit).pop()!.id;
    for (const list of lists) {
      expect(list.group, list.name).toBe('crossing');
      expect(list.firstDownTick!, list.name).toBeGreaterThanOrEqual(pass.passEndTick);
      let came: number | null = null;
      let onEnd = 0;
      let nearest = Infinity;
      const final = playFree(world, list, (s) => {
        if (came === null && s.walker.table.at === last) came = s.tick;
        if (came !== null) nearest = Math.min(nearest, awayFrom(s, nearestOn(line, [s.walker.feet[0], s.walker.feet[2]])));
        if (awayFrom(s, end) <= REACHED_M) onEnd++;
      });
      // The table came to the state that starts its glide, and from then on he came onto its line.
      expect(came, list.name).not.toBeNull();
      expect(nearest, list.name).toBeLessThanOrEqual(REACHED_M);
      expect(wetOf(world, final.walker).inWater, list.name).toBe(true);
      if (list.kind === 'ahead') {
        expect(list.inputs.slice(-figures.standTicks).every((i) => i.move.forward === 0 && i.move.right === 0), list.name).toBe(true);
        expect(awayFrom(final, nearestOn(line, [final.walker.feet[0], final.walker.feet[2]])), list.name).toBeLessThanOrEqual(REACHED_M);
      } else {
        // He stood on the end of its line for the stand, and waded back off it.
        expect(onEnd, list.name).toBeGreaterThanOrEqual(figures.standTicks);
        expect(awayFrom(final, end), list.name).toBeGreaterThan(cfg.walk.bodyWidthM);
      }
    }
    // No two lists of a kind are the same inputs.
    for (const kind of ['ahead', 'end'] as const) expect(new Set(lists.filter((l) => l.kind === kind).map((l) => l.inputs.length)).size, kind).toBe(lists.filter((l) => l.kind === kind).length);
  });
});
