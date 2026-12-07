// The crown of the giant tree of the heart: built first on the lead's ruling of Dec 3, 2026, 3:27 PM MT. The manager
// ruled since (Dec 3, 2026, 5:04 PM MT; the lead's note of 5:28 PM MT): `LOOK` is no target for this crown; what `LOOK`
// shows over the temple front hangs on the roof trunk's limbs and is the gate's. The heart's trunk and crown stay the
// layout's, behind and above, and their targets are the pictures the config names for the unit (`units.heart.keys`).
// A crown is no solid of the layout: no point and no solid moves, it stops nobody, and the trunk stands where the
// layout has it. Since the lead's note n2590 of Dec 4, 2026, 5:14 PM MT (point 4a: then the crown) the page draws it
// as its made file where this folder's `parts.json` names that file in the crown's row; where the row does not
// name it, it stays one grey stand-in at the crown's place. With it, from the same table, hang the tree's low
// boughs with their leaves (the table's `dressing`): no thing of the layout, no solid, no state, over the walker's
// head; they have no stand-in. Nothing here is judged: his eye judges. The crown's top is the top of the layout's
// trunk, read here by code. Its lower edge and its width are the bake's (the
// table at `units.heart.build.models` of the config, written by the script that the recipe beside the bake names;
// `crown.test.ts` holds this file's import to the config's path). They were read off `LOOK` before that ruling and
// carried by `LOOK`'s camera to the upright plane through the trunk's axis; they stand as the build's starting numbers
// and rest on no picture of the unit: the camera of the unit's judged view sees the trunk and not the crown.
import { NO_TURN, type BuiltModel, type DrawThing, type StandIn } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import { METHOD, partId, thingsOf, type OwnPart, type Thing } from '../logrun/blockout.ts';
import { KIND } from '../logrun/words.ts';
import table from '../../../public/models/heart/models.json';
import rows from './parts.json';

/** The unit of this folder, as the bake's table names it (the heart's `system.ts` holds the same word from the config's side; the test holds the two together). */
const UNIT = table.unit;

/** The crown's name beside the trunk's, in the layout's way of naming the tree's parts. */
export const CROWN_NAME = 'Giant tree of the heart, crown';

/** The crown as a part of the heart's own: no thing of the layout, a place made under "The places". */
export const crown: OwnPart = { part: partId(UNIT, CROWN_NAME), name: CROWN_NAME, method: METHOD.place };

/** What the bake measured of the crown, in the frame of the layout, in metres. */
export interface CrownFacts { topM: number; lowerEdgeM: number; widthM: number; leftM: number; rightM: number; built: { lowestM: number; highestM: number; leftM: number; rightM: number } }

/** The bake's table: the made file of the crown and what the script measured of it. */
export const bake: { unit: string; parts: { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }[]; maps: Record<string, never>; crown: CrownFacts; boughs: { lowestM: number; clearM: number }; dressing: { part: string; name: string; at: string }[] } = table;

/** What hangs on the tree beside its crown, each a part of the heart's own under the crown's method: the low boughs with their leaves. */
export const hung: OwnPart[] = bake.dressing.map((d) => ({ part: d.part, name: d.name, method: crown.method }));

/** The row of the bake's table that this folder's `parts.json` hands in for a part: the one whose made file the part's row names among the files it is made of. */
const handedIn = (part: string, list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] } = rows) =>
  bake.parts.find((m) => m.part === part && list.parts.some((row) => row.id === part && row.madeOf.files.some((f) => f.endsWith(`/${m.file}`))));

/** The made files of the crown's table that the page draws: the rows that this folder's `parts.json` hands in. */
export const handedInOfCrown = bake.parts.filter((m) => handedIn(m.part) !== undefined);

/** A part of the crown's table as the page draws it, where its file is handed in: at the layout's origin, lower by what the temple took it down. The file lies beside the table the config names (`units.<unit>.build.models`). */
export function madeOf(sources: WalkSources, part: string, downM = 0, list: Parameters<typeof handedIn>[1] = rows): BuiltModel | undefined {
  const row = handedIn(part, list);
  if (!row) return undefined;
  const { models } = buildOf<UnitBuild & { models: string }>(sources, UNIT);
  return { is: 'model', part, unit: UNIT, standIn: false, file: `${models.slice(0, models.lastIndexOf('/'))}/${row.file}`, pose: { p: [0, 0 - downM, 0], q: [...NO_TURN] } };
}

/** What hangs on the tree as the page draws it: each part of the table's `dressing` whose file is handed in. */
export const hungOf = (sources: WalkSources, downM = 0): BuiltModel[] => bake.dressing.flatMap((d) => { const m = madeOf(sources, d.part, downM); return m ? [m] : []; });

/**
 * The faults of the crown and of what hangs on the tree, as a list draws them: each handed-in part once, as its made
 * file, at the layout's origin and lower by the metres the temple is down, and never as a grey box beside it.
 */
