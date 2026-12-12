#!/bin/bash
# tools_builder, n4665 point 4, the shorter road: two draws at a time on the one build. A lane takes the next view no
# lane has taken (a folder lock-<side>-<view> made by mkdir, which only one can make) and draws it at rough, 1280x720.
# Usage: n4634-lane.sh <side main|mend> <lane a|b>   (lane b walks the list from its end)
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4634-draw; side=$1; lane=$2
L="landing.test boardwalk.test boardwalk.look crossing.test crossing.walker causeway.test causeway.head gate.test logrun.test roots.test roots.walker roots.murals flooded.test flooded.under sideroom.test heart.test escape.test escape.walker alligator.test hands.test"
[ $lane = b ] && L=$(echo $L | tr ' ' '\n' | tac | tr '\n' ' ')
for v in $L; do
  [ -e $R/STOP ] && exit 2
  mkdir $R/lock-$side-$v 2>/dev/null || continue
  echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4665, lane $lane, BEFORE the still of $v at rough 1280x720 ($side): counted one PNG and its record, 2 MB at most (so far under out/work/n4634-stills: $(du -sm out/work/n4634-stills | cut -f1) MB). Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt
  bash $P/n4634-draw-run.sh run still-$side-$v-1280x720 node tools/still.mjs --scene world --view $v --tier rough --width 1280 --height 720 --out out/work/n4634-stills/$side/$v-rough-1280x720.png
done
echo "LANE $lane DONE ($side)" >> $R/status.txt
