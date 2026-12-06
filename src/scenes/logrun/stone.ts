// The made stone of the log run: the things of world/layout.json that the bake lays as stone (the floor slabs,
// the two walls, the roof slabs, the two wall piers and the beam between them; kit/03-METHOD.md, The places: by
// Blender script), a first built pass in place of their grey stand-ins (the lead's notes n2500 of Dec 4, 2026,
// 2:38 PM MT, point 2, and n2510 of 2:59 PM MT, point 1). The bake's table names one made file for each such
// thing, under the thing's own part id; each file stands in the layout's own frame, so it is drawn with no turn at
// the layout's origin, and it goes down with the temple as the stand-ins do. The table lies where the config
// names it (`units.logrun.build.models`), beside the files it names. The page draws a thing as its made file
// where this folder's `parts.json` names that file in the part's row; a made file whose row does not name it is
// not handed in, and its thing keeps its stand-in. The three spiked logs are not stone: their made files are the
// rows of the same table that name a piece, posed by the walk's state (./logs.ts, ./draw.ts). The stone is the walk's solid and floor as the layout has it: no point and no solid moves.
// This file is new beside ./blockout.ts, ./takes.ts, ./checks.ts and ./words.ts, which five other folders read
// and which stand as they were. Nothing here is judged: his eye judges.
import type { BuiltModel, DrawList, DrawThing } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
// The one table of the unit's made stone. A module names what it imports in its own line, so the path stands
// here; `stone.test.ts` holds this line to the path the config names (`units.logrun.build.models`).
import table from '../../../public/models/boardwalk/logrun.models.json';
import { buildOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelRow, type ModelTable } from '../boardwalk/models.ts';
import rows from './parts.json';

/** The bake's table of the made stone: the unit, and a made file for each thing it laid. */
export const bake = table as ModelTable;

/** The unit's key of the config that names the table of the made stone. */
export type StoneBuild = UnitBuild & { models: string };

/** The rows of the bake's table that a list of parts hands in: those whose part's row names the made file among the files it is made of. */
export const handedInBy = (list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] }, made: readonly ModelRow[] = bake.parts): ModelRow[] =>
  made.filter((m) => list.parts.some((row) => row.id === m.part && row.madeOf.files.some((f) => f.endsWith(`/${m.file}`))));

/** The parts of the bake's table that are dressing and no thing of the layout (the table's `dressing`): no stone, and laid by ./dressing.ts. */
export const dressingParts: string[] = ((table as { dressing?: { part: string }[] }).dressing ?? []).map((d) => d.part);

/** The made stone that the page draws: the rows of the bake's table that this folder's `parts.json` hands in and that are the whole of their part (a row with a piece is a log's: ./logs.ts; a part of the dressing is ./dressing.ts's). */
export const handedIn: ModelRow[] = handedInBy(rows).filter((row) => row.piece === undefined && !dressingParts.includes(row.part));

/** The made stone as the page draws it at rest: each handed-in file under its thing's part id, at the layout's origin. */
export function stoneOf(sources: WalkSources, made: readonly ModelRow[] = handedIn): BuiltModel[] {
  const models = builtModels(bake, buildOf<StoneBuild>(sources, bake.unit).models);
  return models.filter((model) => model.piece === undefined && made.some((row) => row.part === model.part));
}

/**
 * A list of the log run with its made stone: every stand-in of a part that a made file is handed in for gives way
 * to that file, drawn once, lower by the metres the temple is down (`downM`); every other thing stands as it was.
 */
export function withStone(list: DrawList, sources: WalkSources, downM = 0, stone: readonly BuiltModel[] = stoneOf(sources)): DrawThing[] {
  const made = new Set<string>();
  const out: DrawThing[] = [];
  for (const thing of list) {
    const model = thing.is === 'standin' ? stone.find((m) => m.part === thing.part) : undefined;
    if (!model) { out.push(thing); continue; }
    if (made.has(model.part)) continue;
    made.add(model.part);
    out.push({ ...model, pose: { p: [model.pose.p[0], model.pose.p[1] - downM, model.pose.p[2]], q: [...model.pose.q] } });
  }
  return out;
}

/**
 * The faults of a drawn list against the list of stand-ins alone (`grey`) at the same state: each part that a made
 * file is handed in for is drawn once, as that file and as no stand-in, with no turn, under the layout's origin by
 * `downM` and nowhere else; every other thing of `grey` is drawn as it stands there; and nothing more is drawn.
 */
export function stoneFaults(grey: DrawList, list: DrawList, sources: WalkSources, downM = 0, made: readonly ModelRow[] = handedIn): string[] {
  const faults: string[] = [];
  const partOf = (t: DrawThing): string | undefined => ('part' in t ? t.part : undefined);
  const want = stoneOf(sources, made);
  for (const model of want) {
    const models = list.filter((t) => t.is === 'model' && t.part === model.part);
    if (models.length !== 1) { faults.push(`${model.part}: its made file is drawn ${models.length} times`); continue; }
    const drawn = models[0] as BuiltModel;
    if (drawn.file !== model.file) faults.push(`${model.part}: drawn as ${drawn.file}, not as ${model.file}`);
    if (drawn.unit !== bake.unit || drawn.standIn !== false) faults.push(`${model.part}: not a built model of the unit`);
    if (drawn.pose.p[0] !== model.pose.p[0] || drawn.pose.p[1] !== model.pose.p[1] - downM || drawn.pose.p[2] !== model.pose.p[2]) faults.push(`${model.part}: it stands at ${drawn.pose.p.join(', ')}, not under the layout's origin by ${downM}`);
    if (drawn.pose.q.some((v, i) => v !== model.pose.q[i])) faults.push(`${model.part}: it is turned`);
    if (list.some((t) => t.is === 'standin' && t.part === model.part)) faults.push(`${model.part}: a stand-in is drawn beside its made file`);
    if (!grey.some((t) => t.is === 'standin' && t.part === model.part)) faults.push(`${model.part}: a made file of a part that the state does not draw`);
  }
  for (const t of list) if (t.is === 'model' && !want.some((model) => model.part === t.part)) faults.push(`${partOf(t)}: a made file that is not handed in`);
  const rest = (l: DrawList): string[] => l.filter((t) => !want.some((model) => model.part === partOf(t))).map((t) => JSON.stringify(t));
  if (JSON.stringify(rest(grey)) !== JSON.stringify(rest(list))) faults.push('a thing with no made file is not drawn as its stand-in stands');
  return faults;
}
