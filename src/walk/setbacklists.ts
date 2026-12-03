// The set-back lists (kit/08-BUILD-ORDER.md, Phase 2, step 3): for each cause of danger.causes one list of
// inputs that walks into its obstacle on purpose and ends at the tick the set-back takes the walker, in the
// state the set-back returns him to. `npm run walk -- --set-backs` writes and plays them (./run-walk.mjs).
//
// A list is made by code, from the table and the world the folders hand in: it starts at the preset of the
// set-back's own state, on the set-back's point, and goes one of a few plain ways in, tried in a fixed order;
// the first way on which that cause takes him is the list. Nothing is drawn, and no number is written here:
// the places are the folders', the path is world/layout.json's, the body's width and the speeds the config's.
import type { Place, World } from './contract.ts';
import { INPUT_LIST_FORMAT, type InputList, type ListStep } from './inputs.ts';
import { playList, type Played } from './play.ts';
import { setBackPresets } from './state.ts';
import { allSetBacks } from './table.ts';
import type { SetBackRow } from './types.ts';

export interface SetBackList {
  /** The index of the cause in danger.causes, and its words there. */
  cause: number;
  what: string;
  /** The set-back's name, and the state the list should end in: the one the set-back returns him to. */
  setBack: string;
  shouldEndIn: string;
  /** The name of the list's file, without its ending. */
  name: string;
  list: InputList;
}

/**
 * The longest a walker who stands is waited for, in seconds: no water of the escape takes longer to reach the
 * eyes of a walker who stands than walk.build.escapeWaterStandingTimes times the wading of the whole path of
 * the set-back's area, and no creature of an area waits longer than that for him.
 */
export function longestWaitSeconds(world: World, row: SetBackRow): number {
  const walk = world.sources.config.walk;
  const path = world.sources.layout.areas.find((a) => a.id === row.area)?.path ?? [];
  let length = 0;
  for (let i = 1; i < path.length; i++) length += Math.hypot(path[i].p[0] - path[i - 1].p[0], path[i].p[1] - path[i - 1].p[1], path[i].p[2] - path[i - 1].p[2]);
  return walk.build.escapeWaterStandingTimes * length / walk.wadeSpeedMps;
}

const across = (place: Place): number => (place.shape.kind === 'round' ? place.shape.radiusM : place.shape.kind === 'box' ? place.shape.size[0] / 2 : 0);

/** The ways in that are tried, in their order: each a line for a person and, but for standing, a place on the floor. */
export function waysIn(world: World, row: SetBackRow): { how: string; to?: [number, number] }[] {
  const out: { how: string; to?: [number, number] }[] = [];
  // Into the places where it can get him, as the folders hand them in: to the middle of each.
  const places = world.ground.places.filter((p) => row.obstacle.includes(p.state));
  for (const p of places) out.push({ how: `he walks to the middle of the place of \`${p.state}\``, to: [p.shape.centre[0], p.shape.centre[2]] });
  // On along the path of the layout: the stops that come after the one nearest the set-back's point.
  const area = world.sources.layout.areas.find((a) => a.id === row.area);
  if (area && area.path.length > 0) {
    const far = (p: readonly number[]): number => Math.hypot(p[0] - row.point[0], p[2] - row.point[2]);
    const nearest = area.path.reduce((best, stop, i) => (far(stop.p) < far(area.path[best].p) ? i : best), 0);
    for (const stop of area.path.slice(nearest + 1)) out.push({ how: `he walks on along the path of world/layout.json to its stop at [${stop.p.join(', ')}]`, to: [stop.p[0], stop.p[2]] });
  }
  // Off the side of the way: a body's width beside the place, on the one side and then on the other.
  const body = world.sources.config.walk.bodyWidthM;
  for (const p of places) for (const side of [-1, 1]) out.push({ how: `he walks off the side of the place of \`${p.state}\`, a body's width beside it`, to: [p.shape.centre[0] + side * (across(p) + body), p.shape.centre[2]] });
  out.push({ how: 'he stands where he is put' });
  return out;
}

