// The count of a fight (the lead's ruling of Dec 3, 2026, 5:08 AM MT): only the spider's own set-back moves its
// count of hits. Every other set-back leaves the count as it stands, and a fallen spider stays fallen. The hits a
// creature takes to fall are drawn from the seed and the number of the fight (step.ts, hitsToFall); these tests
// hold that the number of the fight, and the hits landed, move at the creature's own set-back and at no other,
// so the count of the first fight is the same however often the walker was put back on the way to it.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Walker } from './types.ts';
import { readWalkSources } from './sources-node.ts';
import { fightOf, hitsToFall, startWalk, step } from './step.ts';
import { allActs, allSetBacks, buildWalkTable } from './table.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const table = buildWalkTable(sources);
const start = startWalk(table, seed).walker;
/** The rows that count a hit, and the set-backs: those of a fight, and all the others. */
const hitRows = allActs(table).filter((r) => r.hits !== undefined);
const own = allSetBacks(table).filter((sb) => fightOf(table, sb.id) !== null);
const others = allSetBacks(table).filter((sb) => fightOf(table, sb.id) === null);
/** A fight under way, the test's own: hits landed, and a number of the fight that is not the first. */
const UNDER_WAY = { hits: 1, fight: 3 };
const caughtIn = (state: string, w: Partial<Walker> = UNDER_WAY) => step(table, { ...start, ...w, at: state }, { verb: 'caught' });

describe('the count of a fight', () => {
  it('is there to guard: a row counts a hit, its creature has a set-back of its own, and other set-backs stand beside it', () => {
    expect(hitRows.length).toBeGreaterThan(0);
    expect(own.length).toBeGreaterThan(0);
    expect(others.length).toBeGreaterThan(0);
    for (const r of hitRows) {
      const sb = own.find((x) => x.obstacle.includes(r.from));
      expect(sb, r.id).toBeDefined();
      expect(fightOf(table, sb!.id), r.id).toBe(r.hits);
      expect(table.numbers.hitsToFall[r.hits!], r.id).toBeDefined();
    }
    // A set-back is a fight's own only where a hit is landed in a state of its obstacle.
    for (const sb of others) expect(hitRows.filter((r) => sb.obstacle.includes(r.from)).map((r) => r.id), sb.id).toEqual([]);
  });

  it('starts again at the creature\'s own set-back: the hits landed do not count, and the fight has the next number', () => {
    for (const sb of own) for (const state of sb.obstacle) {
      const r = caughtIn(state);
      expect(r.ok, state).toBe(true);
      expect(r.events.some((e) => e.kind === 'setBack' && e.id === sb.id), state).toBe(true);
      expect([r.walker.hits, r.walker.fight], state).toEqual([0, UNDER_WAY.fight + 1]);
    }
  });

  it('stands as it is at every other set-back: the hits landed and the number of the fight are left', () => {
    for (const sb of others) for (const state of sb.obstacle) {
      const r = caughtIn(state);
      expect(r.ok, state).toBe(true);
      expect(r.events.some((e) => e.kind === 'setBack' && e.id === sb.id), state).toBe(true);
      expect([r.walker.hits, r.walker.fight], state).toEqual([UNDER_WAY.hits, UNDER_WAY.fight]);
    }
  });

  it('draws the same hits to the fall however often the walker was put back elsewhere on the way', () => {
    for (const r of hitRows) {
      const first = hitsToFall(table, start, r.hits!);
      let w = start;
      for (const sb of others) for (const state of sb.obstacle) w = { ...caughtIn(state, { hits: w.hits, fight: w.fight }).walker };
      expect(hitsToFall(table, w, r.hits!), r.id).toBe(first);
    }
  });

  it('a fallen creature stays fallen: from where it is down, no act and no set-back leads back to a hit on it', () => {
    const next = new Map<string, Set<string>>();
    const link = (from: string, to: string) => next.set(from, (next.get(from) ?? new Set()).add(to));
    for (const r of allActs(table)) { link(r.from, r.to); if (r.toWhenDown !== undefined) link(r.from, r.toWhenDown); }
    for (const sb of allSetBacks(table)) for (const state of sb.obstacle) link(state, sb.to);
    for (const r of hitRows) {
      expect(r.toWhenDown, r.id).toBeDefined();
      const seen = new Set<string>([r.toWhenDown!]);
      const queue = [r.toWhenDown!];
      while (queue.length > 0) for (const to of next.get(queue.pop()!) ?? []) if (!seen.has(to)) { seen.add(to); queue.push(to); }
      const back = hitRows.filter((h) => h.hits === r.hits && seen.has(h.from)).map((h) => h.id);
      expect(back, r.id).toEqual([]);
      for (const sb of own.filter((x) => fightOf(table, x.id) === r.hits)) expect(sb.obstacle.filter((s) => seen.has(s)), sb.id).toEqual([]);
    }
  });
});
