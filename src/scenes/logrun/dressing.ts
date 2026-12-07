// The dressing of the log run: the roots that hang down through the hole in the roof, as picture S06 shows them
// in the light there (the lead's note n3043 of Dec 5, 2026, 3:31 PM MT, point a: "the log run's dressing row and
// the roots' own file"), and since then the fungi on the walls, the rootlets under the roofs, the roots that climb
// the left wall and the fallen branch at its foot (the lead's note n3045). They are no thing of the layout: no point and no solid moves, they carry no state, are
// never cut and stop nobody. The bake's table (`units.logrun.build.models`, read by ./stone.ts) names each part of
// the dressing under `dressing`, with the entry of the layout it hangs from and its box in the layout's frame, and
// names its made file among its parts, as the hall of roots' table does (../roots/dressing.ts, which this file
// follows and does not change). The page draws a part of the dressing as its made file where this folder's
// `parts.json` names that file in the part's row; dressing has no stand-in, so a part whose row does not name its
// file is not drawn at all. Each file stands in the layout's own frame: it is drawn with no turn at the layout's
// origin, after everything else of the unit, and it goes down with the temple as the stone does.
// Nothing here is judged: his eye judges.
import type { BuiltModel, DrawList, DrawThing } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf } from '../area.ts';
import { builtModels, type ModelRow } from '../boardwalk/models.ts';
import { areaOf, METHOD, partId, type OwnPart } from './blockout.ts';
import rows from './parts.json';
import { bake, handedInBy, type StoneBuild } from './stone.ts';
import { KIND } from './words.ts';

/** One part of the dressing as the bake built it: its id and name, the entry of the layout it hangs from, and its box in the layout's frame, in metres. */
export interface Dressed { part: string; name: string; at: string; min: number[]; max: number[] }

/** The dressing as the bake's table has it. */
export const dressed: Dressed[] = (bake as unknown as { dressing?: Dressed[] }).dressing ?? [];

/** The made files of the dressing that the page draws: the rows of the bake's table that this folder's `parts.json` hands in and that are of a part of the dressing. */
export const handedIn: ModelRow[] = handedInBy(rows).filter((row) => row.piece === undefined && dressed.some((d) => d.part === row.part));

/** The dressing as parts of the unit's own: no things of the layout, shapes of the place made under "The places". A part that is not handed in is none: the page draws nothing of it. */
export const dressing: OwnPart[] = dressed.filter((d) => handedIn.some((m) => m.part === d.part)).map((d) => ({ part: d.part, name: d.name, method: METHOD.place }));

/** The made dressing as the page draws it at rest: each handed-in file under its part's id, at the layout's origin. */
export function dressingOf(sources: WalkSources, made: readonly ModelRow[] = handedIn): BuiltModel[] {
  const models = builtModels(bake, buildOf<StoneBuild>(sources, bake.unit).models);
  return models.filter((model) => model.piece === undefined && made.some((row) => row.part === model.part));
}

/** A list of the log run with its dressing laid after it: each handed-in part once, lower by the metres the temple is down (`downM`); every thing of the list stands as it was. */
export function withDressing(list: DrawList, sources: WalkSources, downM = 0, models: readonly BuiltModel[] = dressingOf(sources)): DrawThing[] {
  const out: DrawThing[] = [...list];
  for (const model of models) out.push({ ...model, pose: { p: [model.pose.p[0], model.pose.p[1] - downM, model.pose.p[2]], q: [...model.pose.q] } });
  return out;
}

const partOf = (t: DrawThing): string | undefined => ('part' in t ? t.part : undefined);

/**
 * The faults of a drawn list against the list without the dressing (`before`) at the same state. Of the bake's
 * table: each part of the dressing bears the id of its name, once; it hangs from an entry of the layout's area
 * that its box meets; and no point of it hangs lower than the walker's eyes over a floor under it, so it stops
 * nobody and crosses nobody's eyes, but for a part that keeps to its wall within half the walker's body's width
 * (`walk.bodyWidthM`: roots that climb the wall) and a part that lies on its floor lower than a step he takes
 * (`walk.build.stepRiseM`: a fallen branch; no solid is added for it, his feet pass through it). Of the drawing: each handed-in part is drawn once, as its made file and as no
 * stand-in, with no turn, under the layout's origin by `downM` and nowhere else; a part that is not handed in is
 * not drawn; and every thing of `before` is drawn as it stands there, in its order, and nothing more.
 */
