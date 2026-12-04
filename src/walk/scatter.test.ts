// The two alligators of the escape (kit/addenda/009-the-layouts-seventh-pass.md, rule 9; the lead's note of
// Dec 4, 2026, 2:11 AM MT), by code and with no picture: the walk's timetable of ./scatter.ts is held against
// the wave and the boat as the escape's own folder has them (src/scenes/escape/system.ts, `waveAt`,
// `waveMoments`), at every stretch of the boat's line. "Both stay at their rests until the wave is in sight from
// the boat. Each then makes off along its line and draws a wake. Each is under before the wave front reaches the
// end of its line."
//
// No clock is in it, as none is in the timetable: the wave and the two both stand by the metres the boat has
// gone ("The boat metres govern", rule 2 of the addendum), so what holds at every metre holds however the boat
// goes. What is measured, never written down: the boat's metres at which the escape's own wave stands with its
// front at the end of each line (beside the timetable's own sum from the layout), and where the front stands
// against the boat's temple-side end when the two make off.
// What is held: both lie at their rests, drawn and with no wake, as long as there is no wave in the scene and up
// to the start; at the start the wave is in the scene and its front has not come to the boat; from the start
// each makes off along its line and draws a wake, going on and never back, never up again; each is wholly under
// and not drawn as its nose comes to its line's end, and from there on; and at every metre at which one of the
// two is not yet wholly under, the wave's front is short of the end of its line.
//
// In sight from the boat (the lead's ruling of Dec 4, 2026, 3:55 AM MT): "a straight line from his eyes in the
// boat, where the walk has them at that boat metre, to the top of the wave's front at its middle crosses no solid
// of world/layout.json. Measure it by code at every boat metre and log the first boat metre at which it holds."
// It is measured twice, and the start is held to lie at or after both: from the eyes over the point he boards at,
// at every stretch of the boat's line (what `scatterOf` itself goes by), and from the performer's own eyes at every
// tick of his ride in the whole take (`walker.head`, where the walk has them). And the speeds that WALK.md tells
// for the two at the config's boat speed are measured tick by tick.
//
// What this file does not hold is the animal's own code (src/creatures/alligator/): that it lays the two as the
// timetable says. Their places against picture 14 are not judged (rule 9, its last point).
//
// Its broken copies stand in this file, each a world whose key or wave is changed by code: the two make off
// too late to be under, they take too long, the wave goes twice as far to a metre of the boat's, they make off
// when the front has come to the boat, a start or a sinking of no metre, refused in words, a start laid before
// the wave is in sight, and a wall laid by code between the boat and the wave, both refused in words.
// No number of the layout or the config is written down here.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import { boatOf, waveAt, waveMoments } from '../scenes/escape/system.ts';
import type { World } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import type { WalkSources } from './sources.ts';
import { scatterAt, scatterOf, sightAt } from './scatter.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';

const EPS_M = 1e-6;
const sources = readWalkSources(resolve(__dirname, '..', '..'));
const systems = gatherSystems();
const world = makeWorld(sources, systems);

/** The stretches the boat's line is cut into for the sweep: a tick's ride at the walker's slowest pace would be longer than one. */
const stretchesOf = (w: World): number => Math.ceil(scatterOf(w).boatLineM / (w.sources.config.walk.wadeSpeedMps * w.tickSeconds));

/** The wave of the layout: the one water that moves by a travel, in the area of the solid of the two. */
function waveOf(s: WalkSources): { travel: number[]; unit: [number, number] } {
  const area = s.layout.areas.find((a) => a.solids.some((x) => x.line_2 !== undefined))!;
  const wave = area.solids.find((x) => x.moves && x.kind === 'water' && x.travel !== undefined)!;
  const m = Math.hypot(wave.travel![0], wave.travel![2]);
  return { travel: wave.travel!, unit: [wave.travel![0] / m, wave.travel![2] / m] };
}

