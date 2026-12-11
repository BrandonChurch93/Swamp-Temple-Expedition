// The flood takes the fallen spider (the lead's ruling of Dec 10, 2026, 5:29 PM MT, point 3; the deputy's note
// n3780): once the flood of the escape rises, the fallen spider goes with the water and never stands in the way.
// The simplest form that holds it (src/creatures/spider/rig.ts, `taken`): from the first state of the flood on the
// spider's part of the state is marked taken; a taken spider is not drawn, is measured by no box, is no body a hand
// can hit or light, hands the walk no shape, sets off no cue and reports no act. How it is seen to go is not built.
//   Where    the flood begins at the state the idol is lifted into, and every state that runs back through the
//            spider's hall stands at it or after it.
//   Presets  at every preset of the table the spider is taken from the flood on, and whole before it.
//            Broken: the same slot without its mark is drawn and can be hit.
//   The tick the spider is fought down in the world as built and lies fallen, drawn; at the tick the table comes to
//            the flood it is taken, where it lay; a blade swung at it then hits nothing.
//            Broken: a table that stands a state before the flood leaves it lying, drawn.
//   Whole    a spider still up in its webs as the flood comes (a preset laid by hand) is taken all the same.
// The line this reads against (named, not settled here): kit/02-SUBJECT.md, Consistency, "A room is the same room on
// the way out as on the way in, with what the walker did to it still done", by which the fallen spider lay in the
// hall on the way out (./spider-falls-aside.part.ts); the lead's ruling is the later word.
import { describe, expect, it } from 'vitest';
import type { TickEvent, World, WorldState } from '../../src/walk/contract.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { bodyShapes } from '../../src/creatures/reach.ts';
import { routeIndex } from '../../src/creatures/table.ts';
import { boxes, drawing } from '../../src/creatures/spider/draw.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { spiderSystem } from '../../src/creatures/spider/system.ts';
import { atCutWebs, fighter, inputsOf, run, sources } from './hall.ts';

/** The tests' own: the longest fight, how long a state is stepped on, and the blade's swing of the last case. */
const OWN = { fightTicks: 2500, onTicks: 120, swingTicks: 90, bladeAheadM: [0.3, 0.9], bladeHighM: 1.1 } as const;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const seed = sources.config.seed;
const states = world.table.areas.flatMap((a) => a.states);
const spiderOf = (state: WorldState): SpiderSlot => slotOf<SpiderSlot>(state, SPIDER);
/** The same state with the table standing in another of its states: the table come there by another way. */
const tableAt = (state: WorldState, at: string): WorldState => ({ ...state, walker: { ...state.walker, table: { ...state.walker.table, at } } });
/** What a taken spider still gives: a list of what is wrong, empty where it is gone as the ruling asks. */
function stillThere(state: WorldState): string[] {
  const slot = spiderOf(state);
  const out: string[] = [];
  if (slot.taken !== true) out.push('it is not marked taken');
  if (slot.action !== 'fallen') out.push(`its action is ${slot.action}`);
  if (drawing.draw(slot, state.tick, world).length !== 0) out.push('it is drawn');
  if (boxes(slot, state.tick, world).length !== 0) out.push('it is measured by boxes');
  if (bodyShapes(state, world).some((b) => b.creature === SPIDER)) out.push('a hand can hit or light it');
  const moving = spiderSystem.moving!(slot, state.tick, world);
  if (moving.shapes.length + moving.waters.length + moving.floors.length !== 0) out.push('it hands the walk a shape');
  return out;
}
const fromSpider = (events: readonly TickEvent[]): TickEvent[] => events.filter((e) => (e.kind === 'cue' && e.from === SPIDER) || ((e.kind === 'touch' || e.kind === 'refused') && e.system === SPIDER) || (e.kind === 'table' && e.act === n.hit.act));

