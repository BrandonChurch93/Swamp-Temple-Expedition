// The trial of engine.reachNeedsSight01 (the lead's note n2710 of Dec 4, 2026, point 2): ./sight.ts.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../core/config-facts.ts';
import type { Shape, System, TickContext, Vec3, World } from '../walk/contract.ts';
import { keptOut, sighted, solidBetween, trialOn, type AimOf, type Sight } from './sight.ts';

const CONFIG = readRawConfig(resolve(__dirname, '..', '..')) as { engine: { reachNeedsSight01: number } };

const box = (centre: Vec3, size: Vec3, turnYDeg = 0): Shape => ({ kind: 'box', centre, size, turnYDeg });
const round = (centre: Vec3, radiusM: number, heightM: number): Shape => ({ kind: 'round', centre, radiusM, heightM });
const ground = (...solids: [string, Shape][]): World => ({ ground: { solids: solids.map(([id, shape]) => ({ id, shape })) } }) as unknown as World;
/** The eyes of a walker who stands at the middle, and a thing four metres ahead of them at their height. */
const EYES: Vec3 = [0, 1.65, 0];
const THING: Vec3 = [0, 1.65, -4];

describe('the line of sight from the eyes to a thing (a trial: engine.reachNeedsSight01)', () => {
  it('meets a solid that stands between them, and says how far from the eyes it goes in', () => {
    const met = solidBetween(ground(['wall', box([0, 1.65, -2], [4, 1, 0.5])]), EYES, THING);
    expect(met?.id).toBe('wall');
    expect(met?.atM).toBeCloseTo(1.75, 9);
    expect(met?.ofM).toBeCloseTo(4, 9);
  });

  it('meets none where the solid stands beside the line, under it, behind the eyes or beyond the thing', () => {
    expect(solidBetween(ground(['beside', box([3, 1.65, -2], [1, 1, 0.5])]), EYES, THING)).toBeNull();
    expect(solidBetween(ground(['under', box([0, 0.5, -2], [4, 1, 0.5])]), EYES, THING)).toBeNull();
    expect(solidBetween(ground(['behind', box([0, 1.65, 2], [4, 1, 0.5])]), EYES, THING)).toBeNull();
    expect(solidBetween(ground(['beyond', box([0, 1.65, -6], [4, 1, 0.5])]), EYES, THING)).toBeNull();
    expect(solidBetween(ground(), EYES, THING)).toBeNull();
  });

  it('names the nearer of two solids on the line, in whatever order the ground has them', () => {
    const far: [string, Shape] = ['far', box([0, 1.65, -3], [4, 1, 0.5])];
    const near: [string, Shape] = ['near', round([0, 1.65, -1.5], 0.5, 1)];
    expect(solidBetween(ground(far, near), EYES, THING)?.id).toBe('near');
    expect(solidBetween(ground(near, far), EYES, THING)?.id).toBe('near');
    expect(solidBetween(ground(near, far), EYES, THING)?.atM).toBeCloseTo(1, 9);
  });

  it('takes a thing that lies inside a solid as met by that solid', () => {
    const met = solidBetween(ground(['pool', box([0, 0, -1], [2, 1, 2])]), EYES, [0, 0.2, -1]);
    expect(met?.id).toBe('pool');
    expect(met!.atM).toBeLessThan(met!.ofM);
  });

  it('lets a line go by that ends on a face: a thing that lies on the top of a block is in sight from above', () => {
    expect(solidBetween(ground(['block', box([0, 0.5, -2], [1, 1, 1])]), EYES, [0, 1, -2])).toBeNull();
    // From under the top's height the same thing is behind the block's side.
    expect(solidBetween(ground(['block', box([0, 0.5, -2], [1, 1, 1])]), [0, 0.6, 0], [0, 1, -2.4])?.id).toBe('block');
  });

  it('knows a box by its turn and a round solid by its radius', () => {
    // Four metres long and thin: across the line as it lies, beside the line when turned a quarter.
    expect(solidBetween(ground(['plank', box([1, 1.65, -2], [4, 1, 0.2])]), EYES, THING)?.id).toBe('plank');
    expect(solidBetween(ground(['plank', box([1, 1.65, -2], [4, 1, 0.2], 90)]), EYES, THING)).toBeNull();
    expect(solidBetween(ground(['post', round([0.4, 1.65, -2], 0.5, 1)]), EYES, THING)?.id).toBe('post');
    expect(solidBetween(ground(['post', round([0.6, 1.65, -2], 0.5, 1)]), EYES, THING)).toBeNull();
    expect(solidBetween(ground(['post', round([0, 0.4, -2], 0.5, 1)]), EYES, THING)).toBeNull();
  });
});

