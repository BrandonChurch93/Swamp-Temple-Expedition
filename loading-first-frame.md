# The loading line's hold

Engine, for the deputy's note n3879 of Dec 10, 2026, 2 ("hold the loading line until the first frame after
ready, with a case"). Branch `agent/core-loading-first-frame`, head 1e5ee850105108f646908214bff6512a35320479
(main 1055f5aa5 merged in). Nothing here is judged by eye; no picture was made or opened.

## For the lead's ruling

At a person's page the line now goes later than the landed case's title says ("when the world is ready"). The
landed case `tests/core/loading.test.ts` is unchanged and green, and the line it pins in `src/main.ts` is kept;
the new line stands in front of it. It changes what a person sees at the start, so it waits on its branch.

## What a person gains

The word "loading" stays for as long as the page cannot yet move. On main it went the moment the world was
ready, and the page then stood still with nothing said while the drawing side worked the world's first frame off.

## What it does

- `firstFrameAfter(ready, nextFrame, mark)` in `src/capture/loading.ts`: after `ready` it lets the display's
  first frame pass (the world is first drawn in it), lays a mark on the drawing side at the second, and asks the
  mark at each frame from the third on. The line goes with the first frame at which the mark is passed.
- `drawnThroughMark(gl)`: one WebGL2 fence, flushed, asked without waiting. It says yes at once where there is
  no drawing side, no fence, or a lost context: the line never waits on what cannot answer.
- Where the world fails the line goes at once, as before. No clock is read.
- Only where the line is shown (`mode` absent or `live`). Capture, takes and probes show no line and are not
  touched.
- Files: `src/capture/loading.ts`, `src/main.ts` (one line in front of the old one),
  `tests/core/loading-first-frame.test.ts` (new, 7 cases). Not in the lead's lists.

## MEASURED

All in the workspace's Chromium 159.0.8154.6, headless, software drawing, 160 x 90, plain address.

| build | line goes after ready | pixel read at its going waits | longest wait between frames after | log |
| --- | --- | --- | --- | --- |
| first try: first frame after ready alone (0ac533d72) | 0.62 s | not timed | not listed | `Y-first-4-page`, second block, rc 0 |
| second try: mark laid at ready (394407a53) | 21.19 s | 35.15 s | 35.16 s | `Y-first-8-page`, rc 1 |
| this head: mark laid at the second frame (1e5ee8501) | 55.75 s | 4.07 s | 4.09 s | `Y-first-13-page`, rc 0 |

- Frame by frame (`Y-first-9-diag`, build of 394407a53): the first frame after ready is the heavy one (23.3 s of
  script, 77 programs, 2,614 buffers, 204 pictures); its drawing was through 57.6 s after ready. In the steady
  state a frame's fence is passed two frames later, frames about 2.2 s apart.
- This head (`Y-first-13-page`): the line stood at ready; the display's frames came 0.001, 21.4, 53.3, 55.7 s
  after ready and the line went with the fourth. After it: 30 frames, median wait 2.06 s, longest 4.09 s (under
  3 times the median). Console errors 0, page errors 0, failed requests 0.
- Node: red `Y-first-10-red` (2 of 7 fail on the source as it was); green on the committed head
  `Y-first-14-head` (33 of 33 over the new case, the landed loading case, no-wall-clock, flash, pause, papers;
  tsc rc 0).

## STATED, not measured

- The display hands out no frames to a page in a tab that is not shown, so there the line stands until the tab
  is looked at. That follows from the display's rule; it was not run.

## UNKNOWN

- The times on a machine with a graphics card. The 55 s here is software drawing in the workspace.
- Why the world's first frame is that heavy, and whether it can be spread over the loading. Not chased: it is
  the scenes' and the look's ground.

## NOT RUN

The whole suite, the built-site cases, the capture and take pages, the page inside another page, a headset.

## Harnesses

`red-green/page-first-frame.mjs` (the page run), `red-green/page-first-frame-diag.mjs` (frame by frame). The
first red log `Y-first-1-red` and the build logs are left out of this branch: they hold a sign papers may not.