export function dressingFaults(before: DrawList, list: DrawList, sources: WalkSources, downM = 0, made: readonly ModelRow[] = handedIn, of: readonly Dressed[] = dressed): string[] {
  const faults: string[] = [];
  const area = areaOf(sources, bake.unit);
  const eyesM = sources.config.walk.eyeHeightM;
  const bodyM = sources.config.walk.bodyWidthM / 2;
  const stepM = sources.config.walk.build.stepRiseM;
  if (new Set(of.map((d) => d.part)).size !== of.length) faults.push('a part of the dressing stands twice in the bake\'s table');
  const want = dressingOf(sources, made);
  for (const d of of) {
    if (d.part !== partId(bake.unit, d.name)) faults.push(`${d.part}: its id is not the id of its name`);
    const at = area.solids.find((s) => s.name === d.at);
    if (!at || at.size === undefined) { faults.push(`${d.part}: world/layout.json has no entry "${d.at}" in this area for it to hang from`); continue; }
    if ([0, 1, 2].some((k) => d.min[k] >= at.centre[k] + at.size![k] / 2 || d.max[k] <= at.centre[k] - at.size![k] / 2)) faults.push(`${d.part}: it does not meet "${d.at}"`);
    // Lower than his eyes a part may stand in two ways only. On a wall: no point of it stands further out of the
    // wall's box, to any side, than half the walker's body is wide, so his eyes, at the middle of his body, never
    // come to it. On a floor: no point of it lies higher over that floor than a step the walker takes.
    const onWall = at.kind === KIND.wall && [0, 2].every((k) => d.min[k] >= at.centre[k] - at.size![k] / 2 - bodyM && d.max[k] <= at.centre[k] + at.size![k] / 2 + bodyM);
    const onFloor = at.kind === KIND.floor && d.max[1] - (at.centre[1] + at.size[1] / 2) <= stepM;
    for (const floor of area.solids) {
      if (floor.kind !== KIND.floor || floor.size === undefined) continue;
      if ([0, 2].some((k) => d.min[k] >= floor.centre[k] + floor.size![k] / 2 || d.max[k] <= floor.centre[k] - floor.size![k] / 2)) continue;
      const over = d.min[1] - (floor.centre[1] + floor.size[1] / 2);
      if (over < eyesM && !onWall && !onFloor) faults.push(`${d.part}: it hangs to ${over} m over "${floor.name}", lower than the walker's eyes (${eyesM} m); it neither keeps to its wall within half his body's width (${bodyM} m) nor lies on its floor lower than a step (${stepM} m)`);
    }
    const mine = list.filter((t) => partOf(t) === d.part);
    const model = want.find((m) => m.part === d.part);
    if (!model) { if (mine.length > 0) faults.push(`${d.part}: no made file is handed in for it, and it is drawn`); continue; }
    if (mine.length !== 1) { faults.push(`${d.part}: drawn ${mine.length} times`); continue; }
    const [t] = mine;
    if (t.is !== 'model' || t.standIn !== false || t.unit !== bake.unit) { faults.push(`${d.part}: it is not drawn as a made file of the unit`); continue; }
    if (t.file !== model.file) faults.push(`${d.part}: drawn as ${t.file}, not as ${model.file}`);
    if (t.pose.p[0] !== model.pose.p[0] || t.pose.p[1] !== model.pose.p[1] - downM || t.pose.p[2] !== model.pose.p[2]) faults.push(`${d.part}: it stands at ${t.pose.p.join(', ')}, not under the layout's origin by ${downM}`);
    if (t.pose.q.some((v, i) => v !== model.pose.q[i])) faults.push(`${d.part}: it is turned`);
  }
  for (const m of want) if (!of.some((d) => d.part === m.part)) faults.push(`${m.part}: a made file is handed in as dressing, and the bake's table names no dressing of that id`);
  const rest = list.filter((t) => !of.some((d) => d.part === partOf(t)));
  if (JSON.stringify(rest) !== JSON.stringify(before)) faults.push('a thing that is no dressing is not drawn as it stood before the dressing was laid');
  return faults;
}
