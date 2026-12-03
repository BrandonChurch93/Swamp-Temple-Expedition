// The log run (area 5) as grey stand-ins: every thing world/layout.json names for it, at its size and place, and
// the three logs where the slot and the tick have them, each with the shape of the spiked log seen from above.
// Once the walker is out of the temple all of it is drawn lower, by the metres the temple is down.
import type { FolderDrawing } from '../../core/draw.ts';
import { NO_TURN } from '../../core/draw.ts';
import { lowered } from '../escape/sinking.ts';
import { drawThings, standIn } from './blockout.ts';
import { logAt, logsOf, mechanism, UNIT, type LogRunSlot } from './system.ts';

export const drawing: FolderDrawing<LogRunSlot | undefined> = {
  slot: UNIT,
  draw(part, tick, world) {
    const slot = part ?? mechanism.rest(world);
    const logs = logsOf(world.sources);
    return lowered(drawThings(world.sources, UNIT, (thing) => {
      const log = logs.findIndex((l) => l.part === thing.part);
      if (log < 0) return undefined;
      const { shape } = logAt(slot, log, tick, world);
      return [{ ...standIn(thing), shape: { kind: 'box', size: shape.size }, pose: { p: shape.centre, q: [...NO_TURN] } }];
    }), slot.sink);
  },
};
