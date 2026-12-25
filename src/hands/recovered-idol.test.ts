// Hand transactions on the test world's plain floor. The scene requests are stand-ins,
// not claims about falling water, the boat's motion or the reach of a physical player.
import { describe, expect, it } from 'vitest';
import type { System, Vec3 } from '../walk/contract.ts';
import { messagesShowing, restoreAtPoint, withinReach } from '../walk/step.ts';
import type { HandName } from './numbers.ts';
import { gripPoint } from './places.ts';
import { handsHolding } from './slot.ts';
import { systems } from './systems.ts';
import { ticksUntil, Walk, wayTo } from './testing.ts';

type Belt = 'machete' | 'lantern';
const opposite = (h: HandName): HandName => h === 'main' ? 'other' : 'main';
const atBelt = (h: HandName): Belt => h === 'main' ? 'machete' : 'lantern';
const look = { verb: 'look back' };

function grip(w: Walk, hand: HandName, closed: boolean, at?: Vec3) {
  w.tick({ [hand]: { closed, ...(at ? { at } : {}) } });
}

function handle(w: Walk, id: Belt) {
  const tool = w.world.table.tools.find(t => t.id === id)!;
  return gripPoint(w.world, tool, w.hands.things[id].pose!);
}

function draw(w: Walk, hand: HandName, id: Belt) {
  expect(w.hands.hands[hand].closed).toBe(false);
  expect(w.table.tools[id]).toBe('rides');
  grip(w, hand, true, handle(w, id));
  expect(handsHolding(w.hands, id)).toEqual([hand]);
  expect(w.table.tools[id]).toBe('hand');
  expect(w.hands.things[id].loose).toBe(false);
}

function returns(w: Walk) {
  return w.events.filter(e => e.kind === 'table' && e.event.kind === 'tool' &&
    e.event.tool === 'idol' && e.event.how === 'came back');
}

function putsAway(w: Walk, start: number) {
  return w.events.slice(start).flatMap(e => e.kind === 'table' && e.event.kind === 'tool' &&
    e.event.how === 'stowed' ? [e.event.tool] : []);
}

function noReminder(w: Walk) {
  expect(messagesShowing(w.world.table, w.table)).not.toContain('idol.dropped');
  expect(w.hands.messages.filter(m => m.thing === 'idol' && (m.showing || m.goesInTicks !== null))).toEqual([]);
  expect(w.hands.far.idol).toBeUndefined();
}

function lost(w: Walk, last: HandName) {
  expect(w.table.tools.idol).toBe('lost');
  expect(w.table.lies.idol).toBeUndefined();
  expect(w.hands.things.idol).toMatchObject({ place: 'lost', lastHand: last, pose: null, loose: false });
  expect(handsHolding(w.hands, 'idol')).toEqual([]);
  noReminder(w);
}

function single(w: Walk, hand: HandName, loose: boolean) {
  expect(w.table.tools.idol).toBe('hand');
  expect(w.table.seconds.idol).toBe(0);
  expect(w.table.lies.idol).toBeUndefined();
  expect(handsHolding(w.hands, 'idol')).toEqual([hand]);
  expect(w.hands.things.idol.place).toBe('hand');
  expect(w.hands.things.idol.pose?.p).toEqual(w.hands.hands[hand].pose.p);
  expect(w.hands.things.idol.loose).toBe(loose);
  for (const id of ['machete', 'lantern'] as const) {
    expect(w.hands.things[id].place).toBe(w.table.tools[id]);
    expect(handsHolding(w.hands, id)).toEqual(w.table.tools[id] === 'hand' ? [opposite(hand)] : []);
  }
  noReminder(w);
}

