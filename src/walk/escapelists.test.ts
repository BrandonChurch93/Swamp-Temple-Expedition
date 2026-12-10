// The escape lists (./escapelists.ts; kit/08-BUILD-ORDER.md, Phase 4, step 2; kit/05-ARCHITECTURE.md, the
// escape's test): in each room of the escape a walker who stops, one who turns back and one who keeps moving at
// a quarter of his speed; one list for each doorway between two rooms; at the round door one list for each
// place 0.1 m apart across the corridor's width. Held here: the lists are made from the world and are the same
// made twice; what is held of each played list on the site; and that a broken copy of a list, or of the run,
// fails.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { CAUGHT, ESCAPE_TEST, ESCAPE_UNIT, escapeLists, escapeRunVerdictOf, escapeVerdictOf, escapeWayOf, placesOf, type EscapeList, type EscapeVerdict, type EscapeWay } from './escapelists.ts';
import { playList, type Played } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
// The site itself: the escape lists are played on no stand-in.
const world = makeWorld(sources, gatherSystems());
const causes = cfg.danger.causes.map((c: { unit: string }, i: number) => (c.unit === ESCAPE_UNIT ? i : -1)).filter((i: number) => i >= 0);

describe('the escape lists', () => {
  let way: EscapeWay;
  let lists: EscapeList[] = [];
  let plays: Played[] = [];
  let held: EscapeVerdict[] = [];
  const of = (name: string): number => lists.findIndex((l) => l.name === name);
  beforeAll(() => {
    way = escapeWayOf(world);
    lists = escapeLists(world);
    plays = lists.map((l) => playList(world, l.list));
    held = lists.map((l, i) => escapeVerdictOf(world, l, plays[i]));
  }, SLOW_TEST_MS);

  it('the test\'s numbers are the kit\'s: a quarter of his speed, and places 0.1 m apart', () => {
    expect(ESCAPE_TEST).toEqual({ quarter: 0.25, apartM: 0.1 });
    expect(CAUGHT).toEqual(['stops', 'turns back', 'doorway']);
  });

  it('the rooms are the causes of the escape in danger.causes, in their order along the way out, each at its set-back\'s point', () => {
    expect(way.rooms.map((r) => r.cause)).toEqual(causes);
    expect(way.rooms.length).toBeGreaterThan(1);
    way.rooms.forEach((r, i) => {
      expect(r.row.cause).toBe(r.cause);
      expect(r.preset).toBe(`setback.${r.row.to}`);
      if (i > 0) expect(r.atM).toBeGreaterThan(way.rooms[i - 1].atM);
    });
    expect(way.rooms[0].atM).toBe(0);
    // The way out goes on past the last room's point to the end of the walls, the gap and outside.
    expect(way.endM).toBeGreaterThan(way.rooms.at(-1)!.atM);
    expect(way.gapAtM).toBeGreaterThan(way.endM);
    expect(way.outM).toBeGreaterThan(way.gapAtM);
  });

  it('the round door is measured from the world: the walls\' end, the last gap in the door, and the places a body\'s middle may stand at', () => {
    const door = way.door;
    // The gap is at least as wide as the walker's body.
    expect(door.gapM).toBeGreaterThanOrEqual(cfg.walk.bodyWidthM);
    expect(Math.abs(door.gapX - door.middleX)).toBeLessThanOrEqual(door.halfM + cfg.walk.bodyWidthM);
    const places = placesOf(way);
    expect(places.length % 2).toBe(1);
    expect(places[(places.length - 1) / 2]).toBe(0);
    places.forEach((p, k) => {
      if (k > 0) expect(p - places[k - 1]).toBeCloseTo(ESCAPE_TEST.apartM, 9);
      expect(Math.abs(p)).toBeLessThanOrEqual(door.halfM + 1e-9);
    });
    // One place more on either side would stand outside what a body's middle may reach.
    expect(Math.abs(places[0]) + ESCAPE_TEST.apartM).toBeGreaterThan(door.halfM);
  });

  it('there are three for each room, one for each doorway and one for each place, each under its own name', () => {
    const places = placesOf(way);
    expect(lists).toHaveLength(3 * way.rooms.length + (way.rooms.length - 1) + places.length);
    expect(new Set(lists.map((l) => l.name)).size).toBe(lists.length);
    for (const room of way.rooms) for (const walker of ['stops', 'turns back', 'keeps moving'] as const) {
      const found = lists.filter((l) => l.walker === walker && l.room === room.cause);
      expect(found, `room ${room.cause}, ${walker}`).toHaveLength(1);
      expect(found[0].list.preset).toBe(room.preset);
    }
    way.rooms.slice(1).forEach((beyond, i) => {
      const found = lists.filter((l) => l.walker === 'doorway' && l.room === beyond.cause);
      expect(found, `the doorway into room ${beyond.cause}`).toHaveLength(1);
      // He starts in the room behind the doorway.
      expect(found[0].list.preset).toBe(way.rooms[i].preset);
    });
    const round = lists.filter((l) => l.walker === 'round door');
    expect(round.map((l) => l.place)).toEqual(places.map((_, k) => k));
    expect(round.map((l) => l.offsetM)).toEqual(places);
    for (const l of round) {
      expect(l.room).toBeUndefined();
      expect(l.list.preset).toBe(way.rooms.at(-1)!.preset);
      // He comes to his place at the end of the walls and, from there, heads for the middle of the last gap.
      const at = l.list.steps.findIndex((s) => s.do === 'walk to' && s.p[0] === way.door.middleX + l.offsetM! && s.p[1] === way.door.endZ);
      expect(at, l.name).toBeGreaterThanOrEqual(0);
      const next = l.list.steps[at + 1];
      expect(next, l.name).toMatchObject({ do: 'walk to' });
      if (next.do === 'walk to') {
        expect(next.p[0], l.name).toBeCloseTo(way.door.gapX, 9);
        expect(next.p[1], l.name).toBeCloseTo((way.door.nearZ + way.door.farZ) / 2, 9);
        expect(next.share, l.name).toBeUndefined();
      }
    }
    // A walker who keeps moving has the quarter on every step and never waits; no other list of a room has a share.
    for (const l of lists.filter((x) => x.walker === 'keeps moving')) {
      expect(l.share).toBe(ESCAPE_TEST.quarter);
      expect(l.list.steps.every((s) => s.do === 'walk to' && s.share === ESCAPE_TEST.quarter), l.name).toBe(true);
    }
    for (const l of lists.filter((x) => x.walker === 'stops' || x.walker === 'turns back')) expect(l.list.steps.every((s) => s.do !== 'walk to' || s.share === undefined), l.name).toBe(true);
  });

  it('made twice, the lists are the same', () => {
    expect(escapeLists(world)).toEqual(lists);
  });

  it('a walker who stops, one who turns back and one in a doorway are each caught once, by the room\'s own cause, at the list\'s last tick, on the room\'s point', () => {
    lists.forEach((l, i) => {
      if (!CAUGHT.includes(l.walker)) return;
      const [p, h] = [plays[i], held[i]];
      expect(h.why, l.name).toBe('');
      expect(h.verdict, l.name).toBe('PASS');
      const backs = p.events.filter((e) => e.kind === 'setBack');
      expect(backs, l.name).toHaveLength(1);
      const room = way.rooms.find((r) => r.cause === l.room)!;
      expect(backs[0], l.name).toMatchObject({ cause: room.cause, point: room.row.point, tick: p.state.tick });
      expect(p.state.walker.feet, l.name).toEqual(room.row.point);
      expect(p.state.walker.table.at, l.name).toBe(room.row.to);
      expect(h, l.name).toMatchObject({ walker: l.walker, room: room.cause, setBacks: 1, caughtAtTick: p.state.tick, caughtInStep: l.list.steps.length, endedIn: room.row.to, endedAtTick: p.state.tick });
      expect(p.steps.at(-1)!.end, l.name).toBe('set back');
      // He was standing when it came: the step it came in is his wait.
      expect(l.list.steps.at(-1)!.do, l.name).toBe('wait');
      expect(h.standingTicks, l.name).toBeGreaterThan(0);
      // A walker who turns back, and one in a doorway, had turned before.
      if (l.turnStep !== undefined) expect(h.caughtInStep!, l.name).toBeGreaterThan(l.turnStep);
      // In a doorway he had come into the room beyond before he turned back.
      if (l.walker === 'doorway') expect(p.stood.some((s) => s.at === room.row.to && s.tick < backs[0].tick), l.name).toBe(true);
    });
  });

  it('a walker who keeps moving at the quarter is never caught: every step done, his feet moving in every tick, into the room beyond or out through the last gap', () => {
    way.rooms.forEach((room, i) => {
      const at = of(`escape-${room.cause}-keeps-moving`);
      const [l, p, h] = [lists[at], plays[at], held[at]];
      expect(h.why, l.name).toBe('');
      expect(h.verdict, l.name).toBe('PASS');
      expect(p.events.filter((e) => e.kind === 'setBack' || e.kind === 'refused'), l.name).toEqual([]);
      expect(p.steps.every((s) => s.end === 'done'), l.name).toBe(true);
      expect(h, l.name).toMatchObject({ walker: 'keeps moving', room: room.cause, share: ESCAPE_TEST.quarter, setBacks: 0, caughtAtTick: null, caughtInStep: null, standingTicks: 0 });
      expect(h.slowestTickM, l.name).toBeGreaterThan(0);
      const next = way.rooms[i + 1];
      expect(h.endedIn, l.name).toBe(next ? next.row.to : way.door.through);
    });
  });

  it('from every place at the end of the corridor\'s walls he gets through the last gap of the round door, and none comes to a stop', () => {
    const round = lists.map((l, i) => ({ l, p: plays[i], h: held[i] })).filter((x) => x.l.walker === 'round door');
    expect(round).toHaveLength(placesOf(way).length);
    for (const { l, p, h } of round) {
      expect(h.why, l.name).toBe('');
      expect(h.verdict, l.name).toBe('PASS');
      expect(p.events.filter((e) => e.kind === 'setBack' || e.kind === 'refused'), l.name).toEqual([]);
      expect(p.steps.map((s) => s.end), l.name).toEqual(p.steps.map(() => 'done'));
      expect(h, l.name).toMatchObject({ walker: 'round door', place: l.place, offsetM: l.offsetM, setBacks: 0, standingTicks: 0, endedIn: way.door.through });
      expect(h.slowestTickM, l.name).toBeGreaterThan(0);
      // He ends outside the door.
      expect((p.state.walker.feet[2] - way.door.farZ) * way.door.out, l.name).toBeGreaterThan(0);
    }
  });

  it('the lists together hold: every room its three walkers, every doorway its list, every place its list', () => {
    const all = escapeRunVerdictOf(way, held);
    expect(all.why).toBe('');
    expect(all).toMatchObject({ rooms: way.rooms.length, doorways: way.rooms.length - 1, places: placesOf(way).length, apartM: ESCAPE_TEST.apartM, verdict: 'PASS' });
  });

  it('a broken copy of a list fails: a standing walker never caught, a tick long or held to another room; a moving walker caught, stopped, standing or a step short', () => {
    const room = way.rooms[0];
    const stops = of(`escape-${room.cause}-stops`);
    const turns = of(`escape-${room.cause}-turns-back`);
    const moves = of(`escape-${room.cause}-keeps-moving`);
    const back = plays[stops].events.find((e) => e.kind === 'setBack')!;
    // A walker who stops and is never caught: the same play with its set-back taken out, and the list cut before the water comes.
    expect(escapeVerdictOf(world, lists[stops], { ...plays[stops], events: plays[stops].events.filter((e) => e.kind !== 'setBack') })).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/he was never caught/) });
    const early = { ...lists[stops].list, steps: [...lists[stops].list.steps.slice(0, -1), { do: 'wait' as const, seconds: 1 }] };
    expect(escapeVerdictOf(world, { ...lists[stops], list: early }, playList(world, early))).toMatchObject({ setBacks: 0, verdict: 'FAIL', why: expect.stringMatching(/he was never caught/) });
    // A tick long: the set-back is no longer the list's last tick.
    const long = { ...lists[stops].list, steps: [...lists[stops].list.steps, { do: 'wait' as const, seconds: 1 / hz }] };
    expect(escapeVerdictOf(world, { ...lists[stops], list: long }, playList(world, long))).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/the list ended at tick/) });
    // Held to another room, and to another state to end in, the same played list fails.
    expect(escapeVerdictOf(world, { ...lists[stops], room: way.rooms[1].cause }, plays[stops])).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/a set-back of cause/) });
    expect(escapeVerdictOf(world, { ...lists[stops], shouldEndIn: way.rooms[1].row.to }, plays[stops])).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/not in/) });
    // A walker who turns back, held as if he had not yet turned when it came.
    expect(escapeVerdictOf(world, { ...lists[turns], turnStep: lists[turns].list.steps.length }, plays[turns])).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/before he turned back/) });
    // A moving walker who is caught: the same play with a set-back put in.
    expect(escapeVerdictOf(world, lists[moves], { ...plays[moves], events: [...plays[moves].events, back] })).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/a moving walker was caught/) });
    // A moving walker who stands a tick on his way.
    const stands = { ...lists[moves].list, steps: [lists[moves].list.steps[0], { do: 'wait' as const, seconds: 1 / hz }, ...lists[moves].list.steps.slice(1)] };
    expect(escapeVerdictOf(world, { ...lists[moves], list: stands }, playList(world, stands))).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/his feet stood for/) });
    // A step short at the round door: he never comes through the gap.
    const place = lists.find((l) => l.walker === 'round door')!;
    const short = { ...place.list, steps: place.list.steps.slice(0, -2) };
    expect(escapeVerdictOf(world, { ...place, list: short }, playList(world, short))).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/he never stood in/) });
    // Sent at the door beside the gap he is stopped.
    const beside: [number, number] = [2 * way.door.middleX - way.door.gapX, (way.door.nearZ + way.door.farZ) / 2];
    const wrong = { ...place.list, steps: [...place.list.steps.slice(0, -2), { do: 'walk to' as const, p: beside }, { do: 'walk to' as const, p: [beside[0], way.door.farZ + way.door.out * 2 * cfg.walk.bodyWidthM] as [number, number] }] };
    const stopped = escapeVerdictOf(world, { ...place, list: wrong }, playList(world, wrong));
    expect(stopped).toMatchObject({ verdict: 'FAIL' });
    expect(stopped.why).toMatch(/ended stopped|he never stood in/);
  });

  it('a broken copy of the run fails: a room short of a walker, a doorway or a place without its list, a list that did not hold', () => {
    const without = (drop: (v: EscapeVerdict) => boolean): EscapeVerdict[] => held.filter((v) => !drop(v));
    const last = way.rooms.at(-1)!.cause;
    expect(escapeRunVerdictOf(way, without((v) => v.walker === 'turns back' && v.room === last))).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(new RegExp(`room ${last} has no list of a walker who turns back`)) });
    expect(escapeRunVerdictOf(way, without((v) => v.walker === 'doorway' && v.room === last))).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(new RegExp(`the doorway into room ${last} has no list`)) });
    expect(escapeRunVerdictOf(way, without((v) => v.walker === 'round door' && v.place === 3))).toMatchObject({ verdict: 'FAIL', why: 'place 3 at the round door has no list' });
    // A doorway's list does not stand for a room's walker, and a room's list does not stand for a doorway.
    expect(escapeRunVerdictOf(way, without((v) => v.walker === 'stops')).why).toMatch(/has no list of a walker who stops/);
    const failed = held.map((v, i) => (i === 0 ? { ...v, verdict: 'FAIL' as const, why: 'made up' } : v));
    expect(escapeRunVerdictOf(way, failed)).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/1 lists did not hold: .*made up/) });
    expect(escapeRunVerdictOf(way, [])).toMatchObject({ verdict: 'FAIL' });
  });
});
