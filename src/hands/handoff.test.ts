// A stow and a draw can both succeed in one sample. At the sill the
// receiving hand can already be pointing the blade into the first rope.
import { describe, expect, it, vi } from 'vitest';
import { HAND_NAMES, handsWith, swingShape, swingSpeedMps } from './shapes.ts';
import type { HandName, Vec3 } from '../walk/contract.ts';
import { makeState, setBackPresets } from '../walk/state.ts';
import { SLOW_TEST_MS } from '../walk/testworld.ts';
import { refusedIn, SEED } from '../../tests/scenes/checks.ts';
import { Walk } from '../../tests/scenes/hands-walk.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const [first, second] = HAND_NAMES;
const sill = 'logrun.sill';
const blade = 'machete';
const draw = [1, 'hold', blade, true];
const release = [2, 'stow', blade, true];
const transfer = [draw, release, [2, 'hold', blade, true]];

function check(walk: Walk, acts: unknown[][], cut = false) {
  expect(walk.log.map(({ tick, input, ok }) => [tick, input.verb, input.thing, ok])).toEqual(acts);
  expect(refusedIn(walk.events)).toEqual([]);
  expect(walk.events.some(e => e.kind === 'setBack')).toBe(false);
  expect(walk.at).toBe(cut ? 'logrun.cut1' : sill);
  expect(walk.now.slots.logrun).toMatchObject({ down: cut ? [0] : [] });
}

function quiet(walk: Walk, hand: HandName) {
  expect(walk.tools[blade]).toBe('hand');
  expect(handsWith(walk.hands, blade)).toEqual([hand]);
  expect(walk.hands.things[blade]).toMatchObject({ place: 'hand', lastHand: hand, loose: false });
  expect(walk.hands.blade).toMatchObject({ hand, swings: false });
  expect(swingSpeedMps(walk.hands)).toBe(0);
  expect(swingShape(walk.hands, walk.of)).toBeNull();
}

function exchange(giver: HandName, receiver: HandName, forwardM: number) {
  const walk = new Walk({ page: true });
  const preset = setBackPresets(walk.of).find(({ row }) => row.to === sill);
  if (!preset) throw new Error('Missing Log Run sill');
  walk.now = makeState(walk.of, SEED, preset.name);
  const grip = walk.hands.things[blade].pose;
  if (!grip || walk.tools[blade] !== 'rides') throw new Error('Expected a sheathed machete');
  const [x, y, z] = grip.p;
  const waiting: Vec3 = [x, y + 0.16, z - forwardM];
  walk.beat({ [giver]: { at: grip.p, closed: true }, [receiver]: { at: waiting, closed: false } });
  check(walk, [draw]);
  quiet(walk, giver);
  const parked: Vec3 = [...walk.hands.hands[receiver].pose.p];

  // Only the giver moves: 8 cm in one tick, fast enough to count as a
  // swing if still held. The receiving hand closes without moving.
  walk.beat({ [giver]: { at: [x, y, z - 0.08], closed: false }, [receiver]: { closed: true } });
  expect(walk.hands.hands[receiver].pose.p).toEqual(parked);
  return { walk, waiting: parked };
}

describe('machete motion belongs to the hand that made it', () => {
  it('does not cut on transfer, even on the next tick when the scene reads the blade', () => {
    const { walk } = exchange(first, second, 0.30);
    check(walk, transfer);
    quiet(walk, second);
    walk.beat();
    check(walk, transfer);
    quiet(walk, second);
  });

  // At 30 cm the tip reaches 2 cm into the rope contact box. At 24 cm
  // it stops 4 cm short. The stroke changes only the lateral position.
  for (const [forwardM, hits] of [[0.30, true], [0.24, false]] as const) {
    it(`keeps the first real stroke, which ${hits ? 'cuts' : 'misses'} while the other hand draws the light`, () => {
      const { walk, waiting: [x, y, z] } = exchange(first, second, forwardM);
      check(walk, transfer);
      quiet(walk, second);
      walk.beat({ [second]: { at: [x - 0.10, y, z] }, [first]: { at: walk.hands.rides.lantern, closed: true } });
      const held = [...transfer, [3, 'hold', 'lantern', true]];
      check(walk, held);
      expect(handsWith(walk.hands, 'lantern')).toEqual([first]);
      expect(handsWith(walk.hands, blade)).toEqual([second]);
      expect(swingSpeedMps(walk.hands)).toBeCloseTo(0.10 / walk.of.tickSeconds, 8);
      expect(swingShape(walk.hands, walk.of)).not.toBeNull();
      walk.beat();
      const result = hits ? [...held, [4, 'cut', 'rope', true]] : held;
      check(walk, result, hits);
      quiet(walk, second);
      walk.beat();
      check(walk, result, hits);
    });
  }

  it('does not replay an earlier close after a later stow; a fresh grip draws quietly', () => {
    const { walk } = exchange(second, first, 0.30);
    const stowed = [draw, release];
    for (let i = 0; i < 2; i++) {
      check(walk, stowed);
      expect(walk.tools[blade]).toBe('rides');
      expect(handsWith(walk.hands, blade)).toEqual([]);
      expect(walk.hands.blade).toBeNull();
      walk.beat();
    }
    walk.beat({ [first]: { closed: false } });
    walk.beat({ [first]: { closed: true } });
    const redrawn = [...stowed, [6, 'hold', blade, true]];
    check(walk, redrawn);
    quiet(walk, first);
    walk.beat();
    check(walk, redrawn);
    quiet(walk, first);
  });
});
