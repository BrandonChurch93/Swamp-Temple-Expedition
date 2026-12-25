// The causeway as it is drawn (src/core/draw.ts): every head that has a built form as its model where the layout
// has the thing it stands for (./sample/head.ts: the sample head, the lead's note n2340, Dec 4, 2026, 3:55 AM MT,
// point 2; the other upright heads as variants of it, the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2),
// the plinths, the fallen heads and the stone floors and walls that have one (the steps, the paved way, the kerbs,
// the side walls and the wings: the lead's notes n2550 and n2570, Dec 4, 2026), the thick vines as the unit's slot has them, and a grey stand-in for every other thing of area 3 of
// world/layout.json. A head is handed in with no tier named: its list of files by tier goes with it, and the
// drawer draws the file of the page's tier, as it does for every built thing of the near scenes. A model
// replaces its top-level stand-in. Stone and whole vines can carry a nested stand-in for a failed file.
// The thick vines are scenes_near_builder's to build (the lead's notes n2660 and n2740, Dec 4, 2026): its table
// (`units.causeway.build.vinesModels`) says which files there are, by its own names. Here each row of that table is
// drawn at the state its piece names (a row with no piece, or the whole piece, while the vines are whole; the cut
// piece from the cut on), and where the table has no row for a state, the grey pieces of the slot stand as before.
// From the cut until the fall's time is over (the slot's `fallenTicks`), the cut file is drawn node by node, each
// node where the table's row has it at that share of the fall (../boardwalk/moves.ts): the cut lengths fall by the
// ticks of the slot and come to rest where the file has them (the lead's ruling of Dec 9, 2026, 2:28 PM MT; these
// lines are scenes_near_builder's, by leave of hero_builder, the deputy's note n3545).
// Nothing here knows where a stem or a leaf lies: that is the file's.
// From the cut on the cut file stays drawn node by node, also once the fall's time is over: the lengths that
// came to rest on the water (`units.causeway.build.afloat.lengths`, by the names of their nodes) drift, turn and
// bob a little there by the tick and the seed (../afloat-pose.ts; kit/FAULTS.md, causeway-2; the lead's rulings
// VD-1 and VD-3 of Dec 14, 2026); every other node stands at the table's rest, number for number. No solid is
// added and the slot is as it was: the drift is drawn only.
import { builtWaterOf, type BuiltModel, type DrawThing, type FolderDrawing, type Pose, type StandIn, type WaterMark } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { ringKeepTicks } from '../../walk/marks.ts';
import type { WalkSources } from '../../walk/sources.ts';
import vinesTable from '../../../public/models/boardwalk/causeway.models.json';
import { adriftAt, afloatPose, letIn, middleAt } from '../afloat-pose.ts';
import { areaOf, buildOf, partOf, shapeOf, thingOf, type UnitBuild } from '../area.ts';
import { builtModels, fallingModels, PIECES, type ModelTable, type NodeRow } from '../boardwalk/models.ts';
import { poseOfNode } from '../boardwalk/moves.ts';
import { CUT, cutBuildOf, fallTicks, type CutSlot } from '../cut.ts';
import { cutStandIns, standInOf, stillStandIns } from '../standins.ts';
import { builtHeads } from './sample/head.ts';
import { UNIT, type CausewaySlot } from './system.ts';

/** The built files of the thick vines that stand at a state of the cut, as scenes_near_builder's table names them: none where the table has no row for that state. */
export function builtVines(sources: WalkSources, cut: boolean): BuiltModel[] {
  const all = builtModels(vinesTable as ModelTable, buildOf<UnitBuild & { vinesModels: string }>(sources, UNIT).vinesModels);
  const standing = all.filter((model) => (cut ? model.piece === PIECES.cut : model.piece !== PIECES.cut));
  if (cut || standing.length === 0) return standing;
  const solid = thingOf(sources, UNIT, CUT);
  const part = partOf(UNIT, solid.name);
  const whole = standing.findIndex((model) => model.unit === UNIT && model.part === part &&
    model.node === undefined && (model.piece === undefined || model.piece === PIECES.whole));
  // Only the whole uncut vines yield to a carried object.
  return standing.map((model, i) => i === whole
    ? { ...model, failedStandIn: standInOf(UNIT, solid, { piece: model.piece }), yieldsToCarry: true }
    : model);
}

/** A length of the cut vines that lies on the water, as the config has it (`units.causeway.build.afloat.lengths`). */
export interface AfloatLength {
  /** The middle of its points at rest, in metres of the world. */
  middle: number[];
  /** How far its farthest point lies from that middle, in metres. */
  reachM: number;
  /** How far any point of it may stand from where it lay at rest, in metres: the bound its tests hold it to. */
  strayM: number;
  /** The radius of the circle its middle goes round, in metres. */
  driftM: number;
  /** How far it turns to either side about the upright line through its middle, in degrees. */
  turnDeg: number;
}

/** The drift of the cut lengths on the water (`units.causeway.build.afloat`): the times and the bob they share, and each length by the name of its node. */
export interface AfloatBuild {
  driftSeconds: number;
  turnSeconds: number;
  bobM: number;
  bobSeconds: number;
  lengths: Record<string, AfloatLength>;
}

/** The drift of the cut lengths on the water, as the config has it. */
export const afloatOf = (sources: WalkSources): AfloatBuild => buildOf<UnitBuild & { afloat: AfloatBuild }>(sources, UNIT).afloat;

/** The table's row of a node of the cut file. */
const nodeOf = (model: BuiltModel): NodeRow | undefined =>
  (vinesTable as ModelTable).parts.find((row) => row.part === model.part && row.piece === PIECES.cut)?.nodes?.find((node) => node.node === model.node);

