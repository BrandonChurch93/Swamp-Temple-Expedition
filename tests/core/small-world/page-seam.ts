// The small world on the page, in the test build of the site only (tests/core/light-page/vite.config.ts):
// it stands where src/main.ts asks src/capture/walked.ts for the seam to the one state. The state is the
// walk's own, made and stepped by src/walk/; only the system, its drawing and the layout are the tests'.
import { sources } from 'virtual:showcase-world';
import type { PageConfig } from '../../../src/core/page-config.ts';
import type { FolderDrawing } from '../../../src/core/draw.ts';
import { seamFrom } from '../../../src/capture/walked.ts';
import type { WorldSeam } from '../../../src/capture/world.ts';
import { smallWorld } from './small-world.ts';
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
    ? { letterHeightM: config.engine.wordsLetterHeightM, readDistanceM: config.messages.readDistanceM, eyeHeightM: config.walk.eyeHeightM }
    : undefined;
  const drawings = none ? [] : [smallWorld(Object.keys(config.units)[0], reading) as FolderDrawing];
  return seamFrom(smallSources(sources), [smallSystem(sources.cues[0].id)], drawings, config);
}
