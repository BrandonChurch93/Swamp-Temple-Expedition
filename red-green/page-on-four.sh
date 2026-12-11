#!/bin/bash
# n4055: tests/core/page.test.mjs whole and alone on the four merged over main 3be963e78, HEAD 20ecfe83a, tree c9ab3b788, by the recipe of perform's page runs (the
# build in working mode, tsc, the take, then `npm test -- tests/core/page.test.mjs --maxWorkers=1`, no switch and
# no variable set), from inside wt-play. The build goes to /dev/shm/play-dist (the disk of / is short here); no
# npm ci (the tree's node_modules is the main tree's, linked). Memory and disk are sampled every 5 s beside it.
R=../red-green
[ "$(git rev-parse HEAD)" = 20ecfe83aa7b2e0ca20893d7b7f1571c8ac88259 ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = c9ab3b78891686ac0bf1da6aa55b9c2e1824ffe7 ] || exit 9
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
sample > $R/G-four-0-before.txt
( while [ ! -f $R/G-four-done.txt ]; do sample >> $R/G-four-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/G-four-1-build.txt "n4055: the build in working mode of the four merged over main 3be963e78, HEAD 20ecfe83a, tree c9ab3b788, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/G-four-2-tsc.txt "n4055: tsc on the four merged over main 3be963e78, HEAD 20ecfe83a, tree c9ab3b788" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/G-four-3-take.txt "n4055: the take, npm run perform -- --take whole, on the four merged over main 3be963e78, HEAD 20ecfe83a, tree c9ab3b788" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/G-four-0-before-page.txt
bash $R/runlog-here.sh $R/G-four-4-page-whole.txt "n4055: tests/core/page.test.mjs whole and alone on the four merged over main 3be963e78, HEAD 20ecfe83a, tree c9ab3b788, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/G-four-5-after.txt
echo done > $R/G-four-done.txt
wait