// Take by closing the chosen hand, not by assigning a saved lastHand. The stand-in
// can put a palm at an exact world point; this is not a measurement of travel.
function altar(prior: HandName) {
  let ask = false;
  const point: System = {
    name: 'test return',
    make: () => null,
    step(slot, tick) {
      if (ask) {
        ask = false;
        expect(tick.setBack('test return')).toBe(true);
      }
      return slot;
    },
  };
  const w = new Walk({ preset: 'heart', hands: [point, ...systems] });
  w.to('heart.freed').scene({ verb: 'stow', thing: 'machete' });
  expect(w.told.said.every(s => s.ok)).toBe(true);
  expect(w.table.tools).toMatchObject({ machete: 'rides', lantern: 'rides', disc: 'done', idol: 'found' });
  grip(w, prior, true, w.hands.things.idol.pose!.p);
  expect(w.table.at).toBe('escape.altar');
  single(w, prior, false);
  const setBack = (room: boolean) => {
    if (room) w.told.acts.push({ verb: 'run' });
    ask = true;
  };
  return { w, setBack };
}

function missing(prior: HandName) {
  const visit = altar(prior);
  const { w } = visit;
  grip(w, prior, false);
  lost(w, prior);
  expect(w.table.seconds.idol).toBe(0);
  const n = ticksUntil(w.world, w.world.table.numbers.returnSeconds);
  const due = w.state.tick + n;
  function lastTickBeforeReturn() {
    const left = due - w.state.tick - 1;
    expect(left).toBeGreaterThanOrEqual(0);
    w.wait(left);
    lost(w, prior);
    expect(w.table.seconds.idol).toBeLessThan(w.world.table.numbers.returnSeconds);
    expect(w.table.seconds.idol + w.world.tickSeconds).toBeGreaterThanOrEqual(w.world.table.numbers.returnSeconds);
    expect(returns(w)).toHaveLength(0);
  }
  return { ...visit, lastTickBeforeReturn };
}

