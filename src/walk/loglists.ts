// The log lists (kit/08-BUILD-ORDER.md, Phase 2, step 3, and Phase 4): "Scripted walkers start from the sill
// 0.1 s apart through two whole swings and walk at `walk.walkSpeedMps` without stopping along the builder's
// logged line. At least five starts in a row reach the far side of the third log untouched. One more list
// starts outside that run, is hit, and ends on the sill. Five and 0.1 s are the test's numbers."
// `npm run walk -- --logs` writes one list for every start and plays each (./run-walk.mjs): its report holds
// the block `logList` with the start's number in the order of the starts.
//
// A list is made by code, from the logged line of walk.build and the world it is played on (./logline.ts).
// A start that is hit ends at the tick the set-back takes him: its list is cut after the step in which that came.
import type { World } from './contract.ts';
import type { InputList } from './inputs.ts';
import { logList, sillOf, type LogRun } from './logline.ts';
import { playList, type Played } from './play.ts';
import { makeState, makeWorld, movingOf } from './state.ts';
import { standInLogs } from './testlogs.ts';

/** The test's numbers, in words in the kit: five starts in a row, 0.1 s apart, through two whole swings. */
export const LOG_STARTS = { inARow: 5, apartSeconds: 0.1, swings: 2 } as const;

/** How many starts there are: one every `apartSeconds` through the swings. */
export const startsOf = (run: LogRun): number => Math.round((LOG_STARTS.swings * run.swing.seconds) / LOG_STARTS.apartSeconds);

/** True where a system of this world swings a thing that touches inside the log run's box of world/layout.json. */
export function swingsInRun(world: World, run: LogRun): boolean {
  const b = run.area.bounds;
  if (!b) return false;
  const inRun = (p: readonly number[]): boolean => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2];
  return movingOf(world, makeState(world, world.sources.config.seed, run.preset)).some((m) => m.moving.shapes.some((s) => s.touch && inRun(s.shape.centre)));
}

/** The words of the stand-in, as a report names it. */
export const LOG_STAND_IN = 'the walk\'s own stand-in logs (src/walk/testlogs.ts): no log of the site';

/**
 * The world the log lists are played on: the site's, where one of its systems swings a thing that touches in
 * the log run; else the walk's stand-in logs, named as a stand-in.
 */
export function logWorldOf(site: World, run: LogRun): { world: World; standIn: string | null } {
  if (site.systems.length > 0 && swingsInRun(site, run)) return { world: site, standIn: null };
  return { world: makeWorld(site.sources, [standInLogs(run)]), standIn: LOG_STAND_IN };
}

export interface LogList {
  /** The start's number in the order of the starts, from 0: start n leaves the sill n times `apartSeconds` into the swing. */
  start: number;
  startSeconds: number;
  /** How many starts the run has, and how far apart they are in seconds. */
  starts: number;
  apartSeconds: number;
  /** The name of the list's file, without its ending. */
  name: string;
  list: InputList;
}

const nameOf = (start: number, starts: number): string => `logs-start-${String(start).padStart(String(starts - 1).length, '0')}`;

/** The list of one start. Where a log sets him back, the list ends with the step in which that came. */
export function logListOf(world: World, run: LogRun, start: number): LogList {
  const starts = startsOf(run);
  if (!Number.isInteger(start) || start < 0 || start >= starts) throw new Error(`The log lists: there is no start ${start}; the starts are 0 to ${starts - 1}.`);
  const startSeconds = start * LOG_STARTS.apartSeconds;
  const whole = logList(run, startSeconds);
  const played = playList(world, whole, true);
  const taken = played.events.some((e) => e.kind === 'setBack');
  const list: InputList = taken
    ? { ...whole, what: `${whole.what} A log sets him back: the list ends with the step in which that comes.`, steps: whole.steps.slice(0, played.steps.length) }
    : whole;
  return { start, startSeconds, starts, apartSeconds: LOG_STARTS.apartSeconds, name: nameOf(start, starts), list };
}

/** One list for every start, in the order of the starts. */
export function logLists(world: World, run: LogRun): LogList[] {
  return Array.from({ length: startsOf(run) }, (_, start) => logListOf(world, run, start));
}

/** What is held of a played log list: `npm run walk -- --logs` writes it into the report, as the block `logList`, and prints it. */
export interface LogVerdict {
  name: string;
  start: number;
  startSeconds: number;
  starts: number;
  apartSeconds: number;
  /** What the played list was: `hit` where a thing touched him or a set-back took him, else `untouched`. */
  run: 'untouched' | 'hit';
  touches: number;
  setBacks: number;
  endedIn: string;
  endedAtTick: number;
  verdict: 'PASS' | 'FAIL';
  why: string;
}

/**
 * PASS for an untouched list when every step was done, nothing was refused, he walked without standing after
 * his start and ended wholly past the third log, in the state past the logs. PASS for a hit list when a log
 * touched him and one set-back, of the logs' own cause, took him at the list's last tick, onto the sill.
 */
