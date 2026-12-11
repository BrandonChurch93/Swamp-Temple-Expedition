#!/bin/bash
# n4120, n4122, n4133: the player, agent/core-cue-sound f6c6fc022 (main d12e29ab7, batch 119, merged in), tree 822128ef1:
# parts check, tsc, the quick list whole with tests/core/cue-sound.test.ts beside it, the build in working mode,
# then tests/core/page.test.mjs whole and alone by npm test (one worker, no switch and no variable set), then
# tests/core/site.test.mjs once, then the take whole. From inside wt-play. One job at a time, in this order.
# The build goes to /dev/shm/play-dist; the test builds lie in /dev/shm by links. Memory and disk are sampled every 5 s.
R=../red-green
[ "$(git rev-parse HEAD)" = f6c6fc0224b3b6e7a7ba56e606a593b64ba7711d ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = 822128ef19a3143ad17aa2dbd46d8651cf793d00 ] || exit 9
T="agent/core-cue-sound f6c6fc022 (main d12e29ab7 merged in), tree 822128ef1"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/V-cue-0-before.txt
( while [ ! -f $R/V-cue-done.txt ]; do sample >> $R/V-cue-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/V-cue-1-parts-check.txt "the player: npm run parts -- --check on $T" npm run parts -- --check > /dev/null 2>&1
bash $R/runlog-here.sh $R/V-cue-2-tsc.txt "the player: tsc on $T" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/V-cue-3-quick.txt "the player: the quick list whole (tests/QUICK-SET.txt) with tests/core/cue-sound.test.ts beside it, on $T" npx vitest run $(grep -v -E "^#|^\s*$" tests/QUICK-SET.txt | tr "\n" " ") tests/core/cue-sound.test.ts > /dev/null 2>&1
echo done > $R/V-cue-quick-done.txt
bash $R/runlog-here.sh $R/V-cue-4-build.txt "the player: the build in working mode of $T, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
link test-page
sample > $R/V-cue-5-before-page.txt
bash $R/runlog-here.sh $R/V-cue-6-page-whole.txt "the player: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/V-cue-7-after-page.txt
echo done > $R/V-cue-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/V-cue-8-site.txt "the player: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
link test-site
bash $R/runlog-here.sh $R/V-cue-9-take.txt "the player: the take, npm run perform -- --take whole, on $T" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/V-cue-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/V-cue-9-tree-after.txt; git status --short >> $R/V-cue-9-tree-after.txt
echo done > $R/V-cue-done.txt
wait
