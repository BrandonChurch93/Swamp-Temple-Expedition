// The escape's torrents, the arc filled (the deputy's note n4352 of Dec 11, 2026, 11:28 PM MT, point a: each
// wall's one fall becomes a few along the lip so that the arc is filled and runs). What is held here, by node
// alone, no page and no picture: from the escape's first state on each side wall has, beside its first fall and
// its spray, the further falls the config names (`units.escape.build.torrents.more`), at least two; they stand
// after the four first sources, which are what they were; each is born in its side's lip, leaves toward the
// middle of the hall slower than the first fall, wears a row the look answers for and has the config's numbers;
// halfway down they fly nearer the wall than the first fall does and none flies further in than it; all the
// sources together stay under what a list may have in the air; and whatever height the hall's water stands at,
// the places where flying water comes down on it (src/world/pool.ts, `feetOf`) are the ones the four first
// sources give alone, a lip whose water stands near under it having its first fall and no further one. A first pass, unjudged: nothing here judges how the water looks, and nothing here says the
// part is built: its row reads what `npm run parts` writes.
//
// Run alone: npx vitest run tests/scenes/hero-escape-torrents.test.ts
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PARTICLES_MOST, PARTICLES_MOST_LIST, particlesOf, type DrawList, type Particles } from '../../src/core/draw.ts';
import { countOf, PARTICLE_NUMBERS, particlesAt } from '../../src/core/particles.ts';
import { sourceDrawn } from '../../src/world/flying.ts';
import { readLook } from '../../src/world/look.ts';
import { feetOf } from '../../src/world/pool.ts';
import { boundsOf, slotAt } from '../../src/scenes/logrun/blockout.ts';
import { drawing } from '../../src/scenes/escape/draw.ts';
import { bake } from '../../src/scenes/escape/made.ts';
import { begun, mechanism, rising, UNIT, type EscapeSlot } from '../../src/scenes/escape/system.ts';
import { torrentSources, torrentsOf } from '../../src/scenes/escape/torrents.ts';
import { ROOT, SEED, sources, world } from './checks.ts';

const config = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8')) as { clock: { tickHz: number }; look: { file: string; lightGroups: string[] } };
const hz = config.clock.tickHz;
const look = readLook(JSON.parse(readFileSync(resolve(ROOT, config.look.file), 'utf8')), config.look.lightGroups, sources.layout.areas.map((a) => String(a.id)));
const t = torrentsOf(sources);
/** The further falls the config names: none where the config has none yet. */
const more = (t as { more?: { name: string; surface: string; speedMps: number; scatterMps: number; perSecond: number; lifeS: number; sizeM: number }[] }).more ?? [];
const sides = Object.keys(t.lips);
const FIRST = sides.flatMap((side) => [`${side}.fall`, `${side}.spray`]);
const further = (side: string, name: string): string => `${side}.fall.${name}`;
const mine = (list: DrawList): Particles[] => particlesOf(list).filter((p) => bake.dressing.some((d) => d.part === p.part));
const slots = (): EscapeSlot[] => world.table.areas.flatMap((area) => area.states).map((state) => slotAt(mechanism, world, SEED, state.id)).filter((slot) => begun(slot, world));
const drawOf = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world);
/** The particles of a source at a tick, a place each. */
const placesAt = (source: Particles, tick: number): number[][] => {
  const numbers = particlesAt(source, tick, hz);
  return Array.from({ length: countOf(numbers) }, (_, k) => [numbers[k * PARTICLE_NUMBERS], numbers[k * PARTICLE_NUMBERS + 1], numbers[k * PARTICLE_NUMBERS + 2]]);
};
/** A tick with every source in full flow. */
const FULL = 600;

