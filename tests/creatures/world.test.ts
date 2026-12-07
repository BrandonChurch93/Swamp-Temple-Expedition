// The creatures in the world of every folder (src/walk/systems.ts gathers the systems as the page does): at the
// preset of every unit of the table and of every set-back point the creatures are made, step and are drawn beside
// the scenes' and the hands' systems, what they hand in keeps the drawing contract, and the checks of the legged
// rig (./checks.ts) hold on the floors and among the walls the scenes hand in, and the alligator stays out of
// the bed. The broken copy: a drawing handed in under a unit the config does not have; the checks' own broken
// copies stand in ./spider.test.ts and in the tests below.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf } from '../../src/core/draw.ts';
import type { Vec3 } from '../../src/walk/contract.ts';
import { arrivalOf } from '../../src/walk/arrival.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { spiderDropTicks } from '../../src/walk/timing.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { drawing as alligatorDrawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, bedUnder, onLine, type AlligatorSlot, type Animal } from '../../src/creatures/alligator/rig.ts';
import { shortOfRestM } from '../../src/creatures/alligator/system.ts';
import { drawing as spiderDrawing } from '../../src/creatures/spider/draw.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { systems } from '../../src/creatures/systems.ts';
import { bedFaults, bodyFaults, floorFaults, jointFaults, limitsOf, ontoWalkerFaults, reachFaults, slideFaults, solidFaults, spiderTicks, wallFaults, type SpiderTick } from './checks.ts';
import { ROOT, atCutWebs, fighter, inputsOf, run, sources, takeOf } from './hall.ts';

/** The longest fight of this test, in ticks: the test's own. */
const FIGHT_TICKS = 2500;
/** The name in the environment under which a file may be asked for, to hold the fight of this test as a take: the test's own. */
const TAKE_FILE_ENV = 'CREATURES_FIGHT_TAKE';
/** How many ticks past the spider's drop each preset is stepped: the test's own. */
const PAST_DROP_TICKS = 60;

