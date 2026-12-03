// The readings of the far scenes that are keys of the config (the lead's ruling 4 of Dec 3, 2026, 9:00 AM MT): the
// reach margin, a join's sampling step and width, the arm of the far half's own walker, the rest under water, and
// the heart's split, each a number in its unit's part of config/showcase.json with a note that says what it is and
// that it is the build's own reading; and the readings that are rules, each a note there. The code goes by the
// number the config gives, and the page carries the keys. Each test also shows a broken copy failing.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../build/page-cut.ts';
import { readRawConfig } from '../../core/config-facts.ts';
import type { Shape } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeWorld } from '../../walk/state.ts';
import { buildWalkTable } from '../../walk/table.ts';
import * as escape from '../escape/system.ts';
import * as flooded from '../flooded/system.ts';
import * as heart from '../heart/system.ts';
import * as roots from '../roots/system.ts';
import * as sideroom from '../sideroom/system.ts';
import { areaOf, farBuild, joinsOf, reachMarginM, slotAt, statesOf, type FarArea } from './blockout.ts';
import { reportFaults } from './checks.ts';
import { takeReaches } from './takes.ts';
import { UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const body = sources.config.walk.bodyWidthM;
const FAR = [UNIT, roots.UNIT, flooded.UNIT, sideroom.UNIT, heart.UNIT, escape.UNIT];
/** What every note of a reading says. */
const OWN = 'build\'s own reading';
/** The readings that are numbers, and the ones that are rules, each with the unit whose part of the config holds it. */
const NUMBERS: readonly (readonly [string, string])[] = [
  [UNIT, 'reachMarginBodyWidths'], [UNIT, 'joinStepBodyWidths'], [UNIT, 'joinWidthBodyWidths'], [UNIT, 'armStepLengths'], [UNIT, 'restEyesDepthShare'],
  [heart.UNIT, 'altarPlaceFromShare'],
];
const RULES: readonly (readonly [string, string])[] = [[UNIT, 'fallenLogReading'], [UNIT, 'cuttableStopsBodyReading'], [escape.UNIT, 'lateStateReading'], [escape.UNIT, 'waveFrontReading']];

type Units = Record<string, { build?: Record<string, unknown> }>;
const buildIn = (config: unknown, unit: string): Record<string, unknown> => ((config as { units?: Units }).units ?? {})[unit]?.build ?? {};
/** A copy of a config with one key of a unit's build set, or taken out where no value is given. */
function configWith(config: unknown, unit: string, key: string, value?: unknown): Record<string, unknown> {
  const whole = config as { units: Units };
  const { [key]: _was, ...rest } = buildIn(config, unit);
  return { ...whole, units: { ...whole.units, [unit]: { ...whole.units[unit], build: value === undefined ? rest : { ...rest, [key]: value } } } };
}
const withKey = (unit: string, key: string, value?: unknown): WalkSources => ({ ...sources, config: configWith(sources.config, unit, key, value) }) as unknown as WalkSources;

/** What is wrong with the readings in a config: a number that is none, a note that is missing or does not say whose reading it is. */
function keyFaults(config: unknown): string[] {
  const faults: string[] = [];
  const says = (v: unknown): boolean => typeof v === 'string' && v.includes(OWN);
  for (const [unit, key] of NUMBERS) {
    const build = buildIn(config, unit);
    if (typeof build[key] !== 'number' || !((build[key] as number) > 0)) faults.push(`units.${unit}.build.${key} is no number above zero`);
    if (!says(build[`${key}Note`])) faults.push(`units.${unit}.build.${key}Note does not say that the number is the ${OWN}`);
  }
  for (const [unit, key] of RULES) if (!says(buildIn(config, unit)[key])) faults.push(`units.${unit}.build.${key} does not say that the rule is the ${OWN}`);
  for (const unit of new Set([...NUMBERS, ...RULES].map(([u]) => u))) if (typeof buildIn(config, unit).note !== 'string') faults.push(`units.${unit}.build has no note`);
  return faults;
}

/** The far end, toward the way in, of a shape along z. */
const nearZ = (shape: Shape): number => (shape.kind === 'box' ? shape.centre[2] + shape.size[2] / 2 : shape.centre[2] + shape.radiusM);
/** The size of a box across the way and along it: its smaller and its larger side on the floor. */
const sides = (shape: Shape): [number, number] => (shape.kind === 'box' ? [Math.min(shape.size[0], shape.size[2]), Math.max(shape.size[0], shape.size[2])] : [shape.radiusM * 2, shape.radiusM * 2]);
/** The joins of every far unit, each with its unit. */
const joins = (from: WalkSources) => FAR.flatMap((unit) => joinsOf(from, unit).map((join) => ({ unit, join })));
/** The sources with no width at any door of a unit's area: the layout as it would stand for an area that gives none. */
function withoutDoorWidths(from: WalkSources, unit: string): WalkSources {
  const id = areaOf(from, unit).id;
  const bare = (a: FarArea): FarArea => ({ ...a, doors: (a.doors ?? []).map((door) => ({ ...door, width: null })) });
  return { ...from, layout: { ...from.layout, areas: from.layout.areas.map((a) => (a.id === id ? bare(a as FarArea) : a)) } } as unknown as WalkSources;
}

describe('the readings of the far scenes, as keys of the config', () => {
  it('stand each in its unit\'s part of the config: a number above zero with its note, or a rule as a note, each saying that it is the build\'s own reading', () => {
    expect(keyFaults(sources.config)).toEqual([]);
  });
  it('fail on a broken copy: a config without one of the numbers, one without its note, one without a rule', () => {
    for (const [unit, key] of NUMBERS) {
      expect(keyFaults(configWith(sources.config, unit, key)), key).not.toEqual([]);
      expect(keyFaults(configWith(sources.config, unit, `${key}Note`)), key).not.toEqual([]);
    }
    for (const [unit, key] of RULES) expect(keyFaults(configWith(sources.config, unit, key)), key).not.toEqual([]);
  });
  it('are asked for by the code: without a number of the shared readings nothing of a far scene is made, and the error names the key', () => {
    for (const [unit, key] of NUMBERS.filter(([u]) => u === UNIT)) expect(() => farBuild(withKey(unit, key)), key).toThrow(`units.${unit}.build.${key}`);
    expect(() => heart.placesOf(withKey(heart.UNIT, NUMBERS[NUMBERS.length - 1][1]), buildWalkTable(sources))).toThrow(`units.${heart.UNIT}.build.${NUMBERS[NUMBERS.length - 1][1]}`);
    // The broken copy of this check: with the key there, nothing is thrown.
    expect(() => farBuild(sources)).not.toThrow();
  });
});

describe('the reach margin', () => {
  const key = 'reachMarginBodyWidths';
  const twice = withKey(UNIT, key, farBuild(sources)[key] * 2);
  /** The reach shapes of the hall of roots in its first state, from these sources. */
  const reaches = (from: WalkSources) => {
    const world = makeWorld(from, [roots.system]);
    return takeReaches(slotAt(roots.mechanism, world, from.config.seed, statesOf(world.table, from, roots.UNIT)[0].id), world, roots.UNIT);
  };
  it('is the config\'s count of the walker\'s body widths, and a thing to cut is reached that far beyond its shape on every side', () => {
    expect(reachMarginM(sources)).toBeCloseTo(farBuild(sources)[key] * body, 12);
    expect(reachMarginM(twice)).toBeCloseTo(2 * reachMarginM(sources), 12);
    const [now, wide] = [reaches(sources), reaches(twice)];
    expect(now.length).toBeGreaterThan(0);
    expect(wide.map((r) => r.id)).toEqual(now.map((r) => r.id));
    // With twice the count every reach shape is wider by the margin on both sides.
    for (const [i, r] of now.entries()) expect(sides(wide[i].shape)[0] - sides(r.shape)[0], r.id).toBeCloseTo(2 * reachMarginM(sources), 9);
  });
  it('fails on a broken copy: a margin of half a body\'s width whatever the config gives, as the code had it', () => {
    const fixed = (from: WalkSources): number => from.config.walk.bodyWidthM / 2;
    expect(fixed(sources)).toBeCloseTo(reachMarginM(sources), 12);
    expect(Math.abs(fixed(twice) - reachMarginM(twice))).toBeGreaterThan(body / 4);
  });
});

describe('a floor joined where the layout lists none', () => {
  const [stepKey, widthKey] = ['joinStepBodyWidths', 'joinWidthBodyWidths'] as const;
  const far = farBuild(sources);
  it('reaches past its gap by the config\'s step: with twice the step the slab is longer or lies elsewhere, and across the way it stays as wide', () => {
    const now = joins(sources);
    expect(now.length).toBeGreaterThan(0);
    const wide = joins(withKey(UNIT, stepKey, far[stepKey] * 2));
    expect(wide.map((j) => j.join.shape)).not.toEqual(now.map((j) => j.join.shape));
    // A slab is never shorter than the two steps it reaches past its gap by, and the same holds with twice the step.
    for (const j of now) expect(sides(j.join.shape)[0], j.join.id).toBeGreaterThanOrEqual(2 * far[stepKey] * body - 1e-9);
    for (const j of wide) expect(sides(j.join.shape)[0], j.join.id).toBeGreaterThanOrEqual(4 * far[stepKey] * body - 1e-9);
    // The broken copy: a step of a quarter of a body whatever the config gives would leave the slabs as they are.
    expect(now.map((j) => j.join.shape)).toEqual(joins(sources).map((j) => j.join.shape));
  });
  it('is as wide as the config\'s count of body widths where the area gives no door a width, and as wide as the narrowest door where it gives one', () => {
    const withJoin = joins(sources)[0].unit;
    const bare = withoutDoorWidths(sources, withJoin);
    const across = (from: WalkSources, m: number): boolean => joinsOf(from, withJoin).every((j) => j.shape.kind === 'box' && (Math.abs(j.shape.size[0] - m) < 1e-9 || Math.abs(j.shape.size[2] - m) < 1e-9));
    expect(joinsOf(bare, withJoin).length).toBeGreaterThan(0);
    expect(across(bare, far[widthKey] * body)).toBe(true);
    const twice = withoutDoorWidths(withKey(UNIT, widthKey, far[widthKey] * 2), withJoin);
    expect(across(twice, 2 * far[widthKey] * body)).toBe(true);
    const doors = (areaOf(sources, withJoin).doors ?? []).map((d) => d.width).filter((w): w is number => typeof w === 'number' && w > 0);
    expect(doors.length).toBeGreaterThan(0);
    expect(across(sources, Math.min(...doors))).toBe(true);
    // The broken copy: a width of two bodies whatever the config gives does not hold with twice the count.
    expect(across(twice, 2 * twice.config.walk.bodyWidthM)).toBe(false);
  });
});

describe('the heart\'s two places', () => {
  const key = 'altarPlaceFromShare';
  const table = buildWalkTable(sources);
  /** Where the place at the altar begins, along z, from these sources. */
  const splitOf = (from: WalkSources): number => { const places = heart.placesOf(from, table); return nearZ(places[places.length - 1].shape); };
  const [before, last] = areaOf(sources, heart.UNIT).path.slice(-2).map((x) => x.p[2]);
  const share = buildIn(sources.config, heart.UNIT)[key] as number;
  it('are split at the config\'s share of the way between the last two points of the layout\'s path, and the split goes with the share', () => {
    expect(splitOf(sources)).toBeCloseTo(before + (last - before) * share, 9);
    const other = share / 2;
    expect(splitOf(withKey(heart.UNIT, key, other))).toBeCloseTo(before + (last - before) * other, 9);
    expect(Math.abs(splitOf(withKey(heart.UNIT, key, other)) - splitOf(sources))).toBeGreaterThan(1e-3);
  });
  it('fail on a broken copy: a split half way whatever the config gives, as the code had it', () => {
    const fixed = (before + last) / 2;
    expect(Math.abs(fixed - splitOf(withKey(heart.UNIT, key, share / 2)))).toBeGreaterThan(1e-3);
  });
});

describe('the keys of the readings on the page', () => {
  it('are in the cut the build makes from every folder\'s list, whole, and the far scenes are made from that cut as from the whole config', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    const cut = cutToPaths(readRawConfig(ROOT), paths);
    expect(keyFaults(cut)).toEqual([]);
    const onPage = { ...sources, config: cut } as unknown as WalkSources;
    expect(farBuild(onPage)).toEqual(farBuild(sources));
    expect(joins(onPage)).toEqual(joins(sources));
    expect(heart.placesOf(onPage, buildWalkTable(onPage))).toEqual(heart.placesOf(sources, buildWalkTable(sources)));
  });
  it('fail on a broken copy: the lists without the paths that carry the keys', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    const carries = (p: string) => [UNIT, heart.UNIT].some((unit) => `units.${unit}.build` === p || `units.${unit}.build`.startsWith(`${p}.`) || p.startsWith(`units.${unit}.build.`));
    expect(paths.filter(carries).length).toBeGreaterThan(0);
    const cut = cutToPaths(readRawConfig(ROOT), paths.filter((p) => !carries(p)));
    expect(keyFaults(cut)).not.toEqual([]);
    expect(() => farBuild({ ...sources, config: cut } as unknown as WalkSources)).toThrow();
  });
});

describe('the rest of a walker in a state under the water', () => {
  const key = 'restEyesDepthShare';
  const check = (from: WalkSources): string[] => reportFaults(from, sideroom.system, sideroom.UNIT, (slot, w) => takeReaches(slot, w, sideroom.UNIT), () => false);
  it('is read from the config by the check that stands the walker at rest in every state, and that check stands with it', () => {
    expect(farBuild(sources)[key]).toBeLessThan(1);
    expect(check(sources)).toEqual([]);
    // Without the key the check is not made at all: the error names it.
    expect(() => check(withKey(UNIT, key))).toThrow(`units.${UNIT}.build.${key}`);
  });
});
