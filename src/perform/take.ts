// The takes of the performer: the route is played once through the walk, tick by tick, and what is kept is the
// list of the inputs of every tick (walk-inputs/1, one step of `ticks`) and the take the walk's own playing makes
// of that list (walk-take/1, src/walk/play.ts). The take is made by playing the list again from its start, so
// what is written is what `npm run walk` plays. The same seed gives the same take.
import { START_PRESET } from '../capture/presets.ts';
import type { World } from '../walk/contract.ts';
import { INPUT_LIST_FORMAT, type InputList } from '../walk/inputs.ts';
import { linesOf, reportOf, takeOf, type Played } from '../walk/play.ts';
import { buildOf } from './numbers.ts';
import { Performer } from './performer.ts';
import { landingClip } from './route.ts';
import { wholeRoute, type Told } from './whole.ts';

export interface Performed {
  name: string;
  /** The file of the list and of the take, from the root of the repo. */
  listFile: string;
  takeFile: string;
  list: InputList;
  take: ReturnType<typeof takeOf>;
  report: ReturnType<typeof reportOf>;
  lines: string[];
  /** The performer as he stands at the end, for the checks. */
  performer: Performer;
  played: Played;
  /** For the whole take: how far along the route it came. */
  told: Told | null;
}

/** The names of the takes the performer can write, from the config. */
export function takeNames(world: World): string[] {
  const n = buildOf(world);
  return [n.landingTake, n.wholeTake];
}

/** Plays a take by its name and gives the list, the take and the walk's report of it. */
export function perform(world: World, name: string, seed: number = world.sources.config.seed, watch: Performer['watch'] = null, made: ((performer: Performer) => void) | null = null): Performed {
  const n = buildOf(world);
  if (!takeNames(world).includes(name)) throw new Error(`The performer: no take is named \`${name}\`. The takes: ${takeNames(world).join(', ')}.`);
  const performer = new Performer(world, seed, START_PRESET);
  performer.watch = watch;
  // For a check that ends a play early from its watch: the performer, handed over before the first tick.
  made?.(performer);
  let what: string;
  let told: Told | null = null;
  if (name === n.landingTake) { landingClip(performer); what = 'The performer: the short take of the first motion clip, at the landing.'; }
  else {
    told = wholeRoute(performer);
    what = told.stoppedAt === null ? 'The performer: the first whole take, the route from the first area to the end.' : `The performer: the whole take as far as it is played: ${told.acts} of the ${told.of} acts of the route; it ends before \`${told.stoppedAt}\`: ${told.why ?? ''}`;
  }
  const list: InputList = { format: INPUT_LIST_FORMAT, what, preset: START_PRESET, seed, steps: [{ do: 'ticks', inputs: performer.inputs }] };
  const listFile = `${n.takesFolder}/${name}.inputs.json`;
  // What the walk's own playing gives back for this list (src/walk/play.ts, playList), kept as it was played: the
  // list is one step of `ticks`. ./perform.test.ts holds it to the walk's own, played again from the list.
  const ticks = performer.inputs.length;
  performer.looks.close(performer.state.tick, performer.shown === performer.state);
  const played: Played = {
    state: performer.shown, ticks, seconds: ticks * world.tickSeconds, events: performer.events,
    steps: [{ do: 'ticks', ticks, end: performer.setBacks > 0 ? 'set back' : 'done' }], inputs: performer.inputs, stood: performer.stood,
  };
  const take = takeOf(world, list, played, listFile);
  const report = reportOf(world, list, played, listFile);
  return { name, listFile, takeFile: `${n.takesFolder}/${name}.take.json`, list, take, report, lines: linesOf(report), performer, played, told };
}