describe('the creatures in the world of every folder', () => {
  const world = makeWorld(sources, gatherSystems());
  const units = Object.keys(sources.config.units);
  const seed = sources.config.seed;
  const presets = [...world.table.areas.map((a) => a.unit), ...setBackPresets(world).map((p) => p.name)];

  it('are among the systems the page gathers, each once', () => {
    const names = gatherSystems().map((s) => s.name);
    for (const s of systems) expect(names.filter((n) => n === s.name)).toEqual([s.name]);
  });

  it('are made, step and are drawn at every preset, the walker standing still (and backing away from the cut webs, where the spider waits for that), and keep the drawing contract', () => {
    expect(presets.length).toBeGreaterThan(world.table.areas.length);
    const n = spiderNumbers(world);
    const ticks = spiderDropTicks(world) + PAST_DROP_TICKS;
    let measured = 0;
    for (const preset of presets) {
      let state = makeState(world, seed, preset);
      const from = state.walker.table.at;
      const seen: SpiderTick[] = [];
      // At the cut webs the spider waits for a walker who stands still (kit/addenda/008, rule 10), so there he backs away up the hall.
      const inputs = from === n.states.webs ? inputsOf(world, { forward: -1 }) : stillInputs(world);
      for (let i = 0; i < ticks; i += 1) {
        state = stepState(world, state, inputs).state;
        const lists = [spiderDrawing.draw(slotOf<SpiderSlot>(state, SPIDER), state.tick, world), alligatorDrawing.draw(slotOf<AlligatorSlot>(state, ALLIGATOR), state.tick, world)];
        for (const list of lists) expect(faultsOf(list, units), `${preset}, tick ${state.tick}`).toEqual([]);
        seen.push({ tick: state.tick, spider: slotOf<SpiderSlot>(state, SPIDER) });
      }
      // On the floors the scenes hand in, as in the tests' own hall: the checks of the legged rig hold at every tick.
      // Where it stays up in the webs it hangs as it does before its drop here, so those presets are measured in this one.
      if (from === n.states.webs) {
        measured += 1;
        for (const check of [slideFaults, reachFaults, jointFaults, floorFaults, bodyFaults, wallFaults]) expect(check(world, seen, limitsOf()), `${preset}: ${check.name}`).toEqual([]);
      }
      // The spider has dropped where the walker stands at the cut webs, and nowhere else; the alligator's beat is one of its own.
      const spider = slotOf<SpiderSlot>(state, SPIDER);
      if (from === n.states.webs) {
        expect(spider.action, preset).not.toBe('webs');
        // And for the walker who stands still there it waits up in the webs, on the scenes' floors as in the tests' hall.
        let still = makeState(world, seed, preset);
        for (let i = 0; i < ticks; i += 1) still = stepState(world, still, stillInputs(world)).state;
        expect(slotOf<SpiderSlot>(still, SPIDER).action, preset).toBe('webs');
        expect(slotOf<SpiderSlot>(still, SPIDER).waits, preset).toBe(true);
      }
      expect(slotOf<AlligatorSlot>(state, ALLIGATOR).beat, preset).toBeLessThan(BEATS.length);
    }
    expect(measured).toBeGreaterThan(0);
    // Broken: a thing handed in under a unit the config does not have.
    const list = spiderDrawing.draw(slotOf<SpiderSlot>(makeState(world, seed, presets[0]), SPIDER), 0, world);
    expect(faultsOf(list.map((thing) => ({ ...thing, unit: `${n.unit} of nowhere` })), units).join('\n')).toMatch(/is not a unit of the config/);
  });
  it('fight on the floors the scenes hand in: the walker backs to his place, the spider comes to its own and is fought down there', () => {
    const n = spiderNumbers(world);
    const ticks = run(world, atCutWebs(world, seed), FIGHT_TICKS, fighter(world, { hits: true, stepsBack: true }));
    const last = ticks.at(-1)!;
    expect(last.spider.action).toBe('fallen');
    expect(last.state.walker.table.at).toBe(n.states.fallen);
    expect(distFlat(last.spider.body.p, n.fight)).toBeLessThan(1e-6);
    const feet = ticks.map((t) => ({ tick: t.state.tick, spider: t.spider, feet: t.state.walker.feet }));
    expect(ontoWalkerFaults(world, feet)).toEqual([]);
    for (const check of [slideFaults, reachFaults, jointFaults, floorFaults, bodyFaults, wallFaults]) expect(check(world, spiderTicks(ticks), limitsOf()), check.name).toEqual([]);
    // Each hit is reported once, with the hands' own system beside the spider's: the count runs up by one to the table's count, and no tick holds two.
    const hits = ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'table' && e.event.kind === 'hit' ? [{ tick: t.state.tick, hits: e.event.hits, of: e.event.of }] : [])));
    expect(hits.map((h) => h.hits)).toEqual(hits.map((_, i) => i + 1));
    expect(hits.at(-1)!.hits).toBe(hits.at(-1)!.of);
    expect(new Set(hits.map((h) => h.tick)).size).toBe(hits.length);
    // The same fight as a take of the page, its inputs a list: played from the list alone it ends in the same state.
    const take = takeOf(`setback.${n.states.webs}`, seed, ticks);
    expect(take.inputs.length).toBeGreaterThan(1);
    expect(take.inputs.length).toBeLessThan(ticks.length);
    /** The state a list of written inputs ends in, each holding from its tick until the next. */
    const played = (inputs: typeof take.inputs): string => {
      let state = makeState(world, take.seed, take.preset);
      let at = 0;
      for (let i = 0; i < ticks.length; i += 1) {
        while (at + 1 < inputs.length && inputs[at + 1].tick <= state.tick) at += 1;
        const { tick: _tick, ...now } = inputs[at];
        state = stepState(world, state, now).state;
      }
      return JSON.stringify(state);
    };
    expect(played(take.inputs)).toBe(JSON.stringify(last.state));
    // Broken: the list without its last input ends elsewhere.
    expect(played(take.inputs.slice(0, -1))).not.toBe(JSON.stringify(last.state));
    // Asked for by the name of a file in the environment, the take is written there, for src/creatures/show.mjs to draw a tick of the fight from.
    const file = process.env[TAKE_FILE_ENV];
    if (file) {
      mkdirSync(dirname(resolve(ROOT, file)), { recursive: true });
      writeFileSync(resolve(ROOT, file), JSON.stringify({ ...take, hits: hits.map((h) => h.tick), fallen: last.state.tick }));
    }
    // Broken: a world with one solid more, a pillar as wide as the body's box where the spider stands in the fight.
    const pillar = { id: 'a pillar of this test', shape: { kind: 'box' as const, centre: n.fight, size: n.body, turnYDeg: 0 } };
    const walled = { ...world, ground: { ...world.ground, solids: [...world.ground.solids, pillar] } };
    expect(wallFaults(walled, spiderTicks(ticks.slice(-1)), limitsOf()).join('\n')).toMatch(/mm inside the solid "a pillar of this test"/);
    // Broken: the walker of one tick stands where the spider's body is.
    const struck = ticks.findIndex((t) => t.spider.action === 'strike');
    expect(ontoWalkerFaults(world, feet.map((t, i) => (i !== struck ? t : { ...t, feet: t.spider.body.p }))).join('\n')).toMatch(/the spider's body is .* m from the walker/);
  });

  it('the alligator never goes into the bed the scenes hand in: where it slides under, it stops short of it', () => {
    const n = alligatorNumbers(world);
    // Every place and depth its system can put it at: along each line by half a piece's length, on the water, eyes up, and as far under as it goes.
    const half = n.size[2] / n.widths01.length / 2;
    const animals: Animal[] = [];
    let overBed = 0;
    n.lines.forEach((line, i) => {
      for (let alongM = 0; alongM <= line.lengthM; alongM += half) {
        for (const deepM of [0, n.eyesDepthM, n.underDepthM]) animals.push({ line: i, alongM, deepM });
        const on = onLine(line, alongM);
        if (bedUnder(world, on.p[0], on.p[2], on.p[1] + n.liftM - n.size[1] / 2) !== null) overBed += 1;
      }
    });
    // And every place of its swim in to its rest at the arrival (the lead's ruling n2500, Dec 4, 2026): on the way in carried straight back, from where it comes up to its rest.
    const backM = shortOfRestM(world, arrivalOf(world).upFromTick, n);
    expect(backM).toBeGreaterThan(0);
    for (let alongM = n.restM - backM; alongM < n.restM; alongM += half) for (const deepM of [0, n.eyesDepthM, n.underDepthM]) animals.push({ line: 0, alongM, deepM });
    expect(overBed).toBeGreaterThan(0);
    expect(bedFaults(world, animals, limitsOf())).toEqual([]);
    expect(n.underDepthM).toBeGreaterThan(n.eyesDepthM);
    // Broken: the same animals a body's height further under than the bed lets them go.
    expect(bedFaults(world, animals.map((a) => ({ ...a, deepM: n.underDepthM + n.size[1] })), limitsOf()).join('\n')).toMatch(/the alligator is .* mm in the bed/);
  });

  it('the alligator goes into no solid the scenes hand in, at any place of its three lines (addendum 008, rules 3 and 6) or of its swim in to its rest', () => {
    const n = alligatorNumbers(world);
    // Every place its system can put it at: along each line by half a piece's length, on the water, eyes up, and as far under as it goes.
    const half = n.size[2] / n.widths01.length / 2;
    const animals: Animal[] = [];
    n.lines.forEach((line, i) => {
      for (let alongM = 0; alongM <= line.lengthM; alongM += half) for (const deepM of [0, n.eyesDepthM, n.underDepthM]) animals.push({ line: i, alongM, deepM });
      for (const deepM of [0, n.eyesDepthM, n.underDepthM]) animals.push({ line: i, alongM: line.lengthM, deepM });
    });
    // And every place of its swim in to its rest at the arrival (the lead's ruling n2500, Dec 4, 2026): on the way in carried straight back, from where it comes up to its rest.
    const backM = shortOfRestM(world, arrivalOf(world).upFromTick, n);
    expect(backM).toBeGreaterThan(0);
    for (let alongM = n.restM - backM; alongM < n.restM; alongM += half) for (const deepM of [0, n.eyesDepthM, n.underDepthM]) animals.push({ line: 0, alongM, deepM });
    expect(world.ground.solids.length).toBeGreaterThan(0);
    expect(solidFaults(world, animals, limitsOf())).toEqual([]);
    // Broken: a world with one solid more, a pillar as wide as the animal where it comes up to swim in.
    const up = { id: 'a pillar of this test', shape: { kind: 'box' as const, centre: onLine(n.lines[0], n.restM - backM).p, size: [n.size[0], n.size[2], n.size[0]] as Vec3, turnYDeg: 0 } };
    expect(solidFaults({ ...world, ground: { ...world.ground, solids: [...world.ground.solids, up] } }, animals.filter((a) => a.line === 0 && a.alongM < 0), limitsOf()).join('\n')).toMatch(/the alligator is .* mm inside the solid "a pillar of this test"/);
    // Broken: a world with one solid more, a pillar as wide as the animal where each line ends.
    for (const [i, line] of n.lines.entries()) {
      const pillar = { id: 'a pillar of this test', shape: { kind: 'box' as const, centre: onLine(line, line.lengthM).p, size: [n.size[0], n.size[2], n.size[0]] as Vec3, turnYDeg: 0 } };
      const walled = { ...world, ground: { ...world.ground, solids: [...world.ground.solids, pillar] } };
      expect(solidFaults(walled, animals.filter((a) => a.line === i), limitsOf()).join('\n')).toMatch(/the alligator is .* mm inside the solid "a pillar of this test"/);
    }
  });
});
