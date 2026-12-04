// The `method` of the rows of the six far folders' parts.json: a row names the one heading of kit/03-METHOD.md
// under which its thing is made to act (kit/03-METHOD.md, The parts register and fallback chain, the table of
// parts and method sections; ruled by the lead, Dec 3, 2026, 1:09 PM MT). What a tool cuts away and what the bare
// hand pulls: "The hands and the tools". The logs that swing: "Determinism and simulation caching". The carved
// heads that carry a ring: "Hero things". The wave, the rising water and the swamp over the temple: "Rooms that
// break". Each is read here from the table's acts and the systems' own lists, and each test shows a broken copy
// of what it guards failing: the rule that reads the layout's kind alone, as the rows stood before.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readWalkSources } from '../../walk/sources-node.ts';
import { buildWalkTable } from '../../walk/table.ts';
import { rising, UNIT as ESCAPE } from '../escape/system.ts';
import { swamp } from '../escape/sinking.ts';
import { ringsOf, UNIT as FLOODED } from '../flooded/system.ts';
import { UNIT as HEART } from '../heart/system.ts';
import { UNIT as ROOTS } from '../roots/system.ts';
import { UNIT as SIDEROOM } from '../sideroom/system.ts';
import { carriersOf, FLOOR_KINDS, METHOD, methodIn, thingsOf, type FarSolid } from './blockout.ts';
import { methodFaults } from './checks.ts';
import { logsOf, UNIT as LOGRUN } from './system.ts';
import { takesOf } from './takes.ts';
import { KIND } from './words.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const table = buildWalkTable(sources);
const UNITS = [LOGRUN, ROOTS, FLOODED, SIDEROOM, HEART, ESCAPE];
interface Row { id: string; name: string; method: string }
const fileOf = (unit: string): { unit: string; parts: Row[] } => JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', unit, 'parts.json'), 'utf8'));
const rowOf = (unit: string, part: string): Row => {
  const row = fileOf(unit).parts.find((r) => r.id === part);
  if (!row) throw new Error(`${part}: no row in the parts.json of ${unit}`);
  return row;
};
const rule = (unit: string) => (part: string): string => methodIn(sources, table, unit, part);

const PLACE_KINDS: readonly string[] = [KIND.wall, KIND.ceiling, KIND.pillar, KIND.plinth];
/** The broken copy: the heading by the layout's kind alone, as the rows stood before the ruling. */
function byKindAlone(s: FarSolid): string {
  if (s.kind === KIND.water) return METHOD.water;
  if (FLOOR_KINDS.includes(s.kind) || PLACE_KINDS.includes(s.kind)) return METHOD.place;
  if (s.moves && s.kind === KIND.rock) return METHOD.breaks;
  if (s.moves && (s.kind === KIND.prop || s.kind === KIND.statue)) return METHOD.hero;
  return METHOD.scenery;
}
const brokenRule = (unit: string) => (part: string): string => byKindAlone(thingsOf(sources, unit).find((t) => t.part === part)!.solid);
/** A file in which one row names the heading of the broken copy. */
const withRowOf = (unit: string, part: string, method: string): { unit: string; parts: Row[] } => {
  const file = fileOf(unit);
  return { ...file, parts: file.parts.map((r) => (r.id === part ? { ...r, method } : r)) };
};

