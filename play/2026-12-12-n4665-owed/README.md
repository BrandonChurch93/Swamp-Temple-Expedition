# Two lines owed by n4665, point 5: the sound case with the network on; the sweep of the slow set

tools_builder, Dec 12, 2026. Nothing was run for this paper: it is read from my own logs and from main 8f77a8ff6.

## The sound case with the network on (tests/tools/sound-scratch.test.mjs)

- MEASURED from my logs: it passed in 12.3 to 15.6 s in the whole rounds of Dec 7 to 9; 26.5 s on Dec 11, 6:46 AM;
  45.1 s on Dec 11, 12:32 PM.
- DEDUCED: the network was on in those runs (the command lines are not in the logs; no unshare was in use then).
- MEASURED with no network (unshare -rn in front): 34.0 to 63.3 s; the last run 44.7 s, Dec 12, 5:24 AM.
- NOT RUN with the network on since the lead's ruling of 2:36 PM, Dec 12, and not to be run so.

## The sweep of the 61 slow files (tests/SLOW-SET.txt at main 8f77a8ff6)

Minutes:

- STATED by the list: 60 files with seconds, sum 9,353 s = 156 minutes one file after another; the 61st,
  src/scenes/escape/site-config.test.ts, stands as UNKNOWN s (under 20 s in perform's run, the list says).
- MEASURED on my machine (4 cores), each file alone, against the list's figure:
  tests/tools/determinism.test.mjs 623 s (list 487); tests/tools/preset.test.mjs 409 s (325);
  tests/tools/seq.test.mjs 386 s (308) (the three on main 1b9ffa497, Dec 12);
  src/perform/whole.test.ts 602 to 613 s (603); src/walk/person-coarse.test.ts 299 to 308 s (311);
  tests/core/hint-session-emulator.test.mjs 64 s (71).
- FORECAST for my machine: 156 to 200 minutes one after another (the page files of tools ran a quarter slower here
  than listed; the node files ran as listed). NOT MEASURED: the other 55 files here.

Disk:

- DEDUCED by reading the lines that name a build (git grep at 8f77a8ff6, no file read whole): 14 of the 61 files build
  a site of their own with vite (--outDir): tests/core/page.test.mjs (two sites under out/work/test-page),
  tests/core/site.test.mjs (three builds), tests/core/hint-session-emulator.test.mjs, tests/creatures/live-page.test.mjs
  and ten files of tests/hands (page, reading, reading-places, desk-run, emulator, arrive-, disc-, dropped-, lost-,
  route-emulator): 17 builds in all.
  Four more want dist/ built before them: determinism.test, preset.test, seq.test, site-config.test.
- MEASURED: one built site is 345 to 346 MB at the end and up to 510 MB on the way (a build over an old folder
  emptied first dips the free space by 145 to 168 MB); hint-session-emulator's own site is 345 MB under
  out/work/test-core-hint-session/dist.
- DEDUCED: if every own site stood at once the sweep would hold 17 x 346 MB = about 5,900 MB beside dist/; if each
  file's site is gone before the next starts, the sweep needs dist/ (346 MB) and the largest one file at a time.
- UNKNOWN: which of the 14 files leave their site standing when green, and whether the hands' files share one folder;
  the largest one file (page.test.mjs with two sites, or site.test.mjs with three builds) is NOT MEASURED by me today.
  An old figure of mine (Dec 8) had each build of site.test.mjs copy public/ at 491.8 MB; the site is 346 MB now.
- My machine: about 890 MB free on the work disk, floor 700 (500 by the rules block): a whole sweep here does NOT FIT
  unless every own site is cleared between files, and removals are the lead's alone.
