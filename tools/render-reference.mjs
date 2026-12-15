// npm run render:reference: writes the reference still that `npm run render:local -- --test` is held against, with a
// record beside it (the lead's ruling, Dec 14, 2026).
//
//   npm run render:reference
//       Draws the still exactly as the test step draws it, by the same function (tools/lib/render-local-still.mjs,
//       drawStill): with no take the heavy test scene's frame as `npm run budget` draws it (the page opened at the
//       rough tier, frame 0, the tier set to film, then frame 45), at formats.film. Writes the PNG and, beside it under
//       the same name ending .json, its record: the commit, the format, the tier, the frame, the PNG's length and
//       sha256, and the page's own words on its renderer.
//       --take, --frame   the still, as the test step takes them: a take of the walk and a frame of it.
//       --out <file.png>  where the reference is written. Not given: out/work/render-local/reference/reference.png.
//                         Never under deliver/; inside the tree only under out/work/.
//       --over            writes over a reference that lies there. Not given: the step refuses and writes nothing.
//
// THIS IS THE ONE STEP THAT MAY DRAW IN SOFTWARE, because the cloud has no graphics card; its record says so in words,
// beside the page's own words of what drew. It opens the page as the cloud's other commands do (tools/lib/capture.mjs),
// and only where the site was built from the head. It is drawn from a clean working copy alone.
//
// It removes nothing. The still and its record travel together with the hand-off; neither is committed (out/work/ is
// not tracked). README.md, Rendering on the MacBook Pro, says where the test step expects them.
//
// Built and tested on stand-ins alone (Dec 14, 2026): no builder has run it on the page.
import { hostname } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readConfig, readFlags, mountainTime } from './lib/config.mjs';
import { readCommit, readMachine } from './lib/record.mjs';
import { runReference } from './lib/render-local-reference.mjs';

export { runReference };

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  (async () => {
    const { flags, rest } = readFlags();
    if (rest.length) throw new Error(`render:reference takes flags alone; ${JSON.stringify(rest.join(' '))} was given`);
    // The page's side is read only when a page is first needed: a step that is refused starts nothing.
    const load = async () => {
      const [capture, { ofHead }] = await Promise.all([import('./lib/capture.mjs'), import('./lib/site-head.mjs')]);
      return { capture, open: ofHead((options) => capture.openShowcase({ mode: 'capture', ...options })) };
    };
    const readTake = async (path) => (await import('./lib/stress-run.mjs')).readWalkTake(path);
    const done = await runReference({ flags, config: readConfig(), load, readTake, code: readCommit(), machine: () => ({ host: hostname(), ...readMachine() }), when: () => mountainTime() });
    process.exitCode = done.code;
  })().catch((error) => {
    console.error(`render:reference: ${error.message}`);
    process.exit(1);
  });
}
