#!/bin/bash
# n4165: one run on a scratch copy never pushed: main 550d8a904 merged with agent/core-look-sources eb0751625
# (scratch commit 1e520a1aa, tree f5e0ddbe9, the deputy's tree). The build once by npm run build -- --mode working
# (dist is a link into the memory disk, /dev/shm/play-dist), then tests/core/page.test.mjs whole and alone by npm test
# (one worker, no switch and no variable set), then tests/core/site.test.mjs once. From inside wt-play.
# The test builds lie in /dev/shm by links. Memory and disk are sampled every 5 s.
R=../red-green
[ "$(git rev-parse HEAD)" = 1e520a1aa0027765cf2e4086c77380ff374f1f12 ] || exit 9; [ "$(git write-tree)" = f5e0ddbe9321bedd9b8edffdcf744f3b8e8dc167 ] || exit 9
T="main 550d8a904 merged with agent/core-look-sources eb0751625 (scratch commit 1e520a1aa, never pushed), tree f5e0ddbe9"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/X-merge131-0-before.txt
( while [ ! -f $R/X-merge131-done.txt ]; do sample >> $R/X-merge131-memory-5s.txt; sleep 5; done ) &
[ -e dist ] || ln -s /dev/shm/play-dist dist
bash $R/runlog-here.sh $R/X-merge131-1-build.txt "n4165: the build in working mode of $T; dist is a link to /dev/shm/play-dist" npm run build -- --mode working > /dev/null 2>&1
link test-page
sample > $R/X-merge131-2-before-page.txt
bash $R/runlog-here.sh $R/X-merge131-3-page-whole.txt "n4165: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/X-merge131-4-after-page.txt
echo done > $R/X-merge131-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/X-merge131-5-site.txt "n4165: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/X-merge131-9-after.txt
{ git rev-parse HEAD; git write-tree; git status --short; } > $R/X-merge131-9-tree-after.txt
echo done > $R/X-merge131-done.txt
wait