/** What is wrong with the further falls of a list: one missing or twice, out of its place in the list, not born in its lip, not slower than the first fall, not the config's. */
function furtherFaults(list: DrawList, falls: typeof more): string[] {
  const faults: string[] = [];
  const all = mine(list);
  if (falls.length < 2) faults.push(`${falls.length} further falls a side where a few are asked`);
  if (all.slice(0, FIRST.length).map((p) => p.piece).join() !== FIRST.join()) faults.push(`the first sources are ${all.slice(0, FIRST.length).map((p) => p.piece).join()}, not ${FIRST.join()}`);
  if (all.length !== FIRST.length + sides.length * falls.length) faults.push(`${all.length} sources where ${FIRST.length + sides.length * falls.length} are owed`);
  for (const side of sides) {
    const lip = t.lips[side];
    const first = all.find((p) => p.piece === `${side}.fall`);
    if (!first) { faults.push(`${side}: no first fall`); continue; }
    for (const m of falls) {
      const piece = further(side, m.name);
      const found = all.filter((p) => p.piece === piece);
      if (found.length !== 1) { faults.push(`${found.length} sources ${piece}`); continue; }
      const s = found[0];
      if (all.indexOf(s) < FIRST.length) faults.push(`${piece} stands among the first sources`);
      if (JSON.stringify(s.box) !== JSON.stringify({ min: lip.min, max: lip.max }) || JSON.stringify(s.pose) !== JSON.stringify(first.pose)) faults.push(`${piece} is not born in its side's lip`);
      if (s.speed[1] !== 0 || s.speed[2] !== 0 || Math.sign(s.speed[0]) !== Math.sign(first.speed[0]) || Math.abs(s.speed[0]) !== m.speedMps) faults.push(`${piece} does not leave its wall straight toward the middle at the config's speed`);
      if (!(Math.abs(s.speed[0]) < Math.abs(first.speed[0]))) faults.push(`${piece} leaves at ${Math.abs(s.speed[0])} m/s, not slower than the first fall's ${Math.abs(first.speed[0])}`);
      if (s.surface !== m.surface || s.perSecond !== m.perSecond || s.lifeS !== m.lifeS || s.sizeM !== m.sizeM || s.scatter !== m.scatterMps || s.pull !== first.pull || s.floorYM !== first.floorYM) faults.push(`${piece} has not the config's numbers`);
      if (s.seed !== first.seed || s.bornTick !== first.bornTick || s.standIn !== false || s.unit !== first.unit || s.part !== first.part) faults.push(`${piece} is not the escape's own built thing beside the first fall`);
      if (!sourceDrawn(s, look)) faults.push(`${piece} wears ${s.surface}, a name the look does not answer for`);
    }
  }
  return faults;
}

