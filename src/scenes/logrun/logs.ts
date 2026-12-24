// The made logs of the log run: the three spiked logs of world/layout.json and their ropes, as files of the bake
// in the place of their grey stand-ins (the lead's note n2550 of Dec 4, 2026, 4:07 PM MT, point 5: "the three
// logs with their ropes and spikes"). The bake's table (./stone.ts, the one table of the unit) names two files
// for each log, by their piece: the log itself, and its two ropes. Both stand in the layout's frame with the log
// hanging at its rest. A made log is posed by the state as its stand-in is (scenes_far_builder's word of Dec 4,
// 2026, 3:03 PM MT): it stands where the stand-in of the same list stands, moved from its rest and never turned,
// so the walk's box and the drawn log are one place at every tick. Its ropes turn about the point on the roof
// that their row names (`pivot`), toward the log's middle, and are not drawn once the log is cut down. The page
// draws a log as its made files where this folder's `parts.json` names them in the log's row.
import type { BuiltModel, DrawList, DrawThing, Pose } from '../../core/draw.ts';
import { NO_TURN } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf } from '../area.ts';
import { builtModels, type ModelRow } from '../boardwalk/models.ts';
import rows from './parts.json';
import { bake, handedInBy, type StoneBuild } from './stone.ts';

/** A row of the bake's table for a log's ropes: the point on the roof over the log's middle that they turn about. */
export interface LogRow extends ModelRow { pivot?: number[] }

/** The pieces of a log, as the bake's table names them (`pieces` of the table). */
export const PIECES = (bake as unknown as { pieces: { log: string; ropes: string } }).pieces;

/** The made files of the logs that the page draws: the rows of the bake's table with a piece that this folder's `parts.json` hands in. */
export const logRows: LogRow[] = handedInBy(rows).filter((row) => row.piece !== undefined);

/** A log as the state has it: its part, the middle of its solid in the layout (its rest), and whether it hangs on its ropes still. */
export interface LogState { part: string; rest: readonly number[]; hangs: boolean }

/** The point on the roof a row of ropes turns about. A row of ropes without one throws, with its file. */
export function pivotOf(row: LogRow): number[] {
  if (!Array.isArray(row.pivot) || row.pivot.length !== 3 || !row.pivot.every((v) => Number.isFinite(v))) throw new Error(`The log run: the row of ${row.file} names no pivot of three numbers for its ropes.`);
  return row.pivot;
}

/**
 * How a log's ropes stand when the log has moved by `by` from its rest: turned about their pivot on the roof, by
 * the angle that points them at the log's middle, and lowered with the log (the temple going down). The pose
 * turns the file about the layout's origin and then places it, so the place is what keeps the pivot where it is.
 */
export function ropesPose(pivot: readonly number[], rest: readonly number[], by: readonly number[]): Pose {
  const across = Math.hypot(by[0], by[2]);
  const down = pivot[1] - rest[1];
  if (across === 0) return { p: [0, by[1], 0], q: [...NO_TURN] };
  const angle = Math.atan2(across, down);
  // The axis: straight down crossed with the way the log has gone, so that a rope hanging down turns toward it.
  const axis = [-by[2] / across, 0, by[0] / across];
  const s = Math.sin(angle / 2);
  const q: [number, number, number, number] = [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
  const turned = turn(q, pivot);
  return { p: [pivot[0] - turned[0], pivot[1] - turned[1] + by[1], pivot[2] - turned[2]], q };
}

/** A point turned by a turn (x, y, z, w) about the origin. */
export function turn(q: readonly number[], v: readonly number[]): [number, number, number] {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1]; const cy = z * v[0] - x * v[2]; const cz = x * v[1] - y * v[0];
  const dx = y * cz - z * cy; const dy = z * cx - x * cz; const dz = x * cy - y * cx;
  return [v[0] + 2 * (w * cx + dx), v[1] + 2 * (w * cy + dy), v[2] + 2 * (w * cz + dz)];
}

/** The made files of the logs as the page draws them at rest, by the table. */
export function logsOfTable(sources: WalkSources, made: readonly LogRow[] = logRows): BuiltModel[] {
  const models = builtModels(bake, buildOf<StoneBuild>(sources, bake.unit).models);
  return models.filter((model) => made.some((row) => row.part === model.part && row.piece === model.piece));
}

/**
 * A list of the log run with its made logs: the stand-in of each log that a made file is handed in for gives way
 * to that file, moved from its rest to where the stand-in stood and never turned, and to its ropes while it hangs
 * on them; every other thing stands as it was. A log whose row hands in no file of the log itself keeps its stand-in.
 */
export function withLogs(list: DrawList, sources: WalkSources, logs: readonly LogState[], made: readonly LogRow[] = logRows): DrawThing[] {
  const models = logsOfTable(sources, made);
  return list.flatMap((thing): DrawThing[] => {
    if (thing.is !== 'standin') return [thing];
    const log = logs.find((l) => l.part === thing.part);
    const mine = log === undefined ? [] : made.filter((row) => row.part === log.part);
    const body = models.find((m) => m.part === thing.part && m.piece === PIECES.log);
    if (log === undefined || body === undefined) return [thing];
    const by = [thing.pose.p[0] - log.rest[0], thing.pose.p[1] - log.rest[1], thing.pose.p[2] - log.rest[2]];
    // The model moves relative to rest; the stand-in already has the lowered world pose.
    const out: DrawThing[] = [{
      ...body, pose: { p: [by[0], by[1], by[2]], q: [...NO_TURN] },
      failedStandIn: { ...thing, piece: PIECES.log },
    }];
    const ropesRow = mine.find((row) => row.piece === PIECES.ropes);
    const ropes = models.find((m) => m.part === thing.part && m.piece === PIECES.ropes);
    if (log.hangs && ropesRow !== undefined && ropes !== undefined) out.push({ ...ropes, pose: ropesPose(pivotOf(ropesRow), log.rest, by) });
    return out;
  });
}

