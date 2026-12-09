// Scratch, never committed. The places of the pick-up messages, by code and without a draw: at every tick of the
// performer's whole take, and at the state of every row under `views` of the config that names a state. One line
// a message that has a place; the file it writes is named by PLACES_OUT. Tool: this file, run by vitest.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';
import { makeState, slotOf, stepState, stillInputs } from '../walk/state.ts';
import { HANDS } from './numbers.ts';
import type { HandsSlot } from './slot.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const out = process.env.PLACES_OUT ?? '';
const NO_CLOCK = 0;

it('writes where every message stands', () => {
  expect(out).not.toBe('');
  const lines: string[] = ['where\ttick\tid\tfloats\tshowing\tat\tletterHeightM\ttext'];
  const row = (where: string, tick: number, slot: HandsSlot): void => {
    for (const m of slot.messages) {
      if (m.at === null) continue;
      lines.push([where, tick, m.id, m.floats, m.showing, JSON.stringify(m.at), m.letterHeightM, m.text].join('\t'));
    }
  };
  let ticks = 0;
  const name = performBuild(world).wholeTake;
  perform(world, name, world.sources.config.seed, (_was, _inputs, state) => {
    ticks += 1;
    row('take:' + name, state.tick, slotOf<HandsSlot>(state, HANDS));
  });
  const takeLines = lines.length - 1;
  const raw = JSON.parse(readFileSync(resolve(root, 'config', 'showcase.json'), 'utf8')) as { views: Record<string, { state?: { preset: string; tick: number } }> };
  const views: string[] = [];
  for (const [view, v] of Object.entries(raw.views)) {
    if (!v.state) continue;
    let state = makeState(world, world.sources.config.seed, v.state.preset);
    for (let i = 0; i < v.state.tick; i += 1) state = stepState(world, state, stillInputs(world)).state;
    const before = lines.length;
    row('view:' + view, state.tick, slotOf<HandsSlot>(state, HANDS));
    views.push(view + ' ' + v.state.preset + ' ' + v.state.tick + ' ' + (lines.length - before));
  }
  lines.push('# take ' + name + ': ' + ticks + ' ticks, ' + takeLines + ' lines');
  lines.push('# views with a state: ' + views.length);
  for (const v of views) lines.push('# view ' + v);
  writeFileSync(out, lines.join('\n') + '\n');
  expect(ticks).toBeGreaterThan(0);
  expect(views.length).toBeGreaterThan(0);
}, NO_CLOCK);
