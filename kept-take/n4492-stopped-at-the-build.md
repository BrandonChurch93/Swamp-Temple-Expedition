# The world's line on ASK 77's merged tree: stopped at step 1, the disk (n4492)

Written 6:31 AM MT, Dec 12, 2026, by /root/tools_builder. Raw: `kept-take/0ea9c8fbe-raw/`.

## What stands

- The merge is made and pushed: `agent/tools-kept-take-175` head 0ea9c8fbea14c9660133b305dd48662bb34e27ee, parents
  02601aee2 and main af786caf12cc536d5aa778d32ad5867002feb4c4. Nothing met. It differs from main in
  `tools/kept-take.json` alone (MEASURED: `git diff --stat` of the head against its second parent).
- A departure, told plainly: the note names main 71d40e9cc. Main moved three times between 6:27 and 6:28 AM
  (batches 180, 181, 182: 542d79e44, 9e306db83, af786caf1). I merged main as it stood, since the lead's term is
  "the merged tree with main as it stands". 71d40e9cc is in it.
- The tree: the main clone, a whole tree, on that head, clean. The sparse tree could not take a new dist/.

## What went wrong

- Step 1, `npm run build`, was ENDED BY MY OWN WATCHER at 6:29:43 AM MT, rc 143, after 9 s.
- I counted the build as writing over the dist/ that stood there (336 MB, of Dec 9) with a site of 342 MB, my figure
  of Dec 11. The site of today is at least 416 MB (`du`: dist/ 416 MB, 703 files; public/ 510 MB, 694 files).
- Free on the work disk, read each second from outside (`1-build.free.txt`): 661, 661, 661, 905 (dist/ emptied),
  804, 737, 682, 550. At 550 the watcher sent SIGTERM (its line is 600). The reading after it was 486 MB:
  UNDER THE 500 STOP LINE for a moment. Now 555 MB. No process of the build is left.
- The checkout and the merge were heavier than counted too: 39 MB where 22 were counted, and 20 MB for the fetch
  and the merge that I had not counted (`heavy-steps.txt`).
- dist/ now holds what an ended build left. Its log is empty and its rc is 143: it is no build, and nothing may be
  drawn from it. The dist/ of Dec 9 that stood there is written over (it was of e13d5b16b, an old head).

## Not run

Steps 2 to 5: NOT RUN. Nothing was removed and nothing was moved.

## What the five steps need, counted anew

- A build again dips by about 485 MB below the free figure once dist/ is emptied (MEASURED: 905 to 486, of which
  about 69 MB came back when it ended). From 555 MB now, with 416 MB emptied first: a dip to about 486 MB again.
- Steps 2 to 5: 20 MB (perform), 0 to 48 MB (walk), about 10 MB (the line). At worst 78 MB.
- To keep 600 MB at the lowest the work disk needs about 200 MB more than it has; to keep 500 MB, about 100 MB.

## What could be moved, and where (sizes by du; one ask)

| Path | MB | What it is |
| --- | --- | --- |
| `out/work/takes/whole.take.b*.json` | 484 | 26 old whole takes of my trials of Dec 6 to 9, one a batch |
| `out/work/pairs/wt` | 1,959 | the scratch worktree of the proof draw of Dec 9 (detached 232569946) |
| `out/work/audiomap-env` | 605 | a Python environment of Dec 3 |
| `out/work/bake` | 593 | bake trials of Dec 3 |
| `/dev/shm/tools-moved/dist*` | 1,368 | four old builds, 342 MB each, on the MEMORY disk |

The memory disk has 223 MB above its 2,000 MB line, so nothing of the work disk fits there as it stands. If the four
old builds on the memory disk may go (the lead's word: a removal), the 26 old takes can move there
(`/dev/shm/tools-moved/takes/`): the work disk then stands at about 1,039 MB, and the five steps run with room.
