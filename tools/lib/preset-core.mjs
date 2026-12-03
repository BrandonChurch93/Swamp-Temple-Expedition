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

/** The refusal of a tool: the preset the take names is not built. `lacks` is the page's own line. */
export class PresetNotBuilt extends Error {
  constructor({ preset, lacks }) {
    super(`the preset "${preset}" is not built, so nothing is drawn or recorded of it. ${lacks}`);
    this.name = 'PresetNotBuilt';
    this.preset = preset;
    this.lacks = lacks;
  }
}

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
 * Returns `loaded` where the tool may record; throws PresetNotBuilt where it may not.
 */
export function mayRecord(session, loaded, { given = false } = {}) {
  const answer = presetAnswer({ world: session?.info?.world ?? null, loaded, given });
  if (answer.refuse) throw new PresetNotBuilt(answer.refuse);
  return loaded;
}
