# The person on a page, and the states off the take's route (walk_builder, Dec 10)

Written 6:47 PM MT, Dec 10. Every figure below is MEASURED by the logs named, unless tagged otherwise.
Rows stay stand-in; nothing here is marked built.

## 1. The page proof, way (c) of n3813

One command: `npm run walk -- --person --page` (after `npm run perform -- --take whole` and `npx vite build`).
Files: `src/walk/person-page.mjs` (new), `src/walk/person.ts` (the follower's device tapped), `src/walk/play-node.ts`
(`personCallsOf`), `src/walk/run-walk.mjs` (`--page`, `--ticks <n>` for a trial). It is new and replaces nothing.

What it does: the follower of `--person` (keys, mouse, wheel, buttons only, made from the take's inputs tick by
tick) is run by node, and what he does at the device in every tick is kept in its order. Then a page of the built
site (`dist/`, served on 127.0.0.1 by `tools/lib/serve.mjs`) is opened in the kit's headless browser
(`tools/lib/browser.mjs`) at `?mode=capture&tier=rough&scene=world&device=desktop&preset=start`, 800 by 450. For
every tick: his calls are sent as the browser's own events (`keyboard.down/up` by the key's code, `mouse.move`,
`mouse.wheel`, `mouse.down/up` left or right), then `window.showcase.step(1)`, then `window.showcase.state()` is
read and held against node's state of that tick: the tick's number, the table's state, the feet (x, y, z) and the
rig's yaw, within 1e-6. It ends 0 when no tick differs and the page ends in the take's last state. No picture is
taken, none is opened, no film is made.

