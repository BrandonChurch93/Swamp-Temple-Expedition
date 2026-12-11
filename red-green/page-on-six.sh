#!/bin/bash
# n4102, n4103: on the six merged over main 7c1ddb708 with the register npm run parts wrote, HEAD 04a7b8895,
# tree b842d5952: the build in working mode and tsc (the recipe), then tests/core/page.test.mjs whole and alone
# by npm test (one worker, no switch and no variable set), then tests/core/site.test.mjs once, then the take
# whole. From inside wt-play. The build goes to /dev/shm/play-dist; the test builds lie in /dev/shm by links.
# Memory and disk are sampled every 5 s beside it.
R=../red-green
[ "$(git rev-parse HEAD)" = 04a7b8895e3ad68b4765d57d0ec69ddc0383d7f6 ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = b842d5952fe7573df9ff022f39918375f960c074 ] || exit 9
T="the six merged over main 7c1ddb708 with the register of npm run parts, HEAD 04a7b8895, tree b842d5952"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/G-six-0-before.txt
( while [ ! -f $R/G-six-done.txt ]; do sample >> $R/G-six-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/G-six-1-build.txt "n4102: the build in working mode of $T, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/G-six-2-tsc.txt "n4102: tsc on $T" npx tsc --noEmit > /dev/null 2>&1
link test-page
sample > $R/G-six-3-before-page.txt
bash $R/runlog-here.sh $R/G-six-4-page-whole.txt "n4102: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/G-six-5-after-page.txt
echo done > $R/G-six-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/G-six-6-site.txt "n4102: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/G-six-7-after-site.txt
echo done > $R/G-six-site-done.txt
link test-site
bash $R/runlog-here.sh $R/G-six-8-take.txt "n4102: the take, npm run perform -- --take whole, on $T" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/G-six-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/G-six-9-tree-after.txt; git status --short >> $R/G-six-9-tree-after.txt
echo done > $R/G-six-done.txt
wait
