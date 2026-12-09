// Scratch, never committed. A control for zz-places.test.ts: by code and without a draw, at the start of every
// unit's preset each hand that holds a thing lets it go before him (as tests/hands/reading-places.test.mjs does
// on the page), and when its dropped words show, every message that has a place and every thing's place are
// written down. The file it writes is named by CONTROL_OUT. Tool: this file, run by vitest.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { handHeld } from '../capture/hand-rest.ts';
import { worldOf } from '../perform/perform-node.ts';
import type { TickInputs } from '../walk/contract.ts';
import { makeState, slotOf, stepState } from '../walk/state.ts';
import { HANDS, HAND_NAMES, type HandName } from './numbers.ts';
import type { HandsSlot } from './slot.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const out = process.env.CONTROL_OUT ?? '';
const NO_CLOCK = 0;
/** How far down before him the hand is held that lets a thing go, in degrees, and the ticks of the letting go. The file's own. */
const LET_GO_PITCH_DEG = -35;
const LET_GO_TICKS = { out: 6, open: 26, back: 30 };

it('writes where the dropped words stand when a hand lets its thing go at the start of every unit', () => {
  expect(out).not.toBe('');
  const config = world.sources.config;
  const eye = config.walk.eyeHeightM;
  const head = { p: [0, eye, 0] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] };
  const held = (hold: { yawDeg: number; pitchDeg: number; reachM: number }) => Object.fromEntries(HAND_NAMES.map((h) => [h, handHeld(h, head.p, 0, config.engine, hold)])) as TickInputs['hands'];
  const atRest = () => held({ yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM });
  const heldOut = () => held({ yawDeg: 0, pitchDeg: LET_GO_PITCH_DEG, reachM: config.engine.desktopHandFarM });
  const grips = (open: HandName[]) => Object.fromEntries(HAND_NAMES.map((h) => [h, !open.includes(h)])) as TickInputs['grip'];
  const inputs = (hands: TickInputs['hands'], grip: TickInputs['grip']): TickInputs => ({ head, hands, grip, move: { forward: 0, right: 0, run: false }, turnDeg: 0 });
  const dropTicks = Math.ceil(config.messages.dropSeconds * config.clock.tickHz);
  const lines: string[] = ['where\ttick\tkind\tid\tfloatsOrPlace\tshowing\tat\ttext'];
  let cases = 0;
  for (const preset of Object.keys(config.units)) {
    let start;
    try { start = makeState(world, config.seed, preset); } catch (e) { lines.push('# ' + preset + ': no state: ' + String((e as Error).message).slice(0, 120)); continue; }
    let first = start;
    for (let i = 0; i < 4; i += 1) first = stepState(world, first, inputs(atRest(), grips([]))).state;
    const inHand = Object.entries(slotOf<HandsSlot>(first, HANDS).things).filter(([, t]) => t.place === 'hand').map(([id]) => id);
    if (inHand.length === 0) { lines.push('# ' + preset + ': no hand holds a thing here'); continue; }
    for (const hand of HAND_NAMES) {
      let state = first;
      const t0 = first.tick;
      const bound = t0 + LET_GO_TICKS.back + dropTicks + 2 * config.clock.tickHz;
      const shows = (): boolean => slotOf<HandsSlot>(state, HANDS).messages.some((m) => m.id.endsWith('.dropped') && m.showing);
      while (!shows() && state.tick < bound) {
        const t = state.tick + 1 - t0;
        const now = t >= LET_GO_TICKS.back ? inputs(atRest(), grips([hand])) : t >= LET_GO_TICKS.open ? inputs(heldOut(), grips([hand])) : t >= LET_GO_TICKS.out ? inputs(heldOut(), grips([])) : inputs(atRest(), grips([]));
        state = stepState(world, state, now).state;
      }
      const slot = slotOf<HandsSlot>(state, HANDS);
      const where = 'control:' + preset + '.' + hand;
      cases += 1;
      for (const [id, t] of Object.entries(slot.things)) lines.push([where, state.tick, 'thing', id, t.place, '', t.pose ? JSON.stringify(t.pose.p) : 'null', ''].join('\t'));
      for (const m of slot.messages) if (m.at !== null) lines.push([where, state.tick, 'words', m.id, m.floats, m.showing, JSON.stringify(m.at), m.text].join('\t'));
    }
  }
  lines.push('# cases: ' + cases);
  writeFileSync(out, lines.join('\n') + '\n');
  expect(cases).toBeGreaterThan(0);
}, NO_CLOCK);
