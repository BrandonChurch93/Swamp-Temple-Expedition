// Whether a tool may record the take a page has just loaded.
// (The lead's ruling of Dec 3, 2026, 2:49 AM MT, item 3: no tool records an empty or half-built place as
// if it were the place asked for.)
//
// The page says of every take whether its preset is built: `presetBuilt`, with `presetLacks` (one line, or
// null) beside it, in what loadTake() answers. A place is asked for
//   - where the take was given to the tool (the file of --take or of --walk), and
//   - where the page draws the world (info().world.drawn): the walker stands at the take's preset there.
// In both the tool records only where the page says the preset is built. Where the tool loads its own
// stand-in take into a page that draws the heavy test scene, no place is asked for and none is claimed:
// the frames are the heavy test scene's, and their record says so.
//
// (The lead's ruling 4 of Dec 3, 2026, 3:29 AM MT, point 3.) A built preset is still not the place asked for
// where, after the take is loaded, a hand stands exactly at the head: the eyes are then inside the hands and
// what they hold, and nothing of the place shows. The page says where the head and each hand are in state();
// a hand at exactly the head's point is a fact read from it, with no threshold. The tool refuses there as it
// does for a preset that is not built.
//
// The same is asked again behind every frame a tool draws (mayKeep): once a frame is drawn the page stands at
// that frame's tick, and a take whose inputs bring a hand to exactly the head's point at that tick is refused
// there, before the frame is kept, written or compared. So the fact is read at the load and at each frame drawn.

import { placeOf } from './still-says.mjs';

/** The refusal of a tool: the preset the take names is not built. `lacks` is the page's own line. */
export class PresetNotBuilt extends Error {
  constructor({ preset, lacks }) {
    super(`the preset "${preset}" is not built, so nothing is drawn or recorded of it. ${lacks}`);
    this.name = 'PresetNotBuilt';
    this.preset = preset;
    this.lacks = lacks;
  }
}

/** The refusal of a tool: after the take is loaded a hand stands exactly at the head and hides the place. */
export class HandsAtHead extends Error {
  constructor({ preset, hands, at, said = true, frame = null }) {
    super(said
      ? `the hands stand at the head and hide the place, so nothing is drawn or recorded of the preset "${preset}". ${frame === null ? 'After the take is loaded' : `At frame ${frame} of the take`} the page gives ${hands.length === 1 ? `the hand "${hands[0]}"` : `the hands ${hands.map((h) => `"${h}"`).join(' and ')}`} exactly the head's point (${at.join(', ')}).`
      : `the page does not say where the head and the hands are ${frame === null ? 'once the take is loaded' : `at frame ${frame} of the take`}, so nothing is drawn or recorded of the preset "${preset}": the hands may stand at the head and hide the place.`);
    this.name = 'HandsAtHead';
    this.preset = preset;
    this.hands = hands;
    this.at = at;
    this.frame = frame;
  }
}

/**
 * What the page's state() says of the hands once a take is loaded.
 * Returns null where every hand stands somewhere else than the head, { hands: [names], at: the head's point }
 * where one or more stand exactly at it, and { hands: [], at: null, said: false } where the state names no
 * head, no hand, or a point that is not three numbers.
 */
export function handsAnswer(state) {
  const walker = state && typeof state === 'object' ? state.walker : null;
  const point = (p) => (Array.isArray(p) && p.length === 3 && p.every((n) => Number.isFinite(n)) ? p : null);
  const head = point(walker?.head?.p);
  const hands = walker?.hands && typeof walker.hands === 'object' ? Object.entries(walker.hands) : [];
  if (!head || hands.length === 0 || hands.some(([, hand]) => !point(hand?.p))) return { hands: [], at: null, said: false };
  const atHead = hands.filter(([, hand]) => hand.p.every((n, i) => n === head[i])).map(([name]) => name);
  return atHead.length ? { hands: atHead, at: [...head], said: true } : null;
}

/**
 * The address that asks the page for the world: the frame interface's own words (src/capture/interface.ts), as
 * `mode` is. The page names them itself in info().world.reachedBy, and a run is refused where they differ. It stands
 * here once; every tool and every test of the tools reads it from here.
 */
export const WORLD_ADDRESS = Object.freeze({ scene: 'world' });

