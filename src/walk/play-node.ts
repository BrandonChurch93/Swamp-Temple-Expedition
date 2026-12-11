// `npm run walk`: reads a list of inputs from disk, plays it with no drawing, and gives the report. Node only.
// The world is the one the folders hand in (./systems.ts). Until their rooms stand, or when it is asked for,
// it is the walk's own test world (./testworld.ts), a stand-in that the report names as one.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { World } from './contract.ts';
import { doorRollList, doorRollVerdictOf, type DoorRollVerdict } from './doorrolls.ts';
import { escapeLists, escapeRunVerdictOf, escapeVerdictOf, escapeWayOf, type EscapeList, type EscapeRunVerdict, type EscapeVerdict } from './escapelists.ts';
import { logRunOf } from './logline.ts';
import { logLists, logRunVerdictOf, logVerdictOf, logWorldOf, type LogList, type LogRunVerdict, type LogVerdict } from './loglists.ts';
import type { InputList } from './inputs.ts';
import { linesOf, playList, readList, reportOf, takeOf } from './play.ts';
export { PERSON_PAGE } from './person.ts';
import { personFollows, personLines, slowLines, slowPersonFollows, type DeviceCall, type PersonLacks, type PersonRun, type PersonWay, type SlowRun } from './person.ts';
import { setBackLists, verdictOf, type SetBackList, type SetBackVerdict } from './setbacklists.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld, stillInputs } from './state.ts';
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
  /** For a log list (`--logs`): what is held of it, with the sha256 of the list's file. */
  logList?: LogVerdict & { inputsSha256: string };
  /** For an escape list (`--escape`): what is held of it, with the sha256 of the list's file. */
  escapeList?: EscapeVerdict & { inputsSha256: string };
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

/** The world the log lists are played on, and its stand-in's words where it is one (./loglists.ts). */
function logWorld(root: string): { world: World; standIn: string | null; run: ReturnType<typeof logRunOf> } {
  const made = logWorlds.get(root);
  if (made) return made;
  const sources = readWalkSources(root);
  const run = logRunOf(sources);
  const fresh = { ...logWorldOf(makeWorld(sources, gatherSystems()), run), run };
  logWorlds.set(root, fresh);
  return fresh;
}
/** Made once for a root: a world holds no state of a play. */
const logWorlds = new Map<string, { world: World; standIn: string | null; run: ReturnType<typeof logRunOf> }>();

/** The log lists, one for every start in the order of the starts, made from the logged line and the world they are played on (./loglists.ts). */
export function logListsOf(root: string): LogList[] {
  const { world, run } = logWorld(root);
  return logLists(world, run);
}

/**
 * Plays the list of one start of the log run, from its file. Its report holds the block `logList`: the start's
 * number in the order of the starts, what the played list was (untouched or hit), the verdict and the sha256 of its inputs.
 */
