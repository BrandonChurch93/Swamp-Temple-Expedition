// The gate, drawn as grey stand-ins (src/core/draw.ts): every thing of area 4 of world/layout.json at its size
// and place, the vines over the door as the slot has them, the round door where it has rolled to, and the disc
// in its socket once it is fitted. None of those is built (addendum 005, rule 55). With them the dressing of the
// temple front, built by script (the lead's ruling of Dec 3, 2026, 4:52 PM MT): roots over the temple top and
// beside the door, bare limbs with hanging moss, more trunks in the fog and a far canopy. The dressing stands for
// no thing of the layout, moves with no state and stops nobody: it is drawn, and it is no floor and no solid.
// And the roof tree itself (the lead's note of 5:28 PM MT): a foot of flanges, a low fork, limbs and leaves of its
// own, drawn in the place of the layout's cylinder. The cylinder stays the walk's solid (src/scenes/area.ts).
// And the stone itself, a first built pass (the lead's note n2500 of Dec 4, 2026, 2:38 PM MT): the tiers, the top
// blocks, the jambs, the lintel, the wall above it, the paving and the sill, each drawn as its made file in the
// place of its grey box (./stone.ts). The boxes stay the walk's solids and floors.
import { NO_TURN, type DrawThing, type FolderDrawing, type StandIn } from '../../core/draw.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.gate.build.models`).
import table from '../../../public/models/gate/models.json';
import { buildOf, partOf, thingOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
import { cutStandIns, standInOf, stillStandIns } from '../standins.ts';
import { stoneOf } from './stone.ts';
import { UNIT, discSize, doorOffset, type GateSlot } from './system.ts';

export const drawing: FolderDrawing<GateSlot> = {
  slot: UNIT,
  draw: (slot, _tick, world): DrawThing[] => {
    const door = thingOf(world.sources, UNIT, 'door');
    const by = doorOffset(slot, world);
    const { acrossM, thickM } = discSize(world.sources);
    // The disc sits in the hole of the door, its face out of the door's front by half its own thickness.
    const disc: StandIn[] = slot.disc === 'none' ? [] : [{
      is: 'standin', part: partOf(UNIT, door.name), unit: UNIT, standIn: true, piece: 'disc',
      shape: { kind: 'cylinder', size: [acrossM, acrossM, thickM], axis: 'z' },
      pose: { p: [door.centre[0] + by[0], door.centre[1] + by[1], door.centre[2] + (door.size?.[2] ?? 0) / 2 + by[2]], q: NO_TURN },
    }];
    const dressing = builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models);
    // A thing of the layout that a model is built for (the roof tree: its cylinder is its solid, not its shape) is
    // drawn as that model, under the thing's own part id, and its grey stand-in is not drawn beside it.
    const stone = stoneOf(world.sources);
    const still = stillStandIns(world.sources, UNIT).filter((thing) => !dressing.some((model) => model.part === thing.part) && !stone.some((model) => model.part === thing.part));
    return [...still, ...cutStandIns(slot.vines, world, UNIT), standInOf(UNIT, door, { by }), ...disc, ...dressing, ...stone];
  },
};
