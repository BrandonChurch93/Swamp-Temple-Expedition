# The world's line of the five: its commands, and why its red reached nobody (n4487)

Written 6:22 AM MT, Dec 12, 2026, by /root/tools_builder, on the deputy's note n4487 (6:16 AM). Nothing was run for
this paper: no build, no take, no draw. Every figure is read from my own logs or from the code on main 71d40e9cc.

## A. The commands, in order, on the merged tree

The line is `npm run determinism` where the page draws the world, held as the fifth line beside the four
(`tools/lib/gate-core.mjs`, `worldDeterminismLine`, lines 528 to 549). It is what my trials ran until Dec 9
(`out/work/b34/allrec.sh`, lines 13 and 26 to 30).

0. The tree: the merge made and COMMITTED, the tree clean. The tool draws only a site built from the tree's head
   (`tools/lib/site-head.mjs`): where the page names another commit than git does, nothing is drawn.
1. `npm run build`
2. `npm run -s perform -- --take whole`
3. `npm run -s walk -- --inputs out/work/takes/whole.inputs.json`
4. `npm run -s take -- --file out/work/walk/whole.inputs.take.json; echo RC=$?`
   RC 0 and "kept take: THE SAME: 41158 ticks, sum d38c3ac0…" go on. RC 1 ("DIFFERS") is the line's red already:
   stop, nothing by hand. No `--write` here: that flag writes the kept file.
5. `npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90
   --name ask77; echo RC=$?` (one line). Green is RC 0 with "determinism: PASS: 12 draws in 7 fresh browser
   processes, every frame the same bytes alone, in a run and out of order" and a "take hash" line.

The flags: `--scene world` and `--take` make it the world's line; `--frames 0,45,90` is the default, written out;
the tier is preview, 1280x720, by default; each frame is drawn alone twice by default in the world. `--name` only
names the folder (without it: `out/work/determinism/world/`). The tool holds the take against the kept file itself
before it draws (its first printed line), so step 4 is the same check a second early, kept apart to save 17 minutes.

| Step | Writes | MB | Seconds, where I last ran it | Needs |
| --- | --- | --- | --- | --- |
| 1 build | `dist/` | 342 (MEASURED by du, builds of Dec 11) | 17 (Dec 9) | node_modules |
| 2 perform | `out/work/takes/whole.*.json`, three files | 40 | 57 (Dec 12, main fb5b11846) | no build, no browser |
| 3 walk | `out/work/walk/whole.inputs.{take,report}.json` | 48 (file of Dec 9) | 27 (Dec 9) | the key pictures |
| 4 take | nothing | 0 | 1 | step 3's file |
| 5 the line | `out/work/determinism/ask77/determinism.json` | under 1 | 1,001 to 1,070 (Dec 8, 9) | build, browser |

Step 5, MEASURED on my five last runs (Dec 8 and 9, four cores, takes of about 41,000 ticks): 17:50, 17:06,
16:46, 16:41, 16:49 minutes. A single draw took 22 to 117 s in the last. Least memory available in it: 3,315 MB.
FORECAST for main as it stands: longer, by how much UNKNOWN: more of the world is built since, and the deputy's
machine has two cores. The frames are not kept: the folder holds one JSON file.

What a bare clone may lack:

- `node_modules` (`npm ci`).
- A browser: the Chromium that Playwright installs for `playwright-core` 1.65.1; the tool looks for
  `chromium_headless_shell-*` under `~/.cache/ms-playwright` or `PLAYWRIGHT_BROWSERS_PATH`
  (`tools/lib/browser.mjs`). Here: build 1255; the folder is 419 MB with the full browser beside it. No graphics
  card is needed: it draws in software.
- The key pictures: 27 files, 181 MB, under `references/approved/`. They are in git, so a whole clone has them. A
  sparse tree without them stops step 3 at its start (MEASURED on mine today: 26 lines "[key-picture] … is
  missing", exit 1, nothing written). Steps 2 and 4 ran on my sparse tree.
- A whole checkout of `public/`: the build and the page read it.

One thing NOT MEASURED, told plainly: the kept file on 02601aee2 was written from the performer's take
(`out/work/takes/whole.take.json`), since step 3 does not run on my tree. That the walk's file gives the same count
and sum is DEDUCED (the walk plays the same inputs), not measured. Step 4 measures it. Red there: stop.

## B. For the lead: when the line last ran on main, by whom, and why its red reached nobody

When and by whom, as far as my records hold:

- MEASURED (`out/work/brec-run/times.log`, `world.txt`): I last ran it on Dec 9, 2:45 to 3:02 AM MT, exit 0, on
  e13d5b16b, the record batch's merged tree, which went into main as 1ae62470a. Take hash b07b9fb7…, 41,080 ticks.
- I have run it on no tree since: my state file holds no later run, and no trial of a batch was mine after it.
- The kept file's last writing before mine: commit 7248ed31b on main, Dec 9, 12:32 PM MT (41,152 ticks, the
  roof's hold), two minutes after the merge e422f0960, whose message names "its four whole on that head (perform,
  12:06 PM MT)": four, not five. Whether the world's line ran then, and who ran it: NOT HELD by me.
- So the last run of it on main that I can prove is mine of Dec 9, 3:02 AM MT. Any later one: UNKNOWN to me.

Why the red since batch 167 reached nobody (DEDUCED from the code on main and from main's own merge lines):

1. The line is no test. No file of `tests/QUICK-SET.txt` or `tests/SLOW-SET.txt` makes the tree's take and holds
   it against `tools/kept-take.json`. Only three things compare the two: `npm run take`, the world's line, and the
   gate through it. Each is a command someone must start; the world's line needs a build and a browser.
2. The one test that reads the kept file, `tests/tools/kept-take.test.mjs` (lines 86 to 92), holds its form only:
   a count over 0, written as the tool writes it. It is green on a stale file.
3. Since addendum 019 (Dec 10, 5:40 PM MT: "the deputy lands what adds no new red") landings rest on the lists
   of tests. Batch 167 landed Dec 12, 2:32 AM MT, "unreviewed". No rule in force named this line for a landing.
4. What did go red was the other pin of the same count: `src/walk/person-coarse.test.ts`, line 99 ("main stood red
   at line 99 from batch 167 until this landing", batch 175's merge line). Batch 175 mended that pin (ASK 74). Nothing
   ties that pin to the kept file, so the kept file stayed at 41,152 and nothing said so.
5. I found it between 4:39 and 4:46 AM MT, Dec 12, only because n4463 had me make the take: `npm run take` said
   "DIFFERS".

## C. What would have caught it in a minute (in words only; a new check is the lead's)

Steps 2 and 4 with the performer's own file need no build, no browser and no key pictures, and took 58 s on my
sparse tree: `npm run -s perform -- --take whole && npm run -s take -- --file out/work/takes/whole.take.json`.
Run on the merged tree of every landing the lead's sentence names, it shows a moved take before anything lands;
the 17 minutes of step 5 then prove the drawing, not the count. If the lead wants it held by the lists rather than
by a hand, it would be a slow-set file that starts those two commands: a new check, so his call, and not built.
