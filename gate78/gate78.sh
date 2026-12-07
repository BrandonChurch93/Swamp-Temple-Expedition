#!/bin/sh
# The lead's gate (note of Dec 6, 10:46 PM MT, point 2b), on one tree, one heavy run at a time:
# npm run build; npx tsc --noEmit; npm test (the batches' command: two workers, the core page test apart);
# the hands' page tests whole, alone; the core page test whole, alone, one worker. No test is skipped or changed.
# After them the batches' determinism line and the world's line, so the tree has all five lines of a batch.
# Each command's start, end (Mountain Time) and exit code go to commands.log; its raw output to its own file.
cd /home/user/workspace/Swamp-Temple-Expedition
D=out/work/gate78-run1; mkdir -p $D; rm -f $D/stop
L=$D/commands.log
P=tests/core/page.test.mjs
H=tests/hands/page.test.mjs
now() { TZ=America/Boise date '+%Y-%m-%d %H:%M:%S MST'; }
oom() { dmesg | grep -c "Out of memory: Killed"; }
echo "tree $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status: $(git status --short | wc -l) changed; kernel-ended processes so far: $(oom)" > $L
( while [ ! -f $D/stop ]; do echo "$(TZ=America/Boise date +%T) $(ps -eo rss,comm --sort=-rss | awk '$2=="chrome"{n++; s+=$1; if($1>m)m=$1} END{print n+0, s+0, m+0}') $(free -m | awk 'NR==2{print $7}')" >> $D/mem.log; sleep 10; done ) &
( while [ ! -f $D/stop ]; do echo "$(TZ=America/Boise date +%T) $(du -sm out/work/test-* 2>/dev/null | awk '{s+=$1} END{print s+0}') $(df -m / | awk 'NR==2{print $4}')" >> $D/disk.log; sleep 20; done ) &
run() { # run <log file> <command words...>
  f=$1; shift; s=$(now)
  "$@" > $D/$f 2>&1; rc=$?
  echo "exit $rc | start $s | end $(now) | kernel-ended $(oom) | log $f | $*" >> $L
  return $rc
}
run 1-build.txt npm run build
run 2-tsc.txt npx tsc --noEmit
run 3-test.txt npm test -- --maxWorkers=2 --exclude $P
run 4-hands-page.txt npm test -- --maxWorkers=1 $H
K1=$(oom)
run 5-core-page.txt npm test -- --maxWorkers=1 $P; rc=$?
if [ $rc != 0 ] && [ "$(oom)" != "$K1" ]; then
  run 5-core-page-again.txt npm test -- --maxWorkers=1 $P
fi
run 6-determinism.txt npm run -s determinism
echo "after-the-six $(now) $(git rev-parse HEAD) status: $(git status --short | wc -l) changed" >> $L
run 7-perform.txt npm run -s perform -- --take whole
run 8-walk.txt npm run -s walk -- --inputs out/work/takes/whole.inputs.json
run 9-take.txt npm run -s take -- --file out/work/walk/whole.inputs.take.json; rc=$?
if [ $rc = 0 ]; then
  run 10-world.txt npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name gate78
fi
touch $D/stop
echo "done $(now) $(git rev-parse HEAD) status: $(git status --short | wc -l) changed" >> $L