export function runLogList(root: string, file: string, of: LogList): WalkRun & { logList: LogVerdict & { inputsSha256: string } } {
  const { world, standIn, run } = logWorld(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const played = playList(world, list);
  const take = takeOf(world, list, played, file);
  const report = { ...reportOf(world, list, played, file), standIn };
  const stem = file.split(/[\\/]/).pop()!.replace(/\.json$/, '');
  const held = logVerdictOf(world, run, of, played);
  // A stand-in is no log of the site: a log list played on it holds nothing.
  const logList = { ...held, inputsSha256: createHash('sha256').update(bytes).digest('hex'), ...(standIn ? { verdict: 'FAIL' as const, why: 'played on a stand-in' } : {}) };
  const line = `walk: log list \`${logList.name}\`: start ${logList.start} of ${logList.starts}, ${logList.startSeconds.toFixed(1)} s into the swing; sha256 of its inputs ${logList.inputsSha256}; ${logList.run}, ${logList.touches} touches, ${logList.setBacks} set-backs; ended in \`${logList.endedIn}\` at tick ${logList.endedAtTick}; ${logList.verdict}${logList.why ? ` (${logList.why})` : ''}.`;
  return { report, name: `${stem}.report.json`, take, takeName: `${stem}.take.json`, lines: [...linesOf(report), ...(standIn ? [`walk: STAND-IN: played on ${standIn}.`] : []), line], logList };
}

/** What the starts show together: five in a row untouched, and one more outside that row that is hit (./loglists.ts). */
export function logRunHeld(held: readonly LogVerdict[]): LogRunVerdict {
  return logRunVerdictOf(held);
}

/** The world the escape lists are played on: the site's, made once for a root. They are played on no stand-in. */
function escapeWorld(root: string): World {
  const made = escapeWorlds.get(root);
  if (made) return made;
  const gathered = gatherSystems();
  if (gathered.length === 0) throw new Error('The escape lists: no folder hands a system in: there is no room of the site to play them on.');
  const fresh = makeWorld(readWalkSources(root), gathered);
  escapeWorlds.set(root, fresh);
  return fresh;
}
const escapeWorlds = new Map<string, World>();

/** The escape lists: three for each room, one for each doorway, one for each place at the round door (./escapelists.ts). */
export function escapeListsOf(root: string): EscapeList[] {
  return escapeLists(escapeWorld(root));
}

/**
 * Plays one escape list, from its file. Its report holds the block `escapeList`: which walker it is (stops, turns
 * back, keeps moving, doorway, round door), the room (the index of its cause in danger.causes; for a doorway the
 * room beyond it; none at the round door), the verdict and the sha256 of its inputs.
 */
export function runEscapeList(root: string, file: string, of: EscapeList): WalkRun & { escapeList: EscapeVerdict & { inputsSha256: string } } {
  const world = escapeWorld(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const played = playList(world, list);
  const take = takeOf(world, list, played, file);
  const report = { ...reportOf(world, list, played, file), standIn: null };
  const stem = file.split(/[\\/]/).pop()!.replace(/\.json$/, '');
  const held = escapeVerdictOf(world, { ...of, list }, played);
  const escapeList = { ...held, inputsSha256: createHash('sha256').update(bytes).digest('hex') };
  const where = escapeList.walker === 'round door' ? `place ${escapeList.place}, ${escapeList.offsetM?.toFixed(1)} m from the corridor's middle` : `room ${escapeList.room}`;
  const line = `walk: escape list \`${escapeList.name}\`: a walker who ${escapeList.walker === 'doorway' ? 'turns back through a doorway' : escapeList.walker === 'round door' ? 'heads for the last gap of the round door' : escapeList.walker}, ${where}; sha256 of its inputs ${escapeList.inputsSha256}; ${escapeList.setBacks} set-backs${escapeList.caughtAtTick === null ? '' : `, the first at tick ${escapeList.caughtAtTick} in step ${escapeList.caughtInStep}`}; his feet stood ${escapeList.standingTicks} ticks; ended in \`${escapeList.endedIn}\` at tick ${escapeList.endedAtTick}; ${escapeList.verdict}${escapeList.why ? ` (${escapeList.why})` : ''}.`;
  return { report, name: `${stem}.report.json`, take, takeName: `${stem}.take.json`, lines: [...linesOf(report), line], escapeList };
}

/** What the escape lists show together: every room its three walkers, every doorway its list, every place at the round door its list, and every list held (./escapelists.ts). */
export function escapeRunHeld(root: string, held: readonly EscapeVerdict[]): EscapeRunVerdict & { door: ReturnType<typeof escapeWayOf>['door'] } {
  const way = escapeWayOf(escapeWorld(root));
  return { ...escapeRunVerdictOf(way, held), door: way.door };
}

/** The list of the door's roll (./doorrolls.ts): one list more of the escape's test, beside the escape lists and not among them. */
export function doorRollListsOf(root: string): EscapeList[] {
  return [doorRollList(escapeWorld(root))];
}

/**
 * Plays the list of the door's roll, from its file. Its report holds the block `escapeList` as an escape list's
 * does, with the walker `round door`, and in it the block `doorRolls`: the ticks in which the door moved while
 * his feet were in the log run, the first and the last of them and where his feet stood, and how far it moved.
 */
export function runDoorRollList(root: string, file: string, of: EscapeList): WalkRun & { escapeList: DoorRollVerdict & { inputsSha256: string } } {
  const world = escapeWorld(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const played = playList(world, list);
  const take = takeOf(world, list, played, file);
  const report = { ...reportOf(world, list, played, file), standIn: null };
  const stem = file.split(/[\\/]/).pop()!.replace(/\.json$/, '');
  const held = doorRollVerdictOf(world, { ...of, list }, played);
  const escapeList = { ...held, inputsSha256: createHash('sha256').update(bytes).digest('hex') };
  const roll = escapeList.doorRolls;
  const line = `walk: escape list \`${escapeList.name}\`: a walker who comes down the log run and heads for the last gap of the round door; sha256 of its inputs ${escapeList.inputsSha256}; the door (\`${roll.shape}\`) moved in ${roll.rollingTicksInRun} of the ${roll.ticksInRun} ticks in which his feet were in the log run (z ${roll.runFromZ} to ${roll.runToZ})${roll.firstRollTick === null ? '' : `, from tick ${roll.firstRollTick} with his feet at z ${roll.firstRollFeetZ?.toFixed(3)} to tick ${roll.lastRollTick} with his feet at z ${roll.lastRollFeetZ?.toFixed(3)}, ${roll.rolledInRunM.toFixed(3)} m across`}; in ${roll.rollingTicksBeyond} ticks with his feet outside it before he was through, and back in ${roll.backTicks}; ${escapeList.setBacks} set-backs; his feet stood ${escapeList.standingTicks} ticks; ended in \`${escapeList.endedIn}\` at tick ${escapeList.endedAtTick}; ${escapeList.verdict}${escapeList.why ? ` (${escapeList.why})` : ''}.`;
  return { report, name: `${stem}.report.json`, take, takeName: `${stem}.take.json`, lines: [...linesOf(report), line], escapeList };
}

/** What `--person` shows of one list: the list as the walk steers it, and the follower at the desktop's device beside it. */
export interface PersonListVerdict {
  name: string;
  /** 'the whole take', 'set-back' or 'escape'. */
  kind: string;
  ticks: number;
  /** States of the list he did not come to by his own inputs. */
  takeOnly: string[];
  /** Set-backs both had; the list's he had not; his own the list had not. */
  setBacksBoth: number;
  notSetBack: number;
  setBacksAlone: number;
  setBeside: number;
  endedIn: string;
  listEndedIn: string;
  /** PASS where he stood in every state of the list, was set back where it was and nowhere else, and ended where it did. */
  verdict: 'PASS' | 'FAIL';
}

const personVerdictOf = (name: string, kind: string, run: PersonRun): PersonListVerdict => {
  const takeOnly = run.states.filter((s) => s.by === 'take only').map((s) => s.state);
  const held = takeOnly.length === 0 && run.notSetBack.length === 0 && run.setBacks.length === 0 && run.setBeside === 0 && run.endedIn === run.takeEndedIn;
  return { name, kind, ticks: run.ticks, takeOnly, setBacksBoth: run.setBacksBoth, notSetBack: run.notSetBack.length, setBacksAlone: run.setBacks.length, setBeside: run.setBeside, endedIn: run.endedIn, listEndedIn: run.takeEndedIn, verdict: held ? 'PASS' : 'FAIL' };
};

/** Where the performer's whole take lies as a list of inputs (`npm run perform -- --take <performer.build.wholeTake>` writes it). */
export function wholeListFileOf(root: string): string {
  const build = (readWalkSources(root).config as unknown as { performer: { build: { takesFolder: string; wholeTake: string } } }).performer.build;
  return `${build.takesFolder}/${build.wholeTake}.inputs.json`;
}

/**
 * A person at the desktop beside the performer's whole take (./person.ts): every tick of the follower comes out
 * of the desktop's own device. Then the same follower beside each set-back list and each escape list, with a
 * second's standing after its end. `lacks` makes a broken copy of the person.
 */
export function runPerson(root: string, file: string, lacks: PersonLacks & PersonWay = {}, withLists = true): { run: PersonRun; lines: string[]; inputsSha256: string; lists: PersonListVerdict[]; verdict: 'PASS' | 'FAIL' } {
  const world = escapeWorld(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const played = playList(world, list);
  const run = personFollows(world, played.state.seed, list.preset, played.inputs, lacks);
  const lists: PersonListVerdict[] = [personVerdictOf(file, 'the whole take', run)];
  const lines = personLines(run);
  if (withLists) {
    const still = stillInputs(world);
    const after = Array.from({ length: Math.round(1 / world.tickSeconds) }, () => still);
    const each: { name: string; kind: string; list: InputList }[] = [
      ...setBackLists(world).map((l) => ({ name: l.name, kind: 'set-back', list: l.list })),
      ...escapeLists(world).map((l) => ({ name: l.name, kind: `escape, ${l.walker}`, list: l.list })),
    ];
    for (const one of each) {
      const p = playList(world, one.list);
      const held = personVerdictOf(one.name, one.kind, personFollows(world, p.state.seed, one.list.preset, [...p.inputs, ...after], lacks));
      lists.push(held);
      lines.push(`walk: person: list \`${held.name}\` (${held.kind}), ${held.ticks} ticks: set back with the list ${held.setBacksBoth} times, not where it was ${held.notSetBack}, where it was not ${held.setBacksAlone}; states not come to: ${held.takeOnly.length === 0 ? 'none' : held.takeOnly.join(', ')}; ended in \`${held.endedIn}\`, the list in \`${held.listEndedIn}\`; ${held.verdict}.`);
    }
  }
  const verdict = lists.every((l) => l.verdict === 'PASS') ? 'PASS' : 'FAIL';
  lines.push(`walk: person: ${lists.filter((l) => l.verdict === 'PASS').length} of ${lists.length} held (the whole take${withLists ? ', the set-back lists, the escape lists' : ''}): ${verdict}.`);
  return { run, lines, inputsSha256: createHash('sha256').update(bytes).digest('hex'), lists, verdict };
}

/**
 * A slower person beside the whole take (./person.ts, slowPersonFollows): PASS where he ends where the take ends.
 */
export function runSlowPerson(root: string, file: string, pace: number, slow: 'all' | 'stands' = 'all'): { run: SlowRun; lines: string[]; inputsSha256: string; verdict: 'PASS' | 'FAIL' } {
  const world = escapeWorld(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const played = playList(world, list);
  const run = slowPersonFollows(world, played.state.seed, list.preset, played.inputs, pace, slow);
  return { run, lines: slowLines(run, Math.round(1 / world.tickSeconds)), inputsSha256: createHash('sha256').update(bytes).digest('hex'), verdict: run.endedIn === run.takeEndedIn && run.stoppedBy === null ? 'PASS' : 'FAIL' };
}

/** One tick of the follower for a page: what he does at the keys and the mouse in it, and where his walker stands after it. */
export interface PersonTick {
  calls: DeviceCall[];
  at: string;
  feet: [number, number, number];
  yawDeg: number;
}

/**
 * The follower beside the whole take, tick by tick, for a page (tests/walk/person-page.mjs): every thing he does at the
 * device, in its order, and the state it brings his walker to here, by node. A page driven with the same keys and
 * mouse is held against it.
 */
export function personCallsOf(root: string, file: string, way: PersonWay = {}): { seed: number; preset: string; inputsSha256: string; run: PersonRun; lines: string[]; ticks: PersonTick[] } {
  const world = escapeWorld(root);
  const bytes = readFileSync(resolve(root, file));
  const list = readList(JSON.parse(bytes.toString('utf8')));
  const played = playList(world, list);
  const ticks: PersonTick[] = [];
  const run = personFollows(world, played.state.seed, list.preset, played.inputs, way, (_take, his, _given, _hisInputs, calls) => {
    const w = his.state.walker;
    ticks.push({ calls, at: w.table.at, feet: [w.feet[0], w.feet[1], w.feet[2]], yawDeg: w.rig.yawDeg });
  });
  return { seed: played.state.seed, preset: list.preset, inputsSha256: createHash('sha256').update(bytes).digest('hex'), run, lines: personLines(run), ticks };
}

