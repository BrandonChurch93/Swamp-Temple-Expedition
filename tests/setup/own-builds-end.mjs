// Named in vitest.config.ts for every run: at the end of the tests, a build folder of an ended test file that
// still stands under out/work/ is named and the run ends 1 (tools/lib/own-builds.mjs).
import { endStep } from '../../tools/lib/own-builds.mjs';

export default function ownBuildsEnd(project) {
  return endStep(project);
}
