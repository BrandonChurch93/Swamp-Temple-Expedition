// How long a change takes (the lead's ruling of Dec 3, 2026, 5:08 AM MT): how long the far door and the falling
// blocks take are the far scenes' own starting numbers, in the config, and the walk reads them where they stand.
// These tests hold that each of those times stands on the one mechanism of its unit that an act sets off, with
// the config's number; that a caller gets it in ticks by the act; and that a table is not made from a config
// that lacks one or has no number for it. The numbers are read from the config, never from a copy.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import type { WalkSources } from './sources.ts';
import { makeWorld } from './state.ts';
import { UNIT_SECONDS, allActs, buildWalkTable, timesOf } from './table.ts';
import { proveTimesOnRows } from './proofs.ts';
import { changeTicks } from './timing.ts';
import type { MechanismRow, WalkTable } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const world = makeWorld(sources, []);
const table = world.table;
const times = timesOf(cfg);
/** The mechanisms that carry a length, each with the unit of its area. */
const takingOf = (t: WalkTable): { unit: string; m: MechanismRow }[] =>
  t.areas.flatMap((a) => a.mechanisms.filter((m) => m.lastsSeconds !== undefined).map((m) => ({ unit: a.unit, m })));
const taking = takingOf(table);
const rowOf = (t: WalkTable, want: { unit: string; seconds: number }): MechanismRow => takingOf(t).find((x) => x.unit === want.unit && x.m.lastsSeconds === want.seconds)!.m;
const broken = (change: (t: WalkTable) => void): WalkTable => { const t = structuredClone(table); change(t); return t; };
const fails = (change: (t: WalkTable) => void, with_ = times): string => proveTimesOnRows(broken(change), with_).join('\n');
const without = (change: (c: WalkSources['config']) => void): (() => WalkTable) => () => { const c = structuredClone(cfg); change(c); return buildWalkTable({ ...sources, config: c }); };

describe('how long a change of a mechanism takes', () => {
  it('is read from the units\' own numbers in the config: every key of UNIT_SECONDS that a unit has, with its number', () => {
    const inConfig = Object.entries(cfg.units).flatMap(([unit, u]) => UNIT_SECONDS.filter((key) => u.build?.[key] !== undefined).map((key) => ({ unit, key, seconds: u.build![key] })));
    expect(inConfig.length).toBe(UNIT_SECONDS.length);
    expect(times.takes).toEqual(inConfig);
    for (const t of times.takes) expect(t.seconds, `${t.unit}.${t.key}`).toBeGreaterThan(0);
  });

  it('stands on one mechanism of its unit, which an act sets off, and on no other row', () => {
    expect(proveTimesOnRows(table, times)).toEqual([]);
    expect(taking.length).toBe(times.takes.length);
    for (const want of times.takes) {
      const rows = taking.filter((x) => x.unit === want.unit);
      expect(rows.map((x) => x.m.lastsSeconds), want.key).toEqual([want.seconds]);
      expect(rows[0].m.setOffBy.length, want.key).toBeGreaterThan(0);
    }
  });

  it('reaches a caller in ticks, by the act that sets the change off, and no other act has one', () => {
    const acts = new Set(taking.flatMap((x) => x.m.setOffBy));
    for (const want of times.takes) for (const act of rowOf(table, want).setOffBy) expect(changeTicks(world, act), act).toBe(Math.round(want.seconds * hz));
    const others = allActs(table).filter((r) => !acts.has(r.id));
    expect(others.length).toBeGreaterThan(0);
    for (const r of others) expect(changeTicks(world, r.id), r.id).toBeNull();
    // The longest, where an act sets off two that have a length: a table of the test's own, a second row twice as long.
    const want = times.takes[0];
    const two = broken((t) => { const m = rowOf(t, want); t.areas.find((a) => a.mechanisms.includes(m))!.mechanisms.push({ ...m, lastsSeconds: want.seconds * 2 }); });
    expect(changeTicks({ ...world, table: two }, rowOf(table, want).setOffBy[0])).toBe(Math.round(want.seconds * 2 * hz));
  });

  it('a broken table fails in words: a time gone from its row, another number, on a second row, in another unit, set off by nothing', () => {
    for (const want of times.takes) {
      const path = `units.${want.unit}.build.${want.key}`;
      expect(fails((t) => { delete rowOf(t, want).lastsSeconds; }), path).toContain(`\`${path}\` stands on 0 mechanisms of its unit, not on one`);
      expect(fails((t) => { rowOf(t, want).lastsSeconds! *= 2; }), path).toContain(`takes ${want.seconds * 2} s, and the config gives its unit no such time`);
      expect(fails((t) => { const m = rowOf(t, want); t.areas.find((a) => a.mechanisms.includes(m))!.mechanisms.push({ ...m }); }), path).toContain(`\`${path}\` stands on 2 mechanisms of its unit, not on one`);
      expect(fails((t) => { const m = rowOf(t, want); t.areas.find((a) => a.unit !== want.unit && !times.takes.some((w) => w.unit === a.unit))!.mechanisms.push({ ...m }); }), path).toContain('and the config gives its unit no such time');
      expect(fails((t) => { rowOf(t, want).setOffBy = []; }), path).toContain('is set off by no act');
      expect(fails(() => {}, { ...times, takes: times.takes.map((w) => (w === want ? { ...w, seconds: 0 } : w)) }), path).toContain(`\`${path}\` is 0 in the config, no number above zero`);
    }
  });

  it('no table is made from a config that lacks one of them, or has no number of seconds for it', () => {
    for (const want of times.takes) {
      expect(without((c) => { delete c.units[want.unit].build![want.key]; }), want.key).toThrow(`\`units.${want.unit}.build\` has no \`${want.key}\` in the config.`);
      expect(without((c) => { c.units[want.unit].build![want.key] = -1; }), want.key).toThrow(`\`units.${want.unit}.build.${want.key}\` of the config is -1, no number of seconds above zero.`);
      expect(without((c) => { c.units[want.unit].build![want.key] = String(want.seconds); }), want.key).toThrow('no number of seconds above zero');
    }
  });
});
