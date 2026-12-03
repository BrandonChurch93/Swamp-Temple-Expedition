// The things of the hands are where the table says (kit/08-BUILD-ORDER.md, Phase 2, steps 1 and 4): in the post,
// in a hand, riding, set down, out of reach and back; the hands report the acts of gripping and no other; the way
// forward stays shut until every tool is with the walker. Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { turnedBy } from '../walk/geometry.ts';
import { floorAt } from '../walk/state.ts';
import { allActs, allStates } from '../walk/table.ts';
import type { Input, ToolPlace, ToolRow } from '../walk/types.ts';
import { drawing, partOf } from './draw.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { apart, bodyOf, foundPose, gripPoint, kindOf, ridePoint, ridePose, sizeOf } from './places.ts';
import { handsWith, holding } from './shapes.ts';
import { settle } from './slot.ts';
import { Walk, sources, spied, ticksUntil } from './testing.ts';

const PLACES: readonly ToolPlace[] = ['found', 'hand', 'rides', 'down', 'lost', 'done'];
const units = Object.keys(sources.config.units);
const toolOf = (w: Walk, id: string): ToolRow => w.world.table.tools.find((t) => t.id === id) as ToolRow;
const carried = (w: Walk): ToolRow[] => w.world.table.tools.filter((t) => t.mustCarry);
/** The point a hand closes on to grip a thing where it is. */
const gripOf = (w: Walk, id: string): Vec3 => gripPoint(w.world, toolOf(w, id), w.hands.things[id].pose as Pose);
/** A point well away from every thing and every riding place, over the floor. */
const away = (w: Walk, alongM = 1): Vec3 => [w.state.walker.feet[0], w.state.walker.feet[1] + buildOf(w.world).reachM * 2, w.state.walker.feet[2] - alongM];
const dock = (w: Walk): Walk => w.to(carried(w)[0].foundIn);
/** Closes a hand on a thing where it is. */
const grip = (w: Walk, hand: HandName, id: string): Walk => w.tick({ [hand]: { at: gripOf(w, id), closed: true } });
const drawn = (w: Walk) => standInsOf(drawing.draw(w.hands, w.state.tick, w.world));


