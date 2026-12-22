// The things ahead: the kept list of the model files a walk first draws after its start, held to the performer's
// whole take and to the tree (the lead's ruling of 2:52 AM MT, Dec 15, 2026, points 5 and 6).
//
// At the state before the first tick the list the page draws names most of the model files of the walk. A few
// are first named later, in the middle of the walk: the cut form of each curtain of vines and roots, and the made
// things of the way out. src/capture/things-ahead.json keeps those few, one row for each thing, so that a later
// step can hand them to the drawer before the walk begins. Nothing reads that list yet but this file.
//
// Where the list comes from. It is written from the performer's whole take, not from the scenes' tables. The
// tables under public/models name every model file but seven (the hands' two pairs and the creatures', which the
// config names), yet they are of several shapes, and which tier a file belongs to and which form of its part it
// is are told by each scene's own code, not by one shape a reader could take them from. So the take is played
// once, as tests/core/whole-take-draws.test.ts plays it, the seam the page draws from is asked for its list at
// the state before the first tick and after every tick, and every model file is kept with the first tick that
// names it, at each tier the config names (a thing's `files` by tier, else its `file`: src/core/models.ts).
//
// What this file holds:
//   - the kept list is the list the take gives, row for row: no thing first named after the start is missing
//     from it, and it holds none the take names at the start or never;
//   - every file a row names is a model file of the tree;
//   - the list is whole against the tree: the model files the start names and the model files the list names
//     are, together, every model file under public/models, and none stands on both sides. The take is one way
//     through the walk. A form that only another way reaches would have a file in the tree that neither side
//     names, and this row is red then. It is red too where a model file lies in the tree and nothing draws it.
// What it does not hold: that the page asks for these files before the walk (no code does so yet); how long a
// file takes to come; that a person sees no stutter. Those need a page, a browser, eyes and a headset.
//
// To write the list again after a change that moves it, and to say why in the commit:
//   THINGS_AHEAD=write npx vitest run tests/core/things-ahead.test.ts
// With that word the list is written from the take before the rows below are read; without it nothing is written.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherFolders, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import type { WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
/** The kept list, from the root of the repo. */
const LIST = 'src/capture/things-ahead.json';
const FORMAT = 'things-ahead/1';
/** The folder of the site's model files, and the ending the drawer of built models asks for (src/core/models.ts). */
const MODELS = 'public/models';
const ENDING = '.glb';
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
/** The tiers as the config names them: every key of `tiers` that holds a tier, in the config's order. */
const TIERS: string[] = Object.keys(CONFIG.tiers).filter((name) => CONFIG.tiers[name] !== null && typeof CONFIG.tiers[name] === 'object');
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
const options = { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT), folders: gatherFolders() };
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), options);

/** One row of the kept list: a thing by its part and unit, the scene's own label of the file where it has one, its file and its files by tier. */
interface Row { part: string; unit: string; piece: string | null; file: string; files: Record<string, string> }
/** A model of the list the page draws, as far as this file reads it. */
interface Model { is: string; part: string; unit: string; piece?: string; node?: string; file: string; files?: Record<string, string> }

/** The file the drawer asks for a thing at a tier: the one its `files` names under the tier, else its `file`. */
const fileAt = (thing: { file: string; files?: Record<string, string> }, tier: string): string =>
  thing.files !== undefined && Object.hasOwn(thing.files, tier) ? thing.files[tier] : thing.file;
const keyOf = (thing: { part: string; file: string }): string => `${thing.part} ${thing.file}`;
const sorted = (set: Iterable<string>): string[] => [...set].sort();

/** What the take gave: by tier, the files the start names and the files first named after it; and the things that name a file after the start that the start does not. */
const start: Record<string, Set<string>> = Object.fromEntries(TIERS.map((tier) => [tier, new Set<string>()]));
const later: Record<string, Map<string, number>> = Object.fromEntries(TIERS.map((tier) => [tier, new Map<string, number>()]));
const ahead = new Map<string, { row: Row; whole: Set<string>; firstTick: number }>();
/** Model files a list named with no path under a tier's name or none at all: none is expected. */
const unread: string[] = [];
let startTick = -1;
let lastTick = -1;
let asked = 0;
let seconds = 0;

