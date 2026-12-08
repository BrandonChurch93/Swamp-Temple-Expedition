#!/bin/sh
# batch 101, second laying: the four alone, build first, two workers (n2620). By the lead's n2750, ASK 3, the file
# tests/core/page.test.mjs runs by itself, in a process of its own after the others, inside the same four: no test
# is skipped or changed. Where the machine ends a browser under that file, it runs once more before it is called red.
# Then the take made once and held against the kept one; where it is the same, the world's line at once.
cd /home/user/workspace/Swamp-Temple-Expedition
D=out/work/b101b-run; mkdir -p $D; rm -f $D/stop
L=$D/times.log
P=tests/core/page.test.mjs
echo "start $(TZ=America/Boise date +%T) $(git rev-parse HEAD)" > $L
( while [ ! -f $D/stop ]; do echo "$(TZ=America/Boise date +%T) $(ps -eo rss,comm --sort=-rss | awk '$2=="chrome"{n++; s+=$1; if($1>m)m=$1} END{print n+0, s+0, m+0}') $(free -m | awk 'NR==2{print $7}')" >> $D/mem.log; sleep 10; done ) &
( while [ ! -f $D/stop ]; do echo "$(TZ=America/Boise date +%T) $(du -sm out/work/test-* 2>/dev/null | awk '{s+=$1} END{print s+0}') $(df -m / | awk 'NR==2{print $4}')" >> $D/disk.log; sleep 20; done ) &
npm run build > $D/build.txt 2>&1; echo "build $? $(TZ=America/Boise date +%T)" >> $L
K0=$(dmesg | grep -c "Out of memory: Killed"); echo "oom-before $K0" >> $L
npm test -- --maxWorkers=2 --exclude $P > $D/test.txt 2>&1; echo "test-others $? $(TZ=America/Boise date +%T)" >> $L
K1=$(dmesg | grep -c "Out of memory: Killed"); echo "oom-after-others $K1" >> $L
npm test -- --maxWorkers=1 $P > $D/test-page.txt 2>&1; rc=$?; echo "test-page $rc $(TZ=America/Boise date +%T)" >> $L
K2=$(dmesg | grep -c "Out of memory: Killed"); echo "oom-after-page $K2" >> $L
if [ $rc != 0 ] && [ $K2 != $K1 ]; then
  npm test -- --maxWorkers=1 $P > $D/test-page-again.txt 2>&1; echo "test-page-again $? $(TZ=America/Boise date +%T)" >> $L
  echo "oom-after-page-again $(dmesg | grep -c 'Out of memory: Killed')" >> $L
fi
npx tsc --noEmit -p . > $D/tsc.txt 2>&1; echo "tsc $? $(TZ=America/Boise date +%T)" >> $L
npm run -s determinism > $D/det.txt 2>&1; echo "determinism $? $(TZ=America/Boise date +%T)" >> $L
echo "four-done $(TZ=America/Boise date +%T) $(git rev-parse HEAD) status: $(git status --short | wc -l) changed" >> $L
npm run -s perform -- --take whole > $D/perform.txt 2>&1; echo "perform $? $(TZ=America/Boise date +%T)" >> $L
npm run -s walk -- --inputs out/work/takes/whole.inputs.json > $D/walk.txt 2>&1; echo "walk $? $(TZ=America/Boise date +%T)" >> $L
npm run -s take -- --file out/work/walk/whole.inputs.take.json > $D/take.txt 2>&1; rc=$?; echo "take $rc $(TZ=America/Boise date +%T)" >> $L
if [ $rc = 0 ]; then
  npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name b101b > $D/world.txt 2>&1; echo "world $? $(TZ=America/Boise date +%T)" >> $L
fi
touch $D/stop
echo "done $(TZ=America/Boise date +%T) $(git rev-parse HEAD) status: $(git status --short | wc -l) changed" >> $L