describe('where each thing of the hands is', () => {
  it('waits where the layout has it: the machete stuck in the top of the mooring post, the lantern hung at its side', () => {
    const w = new Walk();
    const n = buildOf(w.world);
    for (const tool of carried(w)) {
      const area = sources.layout.areas.find((a) => a.id === tool.foundArea);
      const post = area?.solids.find((s) => s.name.toLowerCase().includes(tool.name)) as { centre: number[]; size: number[] };
      const top = post.centre[1] + post.size[1] / 2;
      const pose = w.hands.things[tool.id].pose as Pose;
      expect(w.hands.things[tool.id].place).toBe('found');
      if (kindOf(w.world, tool.id) === 'blade') {
        // The blade points straight down, its tip hands.build.bladeInPostM inside the post, on the post's middle.
        const down = turnedBy([0, 0, -1], pose.q);
        expect(down[1]).toBeCloseTo(-1, 9);
        expect([pose.p[0], pose.p[2]]).toEqual([post.centre[0], post.centre[2]]);
        const tip = pose.p[1] - n.macheteGripM[2] / 2 - n.macheteBladeM[2];
        expect(tip).toBeCloseTo(top - n.bladeInPostM, 9);
        expect(tip).toBeLessThan(top);
        expect(pose.p[1]).toBeGreaterThan(top);
      } else {
        // The lantern hangs outside the post, its top hands.build.postHookBelowTopM below the post's top, toward the path.
        const out = Math.hypot(pose.p[0] - post.centre[0], pose.p[2] - post.centre[2]);
        expect(out).toBeCloseTo(Math.max(post.size[0], post.size[2]) / 2 + n.postHookOutM, 9);
        expect(pose.p[1] + n.lanternBodyM[1] / 2).toBeCloseTo(top - n.postHookBelowTopM, 9);
        const near = (area?.path ?? []).map((x) => x.p).sort((a, b) => Math.hypot(a[0] - post.centre[0], a[2] - post.centre[2]) - Math.hypot(b[0] - post.centre[0], b[2] - post.centre[2]))[0];
        expect(Math.hypot(near[0] - pose.p[0], near[2] - pose.p[2])).toBeLessThan(Math.hypot(near[0] - post.centre[0], near[2] - post.centre[2]));
      }
    }
  });

  it('is where the table says, at every state of the table and in every place the table can have it', () => {
    const w = new Walk();
    const made = w.hands;
    let checked = 0;
    for (const state of allStates(w.world.table)) {
      for (const tool of w.world.table.tools) {
        for (const place of PLACES) {
          const table = { ...w.table, at: state.id, tools: { ...w.table.tools, [tool.id]: place } };
          const slot = settle(w.world, made, w.state.walker, table, true);
          const thing = slot.things[tool.id];
          const body = bodyOf(w.state.walker);
          expect(thing.place).toBe(place);
          const parts = standInsOf(drawing.draw(slot, 0, w.world)).filter((s) => s.part === partOf(tool.id));
          expect(faultsOf(drawing.draw(slot, 0, w.world), units)).toEqual([]);
          if (place === 'found') expect(thing.pose).toEqual(foundPose(w.world, tool));
          if (place === 'rides') expect(thing.pose).toEqual(ridePose(w.world, tool, body));
          if (place === 'hand') {
            const hands = handsWith(slot, tool.id);
            expect(hands.length).toBe(tool.hands);
            expect(apart(gripPoint(w.world, tool, thing.pose as Pose), slot.hands[hands[0]].pose.p)).toBeLessThanOrEqual(apart(slot.hands.main.pose.p, slot.hands.other.pose.p) + buildOf(w.world).handSizeM[1]);
          } else expect(handsWith(slot, tool.id)).toEqual([]);
          if (place === 'down') {
            const p = (thing.pose as Pose).p;
            expect(p[1] - sizeOf(w.world, tool)[1] / 2).toBeCloseTo(floorAt(w.world.ground, p[0], p[2]) ?? body.feet[1], 9);
          }
          if (place === 'lost' || place === 'done') { expect(thing.pose).toBeNull(); expect(parts).toEqual([]); }
          else if (place !== 'rides' || tool.ridesAt !== null) expect(parts.length).toBeGreaterThan(0);
          checked += 1;
        }
      }
    }
    expect(checked).toBe(allStates(w.world.table).length * w.world.table.tools.length * PLACES.length);
  });

  it('is taken by a hand that closes on it at the dock, and by none that closes too far from it or before the walker is off the boat', () => {
    const w = new Walk();
    const [first, second] = carried(w);
    const n = buildOf(w.world);
    // From the boat the table has no taking: the thing stays where it waits.
    grip(w, 'main', first.id);
    expect(w.table.tools[first.id]).toBe('found');
    w.tick({ main: { closed: false } });
    dock(w);
    // A hand that closes beyond reach takes nothing.
    const at = gripOf(w, first.id);
    w.tick({ main: { at: [at[0], at[1] + n.reachM * 1.5, at[2]], closed: true } });
    expect(w.table.tools[first.id]).toBe('found');
    w.tick({ main: { closed: false } });
    grip(w, 'main', first.id);
    expect(w.table.tools[first.id]).toBe('hand');
    expect(holding(w.hands)).toEqual({ main: first.id, other: null });
    grip(w, 'other', second.id);
    expect(w.table.tools[second.id]).toBe('hand');
    expect(holding(w.hands)).toEqual({ main: first.id, other: second.id });
    // In the hand it goes where the hand goes.
    const to = away(w);
    w.tick({ main: { at: to } });
    expect((w.hands.things[first.id].pose as Pose).p).toEqual(w.hands.hands.main.pose.p);
    expect(apart(w.hands.hands.main.pose.p, to)).toBeLessThan(1e-9);
  });

  it('is put away where it rides by a hand that opens there, rides with the walker, and is drawn again by a hand that closes there', () => {
    const w = dock(new Walk());
    for (const [i, tool] of carried(w).entries()) {
      const hand = HAND_NAMES[i];
      grip(w, hand, tool.id);
      const ride = ridePoint(w.world, tool, bodyOf(w.state.walker)) as Vec3;
      w.tick({ [hand]: { at: ride } }).tick({ [hand]: { closed: false } });
      expect(w.table.tools[tool.id]).toBe('rides');
      expect(w.hands.hands[hand].holds).toBeNull();
      expect(w.hands.things[tool.id].pose).toEqual(ridePose(w.world, tool, bodyOf(w.state.walker)));
      // It rides on the body, on its own side: the machete on the main hand's side, the lantern on the other.
      expect(apart(ride, w.state.walker.feet)).toBeLessThan(sources.config.walk.eyeHeightM);
      // A hand that closes away from it draws nothing; one that closes on it holds it.
      w.tick({ [hand]: { at: away(w), closed: true } });
      expect(w.table.tools[tool.id]).toBe('rides');
      w.tick({ [hand]: { closed: false } });
      w.tick({ [hand]: { at: gripOf(w, tool.id), closed: true } });
      expect(w.table.tools[tool.id]).toBe('hand');
      expect(w.hands.hands[hand].holds).toBe(tool.id);
      w.tick({ [hand]: { at: ride } }).tick({ [hand]: { closed: false } });
    }
    const sides = carried(w).map((t) => ridePoint(w.world, t, bodyOf(w.state.walker)) as Vec3);
    expect(apart(sides[0], sides[1])).toBeGreaterThan(sources.config.walk.bodyWidthM / 2);
    expect(drawn(w).map((s) => s.part)).toEqual(expect.arrayContaining([partOf('sheath'), partOf('beltHook')]));
  });

  it('lies on the floor under the hand that let it go, stays there, and is picked up by a hand that closes on it', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    grip(w, 'main', tool.id);
    const at = away(w);
    w.tick({ main: { at } }).tick({ main: { closed: false } });
    expect(w.table.tools[tool.id]).toBe('down');
    const lies = (w.hands.things[tool.id].pose as Pose).p;
    expect([lies[0], lies[2]]).toEqual([w.hands.hands.main.pose.p[0], w.hands.hands.main.pose.p[2]]);
    expect(lies[1] - sizeOf(w.world, tool)[1] / 2).toBeCloseTo(floorAt(w.world.ground, at[0], at[2]) as number, 9);
    // The hand goes; the thing stays.
    w.tick({ main: { at: away(w, 2) } }).wait(3);
    expect((w.hands.things[tool.id].pose as Pose).p).toEqual(lies);
    w.tick({ main: { at: gripOf(w, tool.id), closed: true } });
    expect(w.table.tools[tool.id]).toBe('hand');
    expect(w.hands.hands.main.holds).toBe(tool.id);
  });

  it('is out of reach when let go over no floor, has no place and is not drawn, and is back where it rides after messages.returnSeconds', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    grip(w, 'main', tool.id);
    const feet = w.state.walker.feet;
    const off: Vec3 = [feet[0] + sources.config.walk.bodyWidthM * 20, feet[1] + 1, feet[2]];
    expect(floorAt(w.world.ground, off[0], off[2])).toBeNull();
    w.tick({ main: { at: off } }).tick({ main: { closed: false } });
    const let_ = w.state.tick;
    expect(w.table.tools[tool.id]).toBe('lost');
    expect(w.hands.things[tool.id].pose).toBeNull();
    expect(drawn(w).filter((s) => s.part === partOf(tool.id))).toEqual([]);
    const back = ticksUntil(w.world, w.world.table.numbers.returnSeconds);
    w.wait(back - 1);
    expect(w.table.tools[tool.id]).toBe('lost');
    expect(w.hands.messages.filter((m) => m.thing === tool.id && m.showing)).toEqual([]);
    w.wait(1);
    expect(w.state.tick - let_).toBe(back);
    expect(w.table.tools[tool.id]).toBe(tool.returnPlace);
    expect(w.hands.things[tool.id].pose).toEqual(ridePose(w.world, tool, bodyOf(w.state.walker)));
    expect(w.events.some((e) => e.kind === 'table' && e.event.kind === 'tool' && e.event.tool === tool.id && e.event.how === 'came back')).toBe(true);
  });

  it('is carried in both hands where the config gives it to both: one hand closed on it takes nothing', () => {
    const disc = toolOf(new Walk(), Object.entries(sources.config.hands.items).find(([, item]) => (item as { hand: string }).hand === 'both')?.[0] as string);
    const take = allActs(new Walk().world.table).find((a) => a.gives === disc.id) as { from: string; area: string };
    const unit = sources.layout.areas.find((a) => a.id === take.area)?.unit as string;
    const w = new Walk({ preset: unit });
    // The tools are put away first: the table gives the disc to two empty hands.
    for (const hand of HAND_NAMES) {
      const held = w.hands.hands[hand].holds as string;
      w.tick({ [hand]: { at: ridePoint(w.world, toolOf(w, held), bodyOf(w.state.walker)) as Vec3, closed: true } }).tick({ [hand]: { closed: false } });
      expect(w.table.tools[held]).toBe('rides');
    }
    w.to(take.from);
    const at = gripOf(w, disc.id);
    w.tick({ main: { at, closed: true } });
    expect(w.table.tools[disc.id]).toBe('found');
    w.tick({ other: { at, closed: true } });
    expect(w.table.tools[disc.id]).toBe('hand');
    expect(holding(w.hands)).toEqual({ main: disc.id, other: disc.id });
    // Either hand that opens lets it down.
    w.tick({ main: { at: away(w) }, other: { at: away(w) } }).tick({ other: { closed: false } });
    expect(w.table.tools[disc.id]).toBe('down');
    expect(holding(w.hands)).toEqual({ main: null, other: null });
  });

  it('stays in a hand it came into with no grip asked, until that hand next closes and opens', () => {
    const w = new Walk({ preset: 'escape' });
    const id = Object.keys(w.table.tools).find((t) => w.table.tools[t] === 'hand' && toolOf(w, t).returnPlace === 'hand') as string;
    const hand = handsWith(w.hands, id)[0];
    expect(w.hands.things[id].loose).toBe(true);
    w.tick({ [hand]: { at: away(w), closed: false } }).wait(2);
    expect(w.table.tools[id]).toBe('hand');
    w.tick({ [hand]: { closed: true } });
    expect(w.hands.things[id].loose).toBe(false);
    expect(w.table.tools[id]).toBe('hand');
    w.tick({ [hand]: { closed: false } });
    expect(w.table.tools[id]).not.toBe('hand');
    expect(w.hands.hands[hand].holds).toBeNull();
  });
});

