// `npm run walk`: reads a list of inputs from disk, plays it with no drawing, and gives the report. Node only.
// The world is the one the folders hand in (./systems.ts). Until their rooms stand, or when it is asked for,
// it is the walk's own test world (./testworld.ts), a stand-in that the report names as one.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { linesOf, playList, readList, reportOf, takeOf } from './play.ts';
import { setBackLists, verdictOf, type SetBackList, type SetBackVerdict } from './setbacklists.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { testWorld, testWorldList } from './testworld.ts';

/** Where the reports go, from the root of the repo (kit/05-ARCHITECTURE.md, The helper commands). */
export const REPORT_FOLDER = ['out', 'work', 'walk'] as const;

export interface WalkRun {
  /** The report, as plain data, and the name of its file in the folder of reports. */
  report: ReturnType<typeof reportOf> & { standIn: string | null };
  name: string;
  /** The take and the tick of first entry into each area, and the name of its file, beside the report. */
  take: ReturnType<typeof takeOf>;
  takeName: string;
  lines: string[];
  /** For a set-back list (`--set-backs`): what is held of it, with the sha256 of the list's file. */
  setBackList?: SetBackVerdict & { inputsSha256: string };
}

/** The set-back lists of the site, one for each cause of danger.causes, made from what the folders hand in (./setbacklists.ts). */
export function setBackListsOf(root: string): SetBackList[] {
  return setBackLists(makeWorld(readWalkSources(root), gatherSystems()));
}

/** The list of the test world, as the data of a file. */
export function testListOf(root: string): unknown {
  return testWorldList(testWorld(readWalkSources(root)));
}

/**
 * Plays the list of a file. `onTestWorld` asks for the walk's own test world; it is also taken where no folder
 * hands a system in yet.
 */
export function runWalk(root: string, file: string, onTestWorld: boolean, setBack?: SetBackList): WalkRun {
  const sources = readWalkSources(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const gathered = gatherSystems();
  const standIn = onTestWorld || gathered.length === 0;
  const world = makeWorld(sources, standIn ? [testWorld(sources).system] : gathered);
  const played = playList(world, list);
  const take = takeOf(world, list, played, file);
  const report = { ...reportOf(world, list, played, file), standIn: standIn ? 'the walk\'s own test world (src/walk/testworld.ts): no room of the site' : null };
  const stem = file.split(/[\\/]/).pop()!.replace(/\.json$/, '');
  const name = `${stem}.report.json`;
  const entered = `walk: take of ${take.take.inputs.length} inputs and ${take.take.frames} frames; first entered: ${take.areas.map((a) => `\`${a.unit}\` at tick ${a.tick}`).join(', ')}.`;
  const lines = [...linesOf(report), entered, ...(report.standIn ? [`walk: STAND-IN: played on ${report.standIn}.`] : [])];
  if (!setBack) return { report, name, take, takeName: `${stem}.take.json`, lines };
  const held = verdictOf(setBack, played);
  // A stand-in is no room of the site: a set-back list played on it holds nothing.
  const setBackList = { ...held, inputsSha256: createHash('sha256').update(bytes).digest('hex'), ...(standIn ? { verdict: 'FAIL' as const, why: 'played on a stand-in' } : {}) };
  const line = `walk: set-back list \`${setBackList.name}\`: sha256 of its inputs ${setBackList.inputsSha256}; ended in \`${setBackList.endedIn}\` at tick ${setBackList.endedAtTick}; should end in \`${setBackList.shouldEndIn}\`; ${setBackList.verdict}${setBackList.why ? ` (${setBackList.why})` : ''}.`;
  return { report, name, take, takeName: `${stem}.take.json`, lines: [...lines, line], setBackList };
}
