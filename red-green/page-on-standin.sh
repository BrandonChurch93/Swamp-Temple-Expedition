#!/bin/bash
# n4122: agent/core-particles-standin 8c92770d4 (2de4a8755 with main ad22a5e4e merged in; main plus that head is this tree), tree e4f1a2b68:
# the build in working mode and tsc (the recipe), then tests/core/page.test.mjs whole and alone
# by npm test (one worker, no switch and no variable set), then tests/core/site.test.mjs once, then the take
# whole. From inside wt-play. The build goes to /dev/shm/play-dist; the test builds lie in /dev/shm by links.
# Memory and disk are sampled every 5 s beside it.
R=../red-green
[ "$(git rev-parse HEAD)" = 8c92770d479942e1651620a9a147ca8b51f54c39 ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = e4f1a2b6863e821aa16b637a47dcbd4b8856619f ] || exit 9
T="agent/core-particles-standin 8c92770d4 (2de4a8755 with main ad22a5e4e merged in), tree e4f1a2b68"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/T-standin-0-before.txt
( while [ ! -f $R/T-standin-done.txt ]; do sample >> $R/T-standin-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/T-standin-1-build.txt "n4122: the build in working mode of $T, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/T-standin-2-tsc.txt "n4122: tsc on $T" npx tsc --noEmit > /dev/null 2>&1
link test-page
sample > $R/T-standin-3-before-page.txt
bash $R/runlog-here.sh $R/T-standin-4-page-whole.txt "n4122: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/T-standin-5-after-page.txt
echo done > $R/T-standin-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/T-standin-6-site.txt "n4122: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/T-standin-7-after-site.txt
echo done > $R/T-standin-site-done.txt
link test-site
bash $R/runlog-here.sh $R/T-standin-8-take.txt "n4122: the take, npm run perform -- --take whole, on $T" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/T-standin-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/T-standin-9-tree-after.txt; git status --short >> $R/T-standin-9-tree-after.txt
echo done > $R/T-standin-done.txt
wait