/** How the door reads the page's state: the page's own state(), asked once the take is loaded. */
export const pageState = (session) => session.page.evaluate(() => window.showcase.state());

/** Said where the page answers that a preset is not built and gives no line of why. */
export const NO_LINE = {
  world: 'The page gives no line of what it lacks: its build is older than presetLacks, and says of no preset whether a floor is under it.',
  testscene: 'The page does not draw the world, so the walker stands at no preset.',
};

/**
 * What the page's answer means for the tool.
 *   world   info().world of the page ({ drawn, ... }), or null where the page says nothing of it
 *   loaded  what loadTake() answered
 *   given   true where the take was given to the tool; false for the tool's own stand-in take
 * Returns { asked, refuse: null | { preset, lacks }, records: 'preset' | 'testscene' | null }.
 */
export function presetAnswer({ world = null, loaded = null, given = false } = {}) {
  const drawsWorld = Boolean(world && typeof world === 'object' && world.drawn === true);
  const asked = given === true || drawsWorld;
  const preset = loaded && typeof loaded.preset === 'string' ? loaded.preset : null;
  if (!asked) return { asked, refuse: null, records: 'testscene' };
  // Built is a plain yes with a plain "lacks nothing" beside it. A page that gives no `presetLacks` at all is older
  // than that answer: its yes meant only that the walk makes a state there, floor or no floor, and is not taken.
  if (loaded && loaded.presetBuilt === true && Object.hasOwn(loaded, 'presetLacks') && loaded.presetLacks === null) return { asked, refuse: null, records: 'preset' };
  const said = loaded && typeof loaded.presetLacks === 'string' ? loaded.presetLacks.trim() : '';
  return { asked, refuse: { preset, lacks: said || (drawsWorld ? NO_LINE.world : NO_LINE.testscene) }, records: null };
}

/**
 * The door every tool takes between loading a take and drawing its first frame.
 * Gives `loaded` where the tool may record. Throws PresetNotBuilt where the preset is not built, and
 * HandsAtHead where a place is asked for and a hand stands exactly at the head (or the page does not say).
 * `stateOf` reads the page's state; it is asked only where a place is asked for and its preset is built.
 */
export async function mayRecord(session, loaded, { given = false, stateOf = pageState } = {}) {
  const answer = presetAnswer({ world: session?.info?.world ?? null, loaded, given });
  if (answer.refuse) throw new PresetNotBuilt(answer.refuse);
  if (answer.records === 'preset') {
    const hidden = handsAnswer(await stateOf(session));
    if (hidden) throw new HandsAtHead({ preset: loaded.preset, ...hidden });
  }
  return loaded;
}

/**
 * The door every tool takes behind each frame it has drawn, before the frame is kept, written or compared.
 * `frame` is the index the tool asked the page to draw: the page stands at that frame's tick. Where a place is
 * asked for, the page's state is read again and HandsAtHead is thrown, naming the frame, where a hand stands
 * exactly at the head (or the page does not say). Where no place is asked for the state is not asked.
 */
export async function mayKeep(session, loaded, frame, { given = false, stateOf = pageState } = {}) {
  const answer = presetAnswer({ world: session?.info?.world ?? null, loaded, given });
  if (answer.refuse) throw new PresetNotBuilt(answer.refuse);
  if (answer.records === 'preset') {
    const hidden = handsAnswer(await stateOf(session));
    if (hidden) throw new HandsAtHead({ preset: loaded.preset, frame, ...hidden });
  }
  return loaded;
}

/** No still of a view of the world is written: the page does not say its state, or the view names none. */
export class ViewWithoutState extends Error {
  constructor(message) { super(message); this.name = 'ViewWithoutState'; }
}

/**
 * What the page's own record says of the still of a judged view of the world (src/capture/interface.ts,
 * still(view); `views.<view>.state` of the config, the lead's ruling of 10:04 AM MT, Dec 3, 2026): the state it
 * was drawn in and the camera it was drawn from. A view is drawn in the state its picture shows or not at all:
 * where the record does not say the state (a page built before the key), where the view names none, or where the
 * record's tick is not the state's, this throws ViewWithoutState and the caller writes nothing.
 * `tickAsked` is the tick of `--tick`, or null where none was asked (the lead's rulings of 3:21 and 3:37 PM MT,
 * Dec 3, 2026): the view's own preset stepped to that tick. Such a still is kept only where the page's record says
 * the tick asked for, that it drew that tick, and whether it is the state's (`ofState`); a page that takes no tick
 * drew the state's own and gives no still. Without a tick asked, a record that says a tick was asked, or that it
 * is not of the state, gives none either.
 * Returns { id, state: { preset, tick }, camera: { key, area } | null, note, tick, tickAsked, ofState }: `tick` is
 * the one drawn, and `ofState` is true only where that is the tick the state names.
 */
