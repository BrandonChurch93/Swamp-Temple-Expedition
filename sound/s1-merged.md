# Batch S1 on the mended main: the merged head of tools (n4205)

Time: 3:10 PM MT, Dec 11, 2026 (read from the clock). Notes n4204, n4205. Nothing here waits for a ruling: the
lead answered ask 35 with three YES (the guard, `--weigh`, 311 on that line), and this head changes no file.

Branch `agent/tools-sound-placing`, head `3c74a0a614c357508f6a1e2f4477d1ad47afe1f9`, tree
`1c5c490da501593431fda99a344fbc4ef49f68b0`: a merge of main `f4be589b9cfe6b5724f8ab36e16ead31f271034b` into
`6bbb2f02f2a3f623fdbfc168df18eac21c639bc1`. Merged, never rebased. The merge is clean: main brought five
files (index.html, kit/PROGRESS.md, src/capture/desktop.ts, src/capture/pause.ts, tests/core/page.test.mjs)
and S1 touches none of them. NOTHING IS PLACED. Nothing about sound is marked approved, passed or complete.
The papers of the head before the merge stand: `sound/s1-handin.md`, `sound/s1-n4201.md`.

## The three lines asked by n4205

1. The change to `vite.config.ts` does nothing but say the one line. The same three places go to the same
   copy step, which holds every check it held and throws where it threw; then one line is said in every
   build. With packs the index is read once more to count pieces and bytes. No check loosened or removed.
2. A build of main f4be589b9 plus S1 with no pack (MEASURED, `npm run build -- --mode working` once, RC 0,
   17 s, 703 files, no `dist/audio`, 0 files with an ending of sound, 0 packs, no `public/audio`) prints:
   `[plugin showcase-sound-packs] sound: NO PACK, 0 pieces, 0 bytes: no sound packs stand in the private sound`
   `repo on this machine; the world of this build is silent` (one line in the log, cut here for the width).
3. S1 merges clean onto f4be589b9; the new head is the one above, pushed.

## What was run on the merged head (MEASURED, raw in `sound/s1-raw4/`, WHO, HEAD, COMMAND, RC in each)

In front of every test: `env -u SOUND_CREDENTIAL unshare -rn`; TMPDIR on the memory disk. Steps 8 and 9b ran
the ordinary way: the build by its recipe, and the two loopback files, which are no sound tests.

| step | what | rc | count |
|---|---|---|---|
| 1 | tree check of the head against main f4be589b9 | 0 | 0 files of sound |
| 3 | the 19 quick files with sound in the name | 0 | 19 files, 323 of 323 |
| 4 | `npx tsc --noEmit -p .` | 0 | |
| 8 | `npm run build -- --mode working` | 0 | 703 files; the line above; disk least 354 MB |
| 9 | the quick list whole, 311 files, no network | 1 | 303 of 311 files; 3,015 green, 9 red |
| 9b | the two loopback files, ordinary way | 0 | 2 files, 11 of 11 |
| 9c | the 19 files with sound in the name once more | 0 | 19 files, 323 of 323 |
| 9d | the two causeway files, after one file was laid | 0 | 2 files, 12 of 12 |

THE 9 RED OF STEP 9, in 8 files, none in a file of S1 and none a fault of the head as far as I can tell:
- four files want files this sparse tree does not hold, as in every run of mine: `tests/creatures/
  alligator-model.test.ts` (2 cases), `src/scenes/boardwalk/models.test.ts`, `src/scenes/gate/models.test.ts`,
  `tests/tools/parts.test.mjs`;
- two want the machine's own loopback, which `unshare -rn` leaves down: `tests/core/capture-lib.test.mjs`,
  `tests/tools/page-door.test.mjs`; green in step 9b;
- TWO NEW, MINE TO OWN: `src/scenes/causeway/causeway.test.ts` and `src/scenes/causeway/sample/bed.test.ts`,
  one case each. First fault line: ENOENT, `pipeline/blender/causeway/sample/maps/bed-beside-the-causeway.
  height.png`. That file is tracked and lies outside my tree's sparse patterns; it had been laid by hand, and
  git took it away when I changed heads for the light gate (DEDUCED from git's way with sparse trees; the
  file was there at 1:45 PM, when both files were green on 6bbb2f02f). Laid again from the head's own blob
  (626,635 bytes, git status still 0 lines), the two files ran once more: 12 of 12 (step 9d). Nothing lost.
So on a whole tree the list should read 311 of 311; I cannot show that here: UNKNOWN until the deputy's trial.

Main alone has 303 files on its quick list; S1 adds 8 (5 in its first two commits, 3 in the third): 311.

## The disk and what was moved (nothing removed)

The build took the disk from 861 MB to a least of 354 MB, 4 MB over the floor of 350, and left 519 MB.
MOVED to the memory disk afterwards, so that the quick list ran above 600 MB: the merged head's dist/
(703 files, plain list sha256 045213a213926fc5342677f53503be225bc36bbdd739ac7d30d4c4a2caaadecc) from
out/work/water-wt/dist to /dev/shm/tools-moved/dist-s1-merged-3c74a0a61; before it the gate's dist/ to
/dev/shm/tools-moved/dist-gate-f4be589b9. Free now 859 MB; the memory disk 2,575 MB.
The merged build differs from main's in four files: index.html and three scripts (index, interface, walked).
NOT RUN: `tests/core/page.test.mjs` (the deputy's), hostcheck, determinism, the gate script, the whole run.