describe('the method of the rows: the heading under which each thing is made to act', () => {
  it('names for every thing of the six folders the heading the rule gives, and the rule of the kind alone is caught in every folder that has a thing made to act', () => {
    const caught: string[] = [];
    for (const unit of UNITS) {
      expect(methodFaults(sources, unit, fileOf(unit), rule(unit)), unit).toEqual([]);
      if (methodFaults(sources, unit, fileOf(unit), brokenRule(unit)).length > 0) caught.push(unit);
    }
    // The side room alone has nothing a tool cuts, a hand pulls or the tick swings, and no water that moves.
    expect(caught).toEqual(UNITS.filter((unit) => unit !== SIDEROOM));
  });

  it('puts what a tool cuts away under the hands and the tools, in every folder whose table has such an act', () => {
    const cut = UNITS.flatMap((unit) => takesOf(sources, table, unit).filter((t) => t.by === 'tool' && t.gone).flatMap((t) => t.parts.map((p) => ({ unit, part: p.part, solid: p.solid }))));
    expect(new Set(cut.map((c) => c.unit))).toEqual(new Set([ROOTS, HEART]));
    for (const c of cut) {
      expect(rowOf(c.unit, c.part).method, c.part).toBe(METHOD.hands);
      // The broken copy: the row as the kind alone names it.
      expect(byKindAlone(c.solid), c.part).not.toBe(METHOD.hands);
      expect(methodFaults(sources, c.unit, withRowOf(c.unit, c.part, byKindAlone(c.solid)), rule(c.unit)), c.part).not.toEqual([]);
    }
  });

  it('puts the rings the bare hand pulls under the hands and the tools, and the carved head that carries each under the hero things', () => {
    const rings = ringsOf(sources, table).map((r) => r.part);
    expect(rings.length).toBeGreaterThan(0);
    for (const ring of rings) {
      expect(rowOf(FLOODED, ring.part).method, ring.part).toBe(METHOD.hands);
      expect(methodFaults(sources, FLOODED, withRowOf(FLOODED, ring.part, byKindAlone(ring.solid)), rule(FLOODED)), ring.part).not.toEqual([]);
    }
    // A head of its own for each ring: the statue of the layout nearest to the ring, within its own size of it.
    const heads = carriersOf(sources, table, FLOODED);
    const far = (a: { solid: FarSolid }, b: { solid: FarSolid }): number => Math.hypot(...a.solid.centre.map((v, i) => v - b.solid.centre[i]));
    const statues = thingsOf(sources, FLOODED).filter((t) => t.solid.kind === KIND.statue);
    const carrying = rings.map((ring) => [...statues].sort((a, b) => far(a, ring) - far(b, ring))[0]);
    expect(new Set(carrying).size).toBe(rings.length);
    expect([...heads].sort((a, b) => a.part.localeCompare(b.part))).toEqual([...carrying].sort((a, b) => a.part.localeCompare(b.part)));
    rings.forEach((ring, i) => expect(far(carrying[i], ring), ring.part).toBeLessThanOrEqual(Math.max(...carrying[i].solid.size!)));
    for (const head of heads) {
      expect(rowOf(FLOODED, head.part).method, head.part).toBe(METHOD.hero);
      expect(byKindAlone(head.solid), head.part).not.toBe(METHOD.hero);
      expect(methodFaults(sources, FLOODED, withRowOf(FLOODED, head.part, byKindAlone(head.solid)), rule(FLOODED)), head.part).not.toEqual([]);
    }
    // A carved head that carries no ring and stands still stays scenery; the broken copy that makes every statue a hero thing is caught.
    const plain = thingsOf(sources, FLOODED).filter((t) => t.solid.kind === KIND.statue && !t.solid.moves && !heads.includes(t));
    expect(plain.length).toBeGreaterThan(0);
    for (const t of plain) {
      expect(rowOf(FLOODED, t.part).method, t.part).toBe(METHOD.scenery);
      expect(methodFaults(sources, FLOODED, withRowOf(FLOODED, t.part, METHOD.hero), rule(FLOODED)), t.part).not.toEqual([]);
    }
  });

  it('puts the logs that swing under determinism and simulation caching', () => {
    const logs = logsOf(sources);
    expect(logs.length).toBeGreaterThan(0);
    for (const log of logs) {
      expect(rowOf(LOGRUN, log.part).method, log.part).toBe(METHOD.run);
      expect(methodFaults(sources, LOGRUN, withRowOf(LOGRUN, log.part, byKindAlone(log.solid)), rule(LOGRUN)), log.part).not.toEqual([]);
    }
  });

  it('puts the wave, the rising water and the swamp over the temple under the rooms that break, and leaves water that stands as water', () => {
    const waters = UNITS.flatMap((unit) => thingsOf(sources, unit).filter((t) => t.solid.kind === KIND.water));
    const moving = waters.filter((t) => t.solid.moves);
    expect(moving.map((t) => t.unit)).toEqual([ESCAPE]);
    for (const t of moving) {
      expect(rowOf(ESCAPE, t.part).method, t.part).toBe(METHOD.breaks);
      expect(methodFaults(sources, ESCAPE, withRowOf(ESCAPE, t.part, byKindAlone(t.solid)), rule(ESCAPE)), t.part).not.toEqual([]);
    }
    for (const t of waters.filter((w) => !w.solid.moves)) expect(rowOf(t.unit, t.part).method, t.part).toBe(METHOD.water);
    // The escape's own two parts carry the heading in their own data; a part that names the water's is the broken copy.
    for (const own of [rising, swamp]) {
      expect(own.method, own.part).toBe(METHOD.breaks);
      expect(rowOf(ESCAPE, own.part).method, own.part).toBe(own.method);
      expect(rowOf(ESCAPE, own.part).method === METHOD.water, own.part).toBe(false);
    }
  });
});
