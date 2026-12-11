# The pointer that leaves the frame and comes back: what was measured

Engine, for the deputy's notes n3887 4 and n3892 of Dec 10, 2026. Branch `agent/core-pointer-return`, head
752eeec93deb4a574bc61072ca110f7a81fc3e58 (main fc15b4fe5 merged in). Nothing here is judged by eye; no picture was
made or opened. Raw logs: `red-green/Y-return-1` to `-10` (the build's log, `-4`, is kept out of the push: rc 0).

## In one paragraph

The 24 degrees are made by the test driver's mouse, not by a person's. MEASURED in Chromium 159.0.8154.6: with the
pointer of a display itself (the way a person's mouse reaches the browser), the browser tells the frame that the
pointer left, and tells the first movement after it came in again as 0,0; nothing of the 200 px aside reaches the
page, on main as it is. With the driver's mouse in a frame that runs in a process of its own (the sandboxed
frame, or a frame of another site), the browser tells the frame nothing of the leaving and tells the 200 px as the
first movement after: that is the jump room waters measured. The mend asked for (drop the first movement after
the pointer has left the page) is built with its case, red before and green after; on a page it changes nothing
that was measured, because where the leaving is told the movement is already 0, and where the jump is, the
leaving is not told. The frame run asked for is still red with the mend.

## The table (MEASURED; a frame 480 x 270; out by the lower edge, 200 px aside out there, in again)

| the mouse | the frame | is the frame told the leaving | movementX summed over the coming in |
| --- | --- | --- | --- |
| the display's own pointer (Xvfb, XTest; a browser with a window) | sandbox="allow-scripts" | yes: mouseout, mouseleave | 0 |
| the display's own pointer | no sandbox, same site | yes | 0 |
| the display's own pointer | no sandbox, another site | yes | 0 |
| the driver's mouse (headless) | no sandbox, same site | yes | 0 |
| the driver's mouse (headless) | written into the frame (srcdoc) | yes | 0 |
| the driver's mouse (headless) | sandbox="allow-scripts" | NO; `:hover` stays true out there | 200 |
| the driver's mouse (headless) | no sandbox, another site | NO | 200 |

Logs: the driver's mouse `Y-return-7-events.txt` (harness `frame-events-diag.mjs`), the display's pointer
`Y-return-8-real-pointer.txt` (harnesses `frame-events-real.mjs`, `xmouse.py`). Both use a small page of the
harness's own in the frame, which lists every mousemove, mouseout, mouseleave, mouseover and mouseenter it hears.

## On the built site

- BEFORE the mend, the driver's mouse, the sandboxed frame (`Y-return-1-frame-before.txt`, rc 1): yaw 18.974 before
  leaving, -5.026 after coming in 200 px aside: -24 degrees. Room waters' measurement, reproduced.
- AFTER the mend, the same run (`Y-return-6-frame-after.txt`, rc 1): -24 degrees still. The frame was not told that
  the pointer left, so there was nothing to drop.
- The display's own pointer on the built site (`Y-return-9-site-real-pointer.txt`, rc 1): NOT MEASURED. In a browser
  with a window on Xvfb the page made no tick after the 17th and said two errors of its own
  ("THREE.WebGLProgram: Shader Error ... VALIDATE_STATUS false"); the yaw did not move at all, for the mouse inside
  the frame either. UNKNOWN why (a window on a display with no window manager, drawn by software); not chased.
  So "a person's mouse makes no jump" stands on the table above and on the one line that counts the mouse
  (`src/capture/desktop.ts`: `device.mouseMove(e.movementX, e.movementY)`), not on a run of the site.

## The mend on the branch

- `src/capture/desktop.ts`, `attachDesktop`: hears `mouseleave` on the document's root element and drops the one
  movement that follows; unwired with the rest; a document without a root element is wired as before.
- `tests/core/desktop-return.test.ts`, new, 6 cases. Red on main 0c1434473: 4 of 6 fail (`Y-return-2-red.txt`).
  Green after: with `desktop`, `desktop-focus`, `session-rig`, `papers`, `hand-rest`, `turn-keys`, `look-keys`,
  `loading`, `no-wall-clock`: 65 of 65, tsc 0 (`Y-return-10-merged.txt`, on the merged head).
- No old case changed. One thing for the lead to see: the old case in `tests/core/desktop.test.ts` (line 191) lists
  exactly what the window, the document and the canvas hear. The new hearing is on the root element, which that
  case's page does not have, so its list stands as it was; the new case lists the root's hearing and its unwiring.
- What it is worth: a guard for a browser that tells the leaving and still counts the way between as a movement.
  None was measured. Firefox and Safari: UNKNOWN. In Chromium it drops a movement that is 0,0 already.

## What follows for the proofs

A frame run that carries the driver's mouse out of a sandboxed frame and in again elsewhere will read this jump on
any build: no change in the page can mend it, since the page is told nothing. Two ways that keep such a run true
to a person: bring the driver's mouse in again where it left (measured before: out by the lower edge and back to the
same place, the yaw unchanged), or read the turn only between movements made inside the frame.

NOT RUN: the whole suite; capture and take pages; a headset.
