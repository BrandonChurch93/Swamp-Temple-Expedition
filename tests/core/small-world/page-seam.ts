// The small world on the page, in the test build of the site only (tests/core/light-page/vite.config.ts):
// it stands where src/main.ts asks src/capture/walked.ts for the seam to the one state. The state is the
// walk's own, made and stepped by src/walk/; only the system, its drawing and the layout are the tests'.
import { sources, viewCameras } from 'virtual:showcase-world';
import type { PageConfig } from '../../../src/core/page-config.ts';
import type { FolderDrawing } from '../../../src/core/draw.ts';
import { seamFrom } from '../../../src/capture/walked.ts';
import type { WorldSeam } from '../../../src/capture/world.ts';
import { viewCameras as readViews } from '../../../src/build/view-cameras.ts';
import { CARRIED_WORD, FAULT_WORD, HANDS_OUT_OF, MODEL_WORD, RIG_WORD, SMALL_MODEL, SMALL_RIG, STANDS_WORD, HOLDS_WORD, OWN_VIEW, VIEW_CAMERAS, VIEW_PLACE, VIEW_STATE, WAITS_WORD, smallModel, smallRig, smallWorld } from './small-world.ts';
import { PARTICLES_WORD, smallSource } from './small-world.ts';
import { LOOK_WORD, smallLookOf } from './small-look.ts';
import { smallSources, smallSystem } from './system.ts';

/** A mark by which a test tells that the built site holds this file. */
export const SMALL_WORLD_MARK = 'smallworld-of-the-tests';

/** The word of the address by which a test asks for the seam with no drawing: the repo before any folder draws. */
export const NO_DRAWING = { key: 'drawings', value: 'none' } as const;

export async function loadWorld(config: PageConfig): Promise<WorldSeam | null> {
  console.debug(SMALL_WORLD_MARK);
  const address = new URLSearchParams(window.location.search);
  // Two seams over the same state: one given the small world's drawing, and one given none.
  const none = address.get(NO_DRAWING.key) === NO_DRAWING.value;
  // `reading` in the address adds the two lines of the reading test, at the letter size and the distance of the config.
  const reading = address.has('reading')
    ? { letterHeightM: config.engine.wordsLetterHeightM, readDistanceM: config.messages.readDistanceM, eyeHeightM: config.walk.eyeHeightM, ask: address.get('reading') }
    : undefined;
  // `fault=<tick>` makes the small world's list one the drawing contract refuses, from that tick on.
  const faultFrom = address.has(FAULT_WORD) ? Number(address.get(FAULT_WORD)) : null;
  const drawings = none ? [] : [smallWorld(Object.keys(config.units)[0], reading, faultFrom) as FolderDrawing];
  // `rig` in the address adds the small rig. `rig=told` hands its slot to the seam as a rig that moves by itself,
  // as the site does for a creature's folder; any other word draws it as a thing like any other. With `carried`
  // the rig hands in the place of a light it carries, as the hands' folder does; with `waits` it says its part
  // waits in the world. `rig=model` adds
  // no small rig and hands the seam the slot of the built model as such a rig: a rig's part may be a built model.
  const rig = address.get(RIG_WORD.key);
  if (rig !== null && rig !== RIG_WORD.model && !none) drawings.push(smallRig(Object.keys(config.units)[0], address.get(CARRIED_WORD.key), address.has(WAITS_WORD), address.has(STANDS_WORD), address.has(HOLDS_WORD)) as FolderDrawing);
  // `model` in the address adds a built model by its file, and `far` and `dome` name the light groups it stands under.
  const model = address.get(MODEL_WORD.key);
  if (model !== null && !none) drawings.push(smallModel(Object.keys(config.units)[0], model, address.get(MODEL_WORD.piece), address.get(MODEL_WORD.node), address.get(MODEL_WORD.bones), address.get(MODEL_WORD.files), address.get(MODEL_WORD.also)) as FolderDrawing);
  // `particles` in the address adds the one source of particles of the small world.
  if (address.has(PARTICLES_WORD) && !none) drawings.push(smallSource(Object.keys(config.units)[0]) as FolderDrawing);
  // The small look stands where a model does or a word of its own asks for it; the seam has none otherwise, as the repo has none before src/world/ hands one in.
  const look = model !== null || Object.values(LOOK_WORD).some((word) => address.has(word)) ? smallLookOf(address) : null;
  // `cameras` hands the seam the cameras of the judged views, and `state` the state of one view, read as the build reads the config's.
  const stated = address.get(VIEW_STATE);
  const [view, preset, tick] = stated === null ? [] : stated.split(':');
  const { states, statesWithout } = readViews(stated === null ? {} : { views: { [view]: { state: { preset, tick: Number(tick) } } } }, null);
  const { cameras, without } = address.has(VIEW_CAMERAS) ? viewCameras : { cameras: {}, without: {} };
  // `handsOutOf` names the view whose still leaves out the hands, and tells the seam the small rig's slot is theirs.
  const handsOutOf = address.get(HANDS_OUT_OF);
  // `place` gives one view a place, read as the build reads the config's: `<view>:<x>:<z>`, and a point to look at after it.
  const placed = address.get(VIEW_PLACE);
  const [placedView, px, pz, ...point] = placed === null ? [] : placed.split(':');
  const { places, placesWithout } = readViews(placed === null ? {} : { views: { [placedView]: { place: { p: [Number(px), Number(pz)], ...(point.length === 0 ? {} : { lookAt: point.map(Number) }) } } } }, null);
  // `ownView` names the view that is the small rig's own: the seam is handed its unit, and told the rig's folder is that unit's.
  const ownView = address.get(OWN_VIEW);
  const unit = Object.keys(config.units)[0];
  const views = address.has(VIEW_CAMERAS) || stated !== null || handsOutOf !== null || placed !== null || ownView !== null ? { cameras, without, states, statesWithout, ...(handsOutOf === null ? {} : { handsLeftOut: [handsOutOf] }), ...(ownView === null ? {} : { ownUnits: { [ownView]: unit } }), ...(places ? { places, placesWithout } : {}) } : null;
  return seamFrom(smallSources(sources), [smallSystem(sources.cues[0].id)], drawings, config, rig === RIG_WORD.told ? [SMALL_RIG.slot] : rig === RIG_WORD.model ? [SMALL_MODEL.slot] : [], look, views, handsOutOf === null ? [] : [SMALL_RIG.slot], ownView === null ? {} : { [SMALL_RIG.slot]: unit });
}
