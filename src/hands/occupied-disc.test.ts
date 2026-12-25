// The real hands and table on the test path. Put the palms at actual item poses;
// no claim about walking between those poses or reaching them from a headset.
import { describe, expect, it } from 'vitest';
import { actsFrom } from '../walk/step.ts';
import type { Input } from '../walk/types.ts';
import { buildOf, type HandName } from './numbers.ts';
import { gapToThing, gripPoint } from './places.ts';
import { handsHolding } from './slot.ts';
import { stoneIn } from './stones.ts';
import { spied, Walk } from './testing.ts';

function atShallows(w: Walk) {
  w.to('crossing.shallows').scene({ verb: 'stow', thing: 'machete' }, { verb: 'stow', thing: 'lantern' });
  expect(w.told.said.every(r => r.ok)).toBe(true);
  expect(w.table.tools).toMatchObject({ disc: 'found', machete: 'rides', lantern: 'rides' });
}

function takeStone(w: Walk, hand: HandName) {
  const stone = w.hands.stones!.stones.find(s => s.unit === 'boardwalk' && s.is === 'lies')!;
  expect(w.hands.hands[hand]).toMatchObject({ closed: false, holds: null });
  w.tick({ [hand]: { at: stone.at!, closed: true } });
  expect(stoneIn(w.hands.stones, hand)?.id).toBe(stone.id);
  return stone.id;
}

for (const busy of ['main', 'other'] as const) {
  const free = busy === 'main' ? 'other' : 'main';
  describe('a loose stone in the ' + busy + ' hand', () => {
    for (const place of ['found', 'down'] as const) {
      it('keeps the stone until release before lifting the ' + place + ' disc', () => {
        const log: { tick: number; input: Input }[] = [];
        const found = place === 'found';
        const w = new Walk({ preset: found ? 'crossing' : 'causeway', hands: spied(log) });
        if (found) {
          atShallows(w);
        } else {
          // The preset gives a loose disc. Grip before opening over a known floor.
          expect(w.table.tools.disc).toBe('hand');
          w.tick({ main: { closed: true }, other: { closed: true } });
          const open = { at: w.state.walker.feet, closed: false };
          w.tick({ main: open, other: open });
          expect(w.table.lies.disc).toBe(w.table.at);
        }
        expect(w.table.tools).toMatchObject({ disc: place, machete: 'rides', lantern: 'rides' });
        const table = w.world.table;
        const disc = table.tools.find(t => t.id === 'disc')!;
        const lift = actsFrom(table, 'crossing.shallows').find(a => a.gives === disc.id && a.by === 'walker')!;
        const again = table.handRows.find(r => r.thing === disc.id && r.verb === 'pick up')!;
        const firstLift = lift.cues ?? [];
        expect(firstLift).toHaveLength(1);
        expect(again.cues).toHaveLength(1);
        const discCues = new Set([...firstLift, ...again.cues]);
        const pose = w.hands.things.disc.pose!;
        const at = pose.p;
        const id = takeStone(w, busy);
        const held = () => stoneIn(w.hands.stones, busy);
        w.tick({ [busy]: { at }, [free]: { at, closed: false } });
        expect(held()?.id).toBe(id);
        const first = w.events.length;
        const start = log.length;
        const asks = () => log.slice(start).filter(a => a.input.thing === disc.id);
        const tools = () => w.events.slice(first).flatMap(e => e.kind === 'table' && e.event.kind === 'tool' &&
          e.event.tool === disc.id ? [e.event.how] : []);
        const cues = () => w.events.slice(first).flatMap(e => e.kind === 'cue' && discCues.has(e.cue) ? [e.cue] : []);
        const untouched = () => {
          expect(w.table.tools.disc).toBe(place);
          expect(handsHolding(w.hands, disc.id)).toEqual([]);
          expect(asks()).toEqual([]);
          expect(tools()).toEqual([]);
          expect(cues()).toEqual([]);
          expect(w.events.slice(first).filter(e => e.kind === 'refused')).toEqual([]);
        };

        // The peer closes twice, separated by an open tick. Neither edge may
        // trade the stone for the disc, nor may keeping both grips squeezed.
        for (const closed of [true, false, true]) {
          w.tick({ [free]: { at, closed } });
          for (const h of [busy, free] as const) {
            const hand = w.hands.hands[h];
            expect(hand).toMatchObject({ closed: h === busy || closed, holds: null });
            expect(gapToThing(w.world, disc, pose, hand.pose.p)).toBeLessThanOrEqual(buildOf(w.world).reachM);
          }
          untouched();
          expect(held()?.id).toBe(id);
        }
        w.tick();
        untouched();
        expect(held()?.id).toBe(id);

        // Keep the peer shut. Only a fresh grip after release may lift.
        w.tick({ [busy]: { at, closed: false } });
        expect(held()).toBeUndefined();
        expect(w.hands.stones!.stones.find(s => s.id === id)).toMatchObject({ is: 'flies', flownTicks: 0 });
        untouched();
        w.tick({ [busy]: { at, closed: true } });
        const tick = w.state.tick;
        expect(w.table.tools.disc).toBe('hand');
        expect(handsHolding(w.hands, disc.id)).toEqual(['main', 'other']);
        expect(w.hands.things.disc.loose).toBe(false);
        w.tick();
        expect(asks()).toEqual([{ tick, input: { verb: found ? 'take' : 'pick up', thing: disc.id } }]);
        expect(tools()).toEqual([found ? 'taken' : 'picked up']);
        // A later pickup is a hand transaction, not another first lift.
        expect(cues().filter(c => firstLift.includes(c))).toEqual(found ? firstLift : []);
      });
    }

    it('still lets the spare hand draw a one-handed tool', () => {
      const w = new Walk({ preset: 'crossing' });
      atShallows(w);
      const id = takeStone(w, busy);
      const tool = w.world.table.tools.find(t => t.id === 'machete')!;
      const at = gripPoint(w.world, tool, w.hands.things.machete.pose!);
      w.tick({ [free]: { at, closed: true } });
      expect(stoneIn(w.hands.stones, busy)?.id).toBe(id);
      expect(handsHolding(w.hands, tool.id)).toEqual([free]);
      expect(w.table.tools.machete).toBe('hand');
      expect(w.table.tools.disc).toBe('found');
    });
  });
}