describe('a box that keeps the feet out of a place (the layout\'s walk_keep_out) is no solid to the eyes', () => {
  /** A ground with a pool's box across the line and the layout that names it as one that keeps feet out. */
  const POOL: [string, Shape] = ['Deep pool', box([0, 1.65, -2], [4, 1, 0.5])];
  const withLayout = (areas: unknown[], ...solids: [string, Shape][]): World => ({ ...ground(...solids), sources: { layout: { areas } } }) as unknown as World;

  it('reads their names from every area of the layout, and none from a layout that has none', () => {
    expect([...keptOut(withLayout([{ walk_keep_out: [{ name: 'Deep pool' }, { name: 'Far pool' }] }, {}, { walk_keep_out: [{ name: 'Third' }] }]))]).toEqual(['Deep pool', 'Far pool', 'Third']);
    expect(keptOut(withLayout([{}])).size).toBe(0);
    expect(keptOut(ground()).size).toBe(0);
  });

  it('is passed over by the line, and a wall behind it is still met', () => {
    const world = withLayout([{ walk_keep_out: [{ name: 'Deep pool' }] }], POOL);
    expect(solidBetween(world, EYES, THING)?.id).toBe('Deep pool');
    expect(solidBetween(world, EYES, THING, keptOut(world))).toBeNull();
    const walled = withLayout([{ walk_keep_out: [{ name: 'Deep pool' }] }], POOL, ['wall', box([0, 1.65, -3], [4, 1, 0.5])]);
    expect(solidBetween(walled, EYES, THING, keptOut(walled))?.id).toBe('wall');
  });

  it('with the trial on, an act on a thing inside such a box goes through, and the same box without the layout\'s word refuses it', () => {
    const system: System = { name: 'small', make: () => null, step: (_slot, tick) => ({ ok: tick.act({ verb: 'pull', thing: 'ring' }).ok }) };
    const tickOf = (world: World): TickContext => ({ world, tick: 3, walker: { head: { p: EYES, q: [0, 0, 0, 1] } }, table: () => ({ at: 'here' }), act: () => ({ ok: true, walker: { at: 'there' }, events: [] }) }) as unknown as TickContext;
    const aim: AimOf = () => ({ what: 'the ring', at: [0, 1.65, -2] });
    const [stepping] = sighted([system], { on: true, aim });
    expect((stepping.step(null, tickOf(withLayout([{ walk_keep_out: [{ name: 'Deep pool' }] }], POOL))) as { ok: boolean }).ok).toBe(true);
    expect((stepping.step(null, tickOf(withLayout([{}], POOL))) as { ok: boolean }).ok).toBe(false);
  });
});

