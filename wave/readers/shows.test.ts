// A reader (n3567 pt 4: "one frame where the wave shows"): the performer's whole take played once; one line for every
// tick at which the escape has the wave in the scene: the tick, the boat's metres, the eyes, how far the wave's
// stand-in place lies from the eyes and at what angle off the line of sight. Written to the file SHOWS_OUT names.
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { standInsOf } from '../../../src/core/draw.ts';
import { greyDrawing } from '../../../src/scenes/escape/draw.ts';
import { SEED, sources } from '../../../tests/scenes/checks.ts';
import { travellers, UNIT, type EscapeSlot } from '../../../src/scenes/escape/system.ts';
import { buildOf as performBuildOf } from '../../../src/perform/numbers.ts';
import { perform } from '../../../src/perform/take.ts';
import { makeWorld } from '../../../src/walk/state.ts';
import { gatherSystems } from '../../../src/walk/systems.ts';
import { turnedBy } from '../../../src/walk/geometry.ts';

it('writes the ticks at which the wave shows', () => {
  const built = makeWorld(sources, gatherSystems());
  const wave = travellers(built).filter((t) => t.inRoom < 0).map((t) => t.thing.part)[0];
  const lines: string[] = [];
  let ticks = 0;
  perform(built, performBuildOf(built).wholeTake, SEED, (_was, _inputs, state) => {
    ticks += 1;
    const slot = state.slots[UNIT] as EscapeSlot | undefined;
    if (!slot) return;
    const box = standInsOf(greyDrawing(slot, built)).find((s) => s.part === wave);
    if (!box) return;
    const head = state.walker.head;
    const f = turnedBy([0, 0, -1], head.q);
    const d = [box.pose.p[0] - head.p[0], box.pose.p[1] - head.p[1], box.pose.p[2] - head.p[2]];
    const far = Math.hypot(d[0], d[1], d[2]);
    const angle = (Math.acos(Math.max(-1, Math.min(1, (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / far))) * 180) / Math.PI;
    lines.push([state.tick, slot.boatM, JSON.stringify(head.p.map((v) => +v.toFixed(3))), JSON.stringify(box.pose.p.map((v) => +v.toFixed(3))), far.toFixed(2), angle.toFixed(1)].join('\t'));
  });
  expect(lines.length).toBeGreaterThan(0);
  writeFileSync(process.env.SHOWS_OUT!, `ticks ${ticks}\n` + lines.join('\n') + '\n');
}, 600000);
