# From the page's start to the last state: what the engine does and does not (n3778, 2 and 3; n3786, piece 1)

Written 5:50 PM MT, Dec 10 by engine_builder. Nothing here is marked built or complete; every row stays a stand-in. No page run was made (barred): node cases, tsc and the build are the proof. Labels: MEASURED (by a node case, a grep or a build of mine), STATED (read in the code, not run), UNKNOWN.

## The hand-in: the end and a start again

- Branch agent/core-play, head ad0de50b1395ea5803045871fa184d1f78258cf6: a merge of main c7cea4436f3b85a9945c84e5a893f7244f28bc48 (n3786: merge, never rebase) into the two commits below. Against that main the branch changes five files and no other: src/capture/ending.ts, src/capture/interface.ts, src/capture/walked.ts, src/capture/world.ts, tests/core/ending.test.ts. MEASURED (git diff --name-only).
- 02887bf21919dd72236be2ae86d710743108e142: the case alone (tests/core/ending.test.ts, new), cut on main 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a.
- 20a1123a3d6109c4c2c0d18562189890b9e74219: the change. The seam says ended(state) (src/capture/walked.ts, world.ts): the table stands in a state that no act of the table leaves for another; it is read from the walk's table by code, no id is written. src/capture/ending.ts (new, 34 lines) is the rule alone: the words once, and the key Enter, which starts again at the end and does nothing before. src/capture/interface.ts (17 lines added): on the visitor's page a listener of the clock tells the words through the page's notice, and Enter at the end starts the run again at the start preset with the page's seed.
- What a person gains: at the last state (escape.away) the page says in plain words that the expedition is over and which key walks it again; Enter then puts the walker back in the boat at the landing with the world made anew. Before, the page stood still at the end with no word, and only a reload started again.
- RED, the case alone on main's code (5:42:45 PM MT, Dec 10): rc 1, the module src/capture/ending.ts is not there, no test ran. GREEN, the same command on the change (5:44:31 PM MT, Dec 10): rc 0, 9 passed (9). MEASURED (red-green/Y-play-1-red.txt, Y-play-2-green.txt).
- The case plays the performer's whole take once in node: 41152 ticks; not ended at tick 0; ended from tick 40494 on, in escape.away, and it stays ended to the last tick; the words are told at that one tick and at no other. It also holds: one state of the table that no act leaves, the last of the last area; ended is false at every preset the page makes; Enter does nothing before the end; no other key starts again at the end. MEASURED.
- On the merged head, each alone, all rc 0 (tests passed): ending 9, session-rig 6, world-run 23, papers 7, desktop 9, standins 28, hand-rest 14, frame-list 16, look-gather 3, carried-light 5, water-marks 4, whole-take-draws 3; tsc rc 0; npm run build rc 0. MEASURED (Y-play-3-own.txt, Y-play-4-tsc.txt, Y-play-5-build.txt).
- What it is not: no art and no sound. In a headset the notice is not seen and there is no key: a wearer leaves the session and presses Enter on the keyboard. A take that autopilot plays is held at its end as before; no frame, no still and no state of a take changes (whole-take-draws 3 of 3). The words on a real page, and Enter on a real page: NOT RUN.
- Said plainly: the node case holds the seam's ended and the rule of ending.ts. The 17 lines of interface.ts that join them to the clock, the notice and the keyboard are reached by no node case (they need a page): tsc and the build read them, no more. One thing seen by reading and not mended: Enter pressed while the start panel's button holds the focus also presses that button.

## Task 2: one line each, on main 45ff3d712

- Start: done by the engine. The live address opens at the preset start, the walker in the boat (state landing.boat); the page's seam makes every preset from start to escape and every set-back preset (presetLacks is null for the 12 presets from start to escape, the 9 set-back points and roots.rears). MEASURED (node probe, scratch). Missing: nothing found by node.
- Pause: not there. No key stops the ticks. A hidden tab waits by itself and at most clock.maxCatchUpTicks (4) ticks are caught up on return. STATED (src/core/clock.ts, src/capture/interface.ts). Piece 3 of n3786.
- A set-back's return: the walk does it (stepState puts the walker back to the row's point and gives the event setBack; walker.flashTicks is set), and the page goes on from there with no act of the visitor. Missing: any sign. No code outside src/walk reads flashTicks, and the world is silent. MEASURED (grep over src/capture, src/core, src/world, src/hands, src/scenes). Piece 2 of n3786.
- The end and a start again: was missing; this hand-in.
- Keys and mouse: there. src/capture/desktop.ts takes keys by where they lie (KeyboardEvent.code), the mouse (move, press), the wheel, and holds the menu back; the page lists the keys (KeyH). MEASURED in node (desktop 9, hand-rest 14); the pointer on a real page: NOT RUN by me today. Enter is new and is not in the page's list of keys: the words of the end name it.
- The emulator's session: the page enters a session through WebXR itself from the button of the start panel (src/capture/headset.ts: isSessionSupported, requestSession, the listener of the end). STATED. A run in the emulator today: NOT RUN (page runs barred). A real headset: UNKNOWN.

## Task 3: the build

- On main 45ff3d712, once (5:38:14 PM MT, Dec 10): rc 0; 697 files, 354,428,027 bytes (340 MB), written to memory and not to the disk. One warning, config: silent-world (no sound packs stand in audio/private/packs/: the world this build makes is silent). It stops no build; whether it stops a publish is the publish step's own check, which I did not run. MEASURED (red-green/Y-play-0-build.txt).
- On the merged head (5:48:24 PM MT, Dec 10): rc 0; 697 files, 354,428,730 bytes; the same one warning; the words of the end stand in the page's script of the site. MEASURED (Y-play-5-build.txt, grep).

## NOT RUN

Any page run, page test or emulator; the whole npm test; the five; determinism; a publish or its check; any draw, picture or look; any paid call.
