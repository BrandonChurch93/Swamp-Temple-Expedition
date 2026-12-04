// The log run (area 5): every thing world/layout.json names for it. A thing that the bake's table holds a made
// file for (./stone.ts: the floor, the walls, the roof, the piers and the beam, a first built pass) is drawn as
// that file; every other thing stays a grey stand-in at its size and place, and the three logs stand where the
// slot and the tick have them, each with the shape of the spiked log seen from above.
// Once the walker is out of the temple all of it is drawn lower, by the metres the temple is down.
import type { FolderDrawing } from '../../core/draw.ts';
import { NO_TURN } from '../../core/draw.ts';
import { lowered } from '../escape/sinking.ts';
import { drawThings, standIn } from './blockout.ts';
import { withStone } from './stone.ts';
import { logAt, logsOf, mechanism, UNIT, type LogRunSlot } from './system.ts';

/** The log run as grey stand-ins alone, as the state has it: what the made stone is laid over, thing for thing. */
export const grey: FolderDrawing<LogRunSlot | undefined> = {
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

export const drawing: FolderDrawing<LogRunSlot | undefined> = {
  slot: UNIT,
  draw: (part, tick, world) => withStone(grey.draw(part, tick, world), world.sources, (part ?? mechanism.rest(world)).sink?.downM ?? 0),
};
