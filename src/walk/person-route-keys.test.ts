// A person at the desktop by keys, on a page that does not hold the mouse, beside the performer's whole take
// (./person.ts, PersonWay.keys): he turns and tilts the view by its four keys alone (src/capture/desktop.ts) and
// moves the mouse only to aim a hand, with that hand's key held; his pointer is a place on the page and never
// leaves it. Held here: so he still comes to every state the take stands in, from the landing to the last, with no
// set-back and never set beside the take; and a broken copy fails: on a page too small to aim a hand on he does not.
// It measures this follower, tick for tick with the take. It is no page run: no page is opened and nothing drawn.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { LOOK_DOWN_KEY, LOOK_UP_KEY, TURN_LEFT_KEY, TURN_RIGHT_KEY } from '../capture/desktop.ts';
import { lookOf } from '../capture/hand-rest.ts';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import type { TickInputs } from './contract.ts';
import { PERSON_PAGE, desktopNumbersOf, personFollows, personLines, type PersonRun } from './person.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());
const n = desktopNumbersOf(world);
const step = n.keyTurnDegreesPerTick ?? 0;
const page = { pageWidthPx: PERSON_PAGE.widthPx, pageHeightPx: PERSON_PAGE.heightPx };
/** The keys that give the mouse to a hand, and the four of the view. */
const AIM = ['KeyE', 'KeyQ'];
const VIEW = [TURN_LEFT_KEY, TURN_RIGHT_KEY, LOOK_UP_KEY, LOOK_DOWN_KEY];

describe('a person at the desktop by keys, his pointer on the page, beside the whole take', () => {
  let inputs: TickInputs[] = [];
  let preset = '';
  let run: PersonRun;
  /** What he did at the device, read from its calls alone. */
  const seen = { moves: 0, movesWithNoAimKey: 0, turns: new Set<number>(), turnsWithNoKey: 0, tiltMost: 0, tiltsWithNoKey: 0, least: [0, 0], most: [0, 0], viewKeyTicks: 0 };

  beforeAll(() => {
    const performed = perform(world, buildOf(world).wholeTake, cfg.seed);
    inputs = performed.played.inputs;
    preset = performed.list.preset;
    const down = new Set<string>();
    const at = [PERSON_PAGE.widthPx / 2, PERSON_PAGE.heightPx / 2];
    seen.least = [...at];
    seen.most = [...at];
    let tilt: number | null = null;
    run = personFollows(world, cfg.seed, preset, inputs, { keys: page }, (_take, his, _given, hisInputs, calls) => {
      for (const call of calls) {
        if ('key' in call) {
          if (call.down) down.add(call.key);
          else down.delete(call.key);
        } else if ('move' in call) {
          seen.moves += 1;
          if (!AIM.some((code) => down.has(code))) seen.movesWithNoAimKey += 1;
          at[0] += call.move[0];
          at[1] += call.move[1];
          seen.least = [Math.min(seen.least[0], at[0]), Math.min(seen.least[1], at[1])];
          seen.most = [Math.max(seen.most[0], at[0]), Math.max(seen.most[1], at[1])];
        }
      }
      // The view: the turn of this tick and the tilt of his head, and whether a key of the view was down for them.
      seen.turns.add(Math.round(hisInputs.turnDeg * 1e6) / 1e6);
      if (hisInputs.turnDeg !== 0 && !(down.has(TURN_LEFT_KEY) || down.has(TURN_RIGHT_KEY))) seen.turnsWithNoKey += 1;
      const now = lookOf(hisInputs.head.q).pitchDeg;
      if (tilt !== null && Math.abs(now - tilt) > 1e-6) {
        seen.tiltMost = Math.max(seen.tiltMost, Math.abs(now - tilt));
        if (!(down.has(LOOK_UP_KEY) || down.has(LOOK_DOWN_KEY))) seen.tiltsWithNoKey += 1;
      }
      tilt = now;
      if (VIEW.some((code) => down.has(code))) seen.viewKeyTicks += 1;
    });
  });

  it('comes to every state the take stands in, in the take\'s order, and ends where it ends', () => {
    const only = run.states.filter((s) => s.by === 'take only').map((s) => `${s.state}: ${s.why}`);
    expect(only, personLines(run).join('\n')).toEqual([]);
    expect(run.states.slice(1).every((s) => s.by === 'person' && s.personTick !== null)).toBe(true);
    expect(run.endedIn).toBe(run.takeEndedIn);
    expect(run.ticks).toBe(inputs.length);
  });

  it('is never set beside the take, is set back nowhere, stands in no state the take does not, and the table refuses him nothing', () => {
    expect(run.setBeside).toBe(0);
    expect(run.setBacks).toEqual([]);
    expect(run.notSetBack).toEqual([]);
    expect(run.astray).toEqual([]);
    expect(run.refused).toBe(0);
  });

  it('turns and tilts the view by its four keys alone: a turn is the keys\' share of a tick or none, and none comes without a key of the view down', () => {
    expect(step).toBeGreaterThan(0);
    expect([...seen.turns].sort((a, b) => a - b)).toEqual([-step, 0, step]);
    expect(seen.turnsWithNoKey).toBe(0);
    expect(seen.tiltMost).toBeGreaterThan(0);
    expect(seen.tiltMost).toBeLessThanOrEqual(step + 1e-6);
    expect(seen.tiltsWithNoKey).toBe(0);
    expect(seen.viewKeyTicks).toBeGreaterThan(0);
  });

  it('moves the mouse only with a hand\'s key held, and his pointer, from the middle of the page, never leaves it', () => {
    expect(seen.moves).toBeGreaterThan(0);
    expect(seen.movesWithNoAimKey).toBe(0);
    expect(seen.least[0]).toBeGreaterThanOrEqual(0);
    expect(seen.least[1]).toBeGreaterThanOrEqual(0);
    expect(seen.most[0]).toBeLessThanOrEqual(PERSON_PAGE.widthPx - 1);
    expect(seen.most[1]).toBeLessThanOrEqual(PERSON_PAGE.heightPx - 1);
    // What the run says of the pointer is what the calls say.
    expect(run.pointer).toMatchObject({ page: [PERSON_PAGE.widthPx, PERSON_PAGE.heightPx], least: seen.least, most: seen.most });
  });

  it('a broken copy fails: on a page too small to aim a hand on, he does not come to every state', () => {
    const cramped = personFollows(world, cfg.seed, preset, inputs, { keys: { pageWidthPx: 2, pageHeightPx: 2 } });
    expect(cramped.states.filter((s) => s.by === 'take only').length).toBeGreaterThan(0);
    expect(cramped.pointer?.heldAtEdge).toBeGreaterThan(0);
  });
});
