# The page file whole on this machine: main, then the tree holding four landings (n4039, n4055)

Written 2:47 AM MT, Dec 11, by engine_builder. For play only: nothing judged by eye, no picture opened, no film render.
No file of the project changed, nothing mended.

## The question (n4039)

Can this machine run tests/core/page.test.mjs whole, by the recipe of perform's page runs? MEASURED: yes.

The recipe, STATED by perform's paper on agent/perform-proof (stand/page-merge-6-tree-bb7754619/READING.txt):
npm ci, the build in working mode, tsc, the take (npm run perform -- --take whole), then
npm test -- tests/core/page.test.mjs --maxWorkers=1, no switch and no variable set.

The differences here, both runs:
- no npm ci: the worktree is thin, its node_modules a link to the main checkout's;
- the build folder is /dev/shm/play-dist, and the page file's two sites lie in /dev/shm by a link
  (out/work/test-page), because / has under 1 GB free;
- the project's reporter takes that link away at a green end; it is laid again before the next run.

## Run 1: main 3be963e789e60591a30eec339371a38d32f0c140 (detached)

| step | rc | time | log |
|---|---|---|---|
| build in working mode | 0 | 2:07:57 to 2:08:02 AM MT | red-green/P-main-1-build.txt |
| tsc | 0 | 2:08:02 to 2:08:05 AM MT | red-green/P-main-2-tsc.txt |
| the take | 0 | 2:08:05 to 2:09:00 AM MT | red-green/P-main-3-take.txt |
| page file whole | 0 | 2:09:00 to 2:26:15 AM MT | red-green/P-main-4-page-whole.txt |

MEASURED: 1 file, 83 passed of 83, no red; Duration 1033.24 s (tests 1031.13 s).
The take: 77 of 77 acts, 0 set-backs, ended in escape.away after 41152 ticks.
Free memory 5832 MB before, 5809 MB after, least 3208 MB (218 samples 5 s apart, red-green/P-main-memory-5s.txt).
Disk / 959 MB before, 920 MB after, least 907 MB. /dev/shm 2625 MB before and after, least 2575 MB.
oom_kill 3 before and after.

## Run 2: the four merged over main (n4055)

Local branch agent/core-gate-four off main 3be963e78, never pushed; each a plain merge with its own merge
commit, none clashed (red-green/G-four-merge-*.txt, empty when the merge said nothing):

| order | branch | head | tree after |
|---|---|---|---|
| 1 | agent/scenes-far-gap-round | 6b0963ac39ced65d58873a085890b89a8c756a81 | 162e759b134cdb77e459bd2ef6566ac77a9b0d37 |
| 2 | agent/hero-sunken | 1f17c4e740608e17de55ef8edb00f625a8dbe779 | a92f4d1c3abeb99be81727f485bd7526b881f982 |
| 3 | agent/tools-hint-cite | 3ce39078c2dc59e955ad56e66339f977e75f80bc | 28cc00ed1150cae1887e93946f1440f04d7ba697 |
| 4 | agent/roomwater-door-rolls | 706ca7c4db3ecd471f13d3cfc07010884027cceb | c9ab3b78891686ac0bf1da6aa55b9c2e1824ffe7 |

The tree run: c9ab3b78891686ac0bf1da6aa55b9c2e1824ffe7 (local head 20ecfe83aa7b2e0ca20893d7b7f1571c8ac88259;
read again after the run, equal).

| step | rc | time | log |
|---|---|---|---|
| build in working mode | 0 | 2:27:38 to 2:28:03 AM MT | red-green/G-four-1-build.txt |
| tsc | 0 | 2:28:04 to 2:28:07 AM MT | red-green/G-four-2-tsc.txt |
| the take | 0 | 2:28:08 to 2:29:06 AM MT | red-green/G-four-3-take.txt |
| page file whole | 0 | 2:29:07 to 2:46:13 AM MT | red-green/G-four-4-page-whole.txt |

MEASURED: 1 file, 83 passed of 83, no red; Duration 1024.43 s (tests 1021.54 s).
The take: 77 of 77 acts, 0 set-backs, ended in escape.away after 41152 ticks; its file whole.take.json has
the same sha256 as the one made on main in run 1
(8c73f1fa9c81d108f01e2d785d8cc792dff45402f3cd54c5bac508f222313322).
Free memory 5823 MB before, 5831 MB after, least 3197 MB (222 samples, red-green/G-four-memory-5s.txt).
Disk / 918 MB before, 917 MB after, least 903 MB. /dev/shm 2625 MB before, 2624 MB after, least 2489 MB.
oom_kill 3 before and after.

## NOT RUN by me on either tree

The quick set, any slow file other than tests/core/page.test.mjs, npm ci.

## The logs

The scripts: red-green/page-on-main.sh, red-green/page-on-four.sh. The copies of the logs here differ from
the raw ones in one thing: in npm's banner line the mark between the package's name and its version is
written "(at)", because report files carry no such mark. Nothing else is touched.
