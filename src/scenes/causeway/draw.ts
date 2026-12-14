// The causeway as it is drawn (src/core/draw.ts): every head that has a built form as its model where the layout
// has the thing it stands for (./sample/head.ts: the sample head, the lead's note n2340, Dec 4, 2026, 3:55 AM MT,
// point 2; the other upright heads as variants of it, the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2),
// the plinths, the fallen heads and the stone floors and walls that have one (the steps, the paved way, the kerbs,
// the side walls and the wings: the lead's notes n2550 and n2570, Dec 4, 2026), the thick vines as the unit's slot has them, and a grey stand-in for every other thing of area 3 of
// world/layout.json. A head is handed in with no tier named: its list of files by tier goes with it, and the
// drawer draws the file of the page's tier, as it does for every built thing of the near scenes. A part that has
// a model hands in no stand-in.
// The thick vines are scenes_near_builder's to build (the lead's notes n2660 and n2740, Dec 4, 2026): its table
// (`units.causeway.build.vinesModels`) says which files there are, by its own names. Here each row of that table is
// drawn at the state its piece names (a row with no piece, or the whole piece, while the vines are whole; the cut
// piece from the cut on), and where the table has no row for a state, the grey pieces of the slot stand as before.
// From the cut until the fall's time is over (the slot's `fallenTicks`), the cut file is drawn node by node, each
// node where the table's row has it at that share of the fall (../boardwalk/moves.ts): the cut lengths fall by the
// ticks of the slot and come to rest where the file has them (the lead's ruling of Dec 9, 2026, 2:28 PM MT; these
// lines are scenes_near_builder's, by leave of hero_builder, the deputy's note n3545).
// Nothing here knows where a stem or a leaf lies: that is the file's.
import { builtWaterOf, turnAboutY, type BuiltModel, type BuiltWater, type DrawThing, type FolderDrawing, type StandIn } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import vinesTable from '../../../public/models/boardwalk/causeway.models.json';
import { areaOf, buildOf, partOf, solidOf, type UnitBuild } from '../area.ts';
import { builtModels, fallingModels, PIECES, type ModelTable } from '../boardwalk/models.ts';
import { fallTicks, type CutSlot } from '../cut.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import fallsRecord from './falls.json';
import pond from './pond.json';
import { builtHeads, stone } from './sample/head.ts';
import { UNIT, type CausewaySlot } from './system.ts';

/** The built files of the thick vines that stand at a state of the cut, as scenes_near_builder's table names them: none where the table has no row for that state. */
export function builtVines(sources: WalkSources, cut: boolean): BuiltModel[] {
  const all = builtModels(vinesTable as ModelTable, buildOf<UnitBuild & { vinesModels: string }>(sources, UNIT).vinesModels);
  return all.filter((model) => (cut ? model.piece === PIECES.cut : model.piece !== PIECES.cut));
}

/**
 * The thick vines as the slot has them. While they are whole, and from the tick at which the fall's time is over,
 * the files of that state as they are. Between them (from the cut on, while the slot's `fallenTicks` is under the
 * fall's ticks) the cut file node by node, each at that share of the fall's time: at the tick of the cut every
 * length hangs where it hung in the whole vines. Read from the slot alone, never from a clock: the same on every run.
 */
export function vinesAt(vines: CutSlot, world: World): BuiltModel[] {
  const standing = builtVines(world.sources, vines.cut);
  const total = fallTicks(world, UNIT);
  if (!vines.cut || vines.fallenTicks >= total) return standing;
  return fallingModels(standing, vinesTable as ModelTable, vines.fallenTicks / total);
}

// A sheet of water is handed in by the contract's built form (src/core/draw.ts, builtWaterOf): the same sheet at the same
// place, saying it is no stand-in, its surface the look's under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT,
// on ruling W3; the deputy's notes n3984 and n4001). A first pass, unjudged.
const sheetOf = (thing: StandIn): DrawThing => (thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

/** The causeway's own water as its file has it (./pond.json): the height of its top, and each side's reach in plan. */
export interface Pond {
  piece: string;
  topY: number;
  sides: readonly { of: string; x: readonly number[]; z: readonly number[] }[];
  /** The label of a weir beside its part, and each weir: the stone of the layout it is a second length of, and by how far that stone's file is moved, in metres. */
  weirPiece: string;
  weirs: readonly { of: string; byM: readonly number[] }[];
  /** The label of a length of the rim beside its part (with its number in the list, from 1: no two things of a list have one part and piece), and each length: the wall of the layout whose made file it is, the middle of the length in plan, the height of its top and its turn about the upright, in metres and degrees. */
  rimPiece: string;
  rims: readonly { of: string; x: number; z: number; topY: number; turnDeg: number; what: string }[];
}

/**
 * The causeway's own water (./pond.json): the body that stands beside the paved way at the height the approved picture
 * shows, over the site's one water, which lies under it as the layout has it (Brandon's yes of Dec 12, 2026, 1:02 PM MT,
 * as the lead's mail of that day has it). Each side is a built sheet of water, a piece of the layout's water of that side:
 * it carries that water's part, and the look draws its surface as it draws a sheet that stands at a height of its own.
 * The walk does not know it: no floor, no solid and no water of the walk is made here.
 */
export function upperWaters(file: Pond = pond): BuiltWater[] {
  return file.sides.map((side) => {
    const [x0, x1] = side.x;
    const [z0, z1] = side.z;
    const hx = (x1 - x0) / 2;
    const hz = (z1 - z0) / 2;
    return { is: 'water', part: partOf(UNIT, side.of), unit: UNIT, standIn: false, piece: file.piece, shape: { kind: 'water', outline: [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]], depthM: null }, pose: { p: [(x0 + x1) / 2, file.topY, (z0 + z1) / 2], q: [0, 0, 0, 1] } };
  });
}