/**
 * The faults of a drawn list against the list it was made from (`before`: the logs as stand-ins) at the same
 * state: each log with a made file is drawn once as that file and as no stand-in, never turned, its middle where
 * the stand-in's middle stood; its ropes are drawn once while it hangs and not once it is down, their pivot kept
 * on the roof and their line through the log's middle; and every other thing is drawn as it stood.
 */
export function logFaults(before: DrawList, list: DrawList, sources: WalkSources, logs: readonly LogState[], made: readonly LogRow[] = logRows): string[] {
  const faults: string[] = [];
  const models = logsOfTable(sources, made);
  const partOf = (t: DrawThing): string | undefined => ('part' in t ? t.part : undefined);
  const near = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9;
  for (const log of logs) {
    const body = models.find((m) => m.part === log.part && m.piece === PIECES.log);
    if (body === undefined) continue;
    const stood = before.find((t) => t.is === 'standin' && t.part === log.part);
    if (stood === undefined || stood.is !== 'standin') { faults.push(`${log.part}: a made log of a part that the state does not draw`); continue; }
    if (list.some((t) => t.is === 'standin' && t.part === log.part)) faults.push(`${log.part}: a stand-in is drawn beside its made file`);
    const drawn = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === log.part && t.piece === PIECES.log);
    if (drawn.length !== 1) { faults.push(`${log.part}: its made log is drawn ${drawn.length} times`); continue; }
    if (drawn[0].file !== body.file) faults.push(`${log.part}: drawn as ${drawn[0].file}, not as ${body.file}`);
    if (drawn[0].pose.q.some((v, i) => v !== NO_TURN[i])) faults.push(`${log.part}: the made log is turned, and its stand-in never is`);
    const middle = [log.rest[0] + drawn[0].pose.p[0], log.rest[1] + drawn[0].pose.p[1], log.rest[2] + drawn[0].pose.p[2]];
    if (!middle.every((v, i) => near(v, stood.pose.p[i]))) faults.push(`${log.part}: its middle stands at ${middle.join(', ')}, and its stand-in stood at ${stood.pose.p.join(', ')}`);
    const ropesRow = made.find((row) => row.part === log.part && row.piece === PIECES.ropes);
    const ropes = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === log.part && t.piece === PIECES.ropes);
    if (!log.hangs || ropesRow === undefined) { if (ropes.length !== 0) faults.push(`${log.part}: ropes are drawn on a log that hangs on none`); continue; }
    if (ropes.length !== 1) { faults.push(`${log.part}: its ropes are drawn ${ropes.length} times`); continue; }
    const pivot = pivotOf(ropesRow);
    const lowered = stood.pose.p[1] - log.rest[1];
    const at = (v: readonly number[]): number[] => { const t = turn(ropes[0].pose.q, v); return [t[0] + ropes[0].pose.p[0], t[1] + ropes[0].pose.p[1], t[2] + ropes[0].pose.p[2]]; };
    const top = at(pivot);
    if (!near(top[0], pivot[0]) || !near(top[1], pivot[1] + lowered) || !near(top[2], pivot[2])) faults.push(`${log.part}: its ropes' pivot stands at ${top.join(', ')}, not on the roof`);
    // The rope's own line, from its pivot straight down to the log's middle at rest, as it is drawn: it must run on through the middle of the log where the log is now.
    const low = at(log.rest);
    const line = [low[0] - top[0], low[1] - top[1], low[2] - top[2]]; const want = [stood.pose.p[0] - top[0], stood.pose.p[1] - top[1], stood.pose.p[2] - top[2]];
    const cross = [line[1] * want[2] - line[2] * want[1], line[2] * want[0] - line[0] * want[2], line[0] * want[1] - line[1] * want[0]];
    const dot = line[0] * want[0] + line[1] * want[1] + line[2] * want[2];
    if (Math.hypot(cross[0], cross[1], cross[2]) > 1e-9 * Math.hypot(want[0], want[1], want[2]) || dot <= 0) faults.push(`${log.part}: its ropes do not point at its middle`);
  }
  const mine = (t: DrawThing): boolean => models.some((m) => m.part === partOf(t) && m.piece === PIECES.log);
  for (const t of list) if (t.is === 'model' && 'piece' in t && t.piece !== undefined && !models.some((m) => m.part === t.part && m.piece === t.piece)) faults.push(`${partOf(t)}: a made piece that is not handed in`);
  const rest = (l: DrawList): string[] => l.filter((t) => !mine(t)).map((t) => JSON.stringify(t));
  if (JSON.stringify(rest(before)) !== JSON.stringify(rest(list))) faults.push('a thing that is no made log is not drawn as it stood');
  return faults;
}
