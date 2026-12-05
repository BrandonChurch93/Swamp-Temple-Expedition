# The cure for a lost graphics context under `npm run determinism`: the report

Written by tools_builder, Dec 4, 2026, 6:55 PM MT, by the lead's note n2590 (5:14 PM MT), point 1: "One redraw a draw,
printed in the report; a second loss on the same draw is red." Every line is MEASURED on this machine unless it says
STATED or UNKNOWN.

## What it does

- `tools/lib/redraw-core.mjs` (new, no browser in it): where a draw fails with the page's own words for a lost
  graphics context, the browser process is closed, a fresh one is opened, the take is loaded again and that one draw
  is made once more. A second loss on the same draw throws, in words that name the draw. Every other fault, of the
  first draw, of the fresh process or of the second draw, is thrown at once as it came.
- The page's words are not copied: they are read as text from the line that throws them in `src/core/renderer.ts`
  (the engine's file, not edited), the way `tools/lib/capture.mjs` reads the start preset's name. Where that line is
  gone the tool is loud and draws nothing.
- `tools/determinism.mjs`: every draw goes through it. A redraw prints its own line; the last line then ends
  `; N draw(s) made once more in a fresh process after a lost graphics context, M processes opened in all`; and
  `determinism.json` holds `redraws` (process, how, index of each), `redrawsOf` and `processesOpened`.
  `processes` stays the count the plan asks, so the printed `9 draws in 4 fresh browser processes` and the gate's
  reading of that line are as before. With no loss not one printed word changes.
- `tests/tools/determinism.test.mjs` (mine): two lines changed, none thinned. It asked that the take be made
  exactly once a process of the plan; it now asks once a process opened (the plan's and one a redraw), that
  `redraws` is a list, that each redraw names a draw of the plan and that none is named twice.

## The tests

- `tests/tools/redraw-core.test.mjs` (new, 7 tests, 9 ms, a made-up page): no loss, one draw and no redraw; one
  loss, one fresh process and one redraw, said; two losses on the same draw, red, and no third draw; another fault,
  thrown at once at each of the three places; the words read from the engine's line and loud where it is gone; two
  broken copies seen red (one that never draws again, one that draws again as often as it takes); the printed lines.
- Run alone on `agent/tools` with the cure laid, the site built from the head first:
  `tests/tools/redraw-core.test.mjs` and `tests/tools/determinism-core.test.mjs`: 2 files, 16 tests passed;
  `tests/tools/determinism.test.mjs`: 3 of 3 passed, 107.3 s; `npx tsc --noEmit -p .`: exit 0, 0 bytes.
- The tool itself on the built page, plain run at 160x90, rough tier: `determinism: PASS: 9 draws in 4 fresh browser
  processes, every frame the same bytes alone, in a run and out of order`; its record holds `redraws: []`,
  `processes: 4`, `processesOpened: 4`.
- The four have not run on the commit.

## The scope

- `npm run determinism` alone, the plain run and the world's line. `npm run still`, `npm run seq` and the film's
  chunks are not covered: there a lost context is red as before.
- A draw made once more is the first draw of a fresh process, also where the plan had it later in a run; the record
  names it, and the frame must still be the same bytes as every other draw of it.

## UNKNOWN

- Whether the cure heals a real loss on a real page: not shown. I tried once to lose the context of the built page
  by hand (a scratch copy of the tool, never committed, that asks the page's canvas for `WEBGL_lose_context`): this
  browser does not offer that extension (0 of its 31), so no loss could be made. The only real loss on record is
  hero_builder's (STATED, its mail of 4:18 PM MT, under a whole `npm test` on its machine); batches 28 to 31 here
  held none.
- Whether the page's words reach the tool unchanged in every case of a loss (a crash of the graphics process may
  speak otherwise): such a fault is thrown as it came, red, as before.