describe('the escape\'s torrents: each wall\'s one fall is a few along the lip', () => {
  const list = () => drawOf(slots()[0]);

  it('each side has the config\'s further falls after the four first sources, born in its lip, slower than the first fall, with the config\'s numbers; one left out, one moved among the first, one faster, one of another lip are caught', () => {
    expect(slots().length).toBeGreaterThan(0);
    for (const slot of slots()) expect(furtherFaults(drawOf(slot), more), slot.at).toEqual([]);
    // Red on broken copies.
    const full = list();
    const one = mine(full).find((p) => p.piece === further(sides[0], more[0]?.name ?? ''))!;
    expect(one, 'a further fall').toBeDefined();
    expect(furtherFaults(full.filter((thing) => thing !== one), more), 'one left out').not.toEqual([]);
    expect(furtherFaults([one, ...full.filter((thing) => thing !== one)], more), 'one among the first').not.toEqual([]);
    expect(furtherFaults(full.map((thing) => (thing === one ? { ...one, speed: [one.speed[0] * 2, 0, 0] } as Particles : thing)), more), 'one faster').not.toEqual([]);
    expect(furtherFaults(full.map((thing) => (thing === one ? { ...one, box: { min: t.lips[sides[1]].min, max: t.lips[sides[1]].max } } as unknown as Particles : thing)), more), 'one of the other lip').not.toEqual([]);
    expect(furtherFaults(full.filter((thing) => !(thing.is === 'particles' && !FIRST.includes(thing.piece ?? ''))), []), 'no further fall at all').not.toEqual([]);
  });

  it('fills the arc: halfway down the further falls fly nearer the wall than the first fall does, and none flies further in than the first fall reaches', () => {
    for (const slot of slots()) {
      const all = mine(drawOf(slot));
      for (const side of sides) {
        const wall = t.lips[side].min[0];
        const first = all.find((p) => p.piece === `${side}.fall`)!;
        const others = all.filter((p) => more.some((m) => p.piece === further(side, m.name)));
        expect(others.length, `${slot.at}, ${side}`).toBe(more.length);
        const [top, foot] = [first.pose.p[1] + t.lips[side].min[1], first.floorYM!];
        if (top - foot < 1) continue;
        const band = (p: number[]) => p[1] > foot + (top - foot) * 0.35 && p[1] < foot + (top - foot) * 0.65;
        const off = (p: number[]) => Math.abs(wall) - Math.abs(p[0]);
        const firstOff = placesAt(first, FULL).filter(band).map(off);
        const othersOff = others.flatMap((s) => placesAt(s, FULL).filter(band).map(off));
        expect(firstOff.length, `${slot.at}, ${side}: the first fall halfway down`).toBeGreaterThan(0);
        expect(othersOff.length, `${slot.at}, ${side}: the further falls halfway down`).toBeGreaterThan(0);
        expect(Math.min(...othersOff), `${slot.at}, ${side}`).toBeLessThan(Math.min(...firstOff) - 0.1);
        const reach = (s: Particles) => Math.max(...placesAt(s, FULL).map(off));
        for (const s of others) expect(reach(s), `${slot.at}, ${s.piece}`).toBeLessThanOrEqual(reach(first));
      }
    }
  });

  it('stays under what a source and a list may have in the air, counted at a tick in full flow', () => {
    const all = mine(list());
    const counts = all.map((s) => placesAt(s, FULL).length);
    console.log(`MEASURED at tick ${FULL}: ${all.map((s, i) => `${s.piece} ${counts[i]}`).join(', ')}; together ${counts.reduce((a, b) => a + b, 0)} of the ${PARTICLES_MOST_LIST} a list may have.`);
    for (const [i, s] of all.entries()) {
      expect(counts[i], s.piece).toBeGreaterThan(0);
      expect(Math.ceil(s.perSecond * s.lifeS), s.piece).toBeLessThanOrEqual(PARTICLES_MOST);
    }
    expect(all.reduce((sum, s) => sum + Math.ceil(s.perSecond * s.lifeS), 0)).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
    expect(counts.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
  });

  it('moves no foot: at whatever height the hall\'s water stands under the lips, the places where flying water comes down on it are the ones the four first sources give alone, and a lip whose water stands near under it has its first fall and no further one; further falls handed at every height are caught', () => {
    const nearM = look.water.mirrorKeepUnderM;
    const least = (t as { moreLeastDropM?: number }).moreLeastDropM ?? 0;
    expect(least, 'the least drop of a further fall, over the look\'s reach of a foot').toBeGreaterThan(nearM);
    const isFirst = (p: Particles) => FIRST.includes(p.piece ?? '');
    let [tried, feet, held] = [0, 0, 0];
    let caught = false;
    for (const d of bake.dressing) {
      const area = sources.layout.areas.find((a) => a.id === d.area)!;
      const bounds = boundsOf(area);
      const floorY = (area as unknown as { floor_y: number }).floor_y;
      const top = Math.max(...sides.map((side) => t.lips[side].max[1]));
      for (let mm = 0; floorY + mm / 1000 <= top + 0.02; mm += mm > 2000 ? 1 : 10) {
        const waterY = floorY + mm / 1000;
        // The rising water's sheet at this height over the whole hall, as the escape's list would have it drawn.
        const sheet = { is: 'standin', standIn: true, unit: UNIT, part: rising.part, pose: { p: [0, waterY, 0], q: [0, 0, 0, 1] }, shape: { kind: 'water', outline: [[bounds.min[0], bounds.min[2]], [bounds.max[0], bounds.min[2]], [bounds.max[0], bounds.max[2]], [bounds.min[0], bounds.max[2]]] } } as unknown as DrawList[number];
        const things = torrentSources(sources, [sheet], () => 0).filter((p) => p.part === d.part);
        const alone = things.filter(isFirst);
        const feetAt = (list: Particles[], y: number) => JSON.stringify(feetOf({ things: list } as never, { bounds, waterY: y, bedY: null }, nearM));
        for (const y of [waterY, waterY - nearM / 2, waterY + nearM / 2]) expect(feetAt(things, y), `water at ${waterY}, read at ${y}`).toBe(feetAt(alone, y));
        feet += feetOf({ things } as never, { bounds, waterY, bedY: null }, nearM).length;
        for (const side of sides) {
          const drop = t.lips[side].min[1] - waterY;
          const [first, others] = [things.filter((p) => p.piece === `${side}.fall`), things.filter((p) => !isFirst(p) && (p.piece ?? '').startsWith(`${side}.`))];
          expect(first.length, `${side}, water at ${waterY}`).toBe(drop > 0 ? 1 : 0);
          expect(others.length, `${side}, water at ${waterY}`).toBe(drop >= least ? more.length : 0);
          if (first.length === 1 && others.length === 0) held += 1;
          // Red on a broken copy: the further falls handed whatever the water's height.
          if (first.length === 1) {
            const always = [...things, ...more.map((m) => ({ ...first[0], piece: further(side, m.name) }))];
            if (feetAt(always, waterY) !== feetAt(alone, waterY)) caught = true;
          }
        }
        tried += 1;
      }
    }
    expect(tried).toBeGreaterThan(0);
    expect(feet, 'heights at which a source of the torrents is a foot').toBeGreaterThan(0);
    expect(held, 'heights at which a lip has its first fall and no further one').toBeGreaterThan(0);
    expect(caught, 'further falls handed at every height move a foot at some height').toBe(true);
  });
});