describe('sighted: the systems step with an act that asks for sight of its thing first', () => {
  const WALL = ground(['wall', box([0, 1.65, -2], [4, 1, 0.5])]);
  const OPEN = ground();
  /** A system that takes the ring at every tick and keeps what the table said. */
  const system: System = {
    name: 'small',
    make: () => null,
    step: (_slot, tick) => { const said = tick.act({ verb: 'take', thing: 'ring' }, { p: [0, 1, -3.8] }); return { ok: said.ok, why: said.why ?? null }; },
  };
  const tickOf = (world: World, asked: string[]): TickContext => ({
    world,
    tick: 7,
    walker: { head: { p: EYES, q: [0, 0, 0, 1] } },
    table: () => ({ at: 'here' }),
    act: (input: { verb: string }) => { asked.push(input.verb); return { ok: true, walker: { at: 'there' }, events: [] }; },
  }) as unknown as TickContext;
  const aim: AimOf = () => ({ what: 'the ring', at: THING });

  it('with the trial off and nobody to tell, is the list itself', () => {
    const list = [system];
    expect(sighted(list, { on: false, aim })).toBe(list);
  });

  it('with the key as the config has it the trial is off, and the walk is handed the list itself: no tick of a take and no frame of a view can differ by the trial', () => {
    // The lead's note n2890 of Dec 5, 2026, point 2 (a). src/capture/walked.ts lays the seam over `sighted(systems, { on: trialOn(config.engine), ... })`
    // and tells nobody: with the key off that is the very list of the systems, the same object, so the walk steps what it stepped before the trial.
    expect(trialOn(CONFIG.engine)).toBe(false);
    const list = [system];
    expect(sighted(list, { on: trialOn(CONFIG.engine), aim })).toBe(list);
    // And the key is what turns it: over 0 the trial is on, and the list is another one.
    expect(trialOn({ ...CONFIG.engine, reachNeedsSight01: 1 })).toBe(true);
    expect(sighted(list, { on: trialOn({ ...CONFIG.engine, reachNeedsSight01: 1 }), aim })).not.toBe(list);
  });

  it('with the trial on, refuses an act on a thing behind a solid, and the table is not asked', () => {
    const asked: string[] = [];
    const told: Sight[] = [];
    const [stepping] = sighted([system], { on: true, aim, tell: (s) => told.push(s) });
    const slot = stepping.step(null, tickOf(WALL, asked)) as { ok: boolean; why: string | null };
    expect(slot.ok).toBe(false);
    expect(slot.why).toContain('wall');
    expect(slot.why).toContain('engine.reachNeedsSight01');
    expect(asked).toEqual([]);
    expect(told).toEqual([{ tick: 7, system: 'small', verb: 'take', thing: 'ring', what: 'the ring', eyes: EYES, at: THING, met: { id: 'wall', atM: 1.75, ofM: 4 }, refused: true, held: false }]);
  });

  it('with the trial on, lets an act through on a thing in sight', () => {
    const asked: string[] = [];
    const told: Sight[] = [];
    const [stepping] = sighted([system], { on: true, aim, tell: (s) => told.push(s) });
    expect((stepping.step(null, tickOf(OPEN, asked)) as { ok: boolean }).ok).toBe(true);
    expect(asked).toEqual(['take']);
    expect(told.map((s) => [s.met, s.refused, s.held])).toEqual([[null, false, true]]);
  });

  it('with the trial off and somebody to tell, refuses nothing and tells of the solid', () => {
    const asked: string[] = [];
    const told: Sight[] = [];
    const [stepping] = sighted([system], { on: false, aim, tell: (s) => told.push(s) });
    expect((stepping.step(null, tickOf(WALL, asked)) as { ok: boolean }).ok).toBe(true);
    expect(asked).toEqual(['take']);
    expect(told.map((s) => [s.met?.id, s.refused, s.held])).toEqual([['wall', false, true]]);
  });

  it('lets an act through that has no thing, behind a solid or not', () => {
    const asked: string[] = [];
    const told: Sight[] = [];
    const [stepping] = sighted([system], { on: true, aim: () => null, tell: (s) => told.push(s) });
    expect((stepping.step(null, tickOf(WALL, asked)) as { ok: boolean }).ok).toBe(true);
    expect(asked).toEqual(['take']);
    expect(told).toEqual([]);
  });

  it('keeps the name and the other members of each system', () => {
    const [stepping] = sighted([system], { on: true, aim });
    expect(stepping.name).toBe('small');
    expect(stepping.make).toBe(system.make);
  });
});