describe('what the hands report to the table', () => {
  it('reports the acts of gripping, each once, the time once a tick, and no act of another folder', () => {
    const log: { tick: number; input: Input }[] = [];
    const w = dock(new Walk({ hands: spied(log) }));
    const [first, second] = carried(w);
    log.length = 0;
    const from = w.state.tick;
    grip(w, 'main', first.id);
    grip(w, 'other', second.id);
    const ride = ridePoint(w.world, first, bodyOf(w.state.walker)) as Vec3;
    w.tick({ main: { at: ride } }).tick({ main: { closed: false } });
    w.tick({ main: { at: gripOf(w, first.id), closed: true } });
    w.tick({ other: { at: away(w) } }).tick({ other: { closed: false } }).wait(2);
    w.tick({ other: { at: gripOf(w, second.id), closed: true } });
    const feet = w.state.walker.feet;
    w.tick({ other: { at: [feet[0] + sources.config.walk.bodyWidthM * 20, feet[1] + 1, feet[2]] } }).tick({ other: { closed: false } });
    const ticks = w.state.tick - from;
    const said = log.filter((l) => l.input.verb !== 'wait').map((l) => `${l.input.verb} ${l.input.thing}`);
    expect(said).toEqual([`take ${first.id}`, `take ${second.id}`, `stow ${first.id}`, `hold ${first.id}`, `set down ${second.id}`, `pick up ${second.id}`, `lose ${second.id}`]);
    const waits = log.filter((l) => l.input.verb === 'wait');
    expect(waits.map((l) => l.tick)).toEqual(Array.from({ length: ticks }, (_, i) => from + 1 + i));
    for (const wait of waits) expect(wait.input.seconds).toBe(w.world.tickSeconds);
    // Every act it reports is a taking the table has for a thing of the hands, or an input of the hands.
    const takes = allActs(w.world.table).filter((a) => a.gives !== undefined).map((a) => a.verb);
    const own = new Set([...takes, ...w.world.table.handRows.map((r) => r.verb), 'wait']);
    for (const l of log) expect(own.has(l.input.verb)).toBe(true);
    for (const l of log) if (l.input.verb !== 'wait') expect(w.world.table.tools.some((t) => t.id === l.input.thing)).toBe(true);
  });

  it('keeps the way forward shut until every tool is with the walker, in a hand or where it rides', () => {
    const table = new Walk().world.table;
    const way = allActs(table).find((a) => a.wayForward === true) as { from: string; verb: string; thing?: string; needs: { withWalker: string[]; inHand?: string[] } };
    const cut: Input = { verb: way.verb, thing: way.thing };
    const tools = way.needs.withWalker;
    expect(tools.sort()).toEqual(table.tools.filter((t) => t.mustCarry).map((t) => t.id).sort());
    const tried = (w: Walk) => { w.to(way.from).scene(cut); return w.told.said[w.told.said.length - 1]; };
    const shut = (w: Walk) => { const said = tried(w); return said.events.filter((e) => e.kind === 'shut').flatMap((e) => (e.kind === 'shut' ? e.missing : [])); };

    // Nothing taken: shut for both.
    expect(shut(dock(new Walk())).sort()).toEqual([...tools].sort());
    // One taken, each in turn: shut for the other.
    for (const [i, id] of tools.entries()) {
      const w = grip(dock(new Walk()), HAND_NAMES[i], id);
      expect(shut(w)).toEqual(tools.filter((t) => t !== id));
    }
    // Both taken, one set down on the way: shut for it.
    for (const [i, id] of tools.entries()) {
      const w = dock(new Walk());
      tools.forEach((t, k) => grip(w, HAND_NAMES[k], t));
      w.tick({ [HAND_NAMES[i]]: { at: away(w) } }).tick({ [HAND_NAMES[i]]: { closed: false } });
      expect(w.table.tools[id]).toBe('down');
      expect(shut(w)).toEqual([id]);
    }
    // Both with the walker, the one the act wants in a hand, the other where it rides: the way opens.
    const w = dock(new Walk());
    tools.forEach((t, k) => grip(w, HAND_NAMES[k], t));
    const rides = tools.find((t) => !(way.needs.inHand ?? []).includes(t)) as string;
    const hand = handsWith(w.hands, rides)[0];
    w.tick({ [hand]: { at: ridePoint(w.world, toolOf(w, rides), bodyOf(w.state.walker)) as Vec3 } }).tick({ [hand]: { closed: false } });
    expect(w.table.tools[rides]).toBe('rides');
    const said = tried(w);
    expect(said.ok).toBe(true);
    expect(w.table.at).not.toBe(way.from);
  });
});