describe('the flood takes the fallen spider', () => {
  it('begins at the state the idol is lifted into, after the spider has fallen, and every state that runs back through its hall stands in it', () => {
    const first = states[n.floodFrom];
    expect(first).toBeDefined();
    expect(n.floodFrom).toBeGreaterThan(routeIndex(world, n.states.fallen));
    // The burst: the state an act leads to that puts a tool into the hand for the first time, in a later part of the table than the hall's.
    const gives = world.table.areas.flatMap((a) => a.acts).filter((a) => a.gives !== undefined && a.to === first.id);
    expect(gives.length).toBe(1);
    const hall = world.table.areas.find((a) => a.states.some((s) => s.id === n.states.fallen))!;
    const back = states.filter((s) => s.room === hall.unit && s.unit !== hall.unit);
    expect(back.length).toBeGreaterThan(0);
    for (const s of back) expect(routeIndex(world, s.id), s.id).toBeGreaterThanOrEqual(n.floodFrom);
    // And no state of the way in stands in it: the hall's own, and every part of the table before the flood's.
    for (const s of hall.states) expect(routeIndex(world, s.id), s.id).toBeLessThan(n.floodFrom);
    expect(first.unit).not.toBe(hall.unit);
  });

  it('at every preset the spider is taken from the flood on and stays so, and is whole before it', () => {
    const presets = [...world.table.areas.map((a) => a.unit), ...setBackPresets(world).map((p) => p.name)];
    let taken = 0;
    let whole = 0;
    for (const preset of presets) {
      let state = makeState(world, seed, preset);
      const flood = routeIndex(world, state.walker.table.at) >= n.floodFrom;
      if (!flood) {
        whole += 1;
        expect(spiderOf(state).taken, preset).toBeUndefined();
        expect(drawing.draw(spiderOf(state), state.tick, world).length, preset).toBe(1);
        continue;
      }
      taken += 1;
      expect(stillThere(state), preset).toEqual([]);
      const made = JSON.stringify(spiderOf(state));
      for (let i = 0; i < OWN.onTicks; i += 1) {
        const stepped = stepState(world, state, stillInputs(world));
        state = stepped.state;
        expect(fromSpider(stepped.events), `${preset}, tick ${state.tick}`).toEqual([]);
      }
      expect(stillThere(state), preset).toEqual([]);
      expect(JSON.stringify(spiderOf(state)), preset).toBe(made);
      // Broken: the same slot without its mark is drawn, and a hand can hit it.
      const { taken: _taken, ...unmarked } = spiderOf(state);
      const broken = { ...state, slots: { ...state.slots, [SPIDER]: unmarked } };
      expect(stillThere(broken).join('; '), preset).toMatch(/it is not marked taken; it is drawn; it is measured by boxes; a hand can hit or light it/);
    }
    expect(taken).toBeGreaterThan(1);
    expect(whole).toBeGreaterThan(1);
  });

  it('fought down it lies fallen and drawn; at the tick the table comes to the flood it is taken where it lay, and a blade swung at it hits nothing', () => {
    const fight = run(world, atCutWebs(world, seed), OWN.fightTicks, fighter(world, { hits: true, stepsBack: true }));
    let state = fight.at(-1)!.state;
    expect(spiderOf(state).action).toBe('fallen');
    expect(state.walker.table.at).toBe(n.states.fallen);
    for (let i = 0; i < OWN.onTicks; i += 1) state = stepState(world, state, stillInputs(world)).state;
    const lay = spiderOf(state);
    expect(lay.taken).toBeUndefined();
    expect(drawing.draw(lay, state.tick, world).length).toBe(1);
    expect(bodyShapes(state, world).some((b) => b.creature === SPIDER)).toBe(true);
    // Broken: the table a state before the flood leaves it lying, drawn.
    const short = stepState(world, tableAt(state, states[n.floodFrom - 1].id), stillInputs(world)).state;
    expect(stillThere(short).join('; ')).toMatch(/it is not marked taken; it is drawn/);
    // The flood: the table stands in its first state, however it came there.
    let flooded = stepState(world, tableAt(state, states[n.floodFrom].id), stillInputs(world)).state;
    expect(stillThere(flooded)).toEqual([]);
    expect(spiderOf(flooded).body).toEqual(lay.body);
    expect(spiderOf(flooded).feet).toEqual(lay.feet);
    // A blade swung through where it lay: in and out, tick about; nothing of the spider answers.
    for (let i = 0; i < OWN.swingTicks; i += 1) {
      const stepped = stepState(world, flooded, inputsOf(world, { blade: { aheadM: OWN.bladeAheadM[i % OWN.bladeAheadM.length], highM: OWN.bladeHighM } }));
      flooded = stepped.state;
      expect(fromSpider(stepped.events), `tick ${flooded.tick}`).toEqual([]);
    }
    expect(stillThere(flooded)).toEqual([]);
    // In every later state of the route it stays taken.
    for (const s of states.slice(n.floodFrom)) expect(stillThere(stepState(world, tableAt(flooded, s.id), stillInputs(world)).state), s.id).toEqual([]);
  });

  it('a spider still up in its webs as the flood comes is taken all the same', () => {
    const up = atCutWebs(world, seed);
    expect(spiderOf(up).action).toBe('webs');
    const flooded = stepState(world, tableAt(up, states[n.floodFrom].id), stillInputs(world)).state;
    expect(stillThere(flooded)).toEqual([]);
  });
});
