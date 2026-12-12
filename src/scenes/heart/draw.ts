// The heart (area 8): every thing world/layout.json names for it, at its size and place, without the roots that
// were cut from round the idol, and without the idol in every state: the idol is the hands' thing, and src/hands/
// draws it where it lies in the heart, taken and carried (the lead's ruling of Dec 3, 2026, 4:20 AM MT). A thing
// of stone that the bake's table holds a made file for is drawn as that file (./stone.ts; the lead's note n2500
// of Dec 4, 2026, 2:38 PM MT, a first built pass): it stands in the layout's own frame, so it is drawn with no
// turn at the layout's origin, and it goes down with the temple as the stand-ins do. A thing the table holds no
// file for stays a grey stand-in; the tree's root flare and trunk have one each. Over the tree's trunk stands its crown, a part of the heart's own and no thing
// of the layout (./crown.ts). The tree's dressing, the roots down its trunk and over the altar, is no thing of the
// layout either: one made file of the same table (./stone.ts, `dressingOf`). The roots round the idol, where
// their two made files are handed in, stand whole until the cut and lie in their cut pieces from it on (./roots.ts);
// where they are not, the thing is a grey box until the cut and is gone from it on, as before.
import { builtWaterOf, type DrawThing, type FolderDrawing, type StandIn } from '../../core/draw.ts';
import { goneDrawing } from '../logrun/takes.ts';
import { crownStandIns, hungOf, madeOf } from './crown.ts';
import { ROOTS, rootsModels, rootsOf } from './roots.ts';
import { dressingOf, stoneOf } from './stone.ts';
import { UNIT, type HeartSlot } from './system.ts';
import rows from './parts.json';

// A TRIAL THAT CAN NEVER LAND (the lead's ruling of 4:25 PM MT, Dec 12, 2026, the deputy's note n4689: "picture first,
// walk second"): the puddle in front of the altar drawn at an asked place and size, DRAWN ONLY. The layout's row
// 'Puddle in front of the altar' (centre [0.05, -1.0, -43.9], 2.3 by 0.6 m) and the walk, which wades that row, are
// untouched: in this tree the walker would cross drawn water with dry steps, and no such tree lands. If a reader
// finds the picture a gain, the row moves for real in a round of its own. Asked: centre [0.0, -1.0, -44.75],
// 2.4 by 1.3 m, the same top (the sheet's own height as it stands, lower by what the temple took it down).
const POOL_TRIAL = { part: 'heart.puddle-in-front-of-the-altar', x: 0.0, z: -44.75, wideM: 2.4, deepM: 1.3 };
const poolTrialOf = (sheet: StandIn): StandIn => {
  if (sheet.part !== POOL_TRIAL.part || sheet.shape.kind !== 'water') return sheet;
  const w = POOL_TRIAL.wideM / 2;
  const d = POOL_TRIAL.deepM / 2;
  return { ...sheet, shape: { ...sheet.shape, outline: [[-w, -d], [w, -d], [w, d], [-w, d]] }, pose: { p: [POOL_TRIAL.x, sheet.pose.p[1], POOL_TRIAL.z], q: sheet.pose.q } };
};

/** The heart as stand-ins alone, as the state has it: what is cut or taken is gone, what the temple took down is lower. */
const grey = goneDrawing(UNIT, (sources) => crownStandIns(sources));

/** The heart's drawing by a list of parts: the made files that list hands in for the roots round the idol are drawn (the page's list is this folder's `parts.json`). */
export const drawingBy = (list: Parameters<typeof rootsOf>[1] = rows): FolderDrawing<HeartSlot | undefined> => ({
  slot: grey.slot,
  draw: (part, tick, world) => {
    const downM = part?.sink?.downM ?? 0;
    const made = new Set<string>();
    const things: DrawThing[] = [];
    // The roots round the idol, where their files are handed in: the whole file until the cut, the cut pieces from it on (./roots.ts), and no grey box of theirs.
    const roots = rootsOf(world.sources, list);
    const rooted = roots.length === 0 || ROOTS === undefined ? [] : rootsModels(roots, { cut: part?.gone.includes(ROOTS) ?? false, cutAt: part?.cutAt }, tick, world, downM);
    for (const thing of grey.draw(part, tick, world)) {
      if (thing.is !== 'standin') { things.push(thing); continue; }
      if (rooted.length > 0 && thing.part === ROOTS) continue;
      const built = stoneOf(world.sources, thing.part, downM) ?? madeOf(world.sources, thing.part, downM);
      // A thing with no made file stays grey; one with a file is drawn once as that file, however many stand-ins it had.
      // A sheet of water (the water at the foot of the steps, the puddle in front of the altar) is handed in by the
      // contract's built form: the same sheet at the same place, saying it is no stand-in, its surface the look's
      // under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT, on ruling W3). A first pass, unjudged.
      if (!built) things.push(thing.shape.kind === 'water' ? builtWaterOf(poolTrialOf(thing)) : thing);
      else if (!made.has(thing.part)) { made.add(thing.part); things.push(built); }
    }
    // The tree's dressing (the roots down its trunk and over the altar) has no stand-in: it is drawn with the stone, lower by what the temple took it down.
    // So have the low boughs that hang under the crown (./crown.ts).
    return [...things, ...rooted, ...dressingOf(world.sources, downM), ...hungOf(world.sources, downM)];
  },
});

export const drawing: FolderDrawing<HeartSlot | undefined> = drawingBy();