for (const prior of ['main', 'other'] as const) {
  describe('Idol released by ' + prior, () => {
    const spare = opposite(prior);
    for (const occupied of ['neither', 'previous', 'opposite', 'both', 'both crossed'] as const) {
      it('returns once with ' + occupied + ' occupied, then waits for a new close and open', () => {
        const { w, lastTickBeforeReturn } = missing(prior);
        const both = occupied === 'both' || occupied === 'both crossed';
        const a = atBelt(occupied === 'both crossed' ? spare : prior);
        const b = atBelt(occupied === 'both crossed' ? prior : spare);
        if (both || occupied === 'previous') draw(w, prior, a);
        if (both || occupied === 'opposite') draw(w, spare, b);
        lastTickBeforeReturn();
        const first = w.events.length;
        const gets = occupied === 'previous' ? spare : prior;
        w.tick();
        single(w, gets, true);
        expect(returns(w)).toHaveLength(1);
        expect(putsAway(w, first)).toEqual(both ? [a] : []);
        expect(w.table.tools[a]).toBe(occupied === 'previous' ? 'hand' : 'rides');
        expect(w.table.tools[b]).toBe(both || occupied === 'opposite' ? 'hand' : 'rides');
        // An already squeezed hand may have just put away a tool. Merely opening
        // it is not the fresh close and open required to release the returned idol.
        grip(w, gets, false);
        w.tick();
        single(w, gets, true);
        grip(w, gets, true);
        single(w, gets, false);
        grip(w, gets, false);
        lost(w, gets);
        expect(returns(w)).toHaveLength(1);
        expect(w.table.seconds.idol).toBe(0);
      });
    }

    it('counts a fresh close on the exact return tick, not a draw from the belt under that palm', () => {
      const { w, lastTickBeforeReturn } = missing(prior);
      lastTickBeforeReturn();
      const id = atBelt(prior);
      grip(w, prior, true, handle(w, id));
      single(w, prior, false);
      expect(w.table.tools[id]).toBe('rides');
      expect(returns(w)).toHaveLength(1);
      grip(w, prior, false);
      lost(w, prior);
    });

    for (const where of ['on the point', 'inside the room'] as const) {
      it('restores an idol released on the set-back tick itself ' + where, () => {
        const { w, setBack } = altar(prior);
        const first = w.events.length;
        setBack(where === 'inside the room');
        grip(w, prior, false);
        expect(w.table.at).toBe('escape.altar');
        const events = w.events.slice(first);
        expect(events.flatMap(e => e.kind === 'table' && e.event.kind === 'tool' &&
          e.event.tool === 'idol' ? [e.event.how] : [])).toEqual(['lost', 'came back']);
        expect(events.filter(e => e.kind === 'setBack')).toHaveLength(1);
        expect(events.filter(e => e.kind === 'refused')).toEqual([]);
        expect(putsAway(w, first)).toEqual([]);
        single(w, prior, true);
        w.tick();
        single(w, prior, true);
        expect(returns(w)).toHaveLength(1);
      });

      it('uses the hand just filled on a set-back ' + where, () => {
        const { w, setBack } = missing(prior);
        draw(w, spare, atBelt(spare));
        const first = w.events.length;
        setBack(where === 'inside the room');
        grip(w, prior, true, handle(w, atBelt(prior)));
        expect(w.table.at).toBe('escape.altar');
        expect(w.events.slice(first).filter(e => e.kind === 'setBack' && e.by === 'test return')).toHaveLength(1);
        expect(w.events.slice(first).filter(e => e.kind === 'refused')).toEqual([]);
        expect(putsAway(w, first)).toEqual([atBelt(prior)]);
        single(w, prior, true);
        expect(w.table.tools[atBelt(spare)]).toBe('hand');
        expect(returns(w)).toHaveLength(1);
        grip(w, prior, false);
        single(w, prior, true);
      });

      it('does not duplicate a timed return during a set-back ' + where, () => {
        const { w, setBack, lastTickBeforeReturn } = missing(prior);
        draw(w, prior, atBelt(spare));
        lastTickBeforeReturn();
        const first = w.events.length;
        setBack(where === 'inside the room');
        w.tick();
        expect(w.table.at).toBe('escape.altar');
        expect(w.events.slice(first).filter(e => e.kind === 'setBack')).toHaveLength(1);
        expect(putsAway(w, first)).toEqual([]);
        single(w, spare, true);
        expect(returns(w)).toHaveLength(1);
        expect(w.table.tools[atBelt(spare)]).toBe('hand');
      });
    }

    it('remembers a second loss from a different hand after the first return', () => {
      const { w, lastTickBeforeReturn } = missing(prior);
      draw(w, prior, atBelt(prior));
      lastTickBeforeReturn();
      w.tick();
      single(w, spare, true);
      // Stow the first tool at its holder, returning to two unoccupied palms after release.
      grip(w, prior, false, w.hands.rides[atBelt(prior)]);
      expect(w.table.tools[atBelt(prior)]).toBe('rides');
      grip(w, spare, true);
      grip(w, spare, false);
      lost(w, spare);
      w.wait(ticksUntil(w.world, w.world.table.numbers.returnSeconds) - 1);
      lost(w, spare);
      expect(returns(w)).toHaveLength(1);
      w.tick();
      single(w, spare, true);
      expect(returns(w)).toHaveLength(2);
    });
  });
}

// The scenes report the legal route in one transaction before the hands wait.
// This avoids a simulated position on a room threshold choosing a different row.
function outside() {
  const w = new Walk({ preset: 'escape' });
  expect(w.table.at).toBe('escape.altar');
  single(w, 'main', true);
  w.scene(...wayTo(w.world, w.table.at, 'escape.forecourt'));
  expect(w.told.said.every(r => r.ok)).toBe(true);
  expect(w.table.at).toBe('escape.forecourt');
  grip(w, 'main', true);
  grip(w, 'main', false, w.state.walker.feet);
  expect(w.table.lies.idol).toBe('escape.forecourt');
  expect(w.table.seconds.idol).toBe(0);
  const due = ticksUntil(w.world, w.world.table.numbers.dropSeconds);
  w.wait(due - 1);
  noReminder(w);
  w.scene({ verb: 'run' });
  expect(w.table.at).toBe('escape.flight');
  expect(withinReach(w.world.table, w.table, 'idol')).toBe(true);
  expect(w.hands.messages.find(m => m.id === 'idol.dropped')).toMatchObject({
    showing: true, text: 'Pick up the idol.', shownTicks: 0,
  });
  return w;
}