/** Reads the list the page draws at one state. The first state asked is the start. */
function see(state: WorldState): void {
  const first = asked === 0;
  if (first) startTick = state.tick;
  asked += 1;
  for (const thing of page.picture(state).things as unknown as Model[]) {
    if (thing.is !== 'model') continue;
    if (typeof thing.file !== 'string' || thing.file === '') { if (unread.length < 20) unread.push(`${String(thing.part)} at tick ${state.tick}`); continue; }
    let isAhead = false;
    for (const tier of TIERS) {
      const file = fileAt(thing, tier);
      if (first) { start[tier].add(file); continue; }
      if (start[tier].has(file)) continue;
      isAhead = true;
      if (!later[tier].has(file)) later[tier].set(file, state.tick);
    }
    if (!isAhead) continue;
    let kept = ahead.get(keyOf(thing));
    if (!kept) {
      kept = { row: { part: thing.part, unit: thing.unit, piece: null, file: thing.file, files: { ...(thing.files ?? {}) } }, whole: new Set<string>(), firstTick: state.tick };
      ahead.set(keyOf(thing), kept);
    }
    // The scene's label of the file itself: the one it gives where it hands the whole file, not one node of it.
    if (thing.node === undefined && thing.piece !== undefined) kept.whole.add(thing.piece);
  }
}

/** The rows the take gives, in the order of their files: the label is kept where the take names the whole file under one label alone. */
const rowsOfTake = (): Row[] =>
  [...ahead.values()].map(({ row, whole }) => ({ ...row, piece: whole.size === 1 ? [...whole][0] : null })).sort((a, b) => (keyOf(a) < keyOf(b) ? -1 : keyOf(a) > keyOf(b) ? 1 : 0));

/** The list as it is written: its head says where it comes from and what holds it. */
const written = (rows: Row[]): string => `${JSON.stringify({
  format: FORMAT,
  what: 'The things ahead: every thing whose model file the list the page draws first names after the start of a walk, one row for each. A row holds the part and its unit, the scene\'s own label of the file where it has one, the file, and the files by tier as the thing hands them (at a tier that is not named there the drawer draws `file`).',
  source: 'The performer\'s whole take, played once in node; not the scenes\' tables. The tables under public/models are of several shapes, and the tier and the form of a file are told by each scene\'s own code. So this list holds the performer\'s way through the walk. tests/core/things-ahead.test.ts holds it to the take row for row, and holds it whole against the tree: the model files the start names and the files of these rows are together every model file under public/models.',
  writtenBy: 'THINGS_AHEAD=write npx vitest run tests/core/things-ahead.test.ts',
  readBy: 'After the walk begins, the first uncovered live draw hands these rows to the model drawer in walk order. It reads one file at a time behind the visible list.',
  tiers: TIERS,
  things: rows,
}, null, 1)}\n`;

/** Every model file under a folder of the repo, from the root of the repo. */
function modelsUnder(folder: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(resolve(ROOT, ...folder.split('/')), { withFileTypes: true })) {
    const path = `${folder}/${entry.name}`;
    if (entry.isDirectory()) out.push(...modelsUnder(path));
    else if (entry.name.endsWith(ENDING)) out.push(path);
  }
  return out;
}

let kept: { format?: unknown; tiers?: unknown; things?: unknown } = {};
const keptRows = (): Row[] => (Array.isArray(kept.things) ? (kept.things as Row[]) : []);

beforeAll(() => {
  const began = performance.now();
  const run = perform(world, buildOf(world).wholeTake, world.sources.config.seed, (was, _inputs, state) => {
    if (asked === 0) see(was);
    see(state);
  });
  lastTick = run.performer.inputs.length;
  seconds = (performance.now() - began) / 1000;
  if (process.env.THINGS_AHEAD === 'write') {
    writeFileSync(resolve(ROOT, ...LIST.split('/')), written(rowsOfTake()));
    console.log(`the things ahead: ${LIST} is written from the take, ${ahead.size} rows`);
  }
  if (existsSync(resolve(ROOT, ...LIST.split('/')))) kept = JSON.parse(readFileSync(resolve(ROOT, ...LIST.split('/')), 'utf8'));
}, 900000);

