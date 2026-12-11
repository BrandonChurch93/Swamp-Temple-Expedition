# One fog and one count of planes over the outside's passes (note n3849)

TIME: 7:59 PM MT, Dec 10, 2026 (the clock). By code alone: no screenshot, no picture opened, no film. One page at a time.
The frame's bytes are EQUAL before and after, so by the order this is not a change of the look.

## The order, in its words (the helper)

"Your word on src/world/outside.ts: yes, try it, on a branch, by code alone. The proof I need: the page's script time
a frame in the landing before and after (same run, same window), and that the drawn frame is the same, shown by code
(the bytes' sum of a frame at two presets before and after, no picture opened by anyone). If the sums differ it is a
change of the look and waits for the lead: say so in the hand-in's first line. If they are equal, hand in alone."

## The change

- Branch `agent/look-passes`, head at the hand-in `931826e7a6474c5f30a83c8fc769aef9d66707bb`, now `bf8e06298` (see the section after note n3882; the change is `ebbd1ba5d`, cut from
  main `579b3f4cb`; main's head `8d45e1c6f` merged in, not rebased). One file: `src/world/outside.ts`, 29 lines in,
  4 out.
- The cause, STATED from the renderer's source (three.js 0.185.0): a material's program is fetched anew when the
  scene's fog is another object than at the material's last draw, or the count of cutting planes is another. The
  outside drew its three passes with fog none / the mirror's / none and planes 0 / 1 / 0, so every material paid the
  fetch three times a frame.
- The mend: the scene has the ONE fog object in the shadow's pass, the mirror and the world; its density is nought
  outside the mirror (a fog of nought adds nothing) and the mirror's own value in the mirror. Every pass has ONE
  plane: the mirror's cut in the mirror, a plane with a normal of nought (it cuts nothing) in the other two. After the
  sample the renderer's planes and the scene's fog stand as they stood before it. The test scene of
  `src/testscene/index.ts` already draws its passes so; that file is not mine and is not changed.
- No look value and no config key is changed. No test is changed. No kit sentence is bent.

## Proof 1: the drawn frame is the same, by code (MEASURED)

Capture mode, scene=world, tier=rough, 480 x 270; a take of the preset is loaded, frame 0 and frame 7 are drawn,
the page's `pixels()` are summed and hashed in node. No frame is written to a file. Driver: `passes-sums.mjs`.

| preset | frame | bytes | sum before | sum after | sha256 before = after |
|---|---|---|---|---|---|
| landing | 0 | 388800 | 29055510 | 29055510 | yes (`e9d7929e5cd4...`) |
| landing | 7 | 388800 | 30963378 | 30963378 | yes (`3c93b00da7cc...`) |
| crossing | 0 | 388800 | 28599302 | 28599302 | yes (`5149ba8196ba...`) |
| crossing | 7 | 388800 | 28542319 | 28542319 | yes (`cba9b804ec4e...`) |

- "Before" was read twice from the same site and gave the same four lines both times, so the frame is the same from
  run to run on this machine and an equal sum means an equal frame.
- The two sites are not the same code: three script files of the built site differ between them (by sha256).
- Both sites are main `579b3f4cb`, without and with the change. The sums were NOT read again after main's head
  `8d45e1c6f` was merged in; that merge changes `src/walk/` and `kit/PROGRESS.md` only, nothing of the look.
- NOT COVERED: the rooms (they are not drawn by this file), the film tier, the `light` view, other presets.

## Proof 2: script time a frame in the landing (MEASURED)

Live mode, landing, tier rough, window 160 x 90, about 19 frames a reading, the script time of the page's own thread
(the browser's ScriptDuration by the thread's clock). One command ran before, after, before, after, one page at a
time. Driver: `passes-run-pair.sh` over `page-frames.mjs`.

| reading | script ms a frame, at rest | turning | frame by the wall, at rest |
|---|---|---|---|
| before, 1 | 53.3 | 49.5 | 2188 ms |
| after, 1 | 42.1 | 37.9 | 2231 ms |
| before, 2 | 54.7 | 54.4 | 2163 ms |
| after, 2 | 38.7 | 37.6 | 2183 ms |

- At rest: 54.0 before, 40.4 after: 13.6 ms a frame less (25%). Turning: 52.0 before, 37.8 after: 14.2 ms less (27%).
- The frame by the wall does not move (2.2 s): THE MACHINE HAS NO GRAPHICS CARD and the frame waits on the software
  drawing, as in `page-frames.md`. What a visitor's machine gains is UNKNOWN; LIKELY some part of the 13.6 ms of
  script on a CPU like this one.
- The landing's script time read 67.0 and 78.6 ms a frame in the earlier paper; here "before" reads 53 to 55. The
  two papers' runs are not one run; only the readings of this table are set against each other.

## The checks, on the head `931826e7a` (raw log: `passes-raw.log`)

- `npx tsc --noEmit -p .`: RC 0.
- `node tools/parts.mjs --check`: RC 0 (27 stand-in rows; none turned by me).
- `npx vitest run tests/world tests/core/standins.test.ts`: 34 files, 382 tests pass, RC 0. The whole suite was not
  run.
- `npx vite build` of both sites: RC 0, 697 files each, in shared memory.

## After the note n3882 (8:23 PM MT, Dec 10): main's head merged in again

- Head now `bf8e06298140244843bb3a1f5b1e20ac536509f3`: main's head `9ebc9653a` merged in, not rebased; no conflict; main
  changed no file of the look. On it: tsc RC 0; `node tools/parts.mjs --check` RC 0; `tests/world` and
  `tests/core/standins.test.ts` 34 files, 382 tests pass in 13.5 s (the slowest file, `tests/world/inside.test.ts`,
  6.2 s: every one of them stands in the quick set).
- THE SLOW FILE that covers the changed code, named for the gate: `tests/tools/determinism.test.mjs`. It draws the
  frames of a take in the world on the built page (the start, which is outside) in a run, out of order and alone in
  fresh processes, and finds them the same bytes: the proof that fits a change that sets the one fog's density pass
  by pass. It needs a built site. NOT RUN by me: it opens several pages one after another and writes its frames'
  record, and I keep to one page and no picture on this machine.
- `tests/core/page.test.mjs` draws mostly the tests' own small scenes; whether a case of it draws through
  `src/world/outside.ts` is UNKNOWN to me (not read to the end).
- No node test draws through a real graphics side: the node cases of `tests/world` that call the outside's drawing
  do so on a stand-in renderer. They pass unchanged.
- The bytes' sums were NOT read again on this head.
- One slip in this report branch: the push `526cbf616` listed the folder whole and took in five old working texts
  of the builder's own (text only); `4dae89b09` holds the twenty files again; nothing was forced.

## After the note n3883 (8:27 PM MT, Dec 10): the slow file run, the sums read again

- THE ORDER, in its words (the helper): "run tests/tools/determinism.test.mjs on bf8e06298 on your machine now, one
  run, nothing else beside it, the built site in your memory disk; read no frame and open no picture, the test's own
  verdict alone ... And read the bytes' sums of your four frames again on this head".
- The site: head `bf8e06298`, tree clean, built to `/dev/shm/look/build-head` (RC 0, 697 files). The test reads
  `dist/`: the old `dist/` of Dec 10 was moved aside by mv, `dist` was a link to the memory disk for the run, and
  after it `dist/` stands as it stood. Nothing removed by me; the test cleared its own scratch folders, as it does.
- `npx vitest run tests/tools/determinism.test.mjs`, alone, one run, MEASURED: RC 0; 1 file, 3 tests, 3 pass, none
  left out; 377.75 s by the test's count (379 s by the clock). Its three cases: the world's frames in a run, out
  of order and alone in fresh processes are the same bytes (319.7 s); no proof of a take that brings a hand to the
  head (53.3 s); the refusals in words (4.5 s). No frame was read by me and no picture opened.
- THE SUMS AGAIN, MEASURED on `bf8e06298` (the page names that commit): frames 0 and 7 at the landing and the
  crossing give the same four sums and the same four sha256 as main `579b3f4cb` without the change (the table
  above): EQUAL, 4 of 4.
- Raw log: `passes-determinism-raw.log`. The line above that says the slow file was NOT RUN and the sums were not
  read again is of 8:26 PM and is overtaken by this section.

## What a visitor gains

Nothing to see: the frame is the same. About a quarter less script work a frame outside, on this CPU.

## What is not done

- No row is turned; nothing is called anything but a stand-in.
- `src/world/pool.ts` (a room's mirror) sets its own planes and is left as it is: NOT TRIED.
- Free space now: disk 933 MB (floor 600), shared memory 2961 MB. Three built sites lie in `/dev/shm/look/`
  (`build-main`, `build-before`, `build-after`); nothing was removed.