it('lets the other hand recover a reachable idol, then board and finish with no automatic return', () => {
  const w = outside();
  grip(w, 'other', true, w.hands.things.idol.pose!.p);
  expect(handsHolding(w.hands, 'idol')).toEqual(['other']);
  expect(w.hands.messages.filter(m => m.thing === 'idol' && m.showing)).toEqual([]);
  w.scene({ verb: 'board', thing: 'boat' }, look);
  expect(w.table.at).toBe('escape.away');
  expect(w.told.said.every(r => r.ok)).toBe(true);
  expect(returns(w)).toHaveLength(0);
});

it('allows boarding without the idol, clears the reminder and refuses the last look until the idol is back', () => {
  const w = outside();
  w.scene({ verb: 'board', thing: 'boat' });
  expect(w.table.at).toBe('escape.boat');
  lost(w, 'main');
  const n = ticksUntil(w.world, w.world.table.numbers.returnSeconds);
  expect(w.table.seconds.idol).toBe(w.world.tickSeconds);
  w.wait(n - 2);
  lost(w, 'main');
  // The stand-in asks just before the wait of the due tick.
  w.scene(look);
  expect(w.told.said.at(-1)).toMatchObject({ ok: false, why: 'not in a hand: idol' });
  expect(w.table.at).toBe('escape.boat');
  single(w, 'main', true);
  expect(returns(w)).toHaveLength(1);
  w.scene(look);
  expect(w.told.said.at(-1)?.ok).toBe(true);
  expect(w.table.at).toBe('escape.away');
  single(w, 'main', true);
  expect(returns(w)).toHaveLength(1);
});

it('can lose the idol aboard and finish after it returns to the other, still-open hand', () => {
  const { w } = altar('other');
  w.scene(...wayTo(w.world, w.table.at, 'escape.boat'));
  expect(w.table.at).toBe('escape.boat');
  grip(w, 'other', false);
  lost(w, 'other');
  draw(w, 'other', 'machete');
  w.wait(ticksUntil(w.world, w.world.table.numbers.returnSeconds) - 1);
  single(w, 'main', true);
  expect(w.hands.hands.main.closed).toBe(false);
  w.scene(look);
  expect(w.table.at).toBe('escape.away');
  expect(returns(w)).toHaveLength(1);
});

// An optional stone occupies a physical hand but has no table row in tools. Move an
// open test palm to the exact centre of a configured stone and back. This tests the
// ordinary grip, not whether the real stair can be reached from the altar.
function stoneAt(w: Walk, unit = 'flooded') {
  const matches = w.hands.stones?.stones.filter(s => s.unit === unit);
  expect(matches).toHaveLength(1);
  return matches![0];
}

function takeStone(w: Walk, h: HandName, unit = 'flooded') {
  const here = w.hands.hands[h].pose.p;
  const s = stoneAt(w, unit);
  expect(s.is).toBe('lies');
  expect(w.hands.hands[h]).toMatchObject({ closed: false, holds: null });
  grip(w, h, true, s.at!);
  expect(stoneAt(w, unit)).toMatchObject({ id: s.id, hand: h, is: 'held' });
  grip(w, h, true, here);
  expect(w.hands.hands[h].holds).toBeNull();
  expect(stoneAt(w, unit)).toMatchObject({ id: s.id, hand: h, is: 'held' });
}

function noOverlap(w: Walk) {
  for (const h of ['main', 'other'] as const) {
    const held = w.hands.stones!.stones.filter(s => s.is === 'held' && s.hand === h);
    expect(held.length + Number(w.hands.hands[h].holds !== null)).toBeLessThanOrEqual(1);
  }
  expect(w.hands.messages.some(m => m.thing === 'stone')).toBe(false);
  expect(returns(w)).toHaveLength(1);
}