/** What a world holds against rule 9: nothing where it is kept. `say` gets the measures. */
function faults(w: World, say: (line: string) => void = () => {}): string[] {
  const out: string[] = [];
  const s = scatterOf(w);
  const { unit } = waveOf(w.sources);
  /** A place in metres along the wave's travel, as `waveAt` counts its front and the boat's ends. */
  const alongWave = (p: readonly number[]): number => p[0] * unit[0] + p[2] * unit[1];
  const ends = s.animals.map((a) => alongWave(a.line[a.line.length - 1]));
  // The front at the end of each line: the timetable's own sum beside the escape's wave.
  s.animals.forEach((a, i) => {
    const front = waveAt(a.frontBoatM, w).frontM;
    if (Math.abs(front - ends[i]) > EPS_M) out.push(`\`${a.field}\`: at boat metre ${a.frontBoatM.toFixed(3)} the escape's wave has its front ${(front - ends[i]).toFixed(3)} m from the end of the line: at the end is wanted.`);
  });
  say(`the lines: ${s.animals.map((a) => `\`${a.field}\` ${a.lengthM.toFixed(2)} m, the wave's front at its end at boat metre ${a.frontBoatM.toFixed(2)}`).join('; ')}; the boat's line ${s.boatLineM.toFixed(2)} m`);
  // The start: the wave is in the scene, and its front has not come to the boat.
  const [born, reached] = waveMoments(s.startBoatM, w);
  const start = waveAt(s.startBoatM, w);
  if (!born) out.push(`at boat metre ${s.startBoatM} there is no wave in the scene: the two stay at their rests until the wave is in sight from the boat.`);
  if (reached) out.push(`at boat metre ${s.startBoatM} the wave's front has come to the boat's temple-side end: the two make off as the wave comes, before it is there.`);
  say(`the start: at boat metre ${s.startBoatM}; the wave's front is then ${(start.nearM - start.frontM).toFixed(2)} m short of the boat's temple-side end, ${s.animals.map((a, i) => `${(alongWave(a.line[0]) - start.frontM).toFixed(2)} m short of the rest of \`${a.field}\``).join(', ')}`);
  // Every stretch of the boat's line, and the three metres of the timetable themselves.
  const n = stretchesOf(w);
  const at = [...Array.from({ length: n + 1 }, (_, i) => (s.boatLineM * i) / n), s.startBoatM, s.underFromBoatM, s.underBoatM].sort((x, y) => x - y);
  const spare = s.animals.map(() => Infinity);
  let was = scatterAt(w, 0);
  for (const boatM of at) {
    const now = scatterAt(w, boatM);
    const front = waveAt(boatM, w).frontM;
    now.forEach((animal, i) => {
      const a = s.animals[i];
      const told = `\`${a.field}\` at boat metre ${boatM.toFixed(3)}`;
      const want = boatM <= s.startBoatM ? 'rest' : boatM < s.underBoatM ? 'line' : 'under';
      if (animal.where !== want) out.push(`${told} is ${animal.where}: ${want} is wanted.`);
      if (animal.where === 'rest' && (animal.alongM !== 0 || animal.under01 !== 0 || !animal.drawn || animal.wake || animal.p[0] !== a.line[0][0] || animal.p[2] !== a.line[0][2])) out.push(`${told} is at its rest and not as at its rest: at the line's start, drawn, with no wake.`);
      if (animal.where === 'line' && (!animal.drawn || !animal.wake || !(animal.alongM > 0) || !(animal.alongM < a.lengthM) || !(animal.under01 < 1))) out.push(`${told} makes off and is not drawn with its wake between the two ends of its line.`);
      if (animal.where === 'under' && (animal.drawn || animal.wake || animal.under01 !== 1 || Math.abs(animal.alongM - a.lengthM) > EPS_M)) out.push(`${told} is under and not wholly under at its line's end, drawn or with a wake.`);
      if (animal.alongM < was[i].alongM || animal.under01 < was[i].under01) out.push(`${told} goes back or comes up.`);
      // Under before the front reaches the end of its line.
      if (animal.under01 < 1 && !(front < ends[i])) out.push(`${told} is not wholly under, and the wave's front stands ${(front - ends[i]).toFixed(2)} m beyond the end of its line: under before the front reaches the end is wanted.`);
      if (animal.under01 === 1 && spare[i] === Infinity) spare[i] = ends[i] - front;
    });
    was = now;
  }
  if (!(s.startBoatM < s.underFromBoatM + EPS_M && s.underFromBoatM < s.underBoatM)) out.push('the metres of the timetable are not in their order: the start, under from, wholly under.');
  say(`under: each goes under from boat metre ${s.underFromBoatM.toFixed(2)} and is wholly under and not drawn from boat metre ${s.underBoatM.toFixed(2)}, at its line's end; the wave's front is then ${s.animals.map((a, i) => `${spare[i].toFixed(2)} m short of the end of \`${a.field}\` (${(a.frontBoatM - s.underBoatM).toFixed(2)} boat metres to spare)`).join(', ')}`);
  say(`to a metre of the boat's: ${s.animals.map((a) => `\`${a.field}\` ${(a.lengthM / (s.underBoatM - s.startBoatM)).toFixed(2)} m`).join(', ')}`);
  return out;
}

