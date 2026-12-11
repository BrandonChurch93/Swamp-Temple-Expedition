#!/bin/bash
# n4108: on the seven merged over main 7c1ddb708 with the register npm run parts wrote, HEAD 6b5a47f21,
# tree 9fbc5ed5a: the build in working mode and tsc (the recipe), then tests/core/page.test.mjs whole and alone
# by npm test (one worker, no switch and no variable set), then tests/core/site.test.mjs once, then the take
# whole. From inside wt-play. The build goes to /dev/shm/play-dist; the test builds lie in /dev/shm by links.
# Memory and disk are sampled every 5 s beside it.
R=../red-green
[ "$(git rev-parse HEAD)" = 6b5a47f216b78994a6c5f57da021f0a32e4ad36c ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = 9fbc5ed5a6cdae95d4a317ef2425953c3828e828 ] || exit 9
T="the seven merged over main 7c1ddb708 with the register of npm run parts, HEAD 6b5a47f21, tree 9fbc5ed5a"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/H-seven-0-before.txt
( while [ ! -f $R/H-seven-done.txt ]; do sample >> $R/H-seven-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/H-seven-1-build.txt "n4108: the build in working mode of $T, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/H-seven-2-tsc.txt "n4108: tsc on $T" npx tsc --noEmit > /dev/null 2>&1
link test-page
sample > $R/H-seven-3-before-page.txt
bash $R/runlog-here.sh $R/H-seven-4-page-whole.txt "n4108: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/H-seven-5-after-page.txt
echo done > $R/H-seven-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/H-seven-6-site.txt "n4108: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/H-seven-7-after-site.txt
echo done > $R/H-seven-site-done.txt
link test-site
bash $R/runlog-here.sh $R/H-seven-8-take.txt "n4108: the take, npm run perform -- --take whole, on $T" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/H-seven-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/H-seven-9-tree-after.txt; git status --short >> $R/H-seven-9-tree-after.txt
echo done > $R/H-seven-done.txt
wait
