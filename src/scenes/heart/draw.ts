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
import { builtWaterOf, type DrawThing, type FolderDrawing } from '../../core/draw.ts';
import { PIECES } from '../boardwalk/models.ts';
import { goneDrawing } from '../logrun/takes.ts';
import { crownStandIns, hungOf, madeOf } from './crown.ts';
import { ROOTS, rootsModels, rootsOf } from './roots.ts';
import { dressingOf, stoneOf } from './stone.ts';
import { withGrit } from '../escape/grit.ts';
import { withRattle } from '../escape/shudder.ts';
import { UNIT, type HeartSlot } from './system.ts';
import rows from './parts.json';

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
    const cut = ROOTS !== undefined && (part?.gone.includes(ROOTS) ?? false);
    let rooted = roots.length === 0 || ROOTS === undefined ? [] : rootsModels(roots, { cut, cutAt: part?.cutAt }, tick, world, downM);
    for (const thing of grey.draw(part, tick, world)) {
      if (thing.is !== 'standin') { things.push(thing); continue; }
      if (rooted.length > 0 && thing.part === ROOTS) {
        const whole = rooted.length === 1 ? rooted[0] : undefined;
        if (!cut && whole && whole.part === thing.part && whole.unit === UNIT && thing.unit === UNIT &&
            whole.piece === PIECES.whole && whole.node === undefined && !whole.standIn && thing.shape.kind === 'box') {
          // The box is already lowered. Keep only the gripping root at the back, below the idol's face.
          const [width, height, depth] = thing.shape.size;
          const [x, y, z] = thing.pose.p;
          const d = Math.min(height / 10, depth);
          rooted = [{ ...whole, failedStandIn: {
            ...thing, piece: PIECES.whole,
            shape: { kind: 'cylinder', axis: 'x', size: [width, d, d] },
            pose: { p: [x, y - height / 8, z - (depth - d) / 2], q: [...thing.pose.q] },
          } }];
        }
        continue;
      }
      const built = stoneOf(world.sources, thing.part, downM) ?? madeOf(world.sources, thing.part, downM);
      // A thing with no made file stays grey; one with a file is drawn once as that file, however many stand-ins it had.
      // A sheet of water (the water at the foot of the steps, the puddle in front of the altar) is handed in by the
      // contract's built form: the same sheet at the same place, saying it is no stand-in, its surface the look's
      // under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT, on ruling W3). A first pass, unjudged.
      if (!built) things.push(thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);
      else if (!made.has(thing.part)) { made.add(thing.part); things.push(built); }
    }
    // The tree's dressing (the roots down its trunk and over the altar) has no stand-in: it is drawn with the stone, lower by what the temple took it down.
    // So have the low boughs that hang under the crown (./crown.ts).
    // At a shudder of the escape the heart's named things rattle off their places for a while (../escape/shudder.ts).
    // After them the bursts of grit that fall in the heart with the escape's small debris (../escape/grit.ts).
    return withGrit(withRattle([...things, ...rooted, ...dressingOf(world.sources, downM), ...hungOf(world.sources, downM)], UNIT, part, tick, world), part, tick, world);
  },
});

export const drawing: FolderDrawing<HeartSlot | undefined> = drawingBy();