/** A world whose key `walk.build.scatter` is changed by code. */
function withKeys(change: (keys: WalkSources['config']['walk']['build']['scatter']) => void): World {
  const config = JSON.parse(JSON.stringify(sources.config)) as WalkSources['config'];
  change(config.walk.build.scatter);
  return makeWorld({ ...sources, config }, [...systems]);
}

describe('the two alligators of the escape, the walk\'s timetable (addendum 009, rule 9)', () => {
  const s = scatterOf(world);

  it('reads the beat on the state of the boat, and the two lines of its solid in world/layout.json', () => {
    const area = sources.layout.areas.find((a) => a.solids.some((x) => x.line_2 !== undefined))!;
    const solid = area.solids.find((x) => x.line_2 !== undefined)!;
    expect(s.animals.map((a) => a.line)).toEqual([solid.line, solid.line_2]);
    // The solid stands at the start of its first line: the rest of the second animal.
    expect([solid.centre[0], solid.centre[2]]).toEqual([s.animals[0].line[0][0], s.animals[0].line[0][2]]);
    const beat = world.table.areas.flatMap((x) => x.beats).filter((b) => b.area === area.id && b.creature === s.creature);
    expect(beat.length).toBe(1);
    expect(beat[0].on).toEqual({ state: s.state });
    expect(s.cues).toEqual(beat[0].cues ?? []);
    expect(s.boatLineM).toBeCloseTo(boatOf(sources).line.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - boatOf(sources).line[i][0], p[2] - boatOf(sources).line[i][2]), 0), 9);
  });

  it('gives its metres from `walk.build.scatter`, in their order', () => {
    const keys = sources.config.walk.build.scatter;
    expect(s.startBoatM).toBe(keys.startBoatM);
    expect(s.underBoatM - s.startBoatM).toBeCloseTo(keys.runBoatM, 9);
    expect(s.underBoatM - s.underFromBoatM).toBeCloseTo(keys.sinkBoatM, 9);
    expect(0 < s.startBoatM && s.startBoatM <= s.underFromBoatM && s.underFromBoatM < s.underBoatM && s.underBoatM < s.boatLineM).toBe(true);
  });

  it('holds against the escape\'s wave at every stretch of the boat\'s line: at their rests until the start, the wave then in the scene and short of the boat, a wake as each makes off, under before the front reaches the end of its line', () => {
    const lines: string[] = [];
    expect(faults(world, (line) => lines.push(line))).toEqual([]);
    console.info(`the two alligators of the escape:\n  ${lines.join('\n  ')}`);
  });

  it('lays the start at or after the first metre of the boat\'s at which the wave is in sight from the boat: from the eyes over the point he boards at, and from the performer\'s eyes at every tick of his ride', () => {
    const lines: string[] = [];
    const area = sources.layout.areas.find((a) => a.solids.some((x) => x.line_2 !== undefined))!;
    const moves = new Set(sources.layout.areas.flatMap((a) => a.solids.filter((x) => x.moves).map((x) => `${a.id}: ${x.name}`)));
    const fixed = (v: { behind: string[] }) => v.behind.filter((name) => !moves.has(name));
    const m2 = (v: number) => v.toFixed(2);
    // 1. From the eyes over the point he boards at, at every stretch of the boat's line.
    const n = stretchesOf(world);
    let first = -1;
    let firstFixed = -1;
    let lost = -1;
    const until = new Map<string, number>();
    for (let i = 0; i <= n; i++) {
      const boatM = (s.boatLineM * i) / n;
      const v = sightAt(world, boatM);
      if (first < 0) for (const name of v.behind) until.set(name, boatM);
      if (first < 0 && v.inSight) { first = boatM; lines.push(`from the eyes over the point he boards at (${v.eyes.map(m2).join(', ')} at that metre), to the top of the wave's front at its middle (${v.top.map(m2).join(', ')}): the wave is first in sight at boat metre ${m2(boatM)}`); }
      if (firstFixed < 0 && fixed(v).length === 0) firstFixed = boatM;
      if (first >= 0 && lost < 0 && !v.inSight) { lost = boatM; lines.push(`it stays in sight to boat metre ${m2(boatM)}, where the line first crosses ${v.behind.map((x) => `"${x}"`).join(', ')}; the front has come to the boat by then: ${waveMoments(boatM, world)[1]}`); }
    }
    lines.push(`before that the line crosses: ${[...until].map(([name, to]) => `"${name}" (to boat metre ${m2(to)}${moves.has(name) ? '; a solid that moves, counted where the layout lays it' : ''})`).join(', ') || 'nothing'}; with the solids that move left out it would first hold at boat metre ${m2(firstFixed)}`);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(Math.abs(s.sightBoatM - first)).toBeLessThanOrEqual(s.boatLineM / n + EPS_M);
    expect(s.startBoatM).toBeGreaterThanOrEqual(s.sightBoatM);
    expect(sightAt(world, s.startBoatM).inSight).toBe(true);
    // In sight at every stretch from there to the start, and on until the front has come to the boat.
    expect(lost < 0 || (lost > s.startBoatM && waveMoments(lost, world)[1])).toBe(true);
    // 2. From the performer's own eyes, at every tick of his ride in the whole take.
    let firstHis = -1;
    let before = 0;
    let lostHis = -1;
    let atStart: { boatM: number; inSight: boolean; eyes: number[] } | null = null;
    const untilHis = new Map<string, number>();
    perform(world, buildOf(world).wholeTake, sources.config.seed, (_was, _inputs, state) => {
      const boatM = (state.slots[area.unit] as { boatM?: number } | undefined)?.boatM;
      if (boatM === undefined || !(boatM > 0)) return;
      const eyes = state.walker.head.p;
      const v = sightAt(world, boatM, [eyes[0], eyes[1], eyes[2]]);
      if (firstHis < 0 && !v.inSight) { before += 1; for (const name of v.behind) untilHis.set(name, boatM); }
      if (firstHis < 0 && v.inSight) {
        firstHis = boatM;
        const stated = sightAt(world, boatM).eyes;
        lines.push(`from the performer's eyes in the whole take (${[eyes[0], eyes[1], eyes[2]].map(m2).join(', ')} at tick ${state.tick}; ${[0, 1, 2].map((k) => m2(eyes[k] - stated[k])).join(', ')} m from the eyes over the point he boards at): the wave is first in sight at boat metre ${m2(boatM)}, after ${before} ticks of the ride in which the line crosses ${[...untilHis.keys()].map((x) => `"${x}"`).join(', ') || 'nothing'}`);
      }
      if (firstHis >= 0 && lostHis < 0 && !v.inSight && boatM <= s.startBoatM) lostHis = boatM;
      if (atStart === null && boatM >= s.startBoatM) atStart = { boatM, inSight: v.inSight, eyes: [eyes[0], eyes[1], eyes[2]] };
    });
    const start = atStart as { boatM: number; inSight: boolean; eyes: number[] } | null;
    lines.push(`the start, boat metre ${s.startBoatM}, lies ${m2(s.startBoatM - first)} boat metres after the first and ${m2(s.startBoatM - firstHis)} after the performer's; at the first tick of his ride at or beyond it (boat metre ${start ? m2(start.boatM) : 'none'}) the wave is in sight from his eyes: ${start?.inSight}`);
    console.info(`the wave in sight from the boat:\n  ${lines.join('\n  ')}`);
    expect(firstHis).toBeGreaterThanOrEqual(0);
    expect(s.startBoatM).toBeGreaterThanOrEqual(firstHis);
    expect(lostHis).toBe(-1);
    expect(start?.inSight).toBe(true);
  }, 600_000);

  it('makes off at the speeds the table tells, at the config\'s boat speed, measured tick by tick', () => {
    const area = sources.layout.areas.find((a) => a.solids.some((x) => x.line_2 !== undefined))!;
    const boatSpeedMps = sources.config.units[area.unit].build?.boatSpeedMps as number;
    expect(boatSpeedMps).toBeGreaterThan(0);
    const beat = world.table.areas.flatMap((x) => x.beats).find((b) => b.area === area.id && b.creature === s.creature)!;
    const speeds = s.animals.map((_, i) => {
      const seen: number[] = [];
      let was = scatterAt(world, s.startBoatM)[i].alongM;
      for (let tick = 1; s.startBoatM + tick * boatSpeedMps * world.tickSeconds < s.underBoatM; tick++) {
        const now = scatterAt(world, s.startBoatM + tick * boatSpeedMps * world.tickSeconds)[i].alongM;
        seen.push((now - was) / world.tickSeconds);
        was = now;
      }
      expect(seen.length).toBeGreaterThan(1);
      expect(Math.max(...seen) - Math.min(...seen)).toBeLessThan(EPS_M);
      return seen[0];
    });
    console.info(`the two alligators of the escape, at the config's boat speed of ${boatSpeedMps} m/s: ${s.animals.map((a, i) => `\`${a.field}\` makes off at ${speeds[i].toFixed(2)} m/s`).join(', ')}`);
    expect(beat.then).toContain(`${s.startBoatM} m along its line`);
    expect(beat.then).toContain(`${boatSpeedMps} m/s`);
    speeds.forEach((v) => expect(beat.then).toContain(`${v.toFixed(2)} m/s`));
    expect(beat.then!.indexOf(`${speeds[0].toFixed(2)} m/s`)).toBeLessThan(beat.then!.lastIndexOf(`${speeds[1].toFixed(2)} m/s`));
  });

  describe('the broken copies', () => {
    const least = Math.min(...s.animals.map((a) => a.frontBoatM));

    it('the two make off too late: the front is at the end of a line before its animal is under', () => {
      const broken = faults(withKeys((k) => { k.startBoatM = least - k.runBoatM / 2; }));
      expect(broken.some((f) => f.includes('under before the front reaches the end is wanted'))).toBe(true);
    });

    it('the two take too long: the front is at the end of a line before its animal is under', () => {
      const broken = faults(withKeys((k) => { k.runBoatM = least - k.startBoatM + k.sinkBoatM; }));
      expect(broken.some((f) => f.includes('under before the front reaches the end is wanted'))).toBe(true);
    });

    it('the wave goes twice as far to a metre of the boat\'s: the front is at the ends before the two are under', () => {
      const layout = JSON.parse(JSON.stringify(sources.layout)) as WalkSources['layout'];
      const wave = waveOf({ ...sources, layout });
      for (let i = 0; i < wave.travel.length; i++) wave.travel[i] *= 2;
      const broken = faults(makeWorld({ ...sources, layout }, [...systems]));
      expect(broken.some((f) => f.includes('under before the front reaches the end is wanted'))).toBe(true);
    });

    it('the two make off when the front has come to the boat: too late by the start alone', () => {
      let reachedM = 0;
      const n = stretchesOf(world);
      for (let i = 0; i <= n && reachedM === 0; i++) if (waveMoments((s.boatLineM * i) / n, world)[1]) reachedM = (s.boatLineM * i) / n;
      expect(reachedM).toBeGreaterThan(0);
      const broken = faults(withKeys((k) => { k.startBoatM = reachedM; }));
      expect(broken.some((f) => f.includes('before it is there'))).toBe(true);
    });

    it('a start at no metre of the boat\'s, where there is no wave, and a sinking of no metre or longer than the run: refused in words', () => {
      expect(() => scatterOf(withKeys((k) => { k.startBoatM = 0; }))).toThrow('walk.build.scatter.startBoatM');
      expect(() => scatterOf(withKeys((k) => { k.sinkBoatM = 0; }))).toThrow('walk.build.scatter.sinkBoatM');
      expect(() => scatterOf(withKeys((k) => { k.sinkBoatM = k.runBoatM * 2; }))).toThrow('each goes under while it makes off');
    });

    it('a start laid before the wave is in sight from the boat, and a wall laid by code between the boat and the wave: refused in words', () => {
      const refused = 'lies before the wave is in sight from the boat';
      expect(() => scatterOf(withKeys((k) => { k.startBoatM = s.sightBoatM / 2; }))).toThrow(refused);
      // The wall: across the wave's travel, as wide as the wave and as it is turned, where the wave's front stands
      // midway between the start and the first metre at which the front is at the end of a line; from the water
      // up past his eyes. The wave is behind it until its front has gone through it, which is after the start.
      const layout = JSON.parse(JSON.stringify(sources.layout)) as WalkSources['layout'];
      const area = layout.areas.find((a) => a.solids.some((x) => x.line_2 !== undefined))!;
      const wave = area.solids.find((x) => x.moves && x.kind === 'water' && x.travel !== undefined)!;
      const wallM = (s.startBoatM + least) / 2;
      const top = sightAt(world, wallM).top;
      const { walk } = sources.config;
      area.solids.push({ name: 'A wall laid by the test', kind: 'wall', moves: false, shape: 'box', centre: [top[0], top[1], top[2]], size: [wave.size![0], walk.eyeHeightM * 4, walk.bodyWidthM], turn_y_deg: wave.turn_y_deg ?? 0 });
      const walled = { ...world, sources: { ...sources, layout } } as World;
      const seen = sightAt(walled, s.startBoatM);
      expect(seen.inSight).toBe(false);
      expect(seen.behind).toEqual([`${area.id}: A wall laid by the test`]);
      expect(sightAt(walled, wallM + walk.bodyWidthM).inSight).toBe(true);
      expect(() => scatterOf(walled)).toThrow(refused);
    });
  });
});
