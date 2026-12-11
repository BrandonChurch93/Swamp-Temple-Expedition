#!/bin/bash
# n4077: tests/core/page.test.mjs whole and alone on group two merged over main 9828fd4f8, HEAD 43ce86582, tree 920aca547, by the recipe of perform's page runs (the
# build in working mode, tsc, the take, then `npm test -- tests/core/page.test.mjs --maxWorkers=1`, no switch and
# no variable set), from inside wt-play. The build goes to /dev/shm/play-dist (the disk of / is short here); no
# npm ci (the tree's node_modules is the main tree's, linked). Memory and disk are sampled every 5 s beside it.
R=../red-green
[ "$(git rev-parse HEAD)" = 43ce865823480f60f331fe90ee5864ec524e052b ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = 920aca54718ebd03f3fdbcf1a8d3049c519b4710 ] || exit 9
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
sample > $R/G-two-0-before.txt
( while [ ! -f $R/G-two-done.txt ]; do sample >> $R/G-two-memory-5s.txt; sleep 5; done ) &
bash $R/runlog-here.sh $R/G-two-1-build.txt "n4077: the build in working mode of group two merged over main 9828fd4f8, HEAD 43ce86582, tree 920aca547, into /dev/shm/play-dist" npm run build -- --mode working --outDir /dev/shm/play-dist --emptyOutDir > /dev/null 2>&1
bash $R/runlog-here.sh $R/G-two-2-tsc.txt "n4077: tsc on group two merged over main 9828fd4f8, HEAD 43ce86582, tree 920aca547" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/G-two-3-take.txt "n4077: the take, npm run perform -- --take whole, on group two merged over main 9828fd4f8, HEAD 43ce86582, tree 920aca547" npm run perform -- --take whole > /dev/null 2>&1
sample > $R/G-two-0-before-page.txt
bash $R/runlog-here.sh $R/G-two-4-page-whole.txt "n4077: tests/core/page.test.mjs whole and alone on group two merged over main 9828fd4f8, HEAD 43ce86582, tree 920aca547, by npm test, one worker, no switch and no variable set" npm test -- tests/core/page.test.mjs --maxWorkers=1 > /dev/null 2>&1
sample > $R/G-two-5-after-page.txt
echo done > $R/G-two-page-done.txt
# n4077, after it: tests/core/site.test.mjs once on the same tree, if the memory disk has room for its three
# builds (about 1,000 MB; / has under 1 GB free, so they lie in /dev/shm/test-site by a link).
SHM=$(df -m /dev/shm | awk 'NR==2 {print $4}')
if [ "$SHM" -ge 1500 ] && [ ! -e out/work/test-site ]; then
  mkdir -p /dev/shm/test-site && ln -s /dev/shm/test-site out/work/test-site
  bash $R/runlog-here.sh $R/G-two-6-site.txt "n4077: tests/core/site.test.mjs once on group two merged over main 9828fd4f8, HEAD 43ce86582, tree 920aca547, by npm test, one worker; its builds in /dev/shm/test-site by a link" npm test -- tests/core/site.test.mjs --maxWorkers=1 > /dev/null 2>&1
  du -sm /dev/shm/test-site > $R/G-two-6-site-size.txt 2>&1
else
  echo "site not run: /dev/shm free $SHM MB, or out/work/test-site is there" > $R/G-two-6-site-not-run.txt
fi
sample > $R/G-two-7-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/G-two-8-tree-after.txt; git status --short >> $R/G-two-8-tree-after.txt
echo done > $R/G-two-done.txt
wait
