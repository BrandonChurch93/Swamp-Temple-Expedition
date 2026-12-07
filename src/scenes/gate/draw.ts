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
// And the vines and roots over the door as made files (the lead's note n2610 of Dec 4, 2026, 6:51 PM MT, point 4):
// whole before the cut, in pieces that swing and fall while they are cut, the cut file after (./vines.ts), in the
// place of their grey slab. The layout's box stays the walk's solid until the cut.
import { NO_TURN, type DrawThing, type FolderDrawing, type StandIn } from '../../core/draw.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.gate.build.models`).
import table from '../../../public/models/gate/models.json';
import { buildOf, partOf, thingOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
import { cutStandIns, standInOf, stillStandIns } from '../standins.ts';
import { carriedBy, stoneOf } from './stone.ts';
import { UNIT, discSize, doorOffset, type GateSlot } from './system.ts';
import { vinesModels, vinesOf } from './vines.ts';

export const drawing: FolderDrawing<GateSlot> = {
  slot: UNIT,
  draw: (slot, tick, world): DrawThing[] => {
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
    // The round door is the one thing of the stone that moves: where the bake's table hands in a file under its part
    // (it does, on a stone that main's look holds; the lead's note n2940, point 3), that file is drawn where the
    // door has rolled to, in the place of its stand-in; without such a file the door keeps its stand-in.
    const laid = stoneOf(world.sources);
    const rolled = carriedBy(laid, partOf(UNIT, door.name), by);
    const stone = laid.filter((model) => !rolled.some((moved) => moved.part === model.part));
    const still = stillStandIns(world.sources, UNIT).filter((thing) => !dressing.some((model) => model.part === thing.part) && !stone.some((model) => model.part === thing.part));
    // The vines: their made files where the row hands them in, else their grey stand-ins.
    const made = vinesOf(world.sources);
    const vines = made.length > 0 ? vinesModels(made, slot.vines, tick, world) : cutStandIns(slot.vines, world, UNIT);
    return [...still, ...vines, ...(rolled.length > 0 ? rolled : [standInOf(UNIT, door, { by })]), ...disc, ...dressing, ...stone];
  },
};
