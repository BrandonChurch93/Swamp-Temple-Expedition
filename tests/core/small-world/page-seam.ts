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

export async function loadWorld(config: PageConfig): Promise<WorldSeam | null> {
  console.debug(SMALL_WORLD_MARK);
  return seamFrom(smallSources(sources), [smallSystem(sources.cues[0].id)], [smallWorld(Object.keys(config.units)[0]) as FolderDrawing], config);
}
