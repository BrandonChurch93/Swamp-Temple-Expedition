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

## The packet's head (9ebc9653a46d672a27dee1a620725b76a4645480, working build), 8:21 to 9:13 PM MT

Build: clean checkout, `npm run build -- --mode working` RC 0, 697 files, 354,447,121 bytes, lock check rc 0
(build-working-9ebc9653a.txt); the sha256 list working-build-sha256-9ebc9653a.txt, its own sha256 4edc4da2...a7100.
Frame: sandbox allow-scripts alone, 480 x 140. Every run RC 0. MEASURED but for the windows of ticks, which are RECKONED
from the hand's place the page gave (the sum's hand lay 0.000 m from the page's hand).

| The lead's list | Result | Raw |
| --- | --- | --- |
| 1. W from tick 22, yaw -5.03 (view untouched) | YES: landing.dock at tick 626, feet 3.199, -0.7, 64.395 | packet-9ebc9653a-w-tick22.txt |
| 1. Its mirror, yaw +5.05 (the mouse 84 px left before W), W down at tick 24 | YES: landing.dock at tick 628, feet 2.997, -0.7, 64.352 | packet-9ebc9653a-w-tick22-mirror.txt |
| 2. W from the first tick (tick 12), view untouched | YES: landing.dock at tick 628, feet 3.203, -0.7, 64.352 | packet-9ebc9653a-plain.txt |
| 3. W from the boat's rest (tick 610, feet 3.1, -1.1, 67.611) | YES: landing.dock at tick 762, feet 3.389, -0.7, 64.33 | packet-9ebc9653a-w-rest.txt |
| 4. Machete by keys alone | TAKEN at tick 738: arrows to yaw -74.0, head level, left click, hand 0.171 m from the grip | packet-9ebc9653a-plain.txt |
| 4. Lantern by keys alone | TAKEN at tick 837: arrows to yaw -116.0, K to 66.0 degrees down, right click, hand 0.273 m from the grip | packet-9ebc9653a-plain.txt |
| 4. The pointer after the one click | moved 0 times; no hand's key, no wheel before or between the takes but the wheel probe (E, 2 notches, R) that stood between them; it is moved after both takes in the harness since | packet-9ebc9653a-plain.txt |
| 5. Full circle by ArrowLeft held | YES: 363.0 degrees in 242 ticks; again 361.5 in 241; 1.50 a tick | plain, w-rest |
| 5. Pointer out below the frame, in again 200 px to the right | CHANGED by -24.00 degrees, both times. STATED (deputy's note n3903, engine's measurement): this comes from the driver's mouse in a sandboxed frame, which tells the frame nothing of the leaving; a display's own pointer gives 0. Not a finding about the page | plain, w-rest |
| 5. Pointer out and in again at the same place | UNCHANGED | packet-9ebc9653a-w-rest.txt |
| 6. Machete's window | 44.6 ticks of an arrow, 50.0 of I or K | packet-9ebc9653a-plain.txt |
| 6. Lantern's window | 54.7 ticks of an arrow, 28.6 of I or K; not under six | packet-9ebc9653a-plain.txt |
| 7. Counts, each of the four runs | page errors 0, failed requests 0, console errors 0, xr-spatial-tracking 0, 1 warning (silent world), 402 asked | all four |
| 7. Loading line | shown 0.1 s after the page was asked for; hidden at ready and 0.5 s after | packet-9ebc9653a-plain.txt |

In no run on this head was he held.

## Not run yet

- n3816 point 5 (the sandbox with allow-pointer-lock).
- On the packet's head: the hint line's wait; the takes by E, Q and the wheel; the freeing acts (never needed).