/** The list of one cause; it says in words when no way in gives one. */
export function setBackListOf(world: World, cause: number): SetBackList {
  const config = world.sources.config;
  const row = allSetBacks(world.table).find((r) => r.cause === cause);
  if (!row) throw new Error(`The set-back lists: no set-back of the table has the cause ${cause} of danger.causes.`);
  const preset = setBackPresets(world).find((p) => p.row.id === row.id && p.row.to === row.to);
  if (!preset) throw new Error(`The set-back lists: no preset stands at \`${row.to}\`.`);
  const hz = config.clock.tickHz;
  const longest = longestWaitSeconds(world, row);
  for (const way of waysIn(world, row)) {
    const walk: ListStep[] = way.to ? [{ do: 'walk to', p: way.to }] : [];
    // He goes the way in and stands; the play ends at the tick a set-back takes him, or after the longest wait.
    const played = playList(world, { format: INPUT_LIST_FORMAT, preset: preset.name, steps: [...walk, { do: 'wait', seconds: longest }] }, true);
    const first = played.events.find((e) => e.kind === 'setBack');
    if (!first || first.kind !== 'setBack' || first.cause !== cause) continue;
    // The list ends at the tick the set-back comes: in the walk, or after as many ticks of standing as it took.
    const stood = played.steps.length > walk.length ? played.steps[walk.length].ticks : 0;
    const steps: ListStep[] = stood > 0 ? [...walk, { do: 'wait', seconds: stood / hz }] : walk;
    const what = `Set-back list for cause ${cause} of danger.causes (${row.what}). From the preset of \`${row.to}\`, on the set-back's point, ${way.how}${stood > 0 ? ' and stands' : ''} until it takes him. It should end in \`${row.to}\`.`;
    return { cause, what: row.what, setBack: row.id, shouldEndIn: row.to, name: `set-back-${cause}-${row.to}`, list: { format: INPUT_LIST_FORMAT, what, preset: preset.name, steps } };
  }
  throw new Error(`The set-back lists: on no way in does "${row.what}" take a walker made at \`${row.to}\` within ${longest.toFixed(1)} s.`);
}

/** One list for each cause of danger.causes, in their order there. */
export function setBackLists(world: World): SetBackList[] {
  return world.sources.config.danger.causes.map((_, cause) => setBackListOf(world, cause));
}

/** What is held of a played set-back list: `npm run walk -- --set-backs` writes it into the report and prints it. */
export interface SetBackVerdict {
  name: string;
  cause: number;
  what: string;
  setBacks: number;
  endedIn: string;
  endedAtTick: number;
  shouldEndIn: string;
  verdict: 'PASS' | 'FAIL';
  why: string;
}

/**
 * PASS when the list held one set-back, of its own cause, and ended at the tick it came: in the state the
 * set-back returns him to, with his feet on its point.
 */
export function verdictOf(of: SetBackList, played: Played): SetBackVerdict {
  const backs = played.events.filter((e) => e.kind === 'setBack');
  const w = played.state.walker;
  const one = backs[0];
  const faults: string[] = [];
  if (backs.length !== 1) faults.push(`${backs.length} set-backs, not one`);
  if (one && one.kind === 'setBack') {
    if (one.cause !== of.cause) faults.push(`a set-back of cause ${one.cause}, not ${of.cause}`);
    if (one.tick !== played.state.tick) faults.push(`the set-back came at tick ${one.tick} and the list ended at tick ${played.state.tick}`);
    if (!one.point.every((v, i) => v === w.feet[i])) faults.push(`his feet at [${w.feet.join(', ')}], not on the set-back's point [${one.point.join(', ')}]`);
  }
  if (w.table.at !== of.shouldEndIn) faults.push(`it ended in \`${w.table.at}\`, not in \`${of.shouldEndIn}\``);
  return {
    name: of.name, cause: of.cause, what: of.what, setBacks: backs.length, endedIn: w.table.at, endedAtTick: played.state.tick, shouldEndIn: of.shouldEndIn,
    verdict: faults.length === 0 ? 'PASS' : 'FAIL', why: faults.join('; '),
  };
}
