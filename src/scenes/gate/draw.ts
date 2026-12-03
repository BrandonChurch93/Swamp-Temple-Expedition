// The gate, drawn as grey stand-ins (src/core/draw.ts): every thing of area 4 of world/layout.json at its size
// and place, the vines over the door as the slot has them, the round door where it has rolled to, and the disc
// in its socket once it is fitted. Nothing here is built (addendum 005, rule 55).
import { NO_TURN, type FolderDrawing, type StandIn } from '../../core/draw.ts';
import { partOf, thingOf } from '../area.ts';
import { cutStandIns, standInOf, stillStandIns } from '../standins.ts';
import { UNIT, discSize, doorOffset, type GateSlot } from './system.ts';

export const drawing: FolderDrawing<GateSlot> = {
  slot: UNIT,
  draw: (slot, _tick, world) => {
    const door = thingOf(world.sources, UNIT, 'door');
    const by = doorOffset(slot, world);
    const { acrossM, thickM } = discSize(world.sources);
    // The disc sits in the hole of the door, its face out of the door's front by half its own thickness.
    const disc: StandIn[] = slot.disc === 'none' ? [] : [{
      is: 'standin', part: partOf(UNIT, door.name), unit: UNIT, standIn: true, piece: 'disc',
      shape: { kind: 'cylinder', size: [acrossM, acrossM, thickM], axis: 'z' },
      pose: { p: [door.centre[0] + by[0], door.centre[1] + by[1], door.centre[2] + (door.size?.[2] ?? 0) / 2 + by[2]], q: NO_TURN },
    }];
    return [...stillStandIns(world.sources, UNIT), ...cutStandIns(slot.vines, world, UNIT), standInOf(UNIT, door, { by }), ...disc];
  },
};
