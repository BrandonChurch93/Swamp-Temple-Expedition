// The set-back's sign (the deputy's note n3786 of Dec 10, 2026, piece 2: the flash drawn from walker.flashTicks).
// A hit, a fall or the rising water puts the walker back and sets `walker.flashTicks` to the ticks of
// danger.flashSeconds; the walk counts it down by one a tick (src/walk/state.ts; held by src/walk/setback.test.ts).
// Until now nothing outside the walk read it: a visitor who was caught saw the world jump and no sign of why.
//
// What is read here, by name:
//   - the state's own field `walker.flashTicks`, and the walk's numbers `table.numbers.flashSeconds` and
//     `tickSeconds` (danger.flashSeconds and clock.tickHz of the config);
//   - the engine's function `walkSeam(...).flash(state)` of src/capture/walked.ts: how strong the flash stands in
//     this state, from 0 (none) to 1 (whole);
//   - the engine's `flashStrength` and `Flash` of src/capture/flash.ts: the sum, and what the page is handed (a
//     strength where it changed, nothing where it stands as it stood).
// kit/02-SUBJECT.md: one short flash of the whole picture, never a strobe. kit/01-BRIEF.md: the performer is never
// caught, so the film has no flash: the whole take is played once in node and the seam is asked at every tick.
// No page, nothing drawn. The flash is not set off by a catch here: the count is laid into a state as a set-back
// lays it, and the walk's own step counts it down.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { Flash, flashStrength } from '../../src/capture/flash.ts';
import { ESCAPE_START_PRESET, START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import type { WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { enterPresets, makeState, makeWorld, setBackPresets } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) });

/** The ticks a set-back's flash lasts: danger.flashSeconds at the clock's rate, as the walk sets it (src/walk/state.ts). */
const WHOLE = Math.round(CONFIG.danger.flashSeconds * CONFIG.clock.tickHz);

/** Every preset the walk can enter by: the start, each unit's, the escape's, the set-back points, the states entered by name. */
const PRESETS: string[] = [...new Set([START_PRESET, ...Object.keys(CONFIG.units), ESCAPE_START_PRESET, ...setBackPresets(world).map((p) => p.name), ...enterPresets(world).map((p) => p.name)])];

/** The same state with the flash's count laid into it, as a set-back lays it. */
const caught = (state: WorldState, flashTicks: number): WorldState => ({ ...state, walker: { ...state.walker, flashTicks } });

describe('how strong the flash stands, as a sum', () => {
  it('is whole at the set-back\'s own count, none at 0, and the count\'s share of the whole between', () => {
    expect(WHOLE).toBeGreaterThan(1);
    expect(flashStrength(WHOLE, WHOLE)).toBe(1);
    expect(flashStrength(0, WHOLE)).toBe(0);
    for (let n = 1; n < WHOLE; n += 1) expect(flashStrength(n, WHOLE)).toBeCloseTo(n / WHOLE, 12);
  });

  it('never leaves 0 to 1, and is none where there is no count to share', () => {
    expect(flashStrength(WHOLE + 5, WHOLE)).toBe(1);
    expect(flashStrength(-3, WHOLE)).toBe(0);
    expect(flashStrength(3, 0)).toBe(0);
    expect(flashStrength(Number.NaN, WHOLE)).toBe(0);
  });
});

describe('the flash of a state, as the seam says it', () => {
  it('is none at every preset the walk can enter by', () => {
    expect(typeof page.flash).toBe('function');
    for (const name of PRESETS) expect(page.flash!(makeState(world, CONFIG.seed, name)), name).toBe(0);
  });

  it('is whole in a state a set-back has just made, and falls tick by tick to none as the walk counts down: one flash, never a strobe', () => {
    for (const name of [START_PRESET, ...setBackPresets(world).map((p) => p.name)]) {
      let state = caught(makeState(world, CONFIG.seed, name), WHOLE);
      expect(page.flash!(state), name).toBe(1);
      const seen: number[] = [];
      for (let n = 0; n < WHOLE + 3; n += 1) {
        state = page.step(state, page.still(state)).state;
        seen.push(page.flash!(state));
      }
      // It falls at every tick while it lasts, by the same share, and stands at none from the last tick of it on.
      for (let n = 0; n < WHOLE; n += 1) expect(seen[n], `${name}, tick ${n + 1}`).toBeCloseTo((WHOLE - n - 1) / WHOLE, 12);
      expect(seen.slice(WHOLE - 1), name).toEqual([0, 0, 0, 0]);
      for (let n = 1; n < seen.length; n += 1) expect(seen[n], name).toBeLessThanOrEqual(seen[n - 1]);
    }
  });
});

describe('what the page is handed', () => {
  it('nothing while there is no flash, each strength once as it changes, and none once at its end', () => {
    const flash = new Flash();
    expect(flash.after(0)).toBeNull();
    expect(flash.after(0)).toBeNull();
    expect(flash.after(1)).toBe(1);
    expect(flash.after(1)).toBeNull();
    expect(flash.after(0.5)).toBe(0.5);
    expect(flash.after(0)).toBe(0);
    expect(flash.after(0)).toBeNull();
    // A second set-back flashes again.
    expect(flash.after(1)).toBe(1);
  });
});

describe('through the performer\'s whole take', () => {
  let ticks = 0;
  let flashed = 0;
  let handed = 0;

  beforeAll(() => {
    const flash = new Flash();
    const see = (state: WorldState): void => {
      const strength = page.flash!(state);
      if (strength !== 0) flashed += 1;
      if (flash.after(strength) !== null) handed += 1;
    };
    perform(world, buildOf(world).wholeTake, world.sources.config.seed, (was, _inputs, state) => {
      if (ticks === 0) see(was);
      see(state);
      ticks += 1;
    });
  }, 600000);

  it('the performer is never caught: no tick of the take flashes, and the page is handed nothing', () => {
    expect(ticks).toBeGreaterThan(1);
    expect(flashed).toBe(0);
    expect(handed).toBe(0);
    console.log(`the whole take: ${ticks} ticks, ${flashed} with a flash`);
  });
});