export function logVerdictOf(world: World, run: LogRun, of: LogList, played: Played): LogVerdict {
  const hz = world.sources.config.clock.tickHz;
  const w = played.state.walker;
  const touches = played.events.filter((e) => e.kind === 'touch').length;
  const backs = played.events.filter((e) => e.kind === 'setBack');
  const hit = touches > 0 || backs.length > 0;
  const faults: string[] = [];
  if (!hit) {
    const stopped = played.steps.findIndex((s) => s.end !== 'done');
    if (stopped >= 0) faults.push(`step ${stopped + 1} (${played.steps[stopped].do}) ended ${played.steps[stopped].end}`);
    const refused = played.events.filter((e) => e.kind === 'refused').length;
    if (refused > 0) faults.push(`${refused} refused`);
    if (!(w.feet[2] <= run.farSideZ)) faults.push(`his feet at z ${w.feet[2]}, not past the third log (z ${run.farSideZ})`);
    if (w.table.at !== run.past) faults.push(`it ended in \`${w.table.at}\`, not in \`${run.past}\``);
    // The whole line at the walking speed, with no tick of standing after his start: a tick's rounding for each stretch of it.
    const sill = sillOf(run);
    const length = [[sill[0], sill[2]], ...run.line].reduce((sum, p, i, pts) => (i === 0 ? 0 : sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])), 0);
    const walking = played.ticks - (played.steps[0]?.ticks ?? 0);
    const most = Math.ceil((length / world.sources.config.walk.walkSpeedMps) * hz) + run.line.length;
    if (walking > most) faults.push(`he walked ${walking} ticks, more than the ${most} of the line at walk.walkSpeedMps without stopping`);
  } else {
    const one = backs[0];
    if (touches === 0) faults.push('a set-back with no touch');
    if (backs.length !== 1) faults.push(`${backs.length} set-backs, not one`);
    if (one && one.kind === 'setBack') {
      if (one.cause !== run.row.cause) faults.push(`a set-back of cause ${one.cause}, not ${run.row.cause}`);
      if (one.id !== run.row.id) faults.push(`the set-back \`${one.id}\`, not \`${run.row.id}\``);
      if (one.tick !== played.state.tick) faults.push(`the set-back came at tick ${one.tick} and the list ended at tick ${played.state.tick}`);
      if (!sillOf(run).every((v, i) => v === w.feet[i])) faults.push(`his feet at [${w.feet.join(', ')}], not on the sill [${sillOf(run).join(', ')}]`);
    }
    if (w.table.at !== run.row.to) faults.push(`it ended in \`${w.table.at}\`, not in \`${run.row.to}\``);
  }
  return {
    name: of.name, start: of.start, startSeconds: of.startSeconds, starts: of.starts, apartSeconds: of.apartSeconds,
    run: hit ? 'hit' : 'untouched', touches, setBacks: backs.length, endedIn: w.table.at, endedAtTick: played.state.tick,
    verdict: faults.length === 0 ? 'PASS' : 'FAIL', why: faults.join('; '),
  };
}

/** What the starts show together: the longest row of starts that follow each other and pass untouched, and a start outside it that is hit. */
export interface LogRunVerdict {
  /** The first start of the longest row and how many starts it holds. */
  inARow: { from: number; length: number };
  /** The start outside that row that is hit and held, or null. */
  hitOutside: number | null;
  verdict: 'PASS' | 'FAIL';
  why: string;
}

/**
 * PASS when at least `inARow` starts whose numbers follow each other got through untouched, and one more start,
 * outside that row, was hit and ended on the sill. A count of passes that do not follow each other is not the line.
 */
export function logRunVerdictOf(held: readonly LogVerdict[]): LogRunVerdict {
  const by = [...held].sort((a, b) => a.start - b.start);
  const good = (v: LogVerdict): boolean => v.run === 'untouched' && v.verdict === 'PASS';
  let best = { from: by[0]?.start ?? 0, length: 0 };
  for (let i = 0; i < by.length; i += 1) {
    if (!good(by[i])) continue;
    let j = i + 1;
    while (j < by.length && good(by[j]) && by[j].start === by[j - 1].start + 1) j += 1;
    if (j - i > best.length) best = { from: by[i].start, length: j - i };
    i = j - 1;
  }
  const outside = by.find((v) => v.run === 'hit' && v.verdict === 'PASS' && (v.start < best.from || v.start >= best.from + best.length));
  const faults: string[] = [];
  if (best.length < LOG_STARTS.inARow) faults.push(`${best.length} starts in a row got through untouched, not ${LOG_STARTS.inARow}`);
  if (!outside) faults.push('no start outside that row was hit and ended on the sill');
  const failed = by.filter((v) => v.verdict !== 'PASS');
  if (failed.length > 0) faults.push(`${failed.length} lists did not hold: ${failed.map((v) => `${v.name} (${v.why})`).join('; ')}`);
  return { inARow: best, hitOutside: outside ? outside.start : null, verdict: faults.length === 0 ? 'PASS' : 'FAIL', why: faults.join('; ') };
}
