// The log run (area 5): every thing world/layout.json names for it. A thing that the bake's table holds a made
// file for is drawn as that file: the floor, the walls, the roof, the piers and the beam (./stone.ts), and the
// three spiked logs with their ropes (./logs.ts), each log where the slot and the tick have it, as its stand-in
// stood: the shape of the spiked log seen from above is the walk's, and the made log lies inside it.
// Once the walker is out of the temple all of it is drawn lower, by the metres the temple is down.
import type { FolderDrawing } from '../../core/draw.ts';
import { NO_TURN } from '../../core/draw.ts';
import { lowered } from '../escape/sinking.ts';
import { drawThings, standIn } from './blockout.ts';
import { withDressing } from './dressing.ts';
import { withLogs } from './logs.ts';
import { withStone } from './stone.ts';
import { logAt, logsOf, mechanism, UNIT, type LogRunSlot } from './system.ts';
import { withGrit } from '../escape/grit.ts';
import { withRattle } from '../escape/shudder.ts';

/** The log run as grey stand-ins alone, as the state has it: what the made things are laid over, thing for thing. */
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

/** The log run with its made stone, the logs still stand-ins: what the made logs are laid over. */
export const stone: FolderDrawing<LogRunSlot | undefined> = {
  slot: UNIT,
  draw: (part, tick, world) => withStone(grey.draw(part, tick, world), world.sources, (part ?? mechanism.rest(world)).sink?.downM ?? 0),
};

/** The log run with its made stone and each made log where its stand-in stood, on its ropes while it hangs: what the dressing is laid after. */
export const logged: FolderDrawing<LogRunSlot | undefined> = {
  slot: UNIT,
  draw(part, tick, world) {
    const slot = part ?? mechanism.rest(world);
    const logs = logsOf(world.sources).map((log, i) => ({ part: log.part, rest: log.solid.centre, hangs: logAt(slot, i, tick, world).stands !== 'down' }));
    return withLogs(stone.draw(part, tick, world), world.sources, logs);
  },
};

/** The log run as the page draws it: the made stone, the made logs, and after them the dressing (the roots through the roof's hole: ./dressing.ts), which is no thing of the layout and goes down with the temple as the stone does. */
export const drawing: FolderDrawing<LogRunSlot | undefined> = {
  slot: UNIT,
  // At a shudder of the escape the log run's named things rattle off their places for a while (../escape/shudder.ts).
  // After everything else the bursts of grit that fall in the log run with the escape's small debris (../escape/grit.ts).
  draw: (part, tick, world) => withGrit(withRattle(withDressing(logged.draw(part, tick, world), world.sources, (part ?? mechanism.rest(world)).sink?.downM ?? 0), UNIT, part, tick, world), part, tick, world),
};
