# The list for out/work/roots (B of the clear-list; the lead's ruling n3460 point 3b with n3461 point 2; the terms of n3281)

Written 10:23 AM MT, Dec 9, by code (out/work/gates/b-list.py, read-only), BEFORE anything of this folder goes. Free space now: 2019 MB (df -m of the workspace; the four's start line is 2,400). Nothing runs (pgrep of blender, still.mjs, vitest: nothing). MEASURED unless a line says STATED.

## Question one (n3461 point 2), asked first: does any test, or any script the four runs, read the folder or a file in it?

NO. The four is tsc, `vite build`, `vitest run --reporter=default --reporter=./tools/lib/test-builds.mjs` and `node tools/determinism.mjs` (package.json at 788cabe4c), run in the scratch tree out/work/wt-far2.
- At 788cabe4c (788cabe4c): files that name one of the four folders (roots/models<n>, roots/geo<n>, roots/ring-order, gate-stone, heart-stone, escape-stone), git grep: ASSETS.md:1, pipeline/blender/roots/RECIPE.md:1, src/scenes/gate/REPORT-stone.md:55; of them outside .md: NONE. Absolute paths of this machine outside .md and planning/: NONE.
- At 774970edd (774970edd): files that name one of the four folders (roots/models<n>, roots/geo<n>, roots/ring-order, gate-stone, heart-stone, escape-stone), git grep: ASSETS.md:1, pipeline/blender/roots/RECIPE.md:1, src/scenes/gate/REPORT-stone.md:65; of them outside .md: NONE. Absolute paths of this machine outside .md and planning/: NONE.
- At origin/main (232569946): files that name one of the four folders (roots/models<n>, roots/geo<n>, roots/ring-order, gate-stone, heart-stone, escape-stone), git grep: ASSETS.md:1, pipeline/blender/roots/RECIPE.md:1, src/scenes/gate/REPORT-stone.md:55; of them outside .md: NONE. Absolute paths of this machine outside .md and planning/: NONE.
- So the pattern is met in three tracked text files alone: ASSETS.md and pipeline/blender/roots/RECIPE.md, one line each, and that line names the pipeline's own script pipeline/blender/roots/ring-order.mjs, not this folder; and src/scenes/gate/REPORT-stone.md, my report's text. Where a test reads ASSETS.md or a RECIPE.md (tests/creatures, tests/tools/gate.test.mjs, tools/lib) it reads the tracked text, not a folder under out/work. No test file, no tool and no config value names the folder; the paths under out/work that code builds piece by piece (rootPath('out', 'work', ...)) name other folders (test-page, test-site, tests, scratch, determinism, hands, walk, creatures, sound and the like), none of the four; config/showcase.json's values under out/work are compare, crops, audiomap-env, judged, animatic, probe, seq, measure, audiomap, packs-keys, packs, sheets, takes, walk.
- The four runs in out/work/wt-far2, whose own out/work holds pairs-t1 and parts alone; its only symlink is node_modules. A path of that tree cannot reach this folder. No process holds a file of the four folders open (0 by /proc).
- The print: out/work/gates/bsurvey/q1.txt (on my machine).

## The search of n3281 (a): is a set loaded by main, by my head, by a pair in review or by an offered take?

By bytes: each file of each set (git hash-object) against every blob under public/models at main 232569946, my batch head 774970edd (pushed: 0e6bca1fd), the offered take 788cabe4c (its base 4b2fbc469 and the turn-1 pairs' trees 1ae62470a, 84ccf40d5 read the same as main for these sets), origin/agent/review-page e44590a06 (it tracks nothing under public/models: 0 everywhere), and my scratch branches heart-lift, gaps, idol-roots, torrents, falls, s13, record and the bake branch. A set stays when ALL its files are tracked at one of: main, my batch head, the offered take, or a scratch candidate whose pair the lead measured. The whole table: out/work/gates/bsurvey/survey.txt (on my machine).

Result: of the 2 sets in out/work/roots, 1 stay and 1 go. None of the sets that go is loaded whole by main, by my head, by the offered take or by a measured scratch candidate (the count of its files that main tracks stands in its line; those bytes stay in git).

## What stays, and why (for the lead: "I am told")

- roots/models149h: 110 files, 38,823,528 bytes, newest Dec 08 01:30 MT. STAYS: all 110 files are byte-equal to files tracked at main (also: my batch head (agent/scenes-far, local, unpushed); my batch head as pushed; the offered take's branch agent/scenes-far-disc-take38; the scratch branch agent/scenes-far-heart-lift (take 66, the base the lead named in n3140; its pair was measured by the lead); the scratch branch agent/scenes-far-torrents (take 48, the kept candidate of n3268 and n3302; its pair was measured by the lead)): loaded.
- The 293 loose files of the folder (9,055,628 bytes: logs, scripts, inputs and prints of my rounds): they STAY. They are no sets, a command does not make them again, and they exist on my machine alone (n2770).

## What goes: one ledger line a set (n3281 b)

- id roots/models147: 38,871,368 bytes in 110 files (newest Dec 07 19:16 MT). What it is: the hall of roots, the murals' take 57; handed in by gates/handin-hall57.py; the hall's reference set before models149h. The bake command with its arguments: in out/work/wt-bake: node pipeline/blender/roots/ring-order.mjs > ../roots/ring-order.json; then /home/user/tools-far/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/roots/build.py -- --out ../roots/models147 --order ../roots/ring-order.json > ../roots/geo147.log (the form of out/work/gates/round156.sh, line 7). The script's commit on agent/scenes-far-bake (pushed; head 07f486931): 7d02c3e51, Dec 07 19:21 MT, "The hall of roots, the murals, take 57: the third stone's dots are cups and its water line a cut, the paint duller and more flaked" (the set was written before its commit, as my practice was: the link of set and commit is STATED by my memory file and by the two times). sha256 of its largest file (murals-on-the-right-wall.glb, 3,659,668 bytes): 86375e91616f83b9c0c897f8e5fbab522b00b111612510d517f2d7881cf06f6f. sha256 of its models.json: de2dc97f3bd85f8d0469f587763892ea923b26dccb123e58ca61b117cf762d3a. Of its files, 106 are byte-equal to files main tracks and 110 to files the bake branch tracks under public/models.

Together 38,871,368 bytes (37.1 MiB) in 1 sets. "Remade by their bake command" stays STATED until one is remade (n3281).

## How it goes (n3281 c, d)

After this list is pushed to agent/scenes-far-proof: each set folder is listed, then removed by its exact name, one at a time, no wildcard, nothing else (out/work/gates/b-remove.sh roots ...; its log out/work/gates/b-remove-roots.log); then the folder's listing and df. Every file of the sets that go, with its bytes and its git blob id: take38-CLEAR-B-roots-FILES.tsv beside this list.
