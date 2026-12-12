# n4463: the kept take written anew for main fb5b11846 (41,158 ticks where 41,152)

THIS CHANGES THE TWO VALUES A CHECK HOLDS (tools/kept-take.json: the world's line of the five and npm run take
read it): the lead's ruling. Written Dec 12, 2026, 4:45 AM MT by the tools builder. Each line MEASURED unless it says.

## The hand-in

- Branch `agent/tools-kept-take-175`, head 02601aee2150143dcf3e0242bf76ae0bc4367717: one commit on main
  fb5b1184659c51fa93558040646e75b254ef434a (main's head when it was pushed; nothing to merge).
- One file, two lines: `tools/kept-take.json`: ticks 41152 to 41158, sha256 620e0983… to
  d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4. Written by the tool itself
  (`npm run take -- --file out/work/takes/whole.take.json --write`), not by hand. No code, no test, no config.
- What a player gains: nothing he sees. What the build gains: the take check and the world's line of the five
  can be green again on main, and command 3 of the measured run (mail 211) passes on main's take.

## What was found

- On main fb5b11846 `tools/kept-take.json` held 41,152 ticks. The performer's whole take there is 41,158 ticks:
  `npm run perform -- --take whole` on a clean tree at that head (57 s; "ended in escape.away … after 41158
  ticks"), and batch 175 pins the same count in src/walk/person-coarse.test.ts.
- RED on main: `npm run take -- --file out/work/takes/whole.take.json` exits 1: "kept take: DIFFERS … ticks:
  41158 made, 41152 kept". Raw: n4463-raw/1-take-on-main-RED.txt.
- GREEN on the branch: the same command exits 0: "kept take: THE SAME: 41158 ticks, sum d38c3ac0…". Raw:
  n4463-raw/3-take-on-the-branch.txt. `tests/tools/kept-take.test.mjs` (quick list, no network): 10 passed of 10,
  1.5 s. Raw: n4463-raw/6-kept-take-test.txt.
- Since when: from batch 167, STATED by the deputy (n4463); I did not make the take at older heads.
- DEDUCED, not run: `npm run determinism -- --scene world --take <file>` holds the same check
  (tools/determinism.mjs reads the kept file) and fails on main's own take until this lands.

## What was not done, plainly

- The walk's replay of the list (`npm run walk -- --inputs …`, raw 4 and 5) did NOT run on my tree: exit 1 at its
  startup check, 26 lines: the key pictures under references/approved are not in my sparse tree. It wrote no
  file. So the sum rests on one making of the take by the performer, not on two.
- NOT RUN: the world's line of the five, `npm run hostcheck`, the whole list, a build, a page test. This head
  touches nothing the page loads: tests/core/page.test.mjs is not named.
- src/walk/person-coarse.test.ts NOT RUN: this head touches none of walk, creatures, config/showcase.json, the
  engine, the layout or the colliders; it changes one data file under tools/ that only the take's tools read.
- No new config number. No slow file. No words changed.

## For perform's measured run

On main's take the escape's first tick is 34276, frame 17138; the take holds 20580 frames (read from the take
made here; perform's machine prints its own by command 4 of mail 211).

## Rule 10 (n4349)

Written down before the steps (n4463-raw/heavy-steps.txt): the checkout of main and the laying, counted at most
49.5 MB; the take, counted 40 MB; free before 801 MB on the work disk, 2,224 MB on the memory disk. Lowest read
after a step: 726 MB. No step was heavier than counted. Free now: work disk 790 MB, memory disk 2224 MB.
The take stands in out/work/water-wt/out/work/takes/ (40 MB, three files), kept for the check; nothing removed.