for (const prior of ['main', 'other'] as const) {
  const spare = opposite(prior);
  describe('Optional stones during recovery from ' + prior, () => {
    for (const when of ['at timeout', 'at the point', 'in the room', 'timeout at the point', 'timeout in the room'] as const) {
      for (const setup of ['stone and empty', 'blade and stone', 'lamp and stone', 'stone and lamp', 'two stones', 'empty and stone'] as const) {
        it(setup + ': ' + when, () => {
          const { w, setBack, lastTickBeforeReturn } = missing(prior);
          const primaryStone = setup.startsWith('stone') || setup === 'two stones';
          const secondaryStone = setup.endsWith('and stone') || setup === 'two stones';
          const belt = setup === 'blade and stone' ? 'machete' : setup === 'lamp and stone' ? 'lantern' : null;
          if (primaryStone) takeStone(w, prior);
          if (belt) draw(w, prior, belt);
          if (secondaryStone) takeStone(w, spare, primaryStone ? 'boardwalk' : 'flooded');
          if (setup === 'stone and lamp') draw(w, spare, 'lantern');
          if (when.includes('timeout')) lastTickBeforeReturn();
          else lost(w, prior);
          const first = w.events.length;
          if (when !== 'at timeout') setBack(when.endsWith('room'));
          w.tick();
          const now = w.events.slice(first);
          expect(now.filter(e => e.kind === 'refused')).toEqual([]);
          expect(now.filter(e => e.kind === 'setBack')).toHaveLength(when === 'at timeout' ? 0 : 1);
          expect(w.table.at).toBe('escape.altar');
          single(w, setup === 'stone and empty' ? spare : prior, true);
          noOverlap(w);
          expect(putsAway(w, first)).toEqual(belt ? [belt] : []);
          expect(w.table.tools.machete).toBe('rides');
          expect(w.table.tools.lantern).toBe(setup === 'stone and lamp' ? 'hand' : 'rides');
          // The previous hand yields a stone only when no hand is free and
          // the previous hand itself held that stone. The drop is not a throw.
          if (setup === 'stone and empty') {
            expect(stoneAt(w)).toMatchObject({ is: 'held', hand: prior });
          } else if (primaryStone) {
            expect(stoneAt(w)).toMatchObject({ is: 'flies', speed: [0, 0, 0], flownTicks: 0 });
            expect(stoneAt(w).hand).toBeUndefined();
          }
          if (secondaryStone) {
            const kept = stoneAt(w, primaryStone ? 'boardwalk' : 'flooded');
            expect(kept).toMatchObject({ is: 'held', hand: spare });
            if (when !== 'at timeout') expect(kept.trail).toHaveLength(1);
          }
        });
      }
    }

    it('uses the newly picked-up stone for a late set-back, not the empty hand from the start of the tick', () => {
      const { w, setBack } = missing(prior);
      draw(w, prior, 'machete');
      const first = w.events.length;
      setBack(true);
      grip(w, spare, true, stoneAt(w).at!);
      expect(w.events.slice(first).filter(e => e.kind === 'setBack')).toHaveLength(1);
      expect(putsAway(w, first)).toEqual(['machete']);
      expect(stoneAt(w)).toMatchObject({ is: 'held', hand: spare });
      single(w, prior, true);
      noOverlap(w);
    });

    it('reserves the spare hand before a fresh grip on the timed return tick', () => {
      const { w, lastTickBeforeReturn } = missing(prior);
      draw(w, prior, 'machete');
      lastTickBeforeReturn();
      const first = w.events.length;
      grip(w, spare, true, stoneAt(w).at!);
      expect(putsAway(w, first)).toEqual([]);
      expect(stoneAt(w).is).toBe('lies');
      single(w, spare, false);
      expect(w.table.tools.machete).toBe('hand');
      noOverlap(w);
    });

    it('sees the hand just emptied by a voluntary release before restoring at the point', () => {
      const { w, setBack } = missing(prior);
      draw(w, prior, 'lantern');
      takeStone(w, spare);
      w.wait(4);
      const first = w.events.length;
      setBack(false);
      grip(w, spare, false);
      expect(putsAway(w, first)).toEqual([]);
      expect(stoneAt(w)).toMatchObject({ is: 'flies', flownTicks: 0 });
      expect(w.table.tools.lantern).toBe('hand');
      single(w, spare, true);
      noOverlap(w);
    });
  });
}

