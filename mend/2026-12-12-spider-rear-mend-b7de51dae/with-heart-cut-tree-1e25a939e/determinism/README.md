# Step 5 of the world's line on the joined tree 1e25a939e (notes n4714 point 1, n4735 point 1)

Written 5:40 PM MT, Dec 12, 2026, by /root/tools_builder, in the main clone (a whole tree). Every figure is
MEASURED on this machine. One step at a time; both disks read each second from outside the step. No sound test.

THE TREE: the mend agent/creatures-spider-rear-mend b7de51daef72358b6b54e184644e9bf720306aaf with
agent/walk-heart-cut c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a merged without commit, the register by its
command, parts/PARTS.json staged; git write-tree: 1e25a939e18e95e535ac288b38330bcc65b0d716 (0-merge.txt, and in
the head of every log). The merge was ended after (git merge --abort, rc 0; the clone is on b7de51dae, clean).

## The five command lines, as they ran (the COMMAND line of each log, word for word)

Before them, in the clone on the mend's head, clean:

    git merge --no-commit --no-ff c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a
    node tools/parts.mjs
    git add parts/PARTS.json
    git write-tree        (must print 1e25a939e18e95e535ac288b38330bcc65b0d716)

| step | command | rc | seconds | least work MB | result |
|---|---|---|---|---|---|
| 1 build | npm run build | 0 | 102 | 792 | dist/ of that tree |
| 2 perform | npm run -s perform -- --take whole | 0 | 84 | 958 | out/work/takes/whole.inputs.json |
| 3 walk | npm run -s walk -- --inputs out/work/takes/whole.inputs.json | 0 | 44 | 957 | the take file |
| 4 take | npm run -s take -- --file out/work/walk/whole.inputs.take.json | 0 | 2 | 957 | THE SAME, 41394 |
| 5 determinism | (the line below) | 0 | 1030 | 952 | PASS |

    npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name n4714

Flags: as written, none more. `--name` only names the folder out/work/determinism/<name>/; any name serves.
Environment: none set for any of the five. SOUND_CREDENTIAL was unset (checked, no value printed).
PLAYWRIGHT_BROWSERS_PATH was not set: tools/lib/browser.mjs then reads ~/.cache/ms-playwright, where this machine
has chromium_headless_shell-1255 (playwright-core 1.65.1). node v20.20.2, npm 10.8.2. The network was on.
The memory disk: used by none of the five. /dev/shm read 2,623 MB free at every second of every step. On this
machine it only keeps older folders that were moved there for room (/dev/shm/tools-moved); no step reads them.
Order and why: step 5 draws dist/, so the build comes first, on the same checkout (tools/determinism.mjs draws
only where dist/ was built from the tree's head; with a merge without commit the page names the head b7de51dae).
Steps 2 and 3 make the take file on that tree; step 4 holds it against tools/kept-take.json; step 5 reads it.
Work disk: the build empties dist/ (346 MB) and writes it again (dip 166 MB here); steps 2 and 3 write the inputs
file (20 MB) and the take file (46 MB) over the old ones; step 5 writes 12 PNG and a record, 5 MB.

## Step 5, word for word (5-determinism.txt)

"determinism: frames 0, 45, 90 at 1280x720, tier preview, in the world, the take of
out/work/walk/whole.inputs.take.json, each frame alone in 2 fresh processes"
"determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of
order"
"take hash bd04c0b92d49981f7338f8f4d339d31a9cc03ee70c07ee542fcc1fa2e5a56136"

Frame 0 acf2624f..., frame 45 666e57ac..., frame 90 a3426022...: "the same bytes in all 4 draws" each; the same
three sums as on main with the cut at 1:39 PM (trial g174's tree 510c4c98d, 1,074 s there).
Times of the draws, in seconds: process 1 in a run 111.26, 22.09, 55.34; out of order (90, 45, 0) 55.02, 21.91,
50.62; alone: process 2 frame 0 103.70; 3 frame 45 46.18; 4 frame 90 126.54; 5 frame 0 105.17; 6 frame 45 45.03;
7 frame 90 110.35. Began 5:21:33 PM MT, 1,030 s on the wall.

## Told plainly

4-take.txt is a first try that ended rc 1 after 3 seconds: my first chain went from the build straight to the
take, and the take file on disk was a later one of another tree (41158 ticks, written 3:20 PM). The merge stood,
so perform and walk were run on the tree (2, 3) and the take read again (4b-take.txt, rc 0). Nothing was drawn
in between. n4714-run.sh, n4714-chain.sh and n4714-chain2.sh are the runner and the two chains as they ran.
