// Addendum 009, rule 8. A short numerical fixture, not a walk from the landing.
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import type { HandsSlot } from '../hands/slot.ts';
import { areaOf, slotAt } from '../scenes/logrun/blockout.ts';
import { boarding, boatOf, lengthOf, mechanism, UNIT, waveAt, waveCues, wayOut, type EscapeSlot } from '../scenes/escape/system.ts';
import { sinkingOf } from '../scenes/escape/sinking.ts';
import type { Vec3, WorldState } from '../walk/contract.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../walk/state.ts';
import { gatherSystems } from '../walk/systems.ts';
import { Ending, ENDED_WORDS, SessionEnding, SESSION_ENDED_WORDS, SESSION_HOLDING_WORDS } from './ending.ts';
import { START_PRESET } from './presets.ts';
import { walkSeam } from './walked.ts';

const escapeOf = (s: WorldState) => slotOf<EscapeSlot & { sink?: { downM: number } }>(s, UNIT);
const handsOf = (s: WorldState) => slotOf<HandsSlot>(s, 'hands');
const samePoint = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-8;

it('carries the idol through passage before After, then allows a fresh landing', () => {
  const sources = readWalkSources(resolve(__dirname, '../..'));
  const { config } = sources;
  const world = makeWorld(sources, gatherSystems());
  const engine = config.engine as typeof config.engine & { standInRoundSidesCount: number; headsetAgainHoldSeconds: number };
  const seam = walkSeam(world, [], { roundSides: engine.standInRoundSidesCount });
  const hz = config.clock.tickHz;
  const hold = Math.round(engine.headsetAgainHoldSeconds * hz);
  const speed = Number(config.units[UNIT].build?.boatSpeedMps);
  const length = lengthOf(boatOf(sources).line);
  const settled = sinkingOf(world).settledM;
  const board = boarding(sources, world.table);
  const look = world.table.areas.flatMap(a => a.acts).find(a => a.to === 'escape.away' && a.from !== a.to)!;
  expect(world.table.beds.filter(b => b.cue === 'M08').map(b => b.starts)).toEqual([look.id]);
  const ids = waveCues(world);
  expect(ids).toEqual(['E14', 'E15', 'E16']);
  expect(hold).toBeGreaterThan(1);
  expect(speed).toBeGreaterThan(0);

  // Like escape.test.ts:ride, place the initial fixture ashore. Keep the hand
  // system as well as the scenes. Close the actual preset owner and never let go.
  const way = wayOut(sources), from = areaOf(sources, UNIT).boat_from_index!;
  const shore = way[from - 2], onto = way[from - 1];
  const dx = onto[0] - shore[0], dz = onto[2] - shore[2];
  const base = makeState(world, config.seed, UNIT);
  const owners = (s: WorldState) => (['main', 'other'] as const).filter(h => handsOf(s).hands[h].holds === 'idol');
  const held = owners(base);
  expect(held).toHaveLength(1);
  const still = stillInputs(world);
  still.grip[held[0]] = true;
  const forward = { ...still, move: { forward: 1, right: 0, run: false } };
  let state: WorldState = {
    ...base,
    walker: {
      ...base.walker, feet: [shore[0], shore[1], shore[2]],
      rig: { p: [shore[0], shore[1], shore[2]], yawDeg: Math.atan2(-dx, -dz) * 180 / Math.PI },
      table: { ...base.walker.table, at: board.from },
    },
    slots: { ...base.slots, [UNIT]: slotAt(mechanism, world, config.seed, board.from) },
  };
  const limit = Math.ceil(hz * (Math.hypot(dx, dz) / config.walk.wadeSpeedMps + length / speed)) + 2 * hold + hz;
  expect(Number.isSafeInteger(limit)).toBe(true);
  const page = new Ending(), continuous = new SessionEnding(hold), interrupted = new SessionEnding(hold);
  const heard: { cue: string; tick: number }[] = [], notices: number[] = [], looks: number[] = [];
  const moments = (m: number) => {
    const w = waveAt(m, world);
    return [m > 0, w.frontM >= w.nearM, w.frontM > w.farM];
  };
  let passage = -1, first = -1, aboardAt = -1;
  let checkedLag = false, checkedRest = false;
  const fresh = () => {
    const next = seam.make(config.seed, START_PRESET);
    expect([next.tick, next.preset, next.walker.table.at, escapeOf(next).boatM, seam.ended!(next)])
      .toEqual([0, START_PRESET, 'landing.boat', 0, false]);
    expect(owners(next)).toEqual([]);
  };
  for (let i = 0; i < limit; i++) {
    const before = state, prior = escapeOf(before);
    const ashore = !board.carried.includes(before.walker.table.at);
    const distance = Math.hypot(before.walker.feet[0] - onto[0], before.walker.feet[2] - onto[2]);
    const result = stepState(world, before, ashore && distance >= config.walk.bodyWidthM ? forward : still);
    state = result.state;
    const now = escapeOf(state), tick = state.tick;
    const palm = handsOf(state), idol = palm.things.idol;
    if (state.walker.table.tools.idol !== 'hand' || !state.walker.grip[held[0]] ||
        idol.place !== 'hand' || !idol.pose || owners(state).length !== 1 || palm.hands[held[0]].holds !== 'idol') {
      throw new Error('Idol lost at tick ' + tick);
    }
    const was = moments(prior.boatM), is = moments(now.boatM);
    const expected = ids.filter((_, n) => !was[n] && is[n]);
    const cues: string[] = [];
    for (const e of result.events) {
      if (e.kind === 'cue' && ids.includes(e.cue)) {
        expect(e.from).toBe(UNIT);
        cues.push(e.cue);
      }
      if (e.kind !== 'table' || e.event.kind !== 'moved') continue;
      if (e.act === board.act) {
        expect(aboardAt).toBe(-1);
        aboardAt = tick;
      }
      if (e.act === look.id) looks.push(tick);
    }
    if (cues.length || expected.length) expect(cues).toEqual(expected);
    for (const cue of cues) heard.push({ cue, tick });
    if (cues.includes(ids[0])) expect(aboardAt).toBe(tick);
    if (cues.includes(ids[2])) passage = tick;
    if (aboardAt >= 0) {
      const metres = Math.min(length, (tick - aboardAt + 1) * speed / hz);
      if (Math.abs(now.boatM - metres) > 1e-7) throw new Error('Boat travel at tick ' + tick);
      // Compare with the final walker from boarding through the short last step and rest.
      // The idol sits at its one palm, but only follows the yaw of that palm.
      const hands = state.walker.hands;
      for (const h of ['main', 'other'] as const) {
        if (!samePoint(palm.hands[h].pose.p, hands[h].p)) throw new Error(h + ' palm off at tick ' + tick);
      }
      if (idol.loose || !samePoint(idol.pose.p, hands[held[0]].p)) throw new Error('Idol off at tick ' + tick);
      // Broken control: one tick back while standing still on the moving deck.
      if (tick === aboardAt + 1) {
        const lag = handsOf(before);
        for (const h of ['main', 'other'] as const) expect(samePoint(lag.hands[h].pose.p, hands[h].p)).toBe(false);
        expect(samePoint(lag.things.idol.pose!.p, hands[held[0]].p)).toBe(false);
        checkedLag = true;
      }
      if (prior.boatM === length && now.boatM === length) checkedRest = true;
    }

    const ended = seam.ended!(state);
    const notice = page.after(ended);
    if (notice !== null) {
      expect(notice).toBe(ENDED_WORDS);
      notices.push(tick);
    }
    if (!ended) {
      if (first !== -1 || page.again('Enter', ended)) throw new Error('Invalid ending gate at tick ' + tick);
      for (const session of [continuous, interrupted]) {
        const early = session.after(ended, true);
        if (early.again || early.words !== null) throw new Error('Premature hold at tick ' + tick);
      }
      continue;
    }
    if (first === -1) {
      first = tick;
      expect(before.walker.table.at).toBe(look.from);
      expect(state.walker.table.at).toBe(look.to);
      expect(was[2]).toBe(true);
      expect(prior.sink?.downM).toBeCloseTo(settled, 8);
      expect(now.sink?.downM).toBeCloseTo(settled, 8);
      expect(passage).toBeGreaterThan(aboardAt);
      expect(first).toBe(passage + 1);
    }
    const age = tick - first + 1;
    // Independent branches sharing only the observed terminal flags. Pre-end
    // trigger time cannot count; releasing one tick short loses all progress.
    if (age <= hold) {
      const heldThrough = continuous.after(ended, true);
      expect(heldThrough).toEqual({ again: age === hold, words: age === hold ? null : SESSION_HOLDING_WORDS });
      if (heldThrough.again) fresh();
    }
    if (age <= 2 * hold) {
      const retry = interrupted.after(ended, age !== hold);
      expect(retry).toEqual({ again: age === 2 * hold,
        words: age === hold ? SESSION_ENDED_WORDS : age === 2 * hold ? null : SESSION_HOLDING_WORDS });
      if (retry.again) fresh();
    }
  }
  expect(first).toBeGreaterThan(0);
  expect([checkedLag, checkedRest]).toEqual([true, true]);
  expect(state.tick - first + 1).toBeGreaterThanOrEqual(2 * hold);
  expect(looks).toEqual([first]);
  const ordered = (events: typeof heard) => events.length === ids.length &&
    events.every((e, i) => e.cue === ids[i] && (!i || events[i - 1].tick < e.tick) && e.tick < looks[0]);
  expect(ordered(heard)).toBe(true);
  // Broken controls: lose passage, or report it in the very tick of After.
  expect(ordered(heard.filter(e => e.cue !== ids[2]))).toBe(false);
  expect(ordered(heard.map(e => e.cue === ids[2] ? { ...e, tick: looks[0] } : e))).toBe(false);
  expect(notices).toEqual([first]);
  expect(escapeOf(state).boatM).toBeCloseTo(length, 8);
  expect(page.again('Enter', seam.ended!(state))).toBe(true);
  fresh();
});
