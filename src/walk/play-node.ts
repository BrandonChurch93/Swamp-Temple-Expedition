// `npm run walk`: reads a list of inputs from disk, plays it with no drawing, and gives the report. Node only.
// The world is the one the folders hand in (./systems.ts). Until their rooms stand, or when it is asked for,
// it is the walk's own test world (./testworld.ts), a stand-in that the report names as one.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { linesOf, playList, readList, reportOf, takeOf } from './play.ts';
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
}

/** The list of the test world, as the data of a file. */
export function testListOf(root: string): unknown {
  return testWorldList(testWorld(readWalkSources(root)));
}

/**
 * Plays the list of a file. `onTestWorld` asks for the walk's own test world; it is also taken where no folder
 * hands a system in yet.
 */
export function runWalk(root: string, file: string, onTestWorld: boolean): WalkRun {
  const sources = readWalkSources(root);
  const list = readList(JSON.parse(readFileSync(resolve(root, file), 'utf8')));
  const gathered = gatherSystems();
  const standIn = onTestWorld || gathered.length === 0;
  const world = makeWorld(sources, standIn ? [testWorld(sources).system] : gathered);
  const played = playList(world, list);
  const take = takeOf(world, list, played, file);
  const report = { ...reportOf(world, list, played, file), standIn: standIn ? 'the walk\'s own test world (src/walk/testworld.ts): no room of the site' : null };
  const stem = file.split(/[\\/]/).pop()!.replace(/\.json$/, '');
  const name = `${stem}.report.json`;
  const entered = `walk: take of ${take.take.inputs.length} inputs and ${take.take.frames} frames; first entered: ${take.areas.map((a) => `\`${a.unit}\` at tick ${a.tick}`).join(', ')}.`;
  return { report, name, take, takeName: `${stem}.take.json`, lines: [...linesOf(report), entered, ...(report.standIn ? [`walk: STAND-IN: played on ${report.standIn}.`] : [])] };
}
