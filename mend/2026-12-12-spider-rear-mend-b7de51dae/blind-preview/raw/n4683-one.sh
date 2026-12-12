#!/bin/bash
# tools_builder, n4688 (the lead's rule: one draw job at a time): the mend's two stills of n4683 drawn again, one at a
# time, nothing beside them, on the mend's standing build; their pixel sums are then read against the pair drawn
# side by side at 4:30 PM.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4683-raw
[ "$(git branch --show-current)" = agent/creatures-spider-rear-mend ] && [ "$(git status --porcelain | wc -l)" = 0 ] || { echo "ONE: NOT STARTED" >> $R/status.txt; exit 3; }
for v in spider.test spider.walker; do
  [ -e $R/STOP ] && exit 2
  echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4688, BEFORE the still of $v at preview 1280x720 (the mend), alone: counted one PNG and its record, 2 MB at most. Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt
  bash $P/n4683-run.sh run 4-still-alone-mend-$v-preview node tools/still.mjs --scene world --view $v --tier preview --width 1280 --height 720 --out out/work/n4683-stills/mend-one-at-a-time/$v-preview-1280x720.png
done
echo "ONE AT A TIME DONE" >> $R/status.txt