Run 1 (log `page-whole-f19103de.txt`): the site built from `f19103de` (main `6ec7d78fe` and the follower; now on
main as batch 37). 41,152 of 41,152 ticks; the page's walker stood where node's stood at every tick; all 60 states
in the take's order, ending in `escape.away` at tick 40,483; 127,176 events; page errors 0; 813.4 s for the ticks
(51 a second), 816.2 s for the page; the follower by node before it about 80 s (ESTIMATED from the trial's clock).
RC 0. Browser: headless shell, build 1255, Chromium 159.0.8154.6. Free before: 636 MB of disk, 6,696 MB of memory.

Run 2: the site built again from `c416186c` (main `c636f3d40`, which has tools' hint line in the page, and this
commit): build rc 0, 340 MB, 697 files (`page-build-c416186c.txt`). Its log is `page-whole-c416186c.txt` when it ends.
Main has since gained batch 39 (`a12dcf201`: far's mercy in the escape, `src/scenes/escape/system.ts` and the config),
which is in neither build. The branch's head `290bf503` holds it: tsc rc 0, `parts.mjs --check` rc 0, the person case
8 of 8 (`tsc-parts-case-290bf503.txt`). A run on a later build is one command and about a quarter of an hour.

### How capture takes the keys and the mouse, against live (by reading)

`src/capture/interface.ts` 549 and 570, `src/capture/desktop.ts` 219 to 263, `src/capture/mouse-held.ts`,
`src/capture/mouse-free.ts`:

- The keys: no difference. One `attachDesktop` hears `keydown` and `keyup` on the window in live and in capture
  with `device=desktop`, and `desktop.take()` makes the tick's inputs in the clock's `onTick` in both (589 to 600).
- The desktop device exists in live always, and in capture only where the address has `device=desktop`.
- The mouse: with `device=desktop` in the address the page takes the mouse "free": every move counts as it moves,
  and a press closes a hand at once. Without it (live as a person opens it, in the build that holds the mouse) the
  first click on the picture only asks the browser for the mouse and closes no hand, and moves count only while
  the page holds it (or after the browser refuses). So a person's first click is not in my run.
- The edge: a mouse the page holds has no edge. A free mouse has the window's. My driver goes round it: a move that
  would leave the window is sent as a move to a point outside (the page hears nothing there: MEASURED, 819 such
  in run 1 with no tick differing) and then in on the far side, so that the one event the page hears carries
  exactly his pixels. A person cannot do that. It follows, by reading and by that measure in the headless shell
  only (not on a person's machine): where the page does not hold the mouse (the working build, `mouse-free.ts`, or
  after a refusal) the view turns only as far as the mouse can travel on his screen, 0.12 degrees a pixel; the
  take's mouse travels 4,395 pixels between its farthest left and right (527 degrees). The desktop has no key that
  turns. This is engine's to judge; I change nothing.
- The key list (`#keys`) is hidden in capture and shown in live.
- The clock: stepped by `showcase.step` here; live beats by the frame. The live clock is not proved by this.

## 2. The 19 states off the take's route (n3791 item 2)

By node, the follower beside a list that leaves the take, walks the detour by `walk to`, comes back, and plays
the rest of the take's ticks (`detour-probe.ts.txt`; logs `detour-*.txt`). "On to `escape.away`" is shown only
where the rest of the take still fits after the detour: the take's rest is a list of ticks, and after a delay it
meets the logs, the spider or the collapse at another moment. Where it does not fit, that is the list's, not a
finding about the state.

| State | In, by his own keys and mouse | Out | On to `escape.away` |
|---|---|---|---|
| `gate.backCauseway` | tick 12139 | yes | yes (detour padded to whole swings of the logs: ended `escape.away`, set beside 0) |
| `gate.backFlight` | tick 12899 | yes | yes (same run) |
| `gate.backShallows` | tick 13123 | yes, back to `gate.socket` 14484 | yes (same run) |
| `roots.backInLogRun` | tick 16567 | yes, `roots.murals` 17243 | not shown: the list itself is set back twice by the spider after it |
| `logrun.logs` (uncut) | tick 14191 | yes: the logs set him back to `logrun.sill` each time; from the sill he cuts (`logrun.cut1` 15511) | not shown: the rest no longer fits the logs |
| `escape.behindHallDoor` | tick 37374 | yes, `escape.hallDoor` 37610 | yes: `escape.away` at 40833, set beside 0 |
| `escape.behindStairTop` | tick 36290 | yes, `escape.stairTop` 36617 | not shown: the list ends in `escape.logrun` |
| `escape.behindFarDoor` | tick 35195 | yes, `escape.farDoor` 35430 | not shown: the list is set back once after it (the detour and its wait were 540 ticks), and the rest no longer fits |
| `sideroom.cellFoot` | on the list of case `catch3` at tick 33855 (leaving `flooded.catch3` brought the room back to `flooded.foot`); the follower was set beside 0 times on that list, refused by the table 288 times | yes, `flooded.foot` 36731 | not shown: the rings are to be pulled again, which the rest of the take does not do |
| `sideroom.readFoot`, `sideroom.cellCatch1..3`, `sideroom.readCatch1..3` | NOT MEASURED: my `walk to` on the floor from `flooded.foot`, `flooded.catch1` and `flooded.catch2` did not come to the side doorway (it is reached from the ledge) | | |
| `logrun.cut2`, `logrun.cut3`, `logrun.logs2` | NOT MEASURED: the take cuts one rope; no list of mine cuts the second or third | | |

No state measured is one he cannot leave.

A thing seen beside: in the list `escape-4-keeps-moving` the follower ended in `escape.behindStairTop` where the
list ended in `escape.stairTop` (`person-with-lists.txt`). Why, I have not measured.

## 3. Hero's two halts (n3791 item 4), log `halt-probe.txt`

- Boardwalk's first state: shut by the first vine curtain; `boardwalk.curtain:cut:curtain` with the machete in a
  hand opens it; the follower stood at z 45.53 and came to `boardwalk.cut` at his tick 3592 (the take's 3670).
- From `causeway.flight`: shut by the vines; `causeway.vines:cut:vines`, the machete in a hand, the disc set down
  first (tick 9312; machete held 9409); he stood at z 17.50 and came to `causeway.open` at 9517 (the take's 9655).
- 16.81 and 44.87 are hero's figures; I did not measure them again.

## 4. The slower person (n3791 item 3), before near's mercy: not a claim for near's head

- Every tick slowed to a half and to a quarter (step and stand): set back by the logs 30 of 30 shifted starts in
  `logrun.logs1` to `logrun.cut1`; he came no further (`person-pace-0.5-all.txt`, `person-pace-0.25.txt`).
- Only the take's standing ticks slowed (`--stands`), at a half: he passed the log run and was then set back by the
  spider 30 times in a row (`roots.opening` to `roots.cutWebs`), and never came to `roots.fallen`
  (`person-pace-0.5-stands.txt`; a quarter in `person-pace-0.25-stands.txt`: ended in `roots.cutWebs`, set back 30 times in a row by the spider, rc 1). The spider is creatures'.
- To be measured again on near's head when it comes (n3813), not before.

Never a grid, cells, numbered squares, rulers or lines across a picture or a render, and none opened that has them.