// A moving release is observable: a displaced stone falls at its previous
// position, whereas a voluntary release uses the new palm position and speed.
// Use the stand-in palm rather than assuming the player can reach both places.
for (const prior of ['main', 'other'] as const) {
  const spare = opposite(prior);
  for (const when of ['timer', 'timer + point', 'timer + room', 'point', 'room'] as const) {
    for (const contents of ['stone and lamp', 'stone and empty', 'lamp and stone'] as const) {
      it('opens a moving palm at ' + when + ' with ' + contents + ' from ' + prior, () => {
        const { w, lastTickBeforeReturn, setBack } = missing(prior);
        const timed = when.startsWith('timer');
        const hand = contents === 'lamp and stone' ? spare : prior;
        if (hand === spare) draw(w, prior, 'lantern');
        takeStone(w, hand);
        if (contents === 'stone and lamp') draw(w, spare, 'lantern');
        if (timed) lastTickBeforeReturn();
        else w.wait(6);
        lost(w, prior);
        const stone = stoneAt(w);
        expect(stone).toMatchObject({ is: 'held', hand });
        const over = stone.trail!.length * w.world.tickSeconds;
        expect(over).toBeGreaterThan(0);
        const old: Vec3 = [...stone.at!];
        const [x, y, z] = w.state.walker.hands[hand].p;
        const rise = 0.06;
        const first = w.events.length;
        if (when !== 'timer') setBack(when.endsWith('room'));
        grip(w, hand, false, [x, y + rise, z]);
        const now = w.events.slice(first);
        expect(now.filter(e => e.kind === 'refused')).toEqual([]);
        expect(now.filter(e => e.kind === 'setBack')).toHaveLength(when === 'timer' ? 0 : 1);
        const away = stoneAt(w);
        expect(away).toMatchObject({ id: stone.id, is: 'flies', flownTicks: 0 });
        expect(away.hand).toBeUndefined();
        expect(away.trail).toBeUndefined();
        // Only one case displaces the stone: the timeout needs this palm and
        // the opposite palm cannot take the idol. Do not cancel other throws.
        if (timed && contents === 'stone and lamp') {
          expect(away.at).toEqual(old);
          expect(away.speed).toEqual([0, 0, 0]);
        } else {
          expect(away.at![1]).toBeCloseTo(old[1] + rise, 8);
          expect(away.speed![1]).toBeCloseTo(rise / over, 8);
          expect(Math.hypot(away.speed![0], away.speed![2])).toBeCloseTo(0, 8);
        }
        const stowed = timed && contents === 'lamp and stone';
        expect(putsAway(w, first)).toEqual(stowed ? ['lantern'] : []);
        expect(w.table.tools.lantern).toBe(stowed || contents === 'stone and empty' ? 'rides' : 'hand');
        const getsSpare = timed ? contents === 'stone and empty' : contents === 'lamp and stone';
        const receiver = getsSpare ? spare : prior;
        single(w, receiver, true);
        noOverlap(w);
        w.tick();
        single(w, receiver, true);
        noOverlap(w);
      });
    }
  }
}

it('ignores a stale report about a prior tool that has already returned to the belt', () => {
  const { w } = missing('main');
  draw(w, 'other', 'lantern');
  const before = w.table;
  expect(before.tools).toMatchObject({ machete: 'rides', lantern: 'hand', idol: 'lost' });
  const out = restoreAtPoint(w.world.table, before, () => ({ held: 'machete', spareBusy: true as const }));
  expect(out.ok).toBe(true);
  expect(out.walker.tools).toMatchObject({ machete: 'rides', lantern: 'hand', idol: 'hand' });
  expect(out.events.filter(e => e.kind === 'tool')).toEqual([
    { kind: 'tool', tool: 'idol', place: 'hand', how: 'came back' },
  ]);
  expect(before.tools).toMatchObject({ machete: 'rides', lantern: 'hand', idol: 'lost' });
});
