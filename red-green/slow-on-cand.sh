#!/bin/bash
# n4144, n4145: the slow set on the candidate, main c7636729f, split over six machines; engine's files are the
# 2nd, 3rd, 5th and 6th of tests/SLOW-SET.txt on that head (comment lines not counted). From inside wt-play, a tree
# detached at the head. The build once by npm run build -- --mode working; dist is a link into the memory disk
# (/dev/shm/play-dist), since the disk has no room for it above the floor. Then file by file, in the list's order,
# each by npm test -- <file>, its exit code caught, no switch and no variable set, nothing run twice.
R=../red-green
[ "$(git rev-parse HEAD)" = c7636729f50b7cee7ba66a73c1c8f55e42f00fb2 ] || exit 9; [ "$(git rev-parse HEAD^{tree})" = 8ae0a77d713981eae6b0f8719a5309ac86bf3cc5 ] || exit 9
H="head c7636729f50b7cee7ba66a73c1c8f55e42f00fb2 (main, the candidate), tree 8ae0a77d7; the build's mode: working; the proof switch (the address word catchup): off, no switch and no variable set"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
sample > $R/Y-slow-0-before.txt
( while [ ! -f $R/Y-slow-done.txt ]; do sample >> $R/Y-slow-memory-5s.txt; sleep 5; done ) &
[ -e dist ] || ln -s /dev/shm/play-dist dist
bash $R/runlog-here.sh $R/Y-slow-1-build.txt "n4144: $H; npm run build -- --mode working, once; dist is a link to /dev/shm/play-dist" npm run build -- --mode working > /dev/null 2>&1
( cd dist && find . -type f | LC_ALL=C sort > /dev/shm/Y-slow-names.txt; wc -l < /dev/shm/Y-slow-names.txt; ls -A | wc -l ) > $R/Y-slow-1-build-files.txt 2>&1
sample > $R/Y-slow-1-after-build.txt
echo done > $R/Y-slow-build-done.txt
n=0
for f in $(grep -v -E "^#|^\s*$" tests/SLOW-SET.txt | awk '{print $1}' | sed -n '2p;3p;5p;6p'); do
  n=$((n+1))
  bash $R/runlog-here.sh $R/Y-slow-file-$n.txt "n4144: $H; npm test -- $f" npm test -- $f > /dev/null 2>&1
  sample > $R/Y-slow-file-$n-after.txt
  echo "$f" > $R/Y-slow-file-$n-done.txt
done
sample > $R/Y-slow-9-after.txt
git rev-parse HEAD 'HEAD^{tree}' > $R/Y-slow-9-tree-after.txt; git status --short >> $R/Y-slow-9-tree-after.txt
echo done > $R/Y-slow-done.txt
wait
