// A person at the desktop beside the performer's whole take (./person.ts): a follower whose inputs of every tick
// come out of the desktop's own device (src/capture/desktop.ts: the keys, the mouse, the wheel, the buttons) is
// played beside the take, on the site itself. Held here: by his own inputs he comes to every state the take stands
// in, from the landing to the last, with no set-back and never set beside the take; and broken copies of the
// person fail: one whose mouse has no buttons, one with no mouse, one with no keys to walk.
// It measures this follower, tick for tick with the take. It is no page run: no page is opened and nothing drawn.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { DesktopDevice } from '../capture/desktop.ts';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import type { TickInputs } from './contract.ts';
import { PERSON, desktopNumbersOf, personFollows, personLines, type PersonRun } from './person.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allStates } from './table.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());

describe('a person at the desktop beside the whole take', () => {
  let inputs: TickInputs[] = [];
  let preset = '';
  let run: PersonRun;

  beforeAll(() => {
    const performed = perform(world, buildOf(world).wholeTake, cfg.seed);
    inputs = performed.played.inputs;
    preset = performed.list.preset;
    run = personFollows(world, cfg.seed, preset, inputs);
  });

  it('follows a take that is the whole route: it starts in the first state of the table and ends in its last', () => {
    expect(run.states[0].state).toBe(world.table.first);
    expect(run.takeEndedIn).toBe(run.states[run.states.length - 1].state);
    const outline = allStates(world.table).map((row) => row.id);
    expect(outline).toContain(run.takeEndedIn);
    expect(run.ticks).toBe(inputs.length);
  });

  it('comes to every state the take stands in by the inputs of the device alone, in the take\'s order, and ends where it ends', () => {
    const only = run.states.filter((s) => s.by === 'take only').map((s) => `${s.state}: ${s.why}`);
    expect(only, personLines(run).join('\n')).toEqual([]);
    expect(run.states.slice(1).every((s) => s.by === 'person' && s.personTick !== null)).toBe(true);
    expect(run.endedIn).toBe(run.takeEndedIn);
  });

  it('is never set beside the take, is set back nowhere the take is not, stands in no state the take does not, and the table refuses him nothing', () => {
    expect(run.setBeside).toBe(0);
    expect(run.setBacks).toEqual([]);
    expect(run.notSetBack).toEqual([]);
    expect(run.astray).toEqual([]);
    expect(run.refused).toBe(0);
  });

  it('stays by the take: his feet are never as far from the take\'s as a walker walks in one second', () => {
    const walk = (cfg as unknown as { walk: { walkSpeedMps: number } }).walk.walkSpeedMps;
    expect(walk).toBeGreaterThan(PERSON.runBehindM);
    expect(run.farthestM).toBeLessThan(walk);
  });

  it('gives only what the device gives: its head stands at one of the desktop\'s two heights and never leans, and its keys walk whole steps', () => {
    const n = desktopNumbersOf(world);
    // A device nobody has touched gives a head at the standing height.
    expect(new DesktopDevice(n).take().head.p[1]).toBe(n.eyeHeightM);
    // The inputs that reached his state over the first ticks, by the same call the whole run rests on.
    const seen: TickInputs[] = [];
    personFollows(world, cfg.seed, preset, inputs.slice(0, 3000), {}, (_take, _his, _given, his) => seen.push(his));
    expect(seen.length).toBe(3000);
    for (const t of seen) {
      expect([n.eyeHeightM, n.loweredHeadM]).toContain(t.head.p[1]);
      expect([t.head.p[0], t.head.p[2]]).toEqual([0, 0]);
      expect([-1, 0, 1]).toContain(t.move.forward);
      expect([-1, 0, 1]).toContain(t.move.right);
    }
  });

  it('a broken copy fails: a person whose mouse has no buttons takes nothing up, and the first state that waits for a hand is named', () => {
    const broken = personFollows(world, cfg.seed, preset, inputs.slice(0, 6000), { buttons: true });
    const only = broken.states.filter((s) => s.by === 'take only');
    expect(only.length).toBeGreaterThan(0);
    expect(broken.setBeside).toBeGreaterThan(0);
  });

  it('a broken copy fails: a person with no keys to walk never leaves the boat', () => {
    const broken = personFollows(world, cfg.seed, preset, inputs.slice(0, 3000), { walkKeys: true });
    expect(broken.states.filter((s) => s.by === 'take only').length).toBeGreaterThan(0);
    expect(broken.fellBehind.length).toBeGreaterThan(0);
  });

  it('a broken copy fails: a person with no mouse turns nowhere and aims no hand', () => {
    const broken = personFollows(world, cfg.seed, preset, inputs.slice(0, 6000), { mouse: true });
    expect(broken.states.filter((s) => s.by === 'take only').length).toBeGreaterThan(0);
  });
});
