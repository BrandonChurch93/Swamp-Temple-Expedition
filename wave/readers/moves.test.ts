// A reader (the deputy's note n3581, point 1): the move of every made file the escape's page draws, at every state of
// the table, in each the blocks before their fall, half way, down, and down with the temple settled, and at nine places
// of the boat on its line and at the boat's metre 10.5; one line a made file, written to the file MOVES_OUT names.
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { BuiltModel } from '../../../src/core/draw.ts';
import { slotAt, withSink } from '../../../src/scenes/logrun/blockout.ts';
import { sinkingOf } from '../../../src/scenes/escape/sinking.ts';
import { drawing } from '../../../src/scenes/escape/draw.ts';
import { SEED, sources, world } from '../../../tests/scenes/checks.ts';
import { boatOf, lengthOf, mechanism, type EscapeSlot } from '../../../src/scenes/escape/system.ts';

it('writes the moves', () => {
  const sinking = sinkingOf(world);
  const length = lengthOf(boatOf(sources).line);
  const places = [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (length * i) / 8), 10.5, length / 3];
  const lines: string[] = [];
  for (const state of world.table.areas.flatMap((area) => area.states)) {
    const slot = slotAt(mechanism, world, SEED, state.id) as EscapeSlot;
    const down = withSink({ ...slot, fallen: slot.fell.map(() => 1) }, { fromM: sinking.fromM, downM: sinking.settledM });
    const kinds: [string, EscapeSlot][] = [['as-is', slot], ...[0, 0.5, 1].map((share): [string, EscapeSlot] => [`fallen-${share}`, { ...slot, fallen: slot.fell.map(() => share) }]), ['down', down]];
    for (const [kind, of] of kinds) for (const boatM of places) {
      const list = drawing.draw({ ...of, boatM }, 0, world).filter((t): t is BuiltModel => t.is === 'model');
      for (const m of list) lines.push([state.id, kind, boatM, m.part, JSON.stringify(m.pose.p), JSON.stringify(m.pose.q)].join('\t'));
    }
  }
  expect(lines.length).toBeGreaterThan(0);
  writeFileSync(process.env.MOVES_OUT!, lines.join('\n') + '\n');
});