export function viewStill(record, view, { tickAsked = null } = {}) {
  if (!record || typeof record !== 'object' || !Object.hasOwn(record, 'state')) {
    throw new ViewWithoutState(`The page's record of the still of "${view}" does not say which state of the world it shows: its build is older than the state of a view (views.${view}.state). No still is written. For the walker at a preset give --preset <preset> in place of --view.`);
  }
  if (record.view !== view) throw new ViewWithoutState(`The page's record of the still names the view "${String(record.view)}", and "${view}" was asked for. No still is written.`);
  const { state } = record;
  if (state === null) {
    throw new ViewWithoutState(`The view "${view}" names no state (views.${view}.state of the config: { preset, tick }), so the page drew the world as it happens to stand${Number.isInteger(record.tick) ? `, at tick ${record.tick}` : ''}: no key fixes what such a still shows, and it is no judged view. No still is written.${typeof record.note === 'string' ? ` The page's line: ${record.note}` : ''}`);
  }
  if (typeof state !== 'object' || typeof state.preset !== 'string' || !state.preset || !Number.isInteger(state.tick) || state.tick < 0) {
    throw new ViewWithoutState(`The page's record of the still of "${view}" holds a state that is no { preset, tick }: ${JSON.stringify(state)}. No still is written.`);
  }
  const camera = record.camera && typeof record.camera === 'object' ? { key: record.camera.key ?? null, area: record.camera.area ?? null } : null;
  // The place the view names, where the page's record has one: the still is then from a walker's eyes there (tools/lib/still-says.mjs).
  const place = placeOf(record);
  const said = { id: view, state: { preset: state.preset, tick: state.tick }, camera, ...(place ? { place } : {}), note: typeof record.note === 'string' ? record.note : null };
  if (tickAsked === null) {
    if (record.tickAsked !== undefined && record.tickAsked !== null) throw new ViewWithoutState(`The page says a tick was asked for the still of "${view}" (tick ${String(record.tickAsked)}), and none was. No still is written.`);
    if (record.ofState !== undefined && record.ofState !== true) throw new ViewWithoutState(`The page says the still of "${view}" is not of the state the view names (ofState ${String(record.ofState)}), and no tick was asked. No still is written.`);
    if (record.tick !== state.tick) throw new ViewWithoutState(`The page says the still of "${view}" stands at tick ${String(record.tick)}, and the state it names is the preset ${state.preset} at tick ${state.tick}. No still is written.`);
    return { ...said, tick: state.tick, tickAsked: null, ofState: true };
  }
  if (!Object.hasOwn(record, 'tickAsked') || !Object.hasOwn(record, 'ofState')) {
    throw new ViewWithoutState(`The page's record of the still of "${view}" says nothing of a tick asked for (no tickAsked, no ofState): its build is older than the tick of a still, and it drew the view's own state${Number.isInteger(record.tick) ? `, tick ${record.tick}` : ''}, not tick ${tickAsked}. No still is written.`);
  }
  if (record.tickAsked !== tickAsked) throw new ViewWithoutState(`Tick ${tickAsked} was asked for the still of "${view}", and the page says the tick asked was ${String(record.tickAsked)}. No still is written.`);
  if (record.tick !== tickAsked) throw new ViewWithoutState(`Tick ${tickAsked} was asked for the still of "${view}", and the page says it drew tick ${String(record.tick)}. No still is written.`);
  if (record.ofState !== (tickAsked === state.tick)) throw new ViewWithoutState(`The page says of the still of "${view}" at tick ${tickAsked} that ofState is ${String(record.ofState)}, and the state the view names is the preset ${state.preset} at tick ${state.tick}: the two do not agree. No still is written.`);
  return { ...said, tick: tickAsked, tickAsked, ofState: record.ofState };
}
