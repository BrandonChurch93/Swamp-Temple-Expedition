#!/bin/bash
# n4143, n4150: the added case of world.look (a row that holds sources), agent/core-look-sources eb0751625 (off main c7636729f, the candidate), tree 2d613529a:
# parts check, tsc, the quick list whole, the build in working mode,
# then tests/core/page.test.mjs whole and alone by npm test (one worker, no switch and no variable set), then
# tests/core/site.test.mjs once, then the take whole. From inside wt-play. One job at a time, in this order.
# The build goes to /dev/shm/play-dist; the test builds lie in /dev/shm by links. Memory and disk are sampled every 5 s.
R=../red-green
[ "$(git rev-parse HEAD)" = eb0751625a45846a8166023e088883af9605f41b ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = 2d613529ad9dbbd45c7d717e8c38c89a2fb4d243 ] || exit 9
T="agent/core-look-sources eb0751625 (off main c7636729f), tree 2d613529a"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/X-sources-page-0-before.txt
( while [ ! -f $R/X-sources-page-done.txt ]; do sample >> $R/X-sources-page-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/X-sources-page-1-parts-check.txt "the added case: npm run parts -- --check on $T" npm run parts -- --check > /dev/null 2>&1
bash $R/runlog-here.sh $R/X-sources-page-2-tsc.txt "the added case: tsc on $T" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/X-sources-page-3-quick.txt "the added case: the quick list whole (tests/QUICK-SET.txt), on $T" npx vitest run $(grep -v -E "^#|^\s*$" tests/QUICK-SET.txt | tr "\n" " ") > /dev/null 2>&1
echo done > $R/X-sources-page-quick-done.txt
bash $R/runlog-here.sh $R/X-sources-page-4-build.txt "the added case: the build in working mode of $T, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
link test-page
sample > $R/X-sources-page-5-before-page.txt
bash $R/runlog-here.sh $R/X-sources-page-6-page-whole.txt "the added case: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/X-sources-page-7-after-page.txt
echo done > $R/X-sources-page-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/X-sources-page-8-site.txt "the added case: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
link test-site
bash $R/runlog-here.sh $R/X-sources-page-9-take.txt "the added case: the take, npm run perform -- --take whole, on $T" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/X-sources-page-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/X-sources-page-9-tree-after.txt; git status --short >> $R/X-sources-page-9-tree-after.txt
echo done > $R/X-sources-page-done.txt
wait