/**
 * What holds the causeway's own water at its front, beyond the wings of the head platform (./pond.json, `weirs`): each
 * wing runs on outward as a second length of its own stone. The wing's own made file is drawn once more, as the wing is
 * (./sample/head.ts, stone: its files by tier, its turn), moved as the file says and never scaled: a piece of the wing's
 * own part. It is no thing of the layout: the walk has no floor and no solid of it, it carries no state and stops nobody.
 */
export function weirs(sources: WalkSources, file: Pond = pond): BuiltModel[] {
  const front = file.weirs.map((weir): BuiltModel => {
    const wing = stone(sources, weir.of);
    const [x, y, z] = wing.pose.p;
    return { ...wing, piece: file.weirPiece, pose: { p: [x + weir.byM[0], y + weir.byM[1], z + weir.byM[2]], q: wing.pose.q } };
  });
  return [...front, ...rims(sources, file), ...falls()];
}

/**
 * What holds the causeway's own water at its sides and at its back, and in the two slots the weirs leave at the front
 * (./pond.json, `rims`): lengths of the flight's side walls' own stone. Each is that wall's own made file drawn once
 * more (./sample/head.ts, stone: its files by tier), set with the middle of its foot under the row's place, its top at
 * the row's height, turned about the upright by the row's turn, and never scaled: a piece of that wall's own part.
 * Like the weirs it is no thing of the layout: no floor, no solid, no state, and it stops nobody. Handed in by `weirs`,
 * after the two weirs.
 */
export function rims(sources: WalkSources, file: Pond = pond): BuiltModel[] {
  return file.rims.map((rim, i) => {
    const wall = stone(sources, rim.of);
    const solid = solidOf(areaOf(sources, UNIT), rim.of);
    const tall = solid.size?.[1];
    if (tall === undefined) throw new Error(`causeway: "${rim.of}" of world/layout.json has no size.`);
    return { ...wall, piece: `${file.rimPiece} ${i + 1}`, pose: { p: [rim.x, rim.topY - tall, rim.z], q: turnAboutY((solid.turn_y_deg ?? 0) + rim.turnDeg) } };
  });
}

/**
 * The causeway's running water (./falls.json, the record pipeline/blender/causeway/falls/make_falls.py writes beside its files): the threads
 * over each riser of the flight and the fall beside the flight on each side, with the foam at its foot, as the approved
 * picture S04 has them (the lead's words of Dec 12, 2026, 3:32 PM MT; the deputy's note n4661). One made file a side,
 * its points in the layout's own frame, so it is drawn with no pose and no turn, the same file at every tier; its one
 * surface is the look's for running water built as made files. Each is a piece of the part of the flight's wall on its
 * side (the record's `of`: the causeway's test holds its models' parts to the vines' and the built stone's). It is
 * the same at every tick: nothing here reads the tick, the state or a clock. No thing of the layout: no floor, no
 * solid, and it stops nobody. Handed in by `weirs`, after the rims.
 */
export function falls(record: typeof fallsRecord = fallsRecord): BuiltModel[] {
  return record.files.map((row): BuiltModel => ({ is: 'model', part: partOf(UNIT, row.of), unit: UNIT, standIn: false, piece: record.piece, file: row.file, pose: { p: [0, 0, 0], q: [0, 0, 0, 1] } }));
}

export const drawing: FolderDrawing<CausewaySlot> = {
  slot: UNIT,
  draw: (slot, _tick, world): DrawThing[] => {
    const heads = builtHeads(world.sources);
    const vines = vinesAt(slot.vines, world);
    const built = new Set([...heads, ...vines].map((model) => model.part));
    return [...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)).map(sheetOf), ...cutStandIns(slot.vines, world, UNIT).filter((thing) => !built.has(thing.part)), ...vines, ...heads];
  },
  // The causeway's own water and what holds it and runs from it are no things of the layout, and they stand in a list
  // of their own, by its own name (the lead's rulings SS4 and AAA3, the deputy's notes n4860 and n4876 of Dec 13, 2026):
  // the two raised sheets first, then what `weirs` hands in. The engine joins it after the list above
  // (src/capture/world.ts, drawEach), so the list above is the layout's things and nothing else, as it was.
  raised: (_slot, _tick, world): DrawThing[] => [...upperWaters(), ...weirs(world.sources)],
};
