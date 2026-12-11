# Room waters, to play: the working build inside a frame, by real keys and mouse

By the room waters' builder, for the deputy (notes n3816 to n3857). Written 8:10 PM MT, Dec 10, 2026.
MEASURED = I ran it and read the result. STATED = told to me. UNKNOWN = neither. RECKONED = a sum of mine, no page.
No screenshot taken, no picture opened, nothing recorded as film, nothing judged by eye. Nothing marked complete.

## How every run here is made (MEASURED)

- dist/ served on 127.0.0.1 with `Access-Control-Allow-Origin: *`; an outer page on another port that holds only
  `<iframe sandbox="allow-scripts">`; Playwright's headless Chromium shell, build 1255, version 159.0.8154.6.
- Real events only (page.mouse, page.keyboard); the state read by `frame.evaluate` of `window.showcase.state()`.
- One page at a time. Each raw file opens with WHO, WHEN, HEAD, COMMAND and closes with RC. All in `frame/`.

## Before the mend of the press (head 4ff7a64e6)

| What | Result | Raw |
| --- | --- | --- |
| Nothing done, Tab, Tab twice, a click on the outer page | focus in the frame NO, W does not walk | working-person.txt |
| A click on the keys list, a right click, a double click | focus NO (mousedown prevented) | working-person2-turn.txt |
| A middle click | focus YES, W walks | working-person2-turn.txt |
| The mouse across the whole 480 px | yaw -57.48 degrees, 0.12 degrees a pixel | working-person2-turn.txt |
| Pointer out under the frame and in at the left | the turn is NOT kept | working-person2-turn.txt |

## After the mend (head 16818412dd633371241343d9b490fec6c9bf3cff, working build)

Build: 697 files, 354,444,302 bytes, lock check rc 0 (build-working-16818412d.txt, working-build-sha256-16818412d.txt).

| What | Result | Raw |
| --- | --- | --- |
| Loads | ready 8.9 s after the page was asked for (480 x 360) | mended-16818412d-play.txt |
| ONE left click | focus YES, mousedown not prevented, no hand closed | mended-16818412d-play.txt |
| W with the mouse steering | landing.dock at tick 633, feet 3.399, -0.7, 64.255 | mended-16818412d-play.txt |
| Machete | TAKEN at tick 698 (E, mouse, wheel, left click; 0.016 m) | mended-16818412d-play.txt |
| Hint | hidden at the start; "Take the lantern." 720 ticks after the machete; hidden after the lantern | mended-16818412d-play.txt |
| Lantern | TAKEN at tick 1494 (Q, mouse, wheel, right click; 0.011 m) | mended-16818412d-play.txt |
| Counts | 0 page errors, 0 failed requests, 1 console error (xr-spatial-tracking), 1 warning (silent world), 402 asked | mended-16818412d-play.txt |
| Not plain | the mouse went back with a hand's key held 4 times (2 for the turn to the post, 1 in each aim) | mended-16818412d-play.txt |

## W from the first second, the view untouched, no steering (same head)

| Run | Held | What was tried | Raw |
| --- | --- | --- | --- |
| 480 x 140 | tick 809, feet 3.825, -0.9, 64.68, landing.boat | A 12 ticks beside W: off the spot, not on the dock 160 ticks later. The D and mouse lines are VOID (my limit of minutes cut them) | mended-16818412d-w-first.txt |
| 320 x 140 | tick 808, feet 3.825, -0.9, 64.68, landing.boat | A 12 ticks beside W: feet 3.589, -0.9, 64.654 after 120 ticks, still landing.boat. A 24 ticks more: landing.dock at tick 968, feet 3.251, -0.7, 64.283 | mended-16818412d-w-first-2.txt |

W alone never brought him up in either run. Not tried as the freeing act: the mouse turned left, D, S.
RECKONED from world/layout.json: the near mooring post (3.69 to 3.89 by 64.28 to 64.48) stands before the spot.

## Not run yet

- The lead's list on the packet's head (n3841, n3843, n3857): it needs the four keys, which are not on main as of
  7:49 PM MT (main 930c193f2). The harness for it is frame/frame6.mjs, mode `list`.
- n3816 point 5 (the sandbox with allow-pointer-lock).