export function madeFaults(sources: WalkSources, list: readonly DrawThing[], downM = 0): string[] {
  const faults: string[] = [];
  for (const part of [crown.part, ...hung.map((h) => h.part)]) {
    const want = madeOf(sources, part, downM);
    if (!want) continue;
    const mine = list.filter((t) => 'part' in t && t.part === part);
    if (mine.length !== 1) { faults.push(`${part}: it is drawn ${mine.length} times`); continue; }
    const [t] = mine;
    if (t.is !== 'model') { faults.push(`${part}: it is drawn as a grey box, and its made file is handed in`); continue; }
    if (t.file !== want.file) faults.push(`${part}: it is drawn from ${t.file}, and the table's file is ${want.file}`);
    if (t.pose.p.some((v, i) => Math.abs(v - want.pose.p[i]) > 1e-9)) faults.push(`${part}: it stands at ${t.pose.p.join(', ')}, and the temple is ${downM} m down`);
  }
  return faults;
}

/** The trunk the crown stands on: the tallest tree of the heart's area in the layout. */
export function trunkOf(sources: WalkSources): Thing {
  const trees = thingsOf(sources, UNIT).filter((t) => t.solid.kind === KIND.tree && t.solid.size !== undefined);
  if (trees.length === 0) throw new Error(`world/layout.json names no tree for ${UNIT}: the crown has no trunk to stand on.`);
  return trees.reduce((a, b) => (b.solid.size![1] > a.solid.size![1] ? b : a));
}

/** The top of the trunk as the layout has it: the crown's top. */
export const trunkTop = (trunk: Thing): number => trunk.solid.centre[1] + trunk.solid.size![1] / 2;

/**
 * The crown where it stands: from its lower edge up to the trunk's top, as wide as the bake has it from left to
 * right, as deep as it is wide, round about the upright through the trunk's axis.
 */
export function crownShape(sources: WalkSources, facts: CrownFacts = bake.crown): { centre: [number, number, number]; size: [number, number, number] } {
  const trunk = trunkOf(sources);
  const top = trunkTop(trunk);
  const width = facts.rightM - facts.leftM;
  return { centre: [(facts.leftM + facts.rightM) / 2, (top + facts.lowerEdgeM) / 2, trunk.solid.centre[2]], size: [width, top - facts.lowerEdgeM, width] };
}

/** The crown's place as one grey stand-in: what the page draws where the made file is not handed in, and the shape the made file is held to. */
export function crownStandIns(sources: WalkSources, facts: CrownFacts = bake.crown): StandIn[] {
  const shape = crownShape(sources, facts);
  return [{ is: 'standin', part: crown.part, unit: UNIT, standIn: true, shape: { kind: 'cylinder', size: shape.size, axis: 'y' }, pose: { p: shape.centre, q: [...NO_TURN] } }];
}

/**
 * The faults of a crown as drawn: it is one stand-in under the crown's id; its top is the trunk's top and nothing
 * of it stands over the area's height; its lower edge and its width are the bake's; the trunk's axis runs through
 * it; and what the script built lies inside what it measured, sideways and upward.
 */
export function crownFaults(sources: WalkSources, list: readonly StandIn[], boundsTop: number, facts: CrownFacts = bake.crown): string[] {
  const faults: string[] = [];
  const mine = list.filter((s) => s.part === crown.part);
  if (mine.length !== 1) return [`${crown.part}: it is drawn ${mine.length} times`];
  const [s] = mine;
  if (s.shape.kind !== 'cylinder' || s.shape.axis !== 'y') return [`${crown.part}: it is not an upright round`];
  const trunk = trunkOf(sources);
  const top = s.pose.p[1] + s.shape.size[1] / 2;
  const low = s.pose.p[1] - s.shape.size[1] / 2;
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;
  if (!near(top, trunkTop(trunk))) faults.push(`${crown.part}: its top stands at y ${top}, and the trunk of the layout ends at y ${trunkTop(trunk)}`);
  if (top > boundsTop + 1e-6) faults.push(`${crown.part}: it stands over the area's height (y ${boundsTop})`);
  if (!near(low, facts.lowerEdgeM)) faults.push(`${crown.part}: its lower edge stands at y ${low}, and the bake has it at y ${facts.lowerEdgeM}`);
  if (!near(s.shape.size[0], facts.rightM - facts.leftM)) faults.push(`${crown.part}: it is ${s.shape.size[0]} m wide, and the bake has ${facts.rightM - facts.leftM} m`);
  const [tx, , tz] = trunk.solid.centre;
  if (Math.abs(tx - s.pose.p[0]) > s.shape.size[0] / 2 - trunk.solid.size![0] / 2 || !near(tz, s.pose.p[2])) faults.push(`${crown.part}: the trunk of the layout does not run up into it`);
  if (low <= trunk.solid.centre[1] - trunk.solid.size![1] / 2) faults.push(`${crown.part}: it reaches down past the trunk's foot`);
  if (facts.built.highestM > facts.topM + 1e-6 || facts.built.leftM < facts.leftM - 1e-6 || facts.built.rightM > facts.rightM + 1e-6) faults.push(`${crown.part}: what the script built passes what it measured`);
  if (!near(facts.topM, trunkTop(trunk))) faults.push(`${crown.part}: the bake's top (y ${facts.topM}) is not the top of the layout's trunk (y ${trunkTop(trunk)})`);
  return faults;
}
