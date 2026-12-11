#!/bin/bash
# n4039: tests/core/page.test.mjs whole and alone on main 3be963e78, by the recipe of perform's page runs (the
# build in working mode, tsc, the take, then `npm test -- tests/core/page.test.mjs --maxWorkers=1`, no switch and
# no variable set), from inside wt-play. The build goes to /dev/shm/play-dist (the disk of / is short here); no
# npm ci (the tree's node_modules is the main tree's, linked). Memory and disk are sampled every 5 s beside it.
R=../red-green
git checkout -q --detach 3be963e789e60591a30eec339371a38d32f0c140 || exit 9
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
sample > $R/P-main-0-before.txt
( while [ ! -f $R/P-main-done.txt ]; do sample >> $R/P-main-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/P-main-1-build.txt "n4039: the build in working mode of main 3be963e78, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/P-main-2-tsc.txt "n4039: tsc on main 3be963e78" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/P-main-3-take.txt "n4039: the take, npm run perform -- --take whole, on main 3be963e78" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/P-main-0-before-page.txt
bash $R/runlog-here.sh $R/P-main-4-page-whole.txt "n4039: tests/core/page.test.mjs whole and alone on main 3be963e78, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/P-main-5-after.txt
echo done > $R/P-main-done.txt
wait