describe("the things ahead, through the performer's whole take", () => {
  it("is laid from the list the page draws at the state before the first tick and after every tick, to the take's last", () => {
    expect(lastTick).toBeGreaterThan(0);
    expect(startTick).toBe(0);
    expect(asked).toBe(lastTick + 1);
    expect(unread, 'a model of the list names no file').toEqual([]);
    for (const tier of TIERS) expect(start[tier].size, `the start names no model file at the tier ${tier}`).toBeGreaterThan(0);
    const told = TIERS.map((tier) => `${tier}: ${start[tier].size} files at the start, ${later[tier].size} after it`).join('; ');
    console.log(`the whole take: ${lastTick} ticks, ${asked} lists read, ${seconds.toFixed(1)} s. ${told}. Things ahead: ${ahead.size}.`);
    for (const { row, firstTick } of [...ahead.values()].sort((a, b) => a.firstTick - b.firstTick)) console.log(`  first named at tick ${firstTick}: ${row.part} (${row.file})`);
  });

  it('the kept list is there, in its form, with the tiers of the config and its rows in order, none twice', () => {
    expect(existsSync(resolve(ROOT, ...LIST.split('/'))), `${LIST} is not there`).toBe(true);
    expect(kept.format).toBe(FORMAT);
    expect(kept.tiers).toEqual(TIERS);
    expect(Array.isArray(kept.things), 'its `things` is no list').toBe(true);
    const keys = keptRows().map(keyOf);
    expect(keys, 'a row stands twice, or the rows are not in the order of part and file').toEqual(sorted(new Set(keys)));
  });

  it('the kept list holds every thing the take first names after the start, and no other: row for row', () => {
    const missing = rowsOfTake().filter((row) => !keptRows().some((have) => keyOf(have) === keyOf(row))).map(keyOf);
    const beyond = keptRows().filter((have) => !rowsOfTake().some((row) => keyOf(have) === keyOf(row))).map(keyOf);
    expect(missing, 'the take first names these after the start, and the kept list does not hold them').toEqual([]);
    expect(beyond, 'the kept list holds these, and the take names them at the start or never').toEqual([]);
    expect(keptRows()).toEqual(rowsOfTake());
  });

  it('at every tier the files of the kept rows are the files the take first names after the start, no more and no fewer', () => {
    for (const tier of TIERS) {
      const ofRows = sorted(new Set(keptRows().map((row) => fileAt(row, tier))));
      expect(ofRows, `the tier ${tier}`).toEqual(sorted(later[tier].keys()));
      expect(ofRows.filter((file) => start[tier].has(file)), `the tier ${tier}: a file of the kept rows that the start names already`).toEqual([]);
    }
  });

  it('every file a kept row names is a model file of the tree', () => {
    const tree = new Set(modelsUnder(MODELS));
    const named = keptRows().flatMap((row) => [row.file, ...Object.values(row.files ?? {})]);
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((file) => !tree.has(file)), `named by a row and no model file under ${MODELS}`).toEqual([]);
  });

  it('the list is whole against the tree: the start and the kept rows name, together, every model file of the tree, and none on both sides', () => {
    const tree = modelsUnder(MODELS);
    const atStart = new Set(TIERS.flatMap((tier) => [...start[tier]]));
    const ofRows = new Set(keptRows().flatMap((row) => TIERS.map((tier) => fileAt(row, tier))));
    expect(tree.length).toBeGreaterThan(0);
    // A file here is one that some other way through the walk may reach and the performer's does not, or one that nothing draws.
    expect(tree.filter((file) => !atStart.has(file) && !ofRows.has(file)), 'a model file of the tree that neither the start nor the kept list names').toEqual([]);
    expect(sorted(ofRows).filter((file) => atStart.has(file)), 'a file of the kept rows that the start names at some tier').toEqual([]);
    expect(sorted([...atStart, ...ofRows]).filter((file) => !tree.includes(file)), `named and no model file under ${MODELS}`).toEqual([]);
    console.log(`the tree: ${tree.length} model files under ${MODELS}; the start names ${atStart.size} of them over the tiers, the kept rows ${ofRows.size}`);
  });
});
