// The boardwalk as it is drawn (src/core/draw.ts): the built models of the bake's table, each where the layout has
// its thing, the piece of the vine curtain that the unit's slot says stands (from the first swing on its strands one by one: cut and falling where a swing went through them, hanging where none has yet), and a grey stand-in for every thing
// of area 2 of world/layout.json that no model stands for yet.
import { builtWaterOf, type BuiltModel, type DrawThing, type FolderDrawing, type StandIn } from '../../core/draw.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.boardwalk.build.models`).
import table from '../../../public/models/boardwalk/models.json';
import type { World } from '../../walk/contract.ts';
import { buildOf, partOf, thingOf, type UnitBuild } from '../area.ts';
import { cutStandIns, standInOf, stillStandIns, withPlatformFallbacks } from '../standins.ts';
import { CUT, acrossOf, cutBuildOf, fallTicks, type CutSlot } from '../cut.ts';
import { PIECES, builtModels, cutModels, cutNodes, standingModels, strandOf, strandsOf, takenBy, type ModelTable } from './models.ts';
import { UNIT, type BoardwalkSlot } from './system.ts';

// A sheet of water is handed in by the contract's built form (src/core/draw.ts, builtWaterOf): the same sheet at the same
// place, saying it is no stand-in, its surface the look's under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT,
// on ruling W3; the deputy's notes n3984 and n4001). A first pass, unjudged.
const sheetOf = (thing: StandIn): DrawThing => (thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

export const drawing: FolderDrawing<BoardwalkSlot> = {
  slot: UNIT,
  draw: (slot, tick, world): DrawThing[] => {
    const models = builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models);
    const built = new Set(models.map((model) => model.part));
    const standIns = [...stillStandIns(world.sources, UNIT), ...cutStandIns(slot.curtain, world, UNIT)].filter((thing) => !built.has(thing.part)).map(sheetOf);
    // Where a platform's file fails, the layout's box is drawn for it (BuiltModel.failedStandIn).
    return [...standIns, ...curtainModels(withPlatformFallbacks(world.sources, UNIT, models), slot.curtain, tick, world)];
  },
};

/**
 * The curtain as the slot has it at a tick (the lead's note n2400 of Dec 4, 2026, 5:47 AM MT, point 4: every swing
 * is seen to cut). Before the first swing the whole file stands; when the last swing's fall is over, the cut file.
 * Between them the cut file is drawn node by node: the strands a swing took (`takenBy`: the ones nearest to where
 * the blade's hand was) swing and fall from that swing's tick, by the share of the fall's time since; a strand no
 * counted swing took hangs where it hung, and falls with the cut itself where the table went on without the swings.
 * Read from the slot and the tick alone, never from a clock: the same on every run.
 */
export function curtainModels(models: readonly BuiltModel[], curtain: CutSlot, tick: number, world: World): BuiltModel[] {
  const total = fallTicks(world, UNIT);
  const passes = curtain.passes ?? [];
  if (curtain.cut && curtain.fallenTicks >= total) return standingModels(models, true);
  const vines = thingOf(world.sources, UNIT, CUT);
  const whole = !curtain.cut && passes.length === 0;
  let pieces: BuiltModel[];
  if (whole) {
    pieces = standingModels(models, false);
  } else {
    const taken = takenBy(strandsOf(cutNodes(table as ModelTable), (p) => acrossOf(vines, p)), passes, cutBuildOf(world.sources, UNIT).swings);
    const untaken = curtain.cut ? curtain.fallenTicks / total : 0;
    pieces = cutModels(models, table as ModelTable, (node) => {
      const strand = strandOf(node.node);
      const by = strand === null ? undefined : taken.get(strand);
      return by === undefined ? untaken : Math.min(1, Math.max(0, (tick - passes[by].tick) / total));
    });
  }
  if (!curtain.cut) {
    // One failed file needs one box, even when the cut file supplies many nodes.
    // Use the requested piece for the box. A retained whole takes priority in the loader.
    const part = partOf(UNIT, vines.name);
    for (const [i, model] of pieces.entries()) {
      if (model.unit !== UNIT || model.part !== part || model.piece === undefined) continue;
      const match = whole
        ? model.node === undefined && model.piece === PIECES.whole
        : model.node !== undefined && model.piece === `${PIECES.cut}:${model.node}`;
      if (!match) continue;
      const failedStandIn = standInOf(UNIT, vines, { piece: model.piece });
      pieces[i] = whole ? { ...model, failedStandIn } : { ...model, keepPieceWhileLoading: PIECES.whole, failedStandIn };
      break;
    }
  }
  return pieces;
}