/**
 * A node of the cut file where the tick has it. A node the config does not name afloat is handed back as it
 * came. A length afloat is moved from where the table has it by its drift at this tick (../afloat-pose.ts):
 * all of the drift at rest; none of it while the length hangs and while it goes over its kerb (up to the table's
 * `dropShare`), so that the table's own way stands there untouched; smoothly more of it on the way down to the water.
 */
function adrift(model: BuiltModel, share: number, tick: number, world: World, afloat: AfloatBuild): BuiltModel {
  if (model.node === undefined || !Object.hasOwn(afloat.lengths, model.node)) return model;
  const length = afloat.lengths[model.node];
  const row = nodeOf(model);
  if (row === undefined) return model;
  const moves = row.moves?.kind === 'fall' ? row.moves : undefined;
  const own = moves === undefined ? share : Math.max(0, (share - moves.startShare) / (1 - moves.startShare));
  const rest: Pose = { p: [row.at.p[0], row.at.p[1], row.at.p[2]], q: [row.at.q[0], row.at.q[1], row.at.q[2], row.at.q[3]] };
  const sizes = { driftM: length.driftM, driftSeconds: afloat.driftSeconds, turnDeg: length.turnDeg, turnSeconds: afloat.turnSeconds, bobM: afloat.bobM, bobSeconds: afloat.bobSeconds };
  const middle = share >= 1 ? length.middle : middleAt(rest, length.middle, model.pose);
  const pose = afloatPose(model.pose, middle, adriftAt(sizes, world.sources.config.seed, model.node, tick, world.tickSeconds), share >= 1 ? 1 : letIn(own, moves?.dropShare ?? 1));
  return pose === model.pose ? model : { ...model, pose };
}

/**
 * The thick vines as the slot has them at a tick. While they are whole: the files of that state as they are.
 * From the cut on: the cut file node by node, each node where the table's row has it at that share of the fall's
 * time (the slot's `fallenTicks` over the fall's ticks; at the tick of the cut every length hangs where it hung
 * in the whole vines, and from the tick at which the fall's time is over every node stands at the rest the file
 * holds), and the lengths that lie on the water moved from there by their drift at the tick (`adrift`). Read
 * from the slot, the tick and the seed alone, never from a clock: the same on every run.
 */
export function vinesAt(vines: CutSlot, world: World, tick: number): BuiltModel[] {
  const standing = builtVines(world.sources, vines.cut);
  if (!vines.cut) return standing;
  const share = Math.min(1, vines.fallenTicks / fallTicks(world, UNIT));
  const afloat = afloatOf(world.sources);
  return fallingModels(standing, vinesTable as ModelTable, share).map((model) => adrift(model, share, tick, world, afloat));
}

// A sheet of water is handed in by the contract's built form (src/core/draw.ts, builtWaterOf): the same sheet at the same
// place, saying it is no stand-in, its surface the look's under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT,
// on ruling W3; the deputy's notes n3984 and n4001). A first pass, unjudged.
const sheetOf = (thing: StandIn): DrawThing => (thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

function vineMarks({ vines }: CausewaySlot, tick: number, world: World): readonly WaterMark[] {
  // Presets can start with the pieces down. Only a completed sequence of swings dates a fall.
  const { passes } = vines;
  if (!vines.cut || !passes?.length || vines.swings !== cutBuildOf(world.sources, UNIT).swings || passes.length !== vines.swings) return [];
  const duration = fallTicks(world, UNIT);
  if (vines.fallenTicks !== duration) return [];
  let last = -1;
  for (const pass of passes) {
    // Between counted swings the hand must slow or leave the vines for at least one tick.
    if (!Number.isSafeInteger(pass.tick) || pass.tick <= last + 1 || !Number.isFinite(pass.across)) return [];
    last = pass.tick;
  }
  const bornTick = last + duration;
  if (tick < bornTick || tick - bornTick > ringKeepTicks(world)) return [];

  // Read the built lengths at impact, not where they have drifted since. The ring stays on its sheet.
  const { lengths } = afloatOf(world.sources);
  const sheets = areaOf(world.sources, UNIT).solids.filter(s => s.kind === 'water').map(shapeOf);
  return vinesAt(vines, world, bornTick).flatMap((model): WaterMark[] => {
    if (!model.node || !Object.hasOwn(lengths, model.node)) return [];
    const row = nodeOf(model);
    if (!row) return [];
    const [x, , z] = middleAt(poseOfNode(row, 1), lengths[model.node].middle, model.pose);
    const sheet = sheets.find(s => inside(s, x, z));
    return sheet ? [{ part: model.part, unit: UNIT, at: [x, topOf(sheet), z], bornTick, strength: 1 }] : [];
  });
}

export const drawing: FolderDrawing<CausewaySlot> = {
  slot: UNIT,
  marks(slot, tick, world): readonly WaterMark[] {
    if (!slot) return [];
    const prior = vineMarks(slot, tick, world);
    const hit = slot.snakeHit;
    if (!hit || tick < hit.bornTick || tick - hit.bornTick > ringKeepTicks(world)) return prior;
    const part = partOf(UNIT, 'Swamp water, causeway left');
    return [...prior, { part, unit: UNIT, at: [...hit.at], bornTick: hit.bornTick, strength: 1 }];
  },
  draw: (slot, tick, world): DrawThing[] => {
    const heads = builtHeads(world.sources);
    const vines = vinesAt(slot.vines, world, tick);
    const built = new Set([...heads, ...vines].map((model) => model.part));
    return [...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)).map(sheetOf), ...cutStandIns(slot.vines, world, UNIT).filter((thing) => !built.has(thing.part)), ...vines, ...heads];
  },
};
