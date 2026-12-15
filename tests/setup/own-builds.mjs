// Named in vitest.config.ts for every test file: a file that builds the site into a folder of its own under
// out/work/ removes that folder when it has ended, pass or fail (tools/lib/own-builds.mjs).
import { afterAll, expect } from 'vitest';
import { removeWhenEnded } from '../../tools/lib/own-builds.mjs';

removeWhenEnded(afterAll, expect.getState().testPath);
