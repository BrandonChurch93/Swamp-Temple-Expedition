#!/bin/bash
# n4112: agent/look-particles 0008ac169 merged alone on main 2ef19f1c0, HEAD 4e47f38ad (scratch), tree aaa9f7e88:
# first the check of the register (it reads, it writes nothing), the build in working mode and tsc (the recipe), then tests/core/page.test.mjs whole and alone
# by npm test (one worker, no switch and no variable set), then tests/core/site.test.mjs once, then the take
# whole. From inside wt-play. The build goes to /dev/shm/play-dist; the test builds lie in /dev/shm by links.
# Memory and disk are sampled every 5 s beside it.
R=../red-green
[ "$(git rev-parse HEAD)" = 4e47f38ad204879470f17d9bcd4facb9f168aa04 ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = aaa9f7e8866e6b0f8d8ee6394857469058c288cd ] || exit 9
T="agent/look-particles 0008ac169 merged alone on main 2ef19f1c0, HEAD 4e47f38ad (scratch, never pushed), tree aaa9f7e88"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
link() { mkdir -p /dev/shm/$1; [ -e out/work/$1 ] || ln -s /dev/shm/$1 out/work/$1; }
sample > $R/K-look-0-before.txt
bash $R/runlog-here.sh $R/K-look-a-parts-check.txt "n4112: the check of the register on $T (not asked; it reads and writes nothing)" npm run parts -- --check > /dev/null 2>&1
( while [ ! -f $R/K-look-done.txt ]; do sample >> $R/K-look-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/K-look-1-build.txt "n4112: the build in working mode of $T, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/K-look-2-tsc.txt "n4112: tsc on $T" npx tsc --noEmit > /dev/null 2>&1
link test-page
sample > $R/K-look-3-before-page.txt
bash $R/runlog-here.sh $R/K-look-4-page-whole.txt "n4112: tests/core/page.test.mjs whole and alone on $T, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/K-look-5-after-page.txt
echo done > $R/K-look-page-done.txt
link test-page; link test-site
bash $R/runlog-here.sh $R/K-look-6-site.txt "n4112: tests/core/site.test.mjs once on $T, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/K-look-7-after-site.txt
echo done > $R/K-look-site-done.txt
link test-site
bash $R/runlog-here.sh $R/K-look-8-take.txt "n4112: the take, npm run perform -- --take whole, on $T" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/K-look-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/K-look-9-tree-after.txt; git status --short >> $R/K-look-9-tree-after.txt
echo done > $R/K-look-done.txt
wait
