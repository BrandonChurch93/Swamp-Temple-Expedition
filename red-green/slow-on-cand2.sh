#!/bin/bash
# n4170 and the GO that names the head: the slow set on the next candidate, split over the machines as in n4144;
# engine's files are the 2nd, 3rd, 5th and 6th of tests/SLOW-SET.txt on that head (comment lines not counted).
# Use: bash ../scratch/slow-on-cand2.sh <the head, whole>   from inside wt-play, a clean tree detached at the head.
# The build once by npm run build -- --mode working; dist is a link into the memory disk (/dev/shm/play-dist), since
# the disk has no room for it above the floor. Then file by file, in the list's order, each by npm test -- <file>,
# its exit code caught, no switch and no variable set, nothing run twice. Nothing is removed by this script.
R=../red-green; P=Z-slow2
WANT="$1"; [ -n "$WANT" ] || exit 8
[ "$(git rev-parse HEAD)" = "$WANT" ] || exit 9
[ -z "$(git status --short | grep -v -E '^\?\? (dist|node_modules|references)$')" ] || exit 7
[ -e $R/$P-0-before.txt ] && exit 6
TREE="$(git rev-parse 'HEAD^{tree}')"
H="head $WANT (main, the candidate), tree $TREE; the build's mode: working; the proof switch (the address word catchup): off, no switch and no variable set"
sample() { echo "$(TZ=America/Boise date '+%H:%M:%S') avail $(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo) MB, disk / $(df -m / | awk 'NR==2 {print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2 {print $4}') MB, oom_kill $(awk '/^oom_kill / {print $2}' /proc/vmstat)"; }
sample > $R/$P-0-before.txt
( while [ ! -f $R/$P-done.txt ]; do sample >> $R/$P-memory-5s.txt; sleep 5; done ) &
[ -e dist ] || ln -s /dev/shm/play-dist dist
bash $R/runlog-here.sh $R/$P-1-build.txt "the slow set on the candidate: $H; npm run build -- --mode working, once; dist is a link to /dev/shm/play-dist" npm run build -- --mode working > /dev/null 2>&1
( cd dist && find . -type f | sed 's|^\./||' | LC_ALL=C sort | xargs -d '\n' sha256sum ) > $R/$P-1-plain-list.txt 2>&1
{ wc -l < $R/$P-1-plain-list.txt; sha256sum < $R/$P-1-plain-list.txt; grep ' THIRD-PARTY-NOTICES.txt$' $R/$P-1-plain-list.txt; } > $R/$P-1-plain-list-sum.txt 2>&1
sample > $R/$P-1-after-build.txt
echo done > $R/$P-build-done.txt
n=0
for f in $(grep -v -E "^#|^\s*$" tests/SLOW-SET.txt | awk '{print $1}' | sed -n '2p;3p;5p;6p'); do
  n=$((n+1))
  bash $R/runlog-here.sh $R/$P-file-$n.txt "the slow set on the candidate: $H; npm test -- $f" npm test -- $f > /dev/null 2>&1
  sample > $R/$P-file-$n-after.txt
  echo "$f" > $R/$P-file-$n-done.txt
done
sample > $R/$P-9-after.txt
{ git rev-parse HEAD 'HEAD^{tree}'; git status --short; } > $R/$P-9-tree-after.txt
echo done > $R/$P-done.txt
wait
