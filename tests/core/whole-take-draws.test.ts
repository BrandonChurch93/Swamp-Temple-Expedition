// The list the page draws meets the drawing contract through the performer's whole take (the lead's note n2420
// of 7:06 AM MT, Dec 4, 2026, point 3; src/core/draw.ts, faultsOf). The stills ask for a picture at their own
// ticks alone, so a list that breaks the contract at another tick stops the live page there and no test says
// so. Here the whole take is played once, as `npm run perform -- --take whole` plays it, and the seam the page
// draws from (src/capture/walked.ts, walkSeam, over every folder's drawing) is asked for its picture at the
// state before the first tick and after every tick, to the take's last. The asking is the page's own: it runs
// each folder's list, and each folder's marks on the water, through the contract and throws where one fails.
// What is not asked here: the look's lights, which the page reads after the list (the look's own tests), and
// the drawing itself, which needs a browser.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import type { DrawThing, FolderDrawing } from '../../src/core/draw.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import type { WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
const options = { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) };
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), options);

/** One run of ticks, one after the other, at which the same fault was found: its first and last tick and its words. */
interface Run { from: number; to: number; words: string }

/** The words of a refusal without the tick they name, so that the same fault at the next tick reads the same. */
const plain = (words: string): string => words.replace(/ at tick \d+/g, '');

/** Asks a seam for its picture at a state and keeps what it refuses, the ticks that follow one another laid together. */
function asker(seam: { picture(state: WorldState): unknown }): { ask(state: WorldState): void; asked: number[]; runs: Run[] } {
  const asked: number[] = [];
  const runs: Run[] = [];
  return {
    asked,
    runs,
    ask(state) {
      asked.push(state.tick);
      try {
        seam.picture(state);
      } catch (e) {
        const words = plain((e as Error).message);
        const last = runs[runs.length - 1];
        if (last && last.to === state.tick - 1 && last.words === words) last.to = state.tick;
        else runs.push({ from: state.tick, to: state.tick, words });
      }
    },
  };
}

const real = asker(page);
/** The broken copy: a seam of one drawing that hands the same part over twice at every tick. Its own, of this test. */
let broken: ReturnType<typeof asker> | null = null;
let lastTick = -1;
let seconds = { whole: 0, pictures: 0 };

beforeAll(() => {
  const began = performance.now();
  let spent = 0;
  const see = (state: WorldState): void => {
    const from = performance.now();
    if (broken === null) {
      // The first thing the page draws that is no message, handed over twice: the fault of Dec 4, 2026, in small.
      const thing = page.picture(state).things.find((t) => t.is !== 'words') as DrawThing;
      const twice: FolderDrawing = { slot: 'whole-take-test', draw: () => [thing, thing] };
      broken = asker(walkSeam(world, [twice], options));
    }
    real.ask(state);
    broken.ask(state);
    spent += performance.now() - from;
  };
  const run = perform(world, buildOf(world).wholeTake, world.sources.config.seed, (was, _inputs, state) => {
    if (real.asked.length === 0) see(was);
    see(state);
  });
  lastTick = run.performer.inputs.length;
  seconds = { whole: (performance.now() - began) / 1000, pictures: spent / 1000 };
}, 600000);

describe("the list the page draws, through the performer's whole take", () => {
  it("is asked for at the state before the first tick and after every tick, to the take's last", () => {
    expect(lastTick).toBeGreaterThan(0);
    expect(real.asked.length).toBe(lastTick + 1);
    expect(real.asked.every((tick, i) => tick === i)).toBe(true);
    console.log(`the whole take: ${lastTick} ticks; ${real.asked.length} pictures asked (ticks 0 to ${real.asked[real.asked.length - 1]}); ${seconds.whole.toFixed(1)} s in all, ${seconds.pictures.toFixed(1)} s of it the asking`);
  });

  it('meets the drawing contract at every one of them', () => {
    const told = real.runs.map((run) => `ticks ${run.from} to ${run.to} (${run.to - run.from + 1}): ${run.words}`);
    expect(told, `the page stops drawing at tick ${real.runs[0]?.from}`).toEqual([]);
  });

  it('is red at every tick where a drawing hands one part over twice: the broken copy', () => {
    const copy = broken as NonNullable<typeof broken>;
    expect(copy.runs).toHaveLength(1);
    expect([copy.runs[0].from, copy.runs[0].to]).toEqual([0, lastTick]);
    expect(copy.runs[0].words).toMatch(/stand twice in the list/);
  });
});
