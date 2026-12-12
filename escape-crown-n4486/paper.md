# The crown: one take of the spray's two numbers (the deputy's note n4486, point 1)

Report 120 of the hero's second builder, Dec 12, 2026. A stand-in; the row stays stand-in; nothing here is judged by me.
Labels: MEASURED, STATED (read or reckoned, not proved by a run), UNKNOWN.

## First, plainly

- **A standing case is red on this take, unedited: `src/scenes/escape/torrents.test.ts`, the case "flies inside the hall at every state ... none within half the
  walker's body of his way out" (red at line 252).** With the strip 0.9 m wide the spray flies into the walker's way: 8 faults at `escape.altar, left.spray` (the first source caught; the case stops there),
  particles 0.06 to 0.20 m from the way out, inside his body's width (0.4 m). On main the strip is 0.4 m wide and the case is green. No mend made (n3925: a red is named first).
- **My look, no score: it does not read as a splash.** The thrown-up water stands as plain tan squares scattered over the middle of the hall, before the far door:
  the fault of note n4378, point 2 ("the pieces read as plain squares at phone size"), which I had under my hand and did not carry into my answer to n4479.
  The engine's piece is a plain square; a side of 3 px at 640 across shows it.
- My answer to n4479 said the escape's cases "should need no edit; that is proved only by running them". The run proves the other: one case is red.

## The take

- Branch `agent/hero-escape-crown`, head `8d7f6ddc9a3724193e8d2f5117199d12e7839788`, one commit on main `71d40e9cc`. One file: `config/showcase.json`.
- The two numbers, under `units.escape.build.torrents.spray` (n4352 c), before and after: `sizeM` 0.012 to 0.03; `halfWidthM` 0.2 to 0.45. The spray's note names both.
- What a visitor would gain: nothing I can claim; see above.

## Measures

- The side of one piece at 640 across, by the still's camera (MEASURED distances of `escape-far-edge-n4479/feet-71d40e9cc.txt`: the left spray 3.12 m before the eye,
  the right 2.84 m; 319 px to the metre at 1 m): before 1.23 px left, 1.35 right; after 3.07 px left, 3.37 right. The strip it is born in: 41 and 45 px wide before, 92 and 101 after.
- The count in the air: unchanged (425 a second a side for 0.6 s; the list's 2,046 of 2,048 stands).
- The foot the rising water takes: unchanged (twice 0.45 is under the shorter lip's 1.012 m); `tests/world/risen-water.test.ts` green, unchanged.
- The particles' cap (5 percent of the frame time), MEASURED, one draw each, `pageDrawSeconds` of `escape.test` at preview, 1280 by 720, tick 900:
  main `71d40e9cc` 180.357; the take 176.553: no rise (-2.1 percent). Both draws ran while I read files on the same machine, and main's draw here is 14 s slower
  than main `fb5b11846`'s of this morning (166.570): the machine's load is the larger part of these numbers, so a rise of a few percent would not show in one draw each.
- The pictures: 30,024 of 921,600 pixels differ by more than 8 of 255 (3.26 percent), all inside columns 368..928, rows 360..719.

## The pair, unmarked, at the test's tick (900), 640 across each

- `escape-test.main-71d40e9cc-beside-take-8d7f6ddc9.640.jpg` (left main, right the take)
- `escape-test.take-8d7f6ddc9-beside-S13.640.jpg` (left the take, right S13)

## Cases (raw logs here, each with WHO, HEAD, COMMAND, RC)

- `tsc.log`: RC 0.
- `group.log` (32 files, 324 cases, 166 s): 322 green, 2 red: the standing case above, and `src/scenes/escape/site-config.test.ts`, which wants the built site and
  has none in that tree; it is green in the tree that holds the take's build: `site-config-in-P.log`, 4 of 4.
- `person-coarse.log`: `src/walk/person-coarse.test.ts` alone on the head (n4463; the head touches `config/showcase.json`): 5 of 5 green in 307 s. The count and the three
  sums it holds: 41,158 ticks; inputs `b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42`; calls `f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f`;
  stood `13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f`.
- Not run by me: `tests/core/page.test.mjs`, `src/perform/whole.test.ts`, the quick list whole (n4377).
- `build-*.log`, `still-*.log`, the two stills' papers (`*.preview.json`), `chain3.end`: the draws.

## What would keep the standing case green (STATED, reckoned, not run)

The spray's middle stands 0.58 m from the way out; half the body is 0.2 m and the scatter carries a piece some 0.06 m in its life: `halfWidthM` up to about 0.32.
That is a strip a third narrower than this take's, with the same squares. I do not ask for it.
