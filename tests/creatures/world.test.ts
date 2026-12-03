// The creatures in the world of every folder (src/walk/systems.ts gathers the systems as the page does): at the
// preset of every unit of the table and of every set-back point the creatures are made, step and are drawn beside
// the scenes' and the hands' systems, what they hand in keeps the drawing contract, and the checks of the legged
// rig (./checks.ts) hold on the floors the scenes hand in. The broken copy: a drawing handed in under a unit the
// config does not have; the checks' own broken copies stand in ./spider.test.ts.
import { describe, expect, it } from 'vitest';
import { faultsOf } from '../../src/core/draw.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { spiderDropTicks } from '../../src/walk/timing.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { drawing as alligatorDrawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, BEATS, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { drawing as spiderDrawing } from '../../src/creatures/spider/draw.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { systems } from '../../src/creatures/systems.ts';
import { bodyFaults, floorFaults, jointFaults, limitsOf, ontoWalkerFaults, reachFaults, slideFaults, spiderTicks, type SpiderTick } from './checks.ts';
import { atCutWebs, fighter, run, sources } from './hall.ts';

/** The longest fight of this test, in ticks: the test's own. */
const FIGHT_TICKS = 2500;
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

  it('are made, step and are drawn at every preset, the walker standing still, and keep the drawing contract', () => {
    expect(presets.length).toBeGreaterThan(world.table.areas.length);
    const n = spiderNumbers(world);
    const ticks = spiderDropTicks(world) + PAST_DROP_TICKS;
    let measured = 0;
    for (const preset of presets) {
      let state = makeState(world, seed, preset);
      const from = state.walker.table.at;
      const seen: SpiderTick[] = [];
      for (let i = 0; i < ticks; i += 1) {
        state = stepState(world, state, stillInputs(world)).state;
        const lists = [spiderDrawing.draw(slotOf<SpiderSlot>(state, SPIDER), state.tick, world), alligatorDrawing.draw(slotOf<AlligatorSlot>(state, ALLIGATOR), state.tick, world)];
        for (const list of lists) expect(faultsOf(list, units), `${preset}, tick ${state.tick}`).toEqual([]);
        seen.push({ tick: state.tick, spider: slotOf<SpiderSlot>(state, SPIDER) });
      }
      // On the floors the scenes hand in, as in the tests' own hall: the checks of the legged rig hold at every tick.
      // Where it stays up in the webs it hangs as it does before its drop here, so those presets are measured in this one.
      if (from === n.states.webs) {
        measured += 1;
        for (const check of [slideFaults, reachFaults, jointFaults, floorFaults, bodyFaults]) expect(check(world, seen, limitsOf()), `${preset}: ${check.name}`).toEqual([]);
      }
      // The spider has dropped where the walker stands at the cut webs, and nowhere else; the alligator's beat is one of its own.
      const spider = slotOf<SpiderSlot>(state, SPIDER);
      if (from === n.states.webs) expect(spider.action, preset).not.toBe('webs');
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
    for (const check of [slideFaults, reachFaults, jointFaults, floorFaults, bodyFaults]) expect(check(world, spiderTicks(ticks), limitsOf()), check.name).toEqual([]);
    // Each hit is reported once, with the hands' own system beside the spider's: the count runs up by one to the table's count, and no tick holds two.
    const hits = ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'table' && e.event.kind === 'hit' ? [{ tick: t.state.tick, hits: e.event.hits, of: e.event.of }] : [])));
    expect(hits.map((h) => h.hits)).toEqual(hits.map((_, i) => i + 1));
    expect(hits.at(-1)!.hits).toBe(hits.at(-1)!.of);
    expect(new Set(hits.map((h) => h.tick)).size).toBe(hits.length);
    // Broken: the walker of one tick stands where the spider's body is.
    const at = ticks.findIndex((t) => t.spider.action === 'strike');
    expect(ontoWalkerFaults(world, feet.map((t, i) => (i !== at ? t : { ...t, feet: t.spider.body.p }))).join('\n')).toMatch(/the spider's body is .* m from the walker/);
  });
});
