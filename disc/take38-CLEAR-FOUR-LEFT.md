# What the whole four left in the scratch tree: the list, before anything goes

Written 12:09 PM MT, Dec 9 by `out/work/gates/b-left.py` (read-only), for the lead's word in the deputy's note n3461: "After that four, and after its tests' leftovers are cleared on terms a of lead-0900b, it may build the main tree and run that check again; it counts only at 193 of 193, with the print."

The terms (a of lead-0900b, as the deputy's note n3456 carries them): "the list first as a file (path, MB, hours since last change, maker), pushed to its proof branch before anything goes; only what its own runs made; open in no process; no test or draw running; nothing an offer cites that is not yet pushed; free MB before and after."

The scratch tree: `out/work/wt-far2`, at `agent/scenes-far-disc-take38` `788cabe4ccb376f4e4fb0e293ecdeacb3c6c3770` (pushed; local the same as origin), tracked files clean. Git shows two ignored paths in it, `dist/` and `out/work/`, and one untracked name, the link `node_modules` (not touched).
The four that made them: my run of 10:49:36 AM to 12:03:09 PM MT, Dec 9, alone (`out/work/gates/788cabe4/rc.log`: build 0, tsc 0, test 0, det 0). MEASURED, all of it, by this script.

| path in the scratch tree | files | bytes | MB | hours since last change | last change (MT) | maker | goes or stays |
|---|---|---|---|---|---|---|---|
| `out/work/determinism` | 1 | 4,989 | 0.00 | 0.11 | 12:03:09 PM | the four's fourth step, `npm run determinism`, my run at this head | goes |
| `out/work/hands` | 38 | 50,856,912 | 48.50 | 0.45 | 11:42:45 AM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `out/work/pairs-t1` | 0 | 0 | 0.00 | 3.03 | 9:07:55 AM | older than the four (not made by it) | STAYS |
| `out/work/parts` | 1 | 2,735 | 0.00 | 13.13 | 11:01:56 PM | older than the four (not made by it) | STAYS |
| `out/work/scratch` | 0 | 0 | 0.00 | 0.13 | 12:02:11 PM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `out/work/seq` | 0 | 0 | 0.00 | 0.13 | 12:02:11 PM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `out/work/sound` | 2 | 44,508 | 0.04 | 1.08 | 11:05:01 AM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `out/work/tests` | 0 | 0 | 0.00 | 1.05 | 11:06:54 AM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `out/work/tmp` | 7 | 367 | 0.00 | 1.05 | 11:06:54 AM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `out/work/walk` | 1 | 601 | 0.00 | 1.06 | 11:06:28 AM | the four's third step, `npm test` (the whole suite, once), my run at this head | goes |
| `dist` | 692 | 350,404,570 | 334.17 | 1.33 | 10:50:15 AM | the four's first step, `npm run build`, my run at this head | STAYS |

GOES (8 folders, each by its exact name, 49 files, 50,907,377 bytes = 48.55 MB): `out/work/determinism`, `out/work/hands`, `out/work/scratch`, `out/work/seq`, `out/work/sound`, `out/work/tests`, `out/work/tmp`, `out/work/walk`. Every file and folder in them was last changed inside the four's own time; the test run and the determinism step wrote them, and running those steps again writes them again (STATED until one is run again).

STAYS: `dist` (the four's build of this head, 350,404,570 bytes: the proof stills of this head are drawn from a build of it; the draw script's own build step replaces the folder when it builds a head); `out/work/pairs-t1` and `out/work/parts` (older than the four: not its leftovers); the link `node_modules`; `/tmp` and everything outside the scratch tree.

The terms, one by one:
- only what its own runs made: yes, the four above, started by me; nothing of another builder's lies in this tree.
- open in no process: no process holds a file under the scratch tree open (file descriptors counted in `/proc`: 0). 2 processes of the machine's own tooling (`asi-cli-telemetry flush`) have the scratch tree's top folder as their working folder; they hold none of the folders of this list and are not mine to stop.
- no test or draw running: pgrep prints nothing (blender, still.mjs, vitest, vite build, the watch, determinism.mjs).
- nothing an offer cites that is not yet pushed: the four's raw is added to this branch in the same commit as this list, under `disc/`: `take38-four-788cabe4c-rc.log`, `take38-four-788cabe4c-build.log`, `take38-four-788cabe4c-tsc.log`, `take38-four-788cabe4c-test.log`, `take38-four-788cabe4c-det.log`, `take38-four-788cabe4c-watch.log`, `take38-four-788cabe4c-out.txt`, `take38-four-788cabe4c-determinism.json` (the last is the one file of `out/work/determinism`, copied before it goes). The hands' reading stills in `out/work/hands` are a test's own output and no offer of mine cites them.
- free MB before and after: before, 2,043 MB (df of the workspace, at the time of this list); after: in my line to the deputy.

The table of the files, one row a file: `disc/take38-CLEAR-FOUR-LEFT-FILES.tsv` (742 rows). This list stands on `agent/scenes-far-proof` over `29af4777093c52a47cfde001ce23c73c35cda490`.
