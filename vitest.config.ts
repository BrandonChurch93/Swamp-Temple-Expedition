// The test runner (kit/05-ARCHITECTURE.md, Tests). Tests never wait on wall time.
import { defineConfig } from 'vitest/config';
import { refuseTypedWords } from './tools/lib/typed-words.mjs';

// A typed command that holds a word of rule (vi) starts no run: read here once, before any setting is made.
refuseTypedWords();

/**
 * The test files that open a page of the whole world in a browser, themselves or through a tool they run.
 * Each holds some gigabytes while its page is open; two of them side by side ran the machine out of memory
 * (the deputy's note n3066, Dec 7, 2026; MEASURED in parts/reports/n3066-page-files.md). They stand in a project of their
 * own that runs its files one after another, after every other file has ended. A file named here that is not
 * there falls back among the others: no file is lost by this list.
 */
export const pageFiles = [
  'tests/core/controls-emulator.test.mjs',
  'tests/core/ending-session-emulator.test.mjs',
  'tests/core/first-view-world.test.mjs',
  'tests/core/flash-none-emulator.test.mjs',
  'tests/core/flash-session-emulator.test.mjs',
  'tests/core/hint-height-emulator.test.mjs',
  'tests/core/hint-session-emulator.test.mjs',
  'tests/core/page.test.mjs',
  'tests/core/session-measures-emulator.test.mjs',
  'tests/core/session-roof-emulator.test.mjs',
  'tests/core/session-spare-emulator.test.mjs',
  'tests/core/session-why-emulator.test.mjs',
  'tests/creatures/live-page.test.mjs',
  'tests/hands/arrive-emulator.test.mjs',
  'tests/hands/desk-run.test.mjs',
  'tests/hands/disc-emulator.test.mjs',
  'tests/hands/dropped-emulator.test.mjs',
  'tests/hands/emulator.test.mjs',
  'tests/hands/hands-frame-emulator.test.mjs',
  'tests/hands/lost-emulator.test.mjs',
  'tests/hands/page.test.mjs',
  'tests/hands/reading-places.test.mjs',
  'tests/hands/reading.test.mjs',
  'tests/hands/route-emulator.test.mjs',
  'tests/tools/determinism.test.mjs',
  'tests/tools/preset.test.mjs',
  'tests/tools/seq.test.mjs',
  'tests/world/boardwalk-light.test.mjs',
  'tests/world/dark-bay.test.mjs',
];

const include = ['src/**/*.test.ts', 'tests/**/*.test.{ts,mjs}'];
const exclude = ['planning/**', 'node_modules/**', 'dist/**', 'out/**', '.tools/**', 'audio/**'];
const each = { environment: 'node', testTimeout: 120000, passWithNoTests: false } as const;

/**
 * The builds of the site that test files write under out/work/, each into a folder of its own
 * (tools/lib/own-builds.mjs). The setup file removes a file's own folder when the file has ended, pass or fail;
 * the end step fails the run where such a folder still stands at the end of the tests. Both hold for every run
 * that reads this file: `npm test`, a plain `npx vitest run`, and so the gate.
 */
export const ownBuilds = { setupFiles: ['tests/setup/own-builds.mjs'], globalSetup: ['tests/setup/own-builds-end.mjs'] };

/**
 * The count of workers as typed (VITEST_MAX_WORKERS). The runner writes that name over the count of every project,
 * `pages` among them, and page files then run side by side. So it is read here once and taken out of the runner's
 * own process, and handed to the root and to `others` as a plain setting; `pages` keeps to one by its own row.
 * A name that is set holds a whole count above 0 and nothing else, or no run starts; a name not set is allowed.
 */
const typed = process.env.VITEST_MAX_WORKERS;
if (typed !== undefined && !/^0*[1-9][0-9]*$/.test(typed)) {
  throw new Error(`VITEST_MAX_WORKERS is set to ${JSON.stringify(typed)}. Allowed there: a whole number above 0 in digits alone, such as 1 or 2. Or leave the name unset, for the runner's own count.`);
}
delete process.env.VITEST_MAX_WORKERS;
const workers = typed === undefined ? {} : { maxWorkers: Number(typed) };

export default defineConfig({
  test: {
    include,
    exclude,
    ...each,
    ...workers,
    projects: [
      { test: { name: 'others', include, exclude: [...exclude, ...pageFiles], ...each, ...ownBuilds, ...workers } },
      { test: { name: 'pages', include: pageFiles, exclude, ...each, ...ownBuilds, fileParallelism: false, maxWorkers: 1 } },
    ],
  },
});
