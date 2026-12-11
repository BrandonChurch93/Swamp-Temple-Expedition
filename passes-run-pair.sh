#!/bin/bash
# run-pair.sh <cap seconds> : the landing at rough, 160x90, script time by the thread's clock; the site before the change and the site after it, turn about, twice each, one page at a time. The driver's own close does not return on this machine, so it is ended after its last line.
cd /home/user/workspace/Swamp-Temple-Expedition
for turn in before-1 after-1 before-2 after-2; do
  site=/dev/shm/look/build-${turn%-*}
  LOG=out/work/page/pair-$turn.log
  : > $LOG
  TD=threadTicks VW=160 VH=90 WARM=2 timeout 900 node out/work/page/frames.mjs $site out/work/page/pair-$turn.json $1 300 landing rough >> $LOG 2>&1 &
  PID=$!
  while kill -0 $PID 2>/dev/null; do if grep -q '^BROWSER' $LOG; then sleep 3; pkill -f frames.mjs; break; fi; sleep 2; done
  wait $PID 2>/dev/null
  echo "TURN $turn SITE $site"; grep -a -E '^(CELL|BROWSER)' $LOG | cut -c1-700
done
